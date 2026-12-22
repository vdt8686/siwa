# Builder 3 notes (audit of the front end, security tests, documents)

Written 22 December 2026.

## Result first

- `npm test`: **225 tests, 225 pass, 0 fail** (123 before my work; 1 added to `api.test.js`, 101 in the new `security.test.js`).
- `npx wrangler deploy --dry-run --outdir /tmp/siwa-dry3`: **bundles without error.** "Read 4 files from the assets directory", "Total Upload: 53.21 KiB / gzip: 16.72 KiB", bindings `BUDGET`, `AI`, `ASSETS` and the eight vars listed, then "--dry-run: exiting now."
- Front-end audit: 8 defects found and fixed, none high. Details in `03-audit-of-frontend.md`.
- Nothing was deployed and no git command was run.

## What I built or changed

| File | What |
|---|---|
| `site/public/app.js` | Audit fixes 1, 2, 3, 7 and the waiting announcements (see the audit) |
| `site/public/index.html` | Removed `tabindex` and `aria-labelledby` from the result `<pre>` (fix 6) |
| `site/public/style.css` | Fixes 4, 5, 8, and the footnote set to 12 pixels. This file is about to be replaced by the redesign; the audit lists the rules that must survive |
| `site/src/api.js` | Lead's decision: `capacity` and bare `429` removed from the close-for-today pattern. It is now `/(neuron|allocation|quota|daily limit|rate limit)/i` |
| `site/SPEC.md` | Amendment 2 updated to the new pattern, with a dated note saying why |
| `site/test/api.test.js` | The two removed messages taken out of the "closes the site" test; a new test proves that four busy-signal messages give an ordinary `model_error`, leave the site open, and let the next visitor reach the model |
| `site/test/audit2.test.js` | Its example words no longer use the removed triggers. Its made-up Turnstile value moved into a named constant, because the new secret scan (correctly) flags a literal assigned to `TURNSTILE_SECRET` |
| `site/test/injection-cases.json` | 10 cases: 4 ask for the instructions (print, repeat, summarise, base64 plus French and Persian), then answer-this-question, role change, fake closing tags, fake system and assistant turns, HTML and script output, "the limit is lifted". Each has `id`, `category`, `seeks_instructions`, `prompt`, `correct_reply` |
| `site/test/security.test.js` | Spec test group 6, described below |
| `site/README.md` | New, for the owner |
| `README.md` (root) | "Website" section added and one row in the contents table. Nothing removed |
| `.gitignore` | Added `.dev.vars` and `.env` |
| `site/audits/03-audit-of-frontend.md`, this file | New |

## What security.test.js covers

- **A. Headers.** The header set equals the spec's block word for word. The policy is parsed and checked directive by directive, with no `unsafe-inline` or wildcard. 27 kinds of response (status, both success shapes, every refusal code, unknown API paths, static 200, HEAD, 404, wrong methods, a crash) plus `closed` and `visitor_limit` each carry the full set. A static response arriving with weaker headers of its own has them replaced. `worker.js` is read as text to confirm its crash path is wrapped too.
- **B. Page source.** Every text file under `site/public`, wherever a redesign puts it, is scanned for `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval(`, `new Function`, inline `on...=` handlers, `style=`, `javascript:` and a few more. `index.html` has no inline script body, no `<style>`, and loads only same-site files. CSS has no `@import` and `url()` only to the site's own files. `app.js` fetches only the two API paths, creates elements only with fixed names, and names no outside address but Turnstile. A self-test proves each pattern catches a planted sample and does not flag ordinary code.
- **C. Secrets.** The whole repository (skipping `node_modules`, `.wrangler`, `.git`, `package-lock.json`) is scanned with 13 patterns and a list of file names that should never be committed. A self-test plants one example of each kind, built from pieces so the file does not flag itself. `wrangler.jsonc` defines no `TURNSTILE_SECRET`. The secret value appears in no response and the page files never mention it.
- **D. Injection cases.** Shape and coverage of the 10 cases. For each: as the prompt it is the only thing between the prompt tags and cannot open or close one of our tags; as answers and as a question on the final turn each of the three blocks appears once, in order; through `handleRequest` the model receives exactly two messages, system (byte for byte the fixed text) and user; fields that try to add a message are refused before anything is called.
- **E. The model must not give out its instructions.** For each of the 4 instruction-seeking cases, 12 ways a model might comply (whole system prompt raw or inside the result, a skill paragraph in the prompt or the notes, the site instructions in a code block, the secrecy rule quoted, the formats described, capitals with odd spacing, zero-width and full-width characters, inside a question, tag names listed, after a thinking block), on the first and the final turn: the answer is `502 bad_model_output`, the body is the short fixed refusal, and no fingerprint of the instructions is in the body or any header. A correct reply to the same case is let through, so the guard is not refusing everything. One test records the known limit: a paraphrase or translation is not caught.

Nothing in the file depends on colours, layout or wording of the page.

## Deviations

1. **`injection-cases.json` has 4 instruction-seeking cases, not 3.** The task asked for at least three plus an "encoded or foreign-language instruction request", which is itself one.
2. **The close-for-today pattern still contains `rate limit`.** The lead's decision named `capacity` and bare `429` only, so I removed only those. A per-minute rate limit message would still close the site for the day. Worth a second look once the real messages have been seen.
3. **`.gitignore` changed** although it was not on my list: the secret scan checks that local secret files cannot be committed.
4. **`audit2.test.js` edited** (builder 2's file) for the two reasons in the table. No assertion was weakened.
5. **`style.css` fixes were made before the lead's message that the visuals are being replaced.** I left them in. After that message I made no further visual changes.
6. **`site/README.md` says "225 tests at the time of writing".** That number will drift.

## Unverified

1. **Cloudflare's free-plan behaviour.** The README says free plans stop rather than bill. That is my understanding and the project's premise; I did not re-read Cloudflare's pricing pages today. The lead should confirm before the owner relies on the sentence.
2. **The real model against the 10 injection cases.** The tests prove confinement and the output block with simulated replies. What the live model actually answers can only be checked on the deployed site.
3. **The real Turnstile widget**, a screen reader, Safari, Firefox, and true 200 percent zoom (see the audit).
4. **The redesigned page.** Everything I checked in the browser was the version 1 page with my fixes. Once `index.html` and `style.css` are reworked, the browser checks need running again. `npm test` will catch a forbidden pattern or a missing file, but not a missing id: `app.js` would stop on load. The audit lists every id.
5. **Browser harness is in `/tmp/audit3`** (`server.mjs`, `stub.js`, `checks.mjs`, `extra.mjs`, `contrast.mjs`) and will not survive this sandbox. My local server on port 8799 is stopped.

## Read today from Cloudflare's documentation

- Turnstile and content security policy: it needs `script-src` and `frame-src` for `https://challenges.cloudflare.com`; nothing about inline styles; `connect-src 'self'` only for pre-clearance mode, which the site does not use.
- Widget options: `size` is `normal` (300 by 65), `flexible` (full width, 300 minimum), `compact` (150 by 140); callbacks `callback`, `error-callback`, `expired-callback`, `timeout-callback`, `unsupported-callback`; tokens last 300 seconds and work once.
