# Audit of the front end (builder 3 of 3)

Written 22 December 2026. Covers `site/public/index.html`, `style.css` and `app.js` as builder 2 left them.

## Result first

- **No way was found for text from the server or a visitor to run as HTML or script, and nothing weakens the content security policy.** Those two areas are sound.
- **Eight real defects were found, all low or medium, all fixed.** Six are in `app.js` or the HTML it depends on. Two are in `style.css` only.
- **The visual design was replaced by the owner while this audit was running** (design brief version 2: black page, dark theme only). On the lead's instruction I stopped work on the old colours, themes, pool graphic and brief compliance. What I had already measured is recorded at the end for the record, and the three `style.css` rules that behaviour depends on are listed for the designer.
- **For the designer: the list of everything in the HTML that `app.js` depends on is in the section "What app.js needs from the HTML and CSS".** Break one of those and the page stops working.

## How this was checked

A real browser (the Chromium on this machine, driven by Playwright from `/tmp`, nothing added to the repo). Unlike builder 2's mock, my local server ran the **real** `handleRequest` from `site/src/api.js` with a fake model, a real in-memory budget, and a fake Turnstile verifier that **refuses any token it has seen before**. So the page's requests were checked by the real validator, and token reuse would have shown up as a refused request. Cloudflare's Turnstile script was replaced by a local stub that hands out a new token on render and on every reset.

21 browser checks were written to describe correct behaviour and run against builder 2's files first. 9 failed (8 defects below; the footnote size is design, see the end). After the fixes all 21 pass, with no policy violation and no page error in any run. A negative control (an inline style attribute, an inline script, an outside image and an outside fetch injected into the page) was blocked four times out of four, so the policy was really in force.

I also re-read Cloudflare's Turnstile documentation today (content security policy page and widget configuration page), which builder 2 could not do.

## Defects found and fixed

### 1. A request waiting for the human check could be sent after the site had closed (medium, fixed, `app.js`)

- **Wrong:** if the visitor pressed the button before the human check had produced a token, the page remembered to send "as soon as the token arrives". Nothing cancelled that when the screen changed. If the count was refreshed meanwhile and the site turned out to be closed, the page showed "Closed", then sent the prompt anyway from the closed screen when the token arrived.
- **Proof:** check 08. With a limit of 3, pressed the button with no token, used up the 3 uses from elsewhere, refreshed the count (closed screen shown), then let the token arrive: the server received a 4th request.
- **Change:** the pending send is dropped whenever any screen other than the form is shown, and `submit()` refuses to run while the form is hidden.

### 2. A count refresh that came back in the middle of a request could replace the waiting screen (medium, fixed, `app.js`)

- **Wrong:** the page avoids starting a count refresh while a prompt is being sent, but a refresh already on its way (or the one timed for the daily reset) was applied whenever it arrived. If it said "not set up", the waiting screen was replaced by the "not open yet" notice while the model was still working. An older count could also overwrite the newer number from the reply.
- **Proof:** check 10, second half. A status reply delayed by half a second, saying not configured, arrived during a 1.5 second model call: the waiting screen disappeared.
- **Change:** each status request is numbered. A reply is used only if it is the newest and no prompt request is in progress or has finished since it was sent. One that is set aside is asked for again once the reply has been shown. If the site turns out to be switched off while a result is on screen, the result stays (it belongs to the visitor) and its buttons lead to the notice.

### 3. Long prompts in non-Latin scripts were refused with a misleading message (medium, fixed, `app.js`)

- **Wrong:** the Worker refuses any request over 16 KB. The page limits characters (4,000 and 2,000), but Chinese, Japanese and Korean characters take three bytes each, so a long prompt plus long answers came to 18 KB. The server answered `bad_request` and the page said "make sure your prompt is not empty and is under 4,000 characters", which the visitor had already done. The human-check token was used up as well.
- **Proof:** check 11. 4,000 CJK characters, then 2,000 as answers: 18,194 bytes sent, refused, wrong advice shown. (The first turn alone is 12,056 bytes and is accepted.)
- **Change:** the page measures the request before sending and, if it would not fit, says so ("Your prompt and answers together are too long to send. Shorten your answers, or start over with a shorter prompt.") without sending anything or spending the token.

### 4. Unbroken text from the model pushed the page sideways on a phone (medium, fixed, `style.css`)

- **Wrong:** the improved prompt wrapped, but the notes, the questions and error text did not. A long link or unbroken string in the notes made the page 2,350 pixels wide on a 320 pixel screen. This fails WCAG 1.4.10 (reflow), and the content comes from the model, so it will happen.
- **Proof:** check 13 with a 250-character unbroken string in the notes and in a question.
- **Change:** `overflow-wrap: break-word` on `body`. **The redesign must keep this.**

### 5. Live regions were removed from the page while empty (low, fixed, `style.css`)

- **Wrong:** the hint (`role="status"`) and the error (`role="alert"`) were `display: none` while empty. Screen readers announce changes inside a live region that already exists; one that appears at the same moment as its text is announced unreliably, the status one especially.
- **Proof:** check 21 (computed style). Not listened to with a screen reader, see "Could not verify".
- **Change:** while empty they now have no margin, padding or border, so they take no room but stay in the page. **The redesign must keep these two elements rendered when empty** (no `display: none`, no `hidden`).

### 6. A name was given to an element that cannot take one (low, fixed, `index.html`)

- **Wrong:** the result `<pre>` had `aria-labelledby` and `tabindex="0"` with no role. Naming an element with no role is not allowed in ARIA, some screen readers ignore it and automated checkers flag it. The extra tab stop did nothing, since the box does not scroll.
- **Change:** both attributes removed. The heading "Your improved prompt" comes directly before it and receives focus when the result arrives, so nothing is lost.

### 7. No answer for a browser the human check does not support (low, fixed, `app.js`)

- **Wrong:** Turnstile has an `unsupported-callback`. The page did not set it, so on such a browser a visitor who pressed the button would see "Finishing the check that you are a person" forever.
- **Proof:** check 20, and Cloudflare's widget configuration page lists the callback.
- **Change:** the callback now clears the wait and explains that the check does not work in this browser.

### 8. The reset time was hidden on phones while the site was open (low, fixed, `style.css`)

- **Wrong:** the spec says to show the count and the reset time. Below laptop width the reset line was `display: none`, so phone visitors (about half) only saw it once the site had closed.
- **Proof:** check 12 at 375 pixels wide.
- **Change:** the line is shown at every width. For the redesign: wherever the counter goes, the element `#count-reset` must be visible on phones too.

### Small additions, not defects

- A screen reader user heard nothing between "Improving your prompt" and the result, which can be a minute. The two "still working" lines at 30 and 60 seconds are now also announced, once each.
- `.gitignore` now also lists `.dev.vars` and `.env`, the files where a developer running the site locally would put the Turnstile secret. A test checks this.

## Checked and found sound

- **No HTML or script injection.** Every piece of text from the server or the visitor reaches the page through `textContent`. Elements are created only with fixed tag names (`li`, `p`, `ul`, and the one Turnstile `script`). A model reply containing `<img onerror>`, `<script>`, `<iframe>` and a `javascript:` link, in the prompt, the notes and the questions, was shown as text and nothing ran (check 03). The same for markup typed by the visitor.
- **Content security policy.** No inline script, no inline style, no `style=` in the source; the water level is set with `style.setProperty`, which the policy allows. Cloudflare's documentation (read today) says Turnstile needs exactly `script-src` and `frame-src` for `https://challenges.cloudflare.com`, which is what the policy has. It does not need inline styles or an outside `connect-src`.
- **The two-turn flow sends exactly what the API accepts.** First turn: `prompt`, `turnstileToken`. Second: `prompt`, `questions`, `answers`, `turnstileToken`. Both accepted by the real validator. "Skip questions" sends the spec's exact sentence (checks 01, 02).
- **Tokens are never reused.** The token is dropped when a request starts and the widget is reset when it ends, on success, error, network failure and timeout. Across every run the verifier saw no token twice.
- **Every error code has a message:** `closed`, `visitor_limit`, `human_check_failed`, `bad_request`, `model_error`, `bad_model_output`, `not_configured`, `unavailable`, network failure, the page's own 90 second limit, and one shared message for `forbidden`, unknown codes, non-JSON and odd bodies (check 04). A blocked leak shows the `bad_model_output` message and no part of the reply.
- **Counter and closed state.** 0 left on load, closed in mid-session, the provider's allowance running out, the last use giving a result and then closing, questions arriving with 0 left, "1 use" singular, status failing on load (form off, "Check again" works), not configured, and five malformed status bodies: all correct (checks 05, 06).
- **Double submit.** Three clicks and a programmatic submit in one tick send one request. Three clicks before the token exists send one request when it arrives (check 07).
- **A reply after "Start over".** Cannot happen: the form, and so the button, is hidden for the whole of a request. "Start over" while waiting for the human check cancels the pending send (check 09).
- **Tab regaining focus mid-request.** No status call is made while a request is in progress (check 10, first half).
- **The 90 second limit.** With a clock under test control: "Still working" at 30 seconds, the timeout message after 90, and the model's late reply changed nothing (check 18).
- **Keyboard.** Tab order matches reading order on all three screens, and every stop has a visible focus ring (check 15). Focus moves to the heading of each new screen.
- **Turnstile options** (`size` values, the four callbacks used, `theme: "auto"`, 300 second single-use tokens) match Cloudflare's current documentation.

## What app.js needs from the HTML and CSS (for the designer)

`app.js` looks up every element by id when it loads. A missing id stops the script.

**Ids that must exist (element type matters where given):**

| Id | What it is | Notes |
|---|---|---|
| `intro` | the headline block | gets class `visually-hidden` outside the first screen |
| `pool` | the counter graphic | gets classes `is-unknown`, `is-dry`, and the CSS variable `--fill` (0 to 1). Any element will do; it may ignore all three |
| `count-number`, `count-of`, `count-label`, `count-reset` | the counter's four text parts | filled with text. `count-reset` must be visible at every width |
| `form` | a `<form>` with `novalidate` and `hidden` | starts hidden; its `submit` event sends |
| `compose-fields`, `question-fields` | the two halves of the form | shown and hidden in turn; `question-fields` starts `hidden` |
| `prompt` | `<textarea maxlength="4000">` | with a `<label for="prompt">` |
| `prompt-count`, `answers-count` | character counts | get class `is-full` at the limit |
| `answers` | `<textarea maxlength="2000">` | with a `<label for="answers">` |
| `questions-title` | heading, `tabindex="-1"` | receives focus |
| `question-list` | an `<ol>` | filled with `<li>` |
| `turnstile-slot` | empty container inside the form | Cloudflare draws the widget here: 300 by 65 pixels minimum, or 150 by 140 under 360 pixels wide. Do not clip or scale it |
| `form-hint` | `role="status"` | must stay rendered when empty |
| `form-error` | `role="alert"` | must stay rendered when empty |
| `go` | `<button type="submit">` inside the form | its text is set by the script |
| `skip`, `start-over` | `<button type="button">`, start `hidden` | |
| `stage-waiting`, `stage-result`, `stage-closed`, `stage-notice` | the other four screens, each starts `hidden` | |
| `waiting-title`, `result-title`, `closed-title`, `notice-title` | headings, each `tabindex="-1"` | receive focus; text is set by the script except `result-title` |
| `elapsed`, `waiting-more` | waiting text | |
| `result-prompt` | a `<pre>` | must wrap long lines (`white-space: pre-wrap; overflow-wrap: anywhere`) |
| `notes-title`, `result-notes` | notes heading and container | container is filled with `<ul><li>` and `<p>`; `<p>` may get class `notes-needed` or `notes-closing` |
| `copy`, `another`, `edit`, `retry` | `<button type="button">`; `retry` starts `hidden` | |
| `closed-text`, `notice-text` | paragraphs | |
| `announce` | `role="status"`, visually hidden, always rendered | screen reader announcements |

**CSS the behaviour relies on:**

- `[hidden] { display: none !important; }`. Every screen change is done with the `hidden` attribute.
- A `.visually-hidden` class that hides visually but not from screen readers.
- `overflow-wrap: break-word` on the page (defect 4).
- `#form-hint` and `#form-error` not `display: none` when empty (defect 5).
- A visible focus style on buttons, textareas, the link and the focusable headings.
- Under `prefers-reduced-motion`, no animation. The script does not animate anything itself.

**Must stay out of the HTML:** inline `<script>` bodies, `<style>` blocks, `style=` attributes, `on...=` handlers, and anything loaded from another site. `site/test/security.test.js` fails the build on any of these. New images or SVG files in `site/public` are fine; `url()` in the CSS may only point at the site's own files.

## Could not verify

1. **The real Turnstile widget.** The sandbox cannot load it. Its options were checked against the documentation, not against the running widget. Still the first thing to check on a live deploy.
2. **A screen reader.** Roles, live regions and focus moves were checked in the page structure. Nothing was listened to.
3. **Safari and Firefox.** Chromium only.
4. **200 percent zoom** as zoom. 320 pixel width, the equivalent layout condition, was tested.
5. **A real model wait.** Simulated, including the full 90 seconds on a controlled clock.
6. **After the redesign, all of the browser checks need running again.** My checks live in `/tmp/audit3` and will not survive this sandbox; the list of what they cover is above.

## For the record: the old design (now replaced)

Measured before the lead's instruction to stop. None of this needs action.

- Contrast, measured in the browser from computed colours for every visible text in every state, both themes, phone and laptop: lowest 5.31 to 1 in light (the link), 7.49 to 1 in dark (placeholder). Borders 3.39 to 1 or better. All meet AA.
- Reduced motion: no animation or transition ran.
- The footnote "Vandad's the GOAT" was present, last on the page and legible, but tied in size (13 pixels) with the character count, so not strictly the quietest. I set it to 12 pixels before the design was replaced. The new design has its own footer.
- No sideways scroll at 320 pixels in any state once defect 4 was fixed.
