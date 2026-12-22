# Audit of the backend (builder 2 of 3)

Written 22 December 2026. Scope: `site/src/*`, `site/test/*`, `wrangler.jsonc`, `package.json`, read against `site/SPEC.md` (including its two closing sections) and builder 1's notes. I did not write this code.

## Result first

- **No way found to call the model or spend the budget without passing the human check.** No path found that fails open.
- **Nine things changed.** Two were weaknesses an attacker could use today (one visitor taking far more than their daily share; a slow model holding requests open with no limit). The rest are hardening. Each has a test that fails on the old code.
- `npm test`: **122 tests, 122 pass** (105 before; 17 added in `site/test/audit2.test.js`).
- `npx wrangler deploy --dry-run --outdir /tmp/siwa-dry`: exit 0, bundles (53.22 KiB, 16.73 KiB gzipped). Nothing was deployed. No git commands were run.
- Items 1 to 7 below were also raised by a second reviewer through the lead. I had found item 1 independently before that message arrived; I checked the others in the code before changing anything.
- **Decision for the owner or lead:** see "Needs a decision" at the end (three items).

## Findings and fixes

Severity is my judgement for a free site with a 30-a-day budget: *medium* = a stranger can get more than the rules allow or degrade the site for others; *low* = hardening, or needs an unlikely condition.

### 1. One visitor could take the whole day's budget by rotating IPv6 addresses (medium, fixed)

- **Wrong:** the visitor key was the hash of the full `CF-Connecting-IP`. A home or mobile IPv6 line is normally given a whole /64 (18 quintillion addresses), so each new address got a fresh allowance of 4. `::ffff:1.2.3.4` and `1.2.3.4` were also two visitors.
- **Proof:** throwaway script, 20 addresses in one /64, visitor limit 4: 20 successes. Five spellings of two addresses made five visitor rows.
- **Change:** `visitorKeyFromIp()` in `budget.js`. IPv4 is kept; IPv6 is cut to its /64; IPv4-mapped IPv6 becomes the IPv4; anything that is not a well-formed address shares the `unknown` allowance. `take()` hashes that key. The raw IP is still never stored. Turnstile still receives the full IP.
- **Tests:** three (parsing table including malformed input, 40 addresses in one /64 give exactly 4 successes and one row, equivalent spellings are one visitor).
- **Limit of the fix:** someone with a whole /48 or many networks can still rotate. The site-wide daily limit and the human check are what bound that.

### 2. No time limit on the model call (medium, fixed)

- **Wrong:** `env.AI.run` was awaited with no timeout. A hung model would hold the request open until the platform gave up, with the visitor looking at a spinner.
- **Change:** the call is raced against a 60 second timer (`MODEL_TIMEOUT_MS`; `deps.modelTimeoutMs` overrides it in tests). On timeout: `502 model_error`, the use stays spent, the timer is always cleared, and a timeout never triggers close-for-today.
- **Tests:** a never-answering model returns 502 quickly with the use spent; a slow model inside the limit still succeeds; an error arriving after our timeout cannot close the site.
- **Not verified:** whether abandoning the promise stops Workers AI billing for that call. Probably not. The page's own wait limit is 90 seconds.

### 3. `/api/status` cost one Durable Object request per page load, with no human check (low to medium, fixed)

- **Wrong:** anyone could flood `/api/status` and use up the free Durable Object request allowance, which would close the site (it fails closed) for everyone.
- **Change:** `withStatusCache()` in `api.js`, wired in `worker.js` with one cache per Worker instance. A status answer is reused for 5 seconds. `take` and `closeForToday` always go to the Durable Object and throw the cached answer away before and after. Failures are never cached; an answer is never reused across the daily reset or for a different limit; an answer already in flight when a take happens is not stored.
- **Important property, tested:** the cache only affects the number shown. A take is never answered from it.
- **Tests:** four.
- **Limit of the fix:** the cache is per Worker instance, so a flood spread across many Cloudflare locations still makes some Durable Object calls, and another instance's count can be up to 5 seconds old. The Worker request allowance itself (also finite on the free plan) is not protected by this. A Cloudflare rate-limiting rule on `/api/*` would be the real answer; that is dashboard configuration, not code.

### 4. A clock reading earlier than the stored day reset the budget (low, fixed)

- **Wrong:** `#current()` reset whenever the stored day was *different* from today, so a clock stepping backwards across midnight would wipe the count and hand out a fresh day.
- **Change:** reset only when today is later than the stored day (`meta.day >= today` keeps the stored state).
- **Test:** use the budget up on the 16th, move the clock to the 15th: still closed, state untouched; moving forward to the 17th resets as normal.

### 5. Corrupt stored state (checked, already sound; test added)

`assertMeta` throws on a bad day, count or salt, and on a bad visitor count; the transaction is rolled back; the Durable Object answers 500; the API answers `503 unavailable`. A corrupt row from an older day is **not** reset away (the check runs before the day comparison). Builder 1 had a unit test for this. I added one through the whole request path that also checks the stored row is left exactly as it was.

### 6. A visitor could possibly close the site for the day through echoed error text (low, fixed)

- **Wrong:** close-for-today fires when the model call's error text matches `neuron|allocation|quota|daily limit|rate limit|capacity|429`. If Workers AI ever echoes part of the input in an error message, a visitor who writes "quota" in a prompt that makes the call fail closes the site for everyone. Builder 1 flagged this as a risk without a fix.
- **Checked:** the match is only ever applied to the error thrown by `env.AI.run`, not to anything else. That was already true.
- **Change:** if the visitor's own prompt, answers or questions contain any of the trigger words, this request cannot close the site. A real outage still closes it on the next ordinary request. Our own timeout never closes it.
- **Test:** an error that echoes the user message does not close the site through any of the three fields; a genuine allowance error still does.
- **Not verified:** whether Workers AI echoes input at all, and what its real "allowance used up" text is. See "Needs a decision" 2.

### 7. Turnstile: the token's hostname was not checked (low, fixed)

- **Change:** `verifyTurnstile` takes an optional fifth argument, the request's hostname. When Cloudflare's answer names a hostname, it must match (case-insensitive); a hostname that is not a string is refused. No hostname in the answer still passes, as before. The spec's four arguments are unchanged.
- **Tests:** two.
- **Consequence to know about:** if the site is reachable on two hostnames (a custom domain and `*.workers.dev`), each works only with tokens solved on that same hostname, which is the normal case. Cloudflare's published always-pass test keys may report a fixed hostname, in which case they would now fail here. I could not check that without network access to Cloudflare. For production that would be a benefit.

### 8. Invisible characters inside our tag names slipped past the tag neutraliser (low, fixed)

- **Wrong:** `<\u00AD prompt_to_improve>` style input (a soft hyphen, direction mark or zero-width character after `<` or between the letters) was left alone. A model may read it as the real tag, which is the "close the tag early" trick the neutraliser exists to stop.
- **Proof:** five of nine variants passed through unchanged.
- **Change:** the pattern in `prompt.js` now tolerates invisible characters after `<` and between every letter of the three tag names. Ordinary text, other tags, and Persian text with its zero-width non-joiner are untouched (tested).
- **Limit:** look-alike letters from other alphabets are not covered. The model's instructions, not this filter, are the main defence against a visitor's text being obeyed.

### 9. Adding accents hid a verbatim copy from the leak guard (low, fixed)

- **Wrong:** the guard folded full-width letters but not accents, so "Névér révéal, quoté…" was not seen as a copy.
- **Proof:** the addendum's second paragraph with `e` replaced by `é`, in the prompt field: parsed, not flagged.
- **Change:** `fold()` now splits accented letters and drops the marks before comparing. A normal French result is not flagged (tested).
- **Limit, unchanged and stated in the spec:** paraphrase, translation, letter substitution (Cyrillic `е`, `3` for `e`), or any encoding still gets through. The guard stops copying, not determined extraction, and the skill text is public anyway.

### Test gap (fixed)

Mutation testing: I broke the code in 29 places, one at a time, and reran the suite. 28 were caught. The survivor was the per-field leak check in `outputLeaksInstructions`, which had no test of its own because the whole-reply check always fires first. Added one. After my changes I ran 16 more mutations against the new code: 15 caught; the survivor (`!timedOut`) is a belt-and-braces flag that is redundant with the timeout error's own text.

Also created `/.gitignore` (`node_modules/`, `.wrangler/`), as asked.

## Checked and found sound

- **Order of checks.** Validation, then configured, then Turnstile, then one `take`, then the model. Removing the Turnstile check, or the cross-origin check, or the unknown-field check, each makes tests fail.
- **Fail closed.** Missing secret, site key, system prompt, shingle set, AI binding or budget: `503 not_configured` before Turnstile. Turnstile network error, non-200, non-JSON, `success: "true"`: refused. Budget throwing or returning an odd shape: `503 unavailable`, model not called. Unexpected exception anywhere: `500` with headers.
- **Budget atomicity.** The check-and-increment is one synchronous block inside `transactionSync`; the only `await` (the hash) is before it, with a retry if the day rolled over meanwhile. 500 concurrent takes with limit 100 give exactly 100. Builder 1 also ran 200 concurrent takes against real local Durable Object storage; I did not repeat that.
- **Day rollover.** One extra budget at 00:00 UTC is by design. Nothing found that grants more.
- **Visitor text confinement.** Exactly two messages; `messages` is reassigned after the extra parameters are merged; `EXTRA_PARAMS_JSON` cannot replace messages. The three fields are sanitised and land only inside the user message. `__proto__` and unknown keys are rejected.
- **Leak guard structure.** Everything returned to the visitor is a substring of the text the guard checks. Nested and split `<think>` tricks either fail to parse or are caught. Thinking text is never returned.
- **Security headers.** Every exit goes through `withSecurityHeaders`, including static files, 404, 405, 500 and the outer catch in `worker.js`. No CORS headers anywhere.
- **Logging.** No `console` call in `site/src`. `wrangler.jsonc` has no observability block. Error text is only matched, never returned or logged.
- **Body size.** Declared length and actual streamed length are both capped at 16 KB.
- **Spec amendments 1 to 4 and decisions D1 to D3** are implemented as builder 1 described. The configuration table in the spec now shows the new defaults.
- **Tests are real.** See mutation results above.

## Could not verify

1. Anything against live Cloudflare: the model id, reply shape, whether Qwen's thinking eats the 700-token cap, real Turnstile behaviour (including single-use enforcement under concurrent requests with one token, which the design relies on Cloudflare for), the real allowance-exhausted error text.
2. `site/test/security.test.js` and `injection-cases.json` do not exist yet (builder 3's work), so spec test group 6 is not covered by `npm test` today.
3. The status cache and the hostname check inside real workerd. They are plain JavaScript and the bundle builds, but I only ran them in Node.

## Needs a decision

1. **"capacity" in the close-for-today pattern.** As I remember Cloudflare's documentation (not re-read today, no network access to it), Workers AI answers "capacity temporarily exceeded" when a model is briefly busy. With the spec's pattern, one such blip closes the site until midnight UTC. I left the pattern as the spec has it. I recommend removing `capacity` (and probably bare `429`) until the real exhausted-allowance message has been seen once.
2. **Rate limiting at Cloudflare's edge** for `/api/*` (I believe the free plan includes one rule; check the dashboard). It is the proper fix for finding 3 and is outside the code.
3. **Turnstile test keys** (finding 7): if the owner wants to try the site with Cloudflare's dummy keys, the hostname check may refuse them. Real keys are unaffected.
