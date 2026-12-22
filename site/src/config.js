// Reads and validates the Worker's environment. Every value arrives as a string
// (wrangler vars) and may be missing or wrong, so each one is checked and falls
// back to a safe default. Nothing here is logged.

export const DEFAULTS = Object.freeze({
  MODEL: "@cf/qwen/qwen3.8-27b",
  DAILY_LIMIT: 30,
  VISITOR_LIMIT: 4,
  MAX_PROMPT_CHARS: 4000,
  MAX_ANSWERS_CHARS: 2000,
  MAX_OUTPUT_TOKENS: 1500,
});

// Upper bounds a mistyped var cannot exceed. The prompt and answers bounds keep
// a valid request inside the 16 KB body cap; the token bound caps model spend.
const BOUNDS = Object.freeze({
  DAILY_LIMIT: [1, 100000],
  VISITOR_LIMIT: [1, 100000],
  MAX_PROMPT_CHARS: [1, 8000],
  MAX_ANSWERS_CHARS: [1, 4000],
  MAX_OUTPUT_TOKENS: [16, 4000],
});

function readInt(env, name) {
  const raw = env ? env[name] : undefined;
  const text = typeof raw === "number" ? String(raw) : raw;
  if (typeof text !== "string" || !/^\d{1,7}$/.test(text.trim())) return DEFAULTS[name];
  const n = Number(text.trim());
  const [min, max] = BOUNDS[name];
  if (!Number.isInteger(n) || n < min || n > max) return DEFAULTS[name];
  return n;
}

function readModel(env) {
  const raw = env ? env.MODEL : undefined;
  if (typeof raw !== "string") return DEFAULTS.MODEL;
  const text = raw.trim();
  // Workers AI ids look like "@cf/vendor/model-name".
  if (!/^@[a-z0-9-]{1,20}\/[A-Za-z0-9._-]{1,60}\/[A-Za-z0-9._-]{1,100}$/.test(text)) return DEFAULTS.MODEL;
  return text;
}

function readSitekey(env) {
  const raw = env ? env.TURNSTILE_SITEKEY : undefined;
  if (typeof raw !== "string") return "";
  const text = raw.trim();
  // A site key is public, but it is echoed to the page, so only a plain token is accepted.
  return /^[A-Za-z0-9_-]{1,100}$/.test(text) ? text : "";
}

function readSecret(env) {
  const raw = env ? env.TURNSTILE_SECRET : undefined;
  if (typeof raw !== "string") return "";
  const text = raw.trim();
  return text.length > 0 && text.length <= 512 ? text : "";
}

// EXTRA_PARAMS_JSON: a JSON object of extra model parameters (for example to
// switch the model's thinking off), merged into the model call. Invalid JSON or
// anything that is not a plain object is ignored. Keys that would change WHAT
// is sent to the model or the shape of its reply are dropped, so this setting
// can tune the call but cannot replace the messages.
const EXTRA_PARAMS_BLOCKED = new Set(["messages", "prompt", "stream", "tools", "functions", "raw", "__proto__", "constructor", "prototype"]);
const EXTRA_PARAMS_MAX_CHARS = 2000;

function readExtraParams(env) {
  const raw = env ? env.EXTRA_PARAMS_JSON : undefined;
  if (typeof raw !== "string" || raw.length > EXTRA_PARAMS_MAX_CHARS) return Object.freeze({});
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    return Object.freeze({});
  }
  if (parsed === null || typeof parsed !== "object" || Array.isArray(parsed)) return Object.freeze({});
  const out = {};
  for (const key of Object.keys(parsed)) {
    if (!EXTRA_PARAMS_BLOCKED.has(key)) out[key] = parsed[key];
  }
  return Object.freeze(out);
}

export function readConfig(env) {
  const sitekey = readSitekey(env);
  const turnstileSecret = readSecret(env);
  return Object.freeze({
    model: readModel(env),
    dailyLimit: readInt(env, "DAILY_LIMIT"),
    visitorLimit: readInt(env, "VISITOR_LIMIT"),
    maxPromptChars: readInt(env, "MAX_PROMPT_CHARS"),
    maxAnswersChars: readInt(env, "MAX_ANSWERS_CHARS"),
    maxOutputTokens: readInt(env, "MAX_OUTPUT_TOKENS"),
    extraParams: readExtraParams(env),
    sitekey,
    turnstileSecret,
    // The site only opens when both halves of the human check are present.
    configured: sitekey !== "" && turnstileSecret !== "",
  });
}
