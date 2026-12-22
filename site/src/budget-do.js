// Durable Object `Budget`: wraps BudgetCore with the object's SQLite storage.
// One instance, named "global", holds the whole site's counter.
//
// The object is reachable only through the Worker's BUDGET binding (it has no
// public route). The Worker talks to it with three internal POSTs: /status,
// /take and /close. It receives the visitor IP in memory to hash it; the IP is never
// written to storage and nothing here is logged.

import { BudgetCore } from "./budget.js";

export const BUDGET_INSTANCE_NAME = "global";
const INTERNAL_ORIGIN = "https://budget.internal";

// Adapts ctx.storage.sql to the synchronous storage interface BudgetCore expects.
export class SqlBudgetStorage {
  #ctx;
  #sql;

  constructor(ctx) {
    this.#ctx = ctx;
    this.#sql = ctx.storage.sql;
    this.#sql.exec(
      "CREATE TABLE IF NOT EXISTS meta (id INTEGER PRIMARY KEY CHECK (id = 1), day TEXT NOT NULL, used INTEGER NOT NULL, salt TEXT NOT NULL)"
    );
    this.#sql.exec("CREATE TABLE IF NOT EXISTS visitors (hash TEXT PRIMARY KEY, count INTEGER NOT NULL)");
  }

  transaction(fn) {
    return this.#ctx.storage.transactionSync(fn);
  }

  getMeta() {
    const rows = this.#sql.exec("SELECT day, used, salt FROM meta WHERE id = 1").toArray();
    if (rows.length === 0) return null;
    return { day: rows[0].day, used: rows[0].used, salt: rows[0].salt };
  }

  setMeta(meta) {
    this.#sql.exec(
      "INSERT INTO meta (id, day, used, salt) VALUES (1, ?, ?, ?) " +
        "ON CONFLICT (id) DO UPDATE SET day = excluded.day, used = excluded.used, salt = excluded.salt",
      meta.day,
      meta.used,
      meta.salt
    );
  }

  getVisitor(hash) {
    const rows = this.#sql.exec("SELECT count FROM visitors WHERE hash = ?", hash).toArray();
    return rows.length === 0 ? 0 : rows[0].count;
  }

  setVisitor(hash, count) {
    this.#sql.exec(
      "INSERT INTO visitors (hash, count) VALUES (?, ?) ON CONFLICT (hash) DO UPDATE SET count = excluded.count",
      hash,
      count
    );
  }

  clearVisitors() {
    this.#sql.exec("DELETE FROM visitors");
  }
}

function reply(status, body) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
  });
}

export class Budget {
  #core;

  constructor(ctx, _env) {
    this.#core = new BudgetCore(new SqlBudgetStorage(ctx));
  }

  async fetch(request) {
    try {
      if (request.method !== "POST") return reply(405, { error: "bad_request" });
      const path = new URL(request.url).pathname;
      const body = await request.json();
      if (body === null || typeof body !== "object") return reply(400, { error: "bad_request" });
      if (path === "/status") {
        return reply(200, this.#core.status({ dailyLimit: body.dailyLimit }));
      }
      if (path === "/close") {
        return reply(200, this.#core.closeForToday({ dailyLimit: body.dailyLimit }));
      }
      if (path === "/take") {
        const result = await this.#core.take(body.ip, {
          dailyLimit: body.dailyLimit,
          visitorLimit: body.visitorLimit,
        });
        return reply(200, result);
      }
      return reply(404, { error: "bad_request" });
    } catch {
      // Storage failure or corrupt state. The Worker turns this into "unavailable".
      return reply(500, { error: "unavailable" });
    }
  }
}

// What api.js uses. Every method throws on any failure, so the caller refuses
// the request instead of guessing.
export function makeBudgetClient(namespace) {
  async function call(path, payload) {
    if (!namespace) throw new Error("budget_unavailable");
    const stub = namespace.get(namespace.idFromName(BUDGET_INSTANCE_NAME));
    const res = await stub.fetch(INTERNAL_ORIGIN + path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error("budget_unavailable");
    const data = await res.json();
    if (data === null || typeof data !== "object") throw new Error("budget_unavailable");
    return data;
  }
  return {
    status: (limits) => call("/status", { dailyLimit: limits.dailyLimit }),
    closeForToday: (limits) => call("/close", { dailyLimit: limits.dailyLimit }),
    take: (ip, limits) =>
      call("/take", { ip: ip ?? null, dailyLimit: limits.dailyLimit, visitorLimit: limits.visitorLimit }),
  };
}
