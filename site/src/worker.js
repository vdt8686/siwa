// Worker entry point. This is the only file that touches Cloudflare-specific
// things (the env bindings and the .md text import). It wires the real
// dependencies into handleRequest (site/src/api.js), which does the routing,
// adds the security headers to every response and passes everything that is
// not an API call to the static assets.

import skillText from "../../siwa/SKILL.md";
import { readConfig } from "./config.js";
import { buildSystemPrompt, buildShingleSet } from "./prompt.js";
import { handleRequest, withSecurityHeaders, createStatusCache, withStatusCache } from "./api.js";
import { Budget, makeBudgetClient } from "./budget-do.js";

// Built once per isolate. If the skill text is missing these stay empty and
// /api/improve answers "not_configured" (fail closed) instead of calling the
// model without its instructions or without the leak guard.
let SYSTEM_PROMPT = "";
let SHINGLES = new Set();
try {
  SYSTEM_PROMPT = buildSystemPrompt(skillText);
  SHINGLES = buildShingleSet(SYSTEM_PROMPT);
} catch {
  SYSTEM_PROMPT = "";
  SHINGLES = new Set();
}

// One per Worker instance: lets /api/status be answered for a few seconds
// without another Durable Object request (see withStatusCache in api.js).
const STATUS_CACHE = createStatusCache();

export { Budget };

export default {
  async fetch(request, env) {
    try {
      return await handleRequest(request, {
        config: readConfig(env),
        ai: env.AI,
        budget: withStatusCache(makeBudgetClient(env.BUDGET), STATUS_CACHE),
        fetchImpl: (input, init) => fetch(input, init),
        assets: env.ASSETS,
        systemPrompt: SYSTEM_PROMPT,
        shingleSet: SHINGLES,
      });
    } catch {
      // handleRequest already catches its own errors; this covers the wiring above.
      return withSecurityHeaders(
        new Response('{"error":"unavailable"}', {
          status: 500,
          headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" },
        })
      );
    }
  },
};
