# Final audit before release (independent auditor)

Written 22 December 2026. Covers the designer's rework of `site/public` (which no one had audited), the lead's last backend decision, and the whole repository as it would go public. I wrote none of the code being audited. Nothing was deployed and no git command was run.

## Result first

- **Release recommendation: go.**
- **The redesigned page has no defect in behaviour, security or contrast.** Every fix from audit 03 is still in place, every element `app.js` needs is in the HTML, and all browser checks were run again on the new page and pass.
- **Four things were changed by me**, all small: the lead's "rate limit" decision (code, spec, tests), stale documents brought up to date, one contradiction in the spec, and a note on the design brief. Details below.
- **One low finding is left open on purpose** because fixing it is a design choice: on short phone screens the main button is partly below the first screen.
- `npm test`: **226 tests, 226 pass, 0 fail.** `npx wrangler deploy --dry-run --outdir /tmp/siwa-dry-final`: **bundles without error.**
- What cannot be known until the site is live is listed at the end. None of it is a reason to hold the release, but the first hour after deploy should be spent on that list.

## Findings

### 1. A rate-limit message from the model service would have closed the site for the day (low, fixed)

- **What:** the pattern that decides "Cloudflare's daily allowance is gone, close until tomorrow" still contained `rate limit`. A short per-minute limit message would have closed the site for the rest of the day. Builder 3 flagged this; the lead decided to remove it.
- **Change:** `site/src/api.js` now has `EXHAUSTED_RE = /(neuron|allocation|quota|daily limit)/i`, with the comment updated. `site/SPEC.md` amendment 2 shows the new pattern and says why.
- **Proof:** `site/test/api.test.js` gained one test that pins the exact pattern, three rate-limit messages were added to the "brief busy signal" test (ordinary `model_error`, use spent, site open, next visitor reaches the model), the rate-limit message was taken out of the "closes the site" test, and a thrown error named `RateLimitError: rate limit` moved from the closing group to the non-closing group. In the browser (check B3) a rate-limit error showed the ordinary "did not answer" message with 29 uses left and the form still open, while an allowance message still closed the site. The bundled Worker in `/tmp/siwa-dry-final/worker.js` contains the new pattern and no "rate limit".

### 2. Documents described a site that no longer exists in places (low, fixed)

- **What:** `site/README.md` said nothing about how the page looks, the painting or its credit, and gave the old test count. The root `README.md` did not name the model or the look. `site/SPEC.md` still required "Light and dark via `prefers-color-scheme`", which contradicts the owner's dark-only page. `site/DESIGN-PROMPT.md` still asks for an original drawing and makes no mention of the painting.
- **Change:**
  - `site/README.md`: new section "How it looks" (dark page, the painting, its credit, the two image files and their sizes, no outside resources); test count 225 to 226; the allowance note now says a "busy" or "rate limit" message does not close the site.
  - `README.md` (root): the website paragraph now names the model, says 30 uses a day, and describes the dark page and the painting.
  - `site/SPEC.md`: the accessibility line now says one theme, dark, and that the painting is two files served from the site.
  - `site/DESIGN-PROMPT.md`: a dated note at the top saying which two points the owner changed afterwards. The brief's own text is untouched.
- **Already correct, confirmed:** 30 uses a day and 4 per visitor, model `@cf/qwen/qwen3.8-27b`, and the one manual step for `TURNSTILE_SECRET` in the Cloudflare dashboard.

### 3. On short phone screens the main button is partly below the first screen (low, not fixed, owner's call)

- **What:** the brief asks that a visitor reach the button without scrolling on a phone. It does at the brief's own test size (375 by 800: button ends at 679). On shorter screens it does not quite.
- **Proof (measured in Chrome, ready state):**

| Screen | Button (top to bottom) | Result |
|---|---|---|
| 320 x 568 | 749 to 797 | below the screen by 181 (the human check is its tall 150 by 140 form under 360 wide) |
| 360 x 640 | 631 to 679 | top 9 pixels visible |
| 375 x 667 | 631 to 679 | top 36 pixels visible |
| 390 x 664 | 631 to 679 | top 33 pixels visible |
| 390 x 844, 412 x 915 | 631 to 679, 598 to 646 | fully in view |
| 768 x 1024 up to 1920 x 1080, including 1024 x 700 | | fully in view |

- **Why not fixed:** closing the gap means a shorter prompt box, a smaller headline or less space on small phones. That is a design decision, and the instruction was not to restyle. If wanted, the cheapest change is a shorter prompt box and smaller top spacing under about 700 pixels of height.

### 4. Notes that are not defects

- **The text fields keep a thin grey line** although the owner asked for no outlined boxes. The designer explained why and I agree: the fill alone is about 1.2 to 1 against black, and an input's edge needs 3 to 1. Measured line contrast is 3.7 to 1 or better everywhere. Removing it is one declaration, and the fields then fail that criterion.
- **The credit line.** The title and year match the Wikimedia Commons file name for this painting ("Cades, Giuseppe - Alexander the Great Refuses to Take Water - 1792"), and Cades died in 1799, so "public domain" is sound for the painting. I did not trace where the source file in `/tmp/cades-src` was downloaded from.
- **The painting is not preloaded**, so on a slow connection the page is plain black for a moment first. Harmless; the tool works before the picture arrives.

## Checked and found sound

**app.js against audit 03**
- `diff` of `site/public/app.js` against the audited copy shows exactly two changes, both display only: the counter bar now gets the plain share of uses left, and the human-check widget's theme is `dark` instead of `auto`.
- All eight fixes are present, in the code and in the browser: a pending send is dropped when the form leaves the screen; status replies are numbered and set aside during a request; the 16 KB size check before sending; `overflow-wrap: break-word` on `body`; the hint and error regions stay rendered when empty; no name or tab stop on the result `<pre>`; the `unsupported-callback`; the reset time visible on phones. The 30 and 60 second announcements are there too.
- All 41 ids that `app.js` looks up exist in `index.html`, none is duplicated, and the six class names the script sets all have rules in `style.css`. The page loaded and ran in every test with no script error.

**Text stays text**
- `app.js` contains no `innerHTML`, `outerHTML`, `insertAdjacentHTML`, `document.write`, `eval` or `new Function`. It creates only `li`, `ul`, `p` and the one Turnstile `script`. A model reply carrying `<img onerror>`, `<script>`, `<iframe>` and a `javascript:` link, in the prompt, notes and questions, was shown as text and nothing ran. The same for markup typed by the visitor.

**Content security policy**
- No inline script, `<style>` block, `style=` attribute or `on...=` handler in `index.html`. `style.css` has no `url()` and no `@import`. The only outside address in the page is the GitHub link.
- With the real header set from `site/src/api.js`: zero violations and zero page errors across every run. Both image files load from the page's own origin (the WebP is the one Chrome picks; the JPEG fallback also decodes, 2226 by 1557 each), which `img-src 'self' data:` allows. The only requests to another host were to Turnstile.
- Negative control: an inline style attribute, an inline script, an inline click handler, an image, a fetch and a stylesheet from another site, and `eval` were all blocked (7 of 7), each with a reported violation, and no blocked request reached the network. So the policy is enforced, not just sent.

**The image files**
- `alexander-shadow.jpg`: 121,546 bytes, progressive, one channel (greyscale), 2226 by 1557. Its only metadata segment is the standard JFIF header: no EXIF, no comment, no colour profile, no thumbnail.
- `alexander-shadow.webp`: 47,470 bytes, a single image chunk: no EXIF, XMP or profile chunks.
- Nothing to strip. Sizes are reasonable for a full-screen background. `favicon.svg` is 228 bytes with no script.

**Behaviour in a real browser** (Chrome, real `handleRequest`, fake model, real in-memory budget, human-check stub that refuses reused tokens)
- 21 checks from audit 03, run again on the new page: 21 pass. 11 further checks of my own: 11 pass.
- Covered: load and count; closed on load; not configured; status failure and "Check again"; five malformed status bodies; first turn with the exact request fields; questions turn; skip questions with the spec's sentence; result; copy (clipboard compared with the text); every error code (`closed`, `visitor_limit`, `human_check_failed`, `bad_request`, `model_error`, `bad_model_output`, `not_configured`, `unavailable`, `forbidden`, an unknown code, non-JSON, network failure, the 90 second limit); a blocked leak shows nothing of the reply; double submit sends one request; no token seen twice in any run; a send waiting for the human check is dropped when the site closes; a status reply arriving mid-request does not replace the waiting screen and is asked for again afterwards; a status reply arriving after the result does not overwrite the newer count; 4,000 plus 2,000 CJK characters are caught on the page and not sent; 250-character unbroken strings at 320 pixels cause no sideways scroll in any state; a keyboard-only run through the whole journey including Skip and Copy; reduced motion (no animation or transition in any state, seconds still count, and with motion allowed the bar does run).

**Contrast, measured against the pixels really painted** (text made transparent, screenshot taken, each text box compared with both the darkest and the brightest pixel behind it; the lower ratio counts)
- 375 by 800 and 1440 by 900, ten states each: 886 samples, **0 below AA**.

| Colour | Used for | Darkest / brightest pixel behind it | Lowest ratio (needs) |
|---|---|---|---|
| `#ffffff` | headline, titles, result, questions, quiet-button text | `#000000` / `#2c2c2e` | 13.94 (4.5) |
| `#aeaeb2` | body text, lede, notes, footer | `#000000` / `#222222` at 375, `#1c1c1e` at 1440 | 7.2 at 375, 7.69 at 1440 (4.5) |
| `#98989d` | labels, counts, reset time, placeholder | `#000000` / `#1c1c1e` | 5.93 (4.5) |
| `#000000` | main button text | on `#ffffff` | 21 (4.5) |
| `#7c7c80` | the footnote only | `#000000` | 5.05 (4.5) |
| `#808085` | field line | `#000000` / `#232323` | 4.0 (3) |

- Also run at 320 by 640, 768 by 1024, 1023 by 768, 1024 by 700 and 1920 by 1080: 2,150 samples, 0 below AA. The tightest text anywhere is the label grey over the painting at 1024 by 700 in the waiting state, 4.86 to 1. The tightest field line is 3.7 to 1.

**The design against the owner's brief**
- Black page: `html` and `body` are `#000000`; one theme.
- Restrained: no colour at all, no effects, two motions only (the waiting bar, a 240 ms fade on the result).
- The painting as a grey shadow: the file has no colour (largest difference between channels is 1 of 255), a mean brightness of 15 of 255, and is never brightened. It sits in the first screen, fades to black at its foot, and scrolls away.
- Filled, rounded controls and counter: fields 16 px corners on a dark fill, panels and counter 20 px, buttons full pills, the main one solid white.
- The ode: title, 13 lines and 4 stanza breaks equal the brief character by character (compared by script against `DESIGN-PROMPT.md`).
- Context line present with the brief's content. Credit line reads: Background: Giuseppe Cades, "Alexander the Great Refuses to Take Water", 1792. Public domain.
- "Vandad's the GOAT" is the last element of the footer, the last visible text and the lowest text on the page at both sizes, and strictly the smallest (12 px) and lowest-contrast text.
- HTML, CSS and the favicon pass the Nu validator with no errors or warnings.
- Honest view: on a laptop this reads as a designed page. On a phone the painting is mostly texture, as the designer said. I agree with the designer's own list of where it falls short and have nothing to add to it.

**Repository**
- `.gitignore` lists `node_modules/`, `.wrangler/`, `.dev.vars`, `.env`. No `.dev.vars`, `.env` or key file exists in the repository.
- No secrets: the test suite's 13-pattern scan passes, and my own search found only the made-up test site key `0x4AAAAAAA-test-sitekey`. `wrangler.jsonc` has an empty `TURNSTILE_SITEKEY` and no `TURNSTILE_SECRET`.
- `package.json`: no `dependencies`; one `devDependency`, `wrangler` pinned to exactly `4.176.2`.

## Exact results

```
npm test
# tests 226
# pass 226
# fail 0
# cancelled 0
# skipped 0
# todo 0
```

```
npx wrangler deploy --dry-run --outdir /tmp/siwa-dry-final
 wrangler 4.176.2
 Read 6 files from the assets directory /home/claude/siwa/site/public
 Total Upload: 53.20 KiB / gzip: 16.72 KiB
 Bindings: env.BUDGET (Durable Object), env.AI, env.ASSETS,
   MODEL "@cf/qwen/qwen3.8-27b", DAILY_LIMIT "30", VISITOR_LIMIT "4",
   MAX_PROMPT_CHARS "4000", MAX_ANSWERS_CHARS "2000", MAX_OUTPUT_TOKENS "700",
   EXTRA_PARAMS_JSON "{}", TURNSTILE_SITEKEY ""
 --dry-run: exiting now.
```

Browser: 21 of 21 earlier checks, 11 of 11 new checks, 0 unexpected policy violations, 0 page errors.

## Files I changed

| File | Change |
|---|---|
| `site/src/api.js` | `rate limit` removed from `EXHAUSTED_RE`; comment updated |
| `site/test/api.test.js` | tests updated and one added, as in finding 1 |
| `site/SPEC.md` | amendment 2 (pattern and reason); accessibility line (dark only, own image files) |
| `site/README.md` | "How it looks" section; test count; rate-limit wording |
| `README.md` | website paragraph |
| `site/DESIGN-PROMPT.md` | dated note at the top; brief text unchanged |
| `site/audits/05-final-audit.md` | this file |

I changed nothing in `site/public`.

## Not verified until the site is live

1. **The real model.** No call to `@cf/qwen/qwen3.8-27b` has been made from this code. Unknown: whether it keeps to the reply format, whether 700 output tokens is enough once its thinking is counted, how long it takes, and what it does with the ten prompts in `site/test/injection-cases.json`.
2. **The real Turnstile.** The widget was a stub. Unknown: how it looks in the dark holder, whether `flexible` and `compact` sizes fit as expected, and that real tokens verify for the live host name.
3. **Real Cloudflare limits.** The words Cloudflare uses when the free allowance runs out have not been seen, so the close-for-today match is a best guess; if it misses, visitors see "the AI model did not answer" until the reset instead of a closed sign. The cost per call (250 to 400 units) is an estimate. That free plans stop and never bill was not re-read from Cloudflare's pricing pages today.
4. **How Cloudflare serves the two image files** (content type and caching). Locally they were served as `image/webp` and `image/jpeg` with the full header set.
5. **Other browsers and assistive technology.** Chrome only. Not Safari or Firefox, no screen reader, and 200 percent zoom was tested as its equivalent width.
6. **My browser harness is in `/tmp/audit5`** (`server.mjs`, `checks.mjs`, `extra.mjs`, `contrast.mjs`, `fold.mjs`, screenshots in `shots/`) and will not outlive this sandbox.

Release recommendation: go
