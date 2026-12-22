// BudgetCore: all of the daily-budget logic, with storage injected so it runs
// in Node tests as well as inside the Durable Object.
//
// Storage interface (every method is SYNCHRONOUS, as Durable Object SQLite is):
//   transaction(fn)        run fn; if it throws, undo every write it made, then rethrow
//   getMeta()              -> { day, used, salt } or null
//   setMeta({ day, used, salt })
//   getVisitor(hash)       -> integer count (0 when absent)
//   setVisitor(hash, count)
//   clearVisitors()
//
// Atomicity: the only `await` in take() is the SHA-256 of the visitor key, and
// it happens BEFORE the check-and-increment. The check-and-increment itself is
// one synchronous block, so no other call can run in the middle of it.
//
// Any storage error or corrupt stored value throws. Callers treat a throw as
// "unavailable" and refuse the request (fail closed).

export const UNKNOWN_VISITOR = "unknown";
const LIMIT_MIN = 1;
const LIMIT_MAX = 100000;
const MAX_IP_CHARS = 64;

export function clampLimit(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) throw new Error("budget_bad_limit");
  return Math.min(LIMIT_MAX, Math.max(LIMIT_MIN, Math.trunc(value)));
}

export function utcDay(nowMs) {
  return new Date(nowMs).toISOString().slice(0, 10);
}

// ISO time of the next 00:00 UTC.
export function nextResetIso(nowMs) {
  const d = new Date(nowMs);
  return new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1)).toISOString();
}

// The key a visitor is counted under, derived from the IP header.
//  - IPv4 stays as it is.
//  - IPv6 is cut to its /64 (the first four groups). One home or phone line is
//    normally handed a whole /64, so counting full addresses would let one
//    visitor rotate through them for a fresh allowance each time.
//  - An IPv4-mapped IPv6 address (::ffff:a.b.c.d) counts as that IPv4 address.
//  - Anything that is not a well-formed address returns null, and the caller
//    then uses the shared "unknown" allowance.
export function visitorKeyFromIp(ip) {
  if (typeof ip !== "string") return null;
  let text = ip.trim().toLowerCase();
  if (text.length === 0 || text.length > MAX_IP_CHARS) return null;
  const v4 = (t) => {
    const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(t);
    if (m === null) return null;
    const parts = m.slice(1).map(Number);
    return parts.every((n) => n <= 255) ? parts : null;
  };
  if (!text.includes(":")) {
    const parts = v4(text);
    return parts === null ? null : parts.join(".");
  }
  if (text.startsWith("[") && text.endsWith("]")) text = text.slice(1, -1);
  const zone = text.indexOf("%");
  if (zone !== -1) text = text.slice(0, zone);
  // A dotted IPv4 tail becomes two hex groups.
  const lastColon = text.lastIndexOf(":");
  const tail = text.slice(lastColon + 1);
  if (tail.includes(".")) {
    const parts = v4(tail);
    if (parts === null) return null;
    text =
      text.slice(0, lastColon + 1) +
      ((parts[0] << 8) | parts[1]).toString(16) +
      ":" +
      ((parts[2] << 8) | parts[3]).toString(16);
  }
  const halves = text.split("::");
  if (halves.length > 2) return null;
  const head = halves[0] === "" ? [] : halves[0].split(":");
  const rest = halves.length === 2 ? (halves[1] === "" ? [] : halves[1].split(":")) : [];
  let groups;
  if (halves.length === 2) {
    const missing = 8 - head.length - rest.length;
    if (missing < 1) return null;
    groups = [...head, ...new Array(missing).fill("0"), ...rest];
  } else {
    groups = head;
  }
  if (groups.length !== 8) return null;
  const nums = [];
  for (const g of groups) {
    if (!/^[0-9a-f]{1,4}$/.test(g)) return null;
    nums.push(parseInt(g, 16));
  }
  // ::ffff:a.b.c.d is an IPv4 visitor.
  if (nums.slice(0, 5).every((n) => n === 0) && nums[5] === 0xffff) {
    return [nums[6] >> 8, nums[6] & 255, nums[7] >> 8, nums[7] & 255].join(".");
  }
  return nums.slice(0, 4).map((n) => n.toString(16)).join(":") + "::/64";
}

function toHex(bytes) {
  let out = "";
  for (const b of bytes) out += b.toString(16).padStart(2, "0");
  return out;
}

function defaultRandomBytes(n) {
  const bytes = new Uint8Array(n);
  crypto.getRandomValues(bytes);
  return bytes;
}

// SHA-256 of salt + ":" + visitor key (see visitorKeyFromIp), hex, first 32 characters. The raw IP is never stored.
export async function visitorHash(salt, ip, subtle = crypto.subtle) {
  const data = new TextEncoder().encode(salt + ":" + ip);
  const digest = await subtle.digest("SHA-256", data);
  return toHex(new Uint8Array(digest)).slice(0, 32);
}

function assertMeta(meta) {
  if (
    meta === null ||
    typeof meta !== "object" ||
    typeof meta.day !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(meta.day) ||
    !Number.isInteger(meta.used) ||
    meta.used < 0 ||
    typeof meta.salt !== "string" ||
    !/^[0-9a-f]{32}$/.test(meta.salt)
  ) {
    throw new Error("budget_corrupt_state");
  }
  return meta;
}

export class BudgetCore {
  #storage;
  #now;
  #randomBytes;
  #subtle;

  constructor(storage, { now = Date.now, randomBytes = defaultRandomBytes, subtle = crypto.subtle } = {}) {
    this.#storage = storage;
    this.#now = now;
    this.#randomBytes = randomBytes;
    this.#subtle = subtle;
  }

  // Returns today's state, resetting first if the stored day is not today (UTC).
  // Synchronous. Must be called inside storage.transaction when followed by writes.
  #current(today) {
    const stored = this.#storage.getMeta();
    if (stored !== null && stored !== undefined) {
      const meta = assertMeta(stored);
      // Reset only when today is LATER than the stored day. If the clock ever
      // reads earlier than the stored day, the stored count is kept, so a clock
      // going backwards cannot hand out a fresh budget.
      if (meta.day >= today) return meta;
    }
    const fresh = { day: today, used: 0, salt: toHex(this.#randomBytes(16)) };
    assertMeta(fresh);
    this.#storage.clearVisitors();
    this.#storage.setMeta(fresh);
    return fresh;
  }

  #view(meta, limit, nowMs) {
    const remaining = Math.max(0, limit - meta.used);
    return { day: meta.day, used: meta.used, limit, remaining, open: remaining > 0, resetsAt: nextResetIso(nowMs) };
  }

  status(limits) {
    const limit = clampLimit(limits && limits.dailyLimit);
    const nowMs = this.#now();
    const meta = this.#storage.transaction(() => this.#current(utcDay(nowMs)));
    return this.#view(meta, limit, nowMs);
  }

  // Marks the site as closed for the rest of the current UTC day by setting
  // used = limit. Called when the model provider reports that its own allowance
  // has run out, so visitors see "closed" instead of one failure after another.
  // Never lowers the count.
  closeForToday(limits) {
    const limit = clampLimit(limits && limits.dailyLimit);
    const nowMs = this.#now();
    const meta = this.#storage.transaction(() => {
      const current = this.#current(utcDay(nowMs));
      if (current.used >= limit) return current;
      const closed = { day: current.day, used: limit, salt: current.salt };
      this.#storage.setMeta(closed);
      return closed;
    });
    return this.#view(meta, limit, nowMs);
  }

  async take(ip, limits) {
    const limit = clampLimit(limits && limits.dailyLimit);
    const visitorLimit = clampLimit(limits && limits.visitorLimit);
    const visitor = visitorKeyFromIp(ip);
    const hasIp = visitor !== null;

    // Normally one pass. A second pass happens only if the UTC day rolled over
    // (and so the salt changed) while the hash was being computed.
    for (let attempt = 0; attempt < 3; attempt++) {
      const before = this.#storage.transaction(() => this.#current(utcDay(this.#now())));
      const key = hasIp ? await visitorHash(before.salt, visitor, this.#subtle) : UNKNOWN_VISITOR;

      // ---- synchronous critical section: no await from here to the return ----
      const nowMs = this.#now();
      const outcome = this.#storage.transaction(() => {
        const meta = this.#current(utcDay(nowMs));
        if (meta.salt !== before.salt) return null;
        const view = this.#view(meta, limit, nowMs);
        if (meta.used >= limit) {
          return { ok: false, reason: "closed", remaining: 0, limit, resetsAt: view.resetsAt };
        }
        const count = this.#storage.getVisitor(key);
        if (!Number.isInteger(count) || count < 0) throw new Error("budget_corrupt_state");
        if (count >= visitorLimit) {
          return { ok: false, reason: "visitor_limit", remaining: view.remaining, limit, resetsAt: view.resetsAt };
        }
        this.#storage.setMeta({ day: meta.day, used: meta.used + 1, salt: meta.salt });
        this.#storage.setVisitor(key, count + 1);
        return { ok: true, remaining: Math.max(0, limit - (meta.used + 1)), limit, resetsAt: view.resetsAt };
      });
      // ---- end of critical section ----
      if (outcome !== null) return outcome;
    }
    throw new Error("budget_unavailable");
  }
}

// In-memory storage with the same interface. Used by the tests; it is also the
// reference for what the Durable Object storage adapter must do.
export class MemoryBudgetStorage {
  constructor() {
    this.meta = null;
    this.visitors = new Map();
  }
  transaction(fn) {
    const savedMeta = this.meta === null ? null : { ...this.meta };
    const savedVisitors = new Map(this.visitors);
    try {
      return fn();
    } catch (err) {
      this.meta = savedMeta;
      this.visitors = savedVisitors;
      throw err;
    }
  }
  getMeta() {
    return this.meta === null ? null : { ...this.meta };
  }
  setMeta(meta) {
    this.meta = { day: meta.day, used: meta.used, salt: meta.salt };
  }
  getVisitor(hash) {
    return this.visitors.get(hash) ?? 0;
  }
  setVisitor(hash, count) {
    this.visitors.set(hash, count);
  }
  clearVisitors() {
    this.visitors.clear();
  }
}
