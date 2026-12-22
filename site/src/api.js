// The HTTP layer: routing, the two API endpoints, static pass-through and the
// security headers. Everything it touches is injected through `deps`, so the
// whole request path runs in Node tests with fakes:
//
//   deps = {
//     config,        // from readConfig(env)
//     ai,            // { run(model, options) }                      (env.AI)
//     budget,        // { status(limits), take(ip, limits), closeForToday(limits) }  (makeBudgetClient)
//     fetchImpl,     // fetch, used only for the Turnstile check
//     assets,        // { fetch(request) }                           (env.ASSETS)
//     systemPrompt,  // string, built once from SKILL.md
//     shingleSet,    // Set, built once from systemPrompt (leak guard)
//   }
//
// Nothing in this file logs. Request bodies, prompts, answers, model output and
// IP addresses are never written to any log.

import { verifyTurnstile } from "./turnstile.js";
import { buildMessages, extractModelText, parseModelOutput, outputLeaksInstructions, sanitizeVisitorText } from "./prompt.js";

export const MAX_BODY_BYTES = 16 * 1024;
const MAX_TOKEN_CHARS = 2048;
const MAX_QUESTIONS = 3;
const MAX_QUESTION_CHARS = 300;
const ALLOWED_FIELDS = new Set(["prompt", "turnstileToken", "answers", "questions"]);
// A model error whose text matches this means the provider's own allowance has
// run out. The site then closes itself for the day (spec amendment 2).
// "capacity", a bare "429" and "rate limit" are deliberately NOT in the
// pattern: Workers AI can answer that way when a model is briefly busy or a
// short per-minute limit is hit, and a brief signal like that must not close
// the site until the next reset (lead decisions, 22 Dec 2026).
export const EXHAUSTED_RE = /(neuron|allocation|quota|daily limit)/i;

// The model call is abandoned after this long. The use stays spent.
export const MODEL_TIMEOUT_MS = 60000;
// How long one Worker instance may reuse a /api/status answer.
export const STATUS_CACHE_MS = 5000;

function errorText(err) {
  try {
    if (err !== null && typeof err === "object") return String(err.name ?? "") + " " + String(err.message ?? "");
    return String(err);
  } catch {
    return "";
  }
}

export const SECURITY_HEADERS = Object.freeze({
  "content-security-policy":
    "default-src 'none'; script-src 'self' https://challenges.cloudflare.com; frame-src https://challenges.cloudflare.com; style-src 'self'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
  "strict-transport-security": "max-age=31536000; includeSubDomains",
  "x-content-type-options": "nosniff",
  "referrer-policy": "no-referrer",
  "permissions-policy": "camera=(), microphone=(), geolocation=(), interest-cohort=()",
  "cross-origin-opener-policy": "same-origin",
});

// Returns a copy of the response with the full security header set applied.
export function withSecurityHeaders(response) {
  const headers = new Headers(response.headers);
  for (const [name, value] of Object.entries(SECURITY_HEADERS)) headers.set(name, value);
  return new Response(response.body, { status: response.status, statusText: response.statusText, headers });
}

function json(status, body, extraHeaders) {
  const headers = new Headers({ "content-type": "application/json; charset=utf-8", "cache-control": "no-store" });
  if (extraHeaders) for (const [name, value] of Object.entries(extraHeaders)) headers.set(name, value);
  return new Response(JSON.stringify(body), { status, headers });
}

const badRequest = () => json(400, { error: "bad_request" });

function limitsOf(config) {
  return { dailyLimit: config.dailyLimit, visitorLimit: config.visitorLimit };
}

// ---------------------------------------------------------------------------
// Short in-memory cache for the budget status
// ---------------------------------------------------------------------------
// Every /api/status would otherwise be one Durable Object request, and that
// endpoint needs no human check, so a flood of page loads could use up the free
// Durable Object allowance. One Worker instance therefore reuses a status
// answer for a few seconds. take() and closeForToday() always go to the
// Durable Object and throw the cached answer away, so the cache only ever
// affects the number shown on the page, never whether a use is allowed.

export function createStatusCache() {
  return { value: null, at: 0, limit: null, generation: 0 };
}

export function withStatusCache(budget, cache, { ttlMs = STATUS_CACHE_MS, now = Date.now } = {}) {
  if (!budget || !cache) return budget;
  const drop = () => {
    cache.value = null;
    cache.generation++;
  };
  const through = async (call) => {
    drop();
    try {
      return await call();
    } finally {
      drop();
    }
  };
  return {
    async status(limits) {
      const t = now();
      const hit = cache.value;
      if (
        hit !== null &&
        cache.limit === limits.dailyLimit &&
        t >= cache.at &&
        t - cache.at < ttlMs &&
        t < Date.parse(hit.resetsAt) // never reuse an answer across the daily reset
      ) {
        return { ...hit };
      }
      const generation = cache.generation;
      const fresh = await budget.status(limits);
      // Failures throw and are never cached. An answer that was already in
      // flight when a take happened is not stored either.
      if (
        generation === cache.generation &&
        fresh !== null &&
        typeof fresh === "object" &&
        Number.isInteger(fresh.remaining) &&
        typeof fresh.resetsAt === "string"
      ) {
        cache.value = { ...fresh };
        cache.at = t;
        cache.limit = limits.dailyLimit;
      }
      return fresh;
    },
    take: (ip, limits) => through(() => budget.take(ip, limits)),
    closeForToday: (limits) => through(() => budget.closeForToday(limits)),
  };
}

// ---------------------------------------------------------------------------
// GET /api/status
// ---------------------------------------------------------------------------

export async function handleStatus(request, deps) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    return json(405, { error: "bad_request" }, { allow: "GET, HEAD" });
  }
  let status;
  try {
    status = await deps.budget.status(limitsOf(deps.config));
    if (
      status === null ||
      typeof status !== "object" ||
      !Number.isInteger(status.remaining) ||
      status.remaining < 0 ||
      !Number.isInteger(status.limit) ||
      typeof status.resetsAt !== "string"
    ) {
      throw new Error("budget_unavailable");
    }
  } catch {
    return json(503, { error: "unavailable" });
  }
  return json(200, {
    open: status.remaining > 0,
    remaining: status.remaining,
    limit: status.limit,
    resetsAt: status.resetsAt,
    sitekey: deps.config.sitekey,
    configured: deps.config.configured === true,
  });
}

// ---------------------------------------------------------------------------
// POST /api/improve
// ---------------------------------------------------------------------------

// Reads at most `maxBytes` of the body. Returns the text, or null when the body
// is larger than the cap or is not valid UTF-8.
async function readBodyCapped(request, maxBytes) {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks = [];
  let total = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > maxBytes) {
      try {
        await reader.cancel();
      } catch {
        // already closed
      }
      return null;
    }
    chunks.push(value);
  }
  const bytes = new Uint8Array(total);
  let offset = 0;
  for (const chunk of chunks) {
    bytes.set(chunk, offset);
    offset += chunk.byteLength;
  }
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

function isJsonContentType(request) {
  const header = request.headers.get("content-type");
  if (typeof header !== "string") return false;
  return header.split(";")[0].trim().toLowerCase() === "application/json";
}

// True when an Origin header is present and names a different host. A second
// layer only: the human check and the budget are the real controls.
function isCrossOrigin(request) {
  const origin = request.headers.get("origin");
  if (origin === null) return false;
  try {
    return new URL(origin).host !== new URL(request.url).host;
  } catch {
    return true; // "null" or anything unparseable
  }
}

// Checks the JSON shape. Returns the validated fields, or null.
function validateBody(body, config) {
  if (body === null || typeof body !== "object" || Array.isArray(body)) return null;
  for (const key of Object.keys(body)) {
    if (!ALLOWED_FIELDS.has(key)) return null;
  }
  const { prompt, turnstileToken, answers, questions } = body;

  if (typeof prompt !== "string") return null;
  const trimmed = prompt.trim();
  if (trimmed.length < 1 || trimmed.length > config.maxPromptChars) return null;
  // What will actually be sent must also be non-empty (a prompt made only of
  // control characters is empty once sanitised).
  if (sanitizeVisitorText(prompt).trim().length < 1) return null;

  if (typeof turnstileToken !== "string") return null;
  if (turnstileToken.length < 1 || turnstileToken.length > MAX_TOKEN_CHARS) return null;

  if (answers !== undefined) {
    if (typeof answers !== "string" || answers.length > config.maxAnswersChars) return null;
  }

  if (questions !== undefined) {
    if (!Array.isArray(questions) || questions.length > MAX_QUESTIONS) return null;
    for (const q of questions) {
      if (typeof q !== "string" || q.length > MAX_QUESTION_CHARS) return null;
    }
  }

  return { prompt, turnstileToken, answers, questions };
}

export async function handleImprove(request, deps) {
  const { config } = deps;

  // 1. Method, origin, content type, size, JSON shape. Cheapest first.
  if (request.method !== "POST") return json(405, { error: "bad_request" }, { allow: "POST" });
  if (isCrossOrigin(request)) return json(403, { error: "forbidden" });
  if (!isJsonContentType(request)) return badRequest();
  const declared = request.headers.get("content-length");
  if (declared !== null) {
    if (!/^\d{1,10}$/.test(declared.trim()) || Number(declared.trim()) > MAX_BODY_BYTES) return badRequest();
  }
  let text;
  try {
    text = await readBodyCapped(request, MAX_BODY_BYTES);
  } catch {
    return badRequest();
  }
  if (text === null) return badRequest();
  let body;
  try {
    body = JSON.parse(text);
  } catch {
    return badRequest();
  }
  const input = validateBody(body, config);
  if (input === null) return badRequest();
  const finalTurn = typeof input.answers === "string";

  // 2. Configured? The human check needs both keys; the model call needs the
  //    system prompt and the leak guard needs its shingle set. Missing any of
  //    them means the site is not ready, and it refuses.
  if (
    config.configured !== true ||
    typeof config.turnstileSecret !== "string" ||
    config.turnstileSecret === "" ||
    typeof deps.systemPrompt !== "string" ||
    deps.systemPrompt === "" ||
    !(deps.shingleSet instanceof Set) ||
    deps.shingleSet.size === 0 ||
    !deps.ai ||
    !deps.budget
  ) {
    return json(503, { error: "not_configured" });
  }

  // Built before the human check so a failure here cannot cost a use.
  let messages;
  try {
    messages = buildMessages({
      systemPrompt: deps.systemPrompt,
      prompt: input.prompt,
      answers: input.answers,
      questions: input.questions,
    });
  } catch {
    return badRequest();
  }

  // 3. Human check, with the visitor IP.
  const ipHeader = request.headers.get("cf-connecting-ip");
  const ip = typeof ipHeader === "string" && ipHeader.trim() !== "" ? ipHeader.trim() : null;
  let human = false;
  try {
    const host = new URL(request.url).hostname;
    human = (await verifyTurnstile(input.turnstileToken, ip, config.turnstileSecret, deps.fetchImpl, host)) === true;
  } catch {
    human = false;
  }
  if (!human) return json(403, { error: "human_check_failed" });

  // 4. Budget: one atomic take. From here the use is spent and never refunded.
  let taken;
  try {
    taken = await deps.budget.take(ip, limitsOf(config));
  } catch {
    return json(503, { error: "unavailable" });
  }
  if (taken === null || typeof taken !== "object") return json(503, { error: "unavailable" });
  if (taken.ok !== true) {
    const resetsAt = typeof taken.resetsAt === "string" ? taken.resetsAt : undefined;
    if (taken.reason === "closed") return json(503, { error: "closed", resetsAt });
    if (taken.reason === "visitor_limit") return json(429, { error: "visitor_limit", resetsAt });
    return json(503, { error: "unavailable" });
  }
  if (!Number.isInteger(taken.remaining) || taken.remaining < 0) return json(503, { error: "unavailable" });
  const remaining = taken.remaining;

  // 5. Model call. Exactly two messages: system and user. Extra parameters from
  //    config are merged after the three fixed ones and can never replace the
  //    messages.
  const extra = config.extraParams !== null && typeof config.extraParams === "object" ? config.extraParams : {};
  const modelInput = { messages, max_tokens: config.maxOutputTokens, temperature: 0.3, ...extra };
  modelInput.messages = messages;
  //    The call is raced against a timer so a hung model cannot hold the
  //    request open; on timeout the answer is model_error and the use stays spent.
  const timeoutMs =
    Number.isInteger(deps.modelTimeoutMs) && deps.modelTimeoutMs > 0 ? deps.modelTimeoutMs : MODEL_TIMEOUT_MS;
  let result;
  let timer;
  let timedOut = false;
  try {
    const timeout = new Promise((_, reject) => {
      timer = setTimeout(() => {
        timedOut = true;
        reject(new Error("model_timeout"));
      }, timeoutMs);
    });
    result = await Promise.race([Promise.resolve().then(() => deps.ai.run(config.model, modelInput)), timeout]);
  } catch (err) {
    // If the provider says its allowance is used up, close the site for today
    // so the page shows "closed" instead of failing visitor after visitor.
    // The error text is only tested against a pattern; it is never logged or returned.
    //
    // Only an error thrown by the model call itself can get here, and a timeout
    // of our own never counts. As a further guard, if the visitor's own text
    // contains any of the trigger words, the site is NOT closed on this
    // request: should the provider ever echo part of the input in its error
    // text, a visitor could otherwise write "quota" in a prompt and shut the
    // site for the day. A real outage will still close the site on the next
    // ordinary request.
    const visitorText = [input.prompt, input.answers ?? "", ...(input.questions ?? [])].join("\n");
    if (!timedOut && !EXHAUSTED_RE.test(visitorText) && EXHAUSTED_RE.test(errorText(err))) {
      try {
        await deps.budget.closeForToday(limitsOf(config));
        return json(502, { error: "model_error", remaining: 0 });
      } catch {
        // Could not close; the use is still spent and the error still reported.
      }
    }
    return json(502, { error: "model_error", remaining });
  } finally {
    clearTimeout(timer);
  }

  // 6. Parse, validate, and check for leaked instructions. On any failure the
  //    visitor gets no part of the reply.
  const badOutput = () => json(502, { error: "bad_model_output", remaining });
  let parsed;
  try {
    const raw = extractModelText(result);
    if (raw === null) return badOutput();
    parsed = parseModelOutput(raw, { finalTurn });
    if (parsed.ok !== true) return badOutput();
    if (outputLeaksInstructions(parsed, deps.shingleSet)) return badOutput();
  } catch {
    return badOutput();
  }

  // 7. Success.
  if (parsed.mode === "questions") {
    return json(200, { mode: "questions", questions: parsed.questions, remaining });
  }
  return json(200, { mode: "result", prompt: parsed.prompt, notes: parsed.notes, remaining });
}

// ---------------------------------------------------------------------------
// Router
// ---------------------------------------------------------------------------

async function route(request, deps) {
  const path = new URL(request.url).pathname;
  if (path === "/api/status") return handleStatus(request, deps);
  if (path === "/api/improve") return handleImprove(request, deps);
  if (path === "/api" || path.startsWith("/api/")) return json(404, { error: "not_found" });

  // Everything else is a static file. Only GET and HEAD.
  if (request.method !== "GET" && request.method !== "HEAD") {
    return json(405, { error: "bad_request" }, { allow: "GET, HEAD" });
  }
  return deps.assets.fetch(request);
}

// The single entry point. Every response, including static files and errors,
// leaves through withSecurityHeaders. An unexpected error is a plain refusal.
export async function handleRequest(request, deps) {
  let response;
  try {
    response = await route(request, deps);
    return withSecurityHeaders(response);
  } catch {
    return withSecurityHeaders(json(500, { error: "unavailable" }));
  }
}
