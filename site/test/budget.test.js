// Spec test groups 1 (budget) and 2 (concurrency). No network, no Cloudflare.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BudgetCore,
  MemoryBudgetStorage,
  UNKNOWN_VISITOR,
  clampLimit,
  nextResetIso,
  utcDay,
  visitorHash,
} from "../src/budget.js";

const DAY1 = Date.UTC(2026, 0, 15, 10, 30, 0);
const DAY2 = Date.UTC(2026, 0, 16, 0, 0, 1);

function setup({ at = DAY1 } = {}) {
  const clock = { ms: at };
  const storage = new MemoryBudgetStorage();
  const core = new BudgetCore(storage, { now: () => clock.ms });
  return { clock, storage, core };
}
const limits = (dailyLimit, visitorLimit = 100000) => ({ dailyLimit, visitorLimit });

test("helpers: utcDay, nextResetIso, clampLimit", () => {
  assert.equal(utcDay(DAY1), "2026-01-15");
  assert.equal(nextResetIso(DAY1), "2026-01-16T00:00:00.000Z");
  assert.equal(nextResetIso(Date.UTC(2026, 11, 31, 23, 59, 59)), "2027-01-01T00:00:00.000Z");
  assert.equal(clampLimit(0), 1);
  assert.equal(clampLimit(-5), 1);
  assert.equal(clampLimit(150), 150);
  assert.equal(clampLimit(9999999), 100000);
  assert.equal(clampLimit(6.9), 6);
  assert.throws(() => clampLimit(NaN));
  assert.throws(() => clampLimit("150"));
  assert.throws(() => clampLimit(undefined));
});

test("status on a fresh day: full budget, open, reset time is next 00:00 UTC", () => {
  const { core } = setup();
  assert.deepEqual(core.status(limits(150)), {
    day: "2026-01-15",
    used: 0,
    limit: 150,
    remaining: 150,
    open: true,
    resetsAt: "2026-01-16T00:00:00.000Z",
  });
});

test("counts down by one per take", async () => {
  const { core } = setup();
  for (let i = 1; i <= 5; i++) {
    const r = await core.take("203.0.113." + i, limits(10));
    assert.equal(r.ok, true);
    assert.equal(r.remaining, 10 - i);
  }
  const s = core.status(limits(10));
  assert.equal(s.used, 5);
  assert.equal(s.remaining, 5);
  assert.equal(s.open, true);
});

test("closes at the limit and never goes negative", async () => {
  const { core } = setup();
  for (let i = 0; i < 3; i++) assert.equal((await core.take("198.51.100." + i, limits(3))).ok, true);
  for (let i = 0; i < 10; i++) {
    const r = await core.take("198.51.100." + (50 + i), limits(3));
    assert.equal(r.ok, false);
    assert.equal(r.reason, "closed");
    assert.equal(r.remaining, 0);
    assert.equal(r.resetsAt, "2026-01-16T00:00:00.000Z");
  }
  const s = core.status(limits(3));
  assert.equal(s.used, 3);
  assert.equal(s.remaining, 0);
  assert.equal(s.open, false);
});

test("a limit lowered below what is already used reports 0 remaining, not a negative number", async () => {
  const { core } = setup();
  for (let i = 0; i < 5; i++) await core.take("198.51.100." + i, limits(10));
  const s = core.status(limits(2));
  assert.equal(s.remaining, 0);
  assert.equal(s.open, false);
  assert.equal((await core.take("198.51.100.99", limits(2))).reason, "closed");
});

test("visitor limit is enforced per visitor and does not spend the site budget when refused", async () => {
  const { core } = setup();
  for (let i = 0; i < 6; i++) assert.equal((await core.take("203.0.113.7", limits(150, 6))).ok, true);
  const refused = await core.take("203.0.113.7", limits(150, 6));
  assert.equal(refused.ok, false);
  assert.equal(refused.reason, "visitor_limit");
  assert.equal(refused.resetsAt, "2026-01-16T00:00:00.000Z");
  assert.equal(core.status(limits(150)).used, 6);
  // Another visitor is unaffected.
  assert.equal((await core.take("203.0.113.8", limits(150, 6))).ok, true);
});

test("callers with no IP share the one fixed key 'unknown'", async () => {
  const { core, storage } = setup();
  assert.equal((await core.take(null, limits(150, 2))).ok, true);
  assert.equal((await core.take(undefined, limits(150, 2))).ok, true);
  assert.equal((await core.take("", limits(150, 2))).reason, "visitor_limit");
  assert.equal(storage.visitors.get(UNKNOWN_VISITOR), 2);
  // An absurdly long "IP" is not hashed; it falls into the same shared allowance.
  assert.equal((await core.take("9".repeat(500), limits(150, 2))).reason, "visitor_limit");
});

test("day rollover resets the count, deletes visitor rows and changes the salt", async () => {
  const { core, storage, clock } = setup();
  for (let i = 0; i < 3; i++) await core.take("203.0.113.7", limits(3, 3));
  assert.equal(core.status(limits(3)).open, false);
  const oldSalt = storage.meta.salt;
  assert.match(oldSalt, /^[0-9a-f]{32}$/);
  assert.equal(storage.visitors.size, 1);

  clock.ms = DAY2;
  const s = core.status(limits(3));
  assert.equal(s.day, "2026-01-16");
  assert.equal(s.used, 0);
  assert.equal(s.remaining, 3);
  assert.equal(s.open, true);
  assert.equal(s.resetsAt, "2026-01-17T00:00:00.000Z");
  assert.equal(storage.visitors.size, 0);
  assert.notEqual(storage.meta.salt, oldSalt);
  assert.match(storage.meta.salt, /^[0-9a-f]{32}$/);
  // The same visitor has a fresh allowance.
  assert.equal((await core.take("203.0.113.7", limits(3, 3))).ok, true);
});

test("rollover also happens when the first call of the new day is take()", async () => {
  const { core, storage, clock } = setup();
  await core.take("203.0.113.7", limits(1, 1));
  clock.ms = DAY2;
  const r = await core.take("203.0.113.7", limits(1, 1));
  assert.equal(r.ok, true);
  assert.equal(storage.meta.day, "2026-01-16");
  assert.equal(storage.meta.used, 1);
});

test("a day change while the visitor hash is being computed is handled (no stale-salt row)", async () => {
  const clock = { ms: DAY1 };
  const storage = new MemoryBudgetStorage();
  let first = true;
  const slowSubtle = {
    async digest(alg, data) {
      if (first) {
        first = false;
        clock.ms = DAY2; // midnight passes during the first hash
      }
      return crypto.subtle.digest(alg, data);
    },
  };
  const core = new BudgetCore(storage, { now: () => clock.ms, subtle: slowSubtle });
  const r = await core.take("203.0.113.7", limits(5, 5));
  assert.equal(r.ok, true);
  assert.equal(storage.meta.day, "2026-01-16");
  assert.equal(storage.meta.used, 1);
  const expected = await visitorHash(storage.meta.salt, "203.0.113.7");
  assert.deepEqual([...storage.visitors.keys()], [expected]);
});

test("the raw IP never appears in storage; the key is a 32-char hex hash of salt:ip", async () => {
  const { core, storage } = setup();
  const ips = ["203.0.113.77", "2001:db8:85a3::8a2e:370:7334"];
  for (const ip of ips) await core.take(ip, limits(150, 6));
  const dump = JSON.stringify({ meta: storage.meta, visitors: [...storage.visitors.entries()] });
  for (const ip of ips) assert.equal(dump.includes(ip), false);
  for (const key of storage.visitors.keys()) assert.match(key, /^[0-9a-f]{32}$/);
  const expected = await visitorHash(storage.meta.salt, ips[0]);
  assert.equal(storage.visitors.get(expected), 1);
  assert.equal(expected.length, 32);
});

test("storage error -> fail closed: status and take throw, and nothing is half-written", async () => {
  const failing = {
    transaction(fn) {
      return fn();
    },
    getMeta() {
      throw new Error("disk gone");
    },
    setMeta() {},
    getVisitor() {
      return 0;
    },
    setVisitor() {},
    clearVisitors() {},
  };
  const core = new BudgetCore(failing, { now: () => DAY1 });
  assert.throws(() => core.status(limits(150)));
  await assert.rejects(core.take("203.0.113.7", limits(150, 6)));

  // A write that fails halfway must not leave the site count incremented.
  const { core: core2, storage } = setup();
  await core2.take("203.0.113.1", limits(150, 6));
  storage.setVisitor = () => {
    throw new Error("write failed");
  };
  await assert.rejects(core2.take("203.0.113.2", limits(150, 6)));
  assert.equal(storage.meta.used, 1);
  assert.equal(storage.visitors.size, 1);
});

test("corrupt stored state -> fail closed (throws instead of guessing)", async () => {
  for (const bad of [
    { day: "2026-01-15", used: -1, salt: "a".repeat(32) },
    { day: "2026-01-15", used: "3", salt: "a".repeat(32) },
    { day: "2026-01-15", used: 1.5, salt: "a".repeat(32) },
    { day: "2026-01-15", used: 0, salt: "" },
    { day: 20260115, used: 0, salt: "a".repeat(32) },
  ]) {
    const { core, storage } = setup();
    storage.meta = bad;
    assert.throws(() => core.status(limits(150)), JSON.stringify(bad));
    await assert.rejects(core.take("203.0.113.7", limits(150, 6)));
  }
  const { core, storage } = setup();
  await core.take("203.0.113.7", limits(150, 6));
  const key = [...storage.visitors.keys()][0];
  storage.visitors.set(key, "many");
  await assert.rejects(core.take("203.0.113.7", limits(150, 6)));
});

test("limits are taken from each call and clamped to 1..100000; a non-number limit throws", async () => {
  const { core } = setup();
  assert.equal(core.status(limits(0)).limit, 1);
  assert.equal(core.status(limits(5_000_000)).limit, 100000);
  assert.throws(() => core.status({ dailyLimit: "150" }));
  assert.throws(() => core.status(undefined));
  await assert.rejects(core.take("203.0.113.7", { dailyLimit: 150 }));
  await assert.rejects(core.take("203.0.113.7", { dailyLimit: NaN, visitorLimit: 6 }));
  // visitor limit 0 clamps to 1
  assert.equal((await core.take("203.0.113.7", limits(150, 0))).ok, true);
  assert.equal((await core.take("203.0.113.7", limits(150, 0))).reason, "visitor_limit");
});

test("concurrency: 500 takes issued together with limit 100 yield exactly 100 successes", async () => {
  const { core, storage } = setup();
  const calls = [];
  for (let i = 0; i < 500; i++) calls.push(core.take("10.0." + (i >> 8) + "." + (i & 255), limits(100)));
  const results = await Promise.all(calls);
  const ok = results.filter((r) => r.ok);
  assert.equal(ok.length, 100);
  assert.equal(results.filter((r) => !r.ok && r.reason === "closed").length, 400);
  assert.equal(storage.meta.used, 100);
  // Each success saw a distinct remaining value from 99 down to 0.
  assert.deepEqual(
    ok.map((r) => r.remaining).sort((a, b) => a - b),
    Array.from({ length: 100 }, (_, i) => i)
  );
  assert.equal(core.status(limits(100)).remaining, 0);
});

test("concurrency: 50 takes together from one visitor with visitor limit 6 yield exactly 6 successes", async () => {
  const { core, storage } = setup();
  const results = await Promise.all(Array.from({ length: 50 }, () => core.take("203.0.113.7", limits(150, 6))));
  assert.equal(results.filter((r) => r.ok).length, 6);
  assert.equal(results.filter((r) => r.reason === "visitor_limit").length, 44);
  assert.equal(storage.meta.used, 6);
});

test("closeForToday sets used = limit for the current day only, and never lowers the count", async () => {
  const { core, storage, clock } = setup();
  await core.take("203.0.113.7", limits(30, 4));
  const salt = storage.meta.salt;
  const closed = core.closeForToday(limits(30));
  assert.deepEqual(closed, {
    day: "2026-01-15",
    used: 30,
    limit: 30,
    remaining: 0,
    open: false,
    resetsAt: "2026-01-16T00:00:00.000Z",
  });
  assert.equal(storage.meta.used, 30);
  assert.equal(storage.meta.salt, salt);
  assert.equal(storage.visitors.size, 1);
  assert.equal(core.status(limits(30)).open, false);
  const refused = await core.take("198.51.100.1", limits(30, 4));
  assert.equal(refused.ok, false);
  assert.equal(refused.reason, "closed");
  // Calling it again, or with a smaller limit, never lowers the count.
  core.closeForToday(limits(10));
  assert.equal(storage.meta.used, 30);
  // The next UTC day opens as usual.
  clock.ms = DAY2;
  const next = core.status(limits(30));
  assert.equal(next.used, 0);
  assert.equal(next.open, true);
  assert.equal((await core.take("198.51.100.1", limits(30, 4))).ok, true);
});

test("closeForToday on a brand-new day starts the day and closes it; storage errors throw", () => {
  const { core, storage } = setup();
  const closed = core.closeForToday(limits(30));
  assert.equal(closed.remaining, 0);
  assert.equal(storage.meta.day, "2026-01-15");
  assert.throws(() => core.closeForToday({ dailyLimit: "30" }));
  storage.setMeta = () => {
    throw new Error("write failed");
  };
  const fresh = new BudgetCore(storage, { now: () => DAY2 });
  assert.throws(() => fresh.closeForToday(limits(30)));
});
