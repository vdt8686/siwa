# Front-end builder notes (builder 2 of 3)

Written 22 December 2026.

## Result first

- The page is built: `site/public/index.html`, `style.css`, `app.js`, plus `favicon.svg`. The placeholder is gone.
- It was run in a real browser (Chromium, through Playwright, against a local mock of the API that sends the Worker's real security headers). **25 behaviour checks pass and there are no content-security-policy violations.**
- Screenshots at 375x800 and 1280x800, light and dark, for the empty, waiting, questions, result and closed states are in `/tmp/siwa-shots/` (22 files, including one error state and one 320px result). They are outside the repo and will not survive this sandbox.
- **Not verified: the real Cloudflare Turnstile widget and the real fonts.** Details under "Could not verify".

## The design idea

The page is the spring at Siwa seen from above. A round stone pool beside the prompt box holds today's uses as water. It shrinks a little with each use, a larger pool ripples while the model works, and it lies dry when the day's uses are gone. The pool is the only bold element and the only round shape; everything else is flat and quiet. The full plan, colours with contrast ratios, type and layout sketches are in `02-design-plan.md`, written before the code.

- Light theme: cool mineral white with deep lake-teal ink. Dark theme: a blue night with a soft aqua. One accent (the water colour). A rust tone appears only on errors.
- Two type families from system fonts: a flared sans (Optima, then Candara, then the system sans) for the page, and a book serif (Iowan, then Palatino, then Georgia) only for the improved prompt, so the result reads as the one piece of writing on the page.
- The headline steps aside once the visitor has pressed the button, so the questions, the wait and the result start at the top of the screen, which matters on a phone.
- Footer: privacy note, GitHub link, one line on the name, then "Vandad's the GOAT" as the last and smallest line (13px, still 6 to 1 contrast).

## How the page behaves (against the spec's "Page behaviour")

- On load `GET /api/status`; shows "N of LIMIT uses left today" and "Resets at" in the visitor's local time. Closed, not configured and status failure each have their own screen with the form off. Status failure has a "Check again" button.
- Turnstile: the script is added by `app.js` only once the site is known to be open and configured, from the spec's exact URL, and rendered explicitly. The token is dropped and the widget reset after every submit. If the visitor presses the button before a token exists, the page says so and sends by itself when the token arrives (once).
- Questions: numbered list, one answer box, "Send answers", "Skip questions" (sends the spec's fixed sentence), "Start over". The second request sends `prompt`, `questions`, `answers` and a fresh token.
- Result: `<pre>` filled with `textContent`, "Copy prompt" (changes to "Copied"; if the clipboard is refused the text is selected instead), notes as a list, then "Improve another prompt" and "Edit my original and try again".
- Counter updates from `remaining` after every reply. `closed`, or a model error that leaves 0, switches to the closed screen.
- Every error code has its own plain message. `forbidden`, unknown codes and non-JSON replies share one generic message. Network failure and a 90 second client-side wait limit have their own.
- Text from the server or visitor is only ever inserted with `textContent`. No inline scripts, styles or event-handler attributes.
- The count is re-read just after the reset time and when the visitor returns to the tab after a minute away.

## Deviations and additions

1. **Counter wording.** The spec says "Uses left today: N of LIMIT". The page shows "N of LIMIT" with "uses left today" under it (same words, reordered to suit the pool). A screen reader hears a heading "Uses left today" then "27 of 30 uses left today".
2. **Turnstile script tag is created by `app.js`, not written in `index.html`.** Same URL. Reason: no third-party request at all when the site is closed or not set up, and a load failure can be detected and explained. If builder 3's tests expect the tag in the HTML, that is a one-line move.
3. **The pool's water level is set from JavaScript with `element.style.setProperty`.** This is allowed by the policy (it blocks inline style attributes in markup, not script-set properties) and the browser run confirms no violation. The source contains no `style=`.
4. **`favicon.svg` added** (a small pool), served from the site, so browsers do not log a missing-icon error.
5. **Things the spec does not mention:** "Start over" on the questions screen; a note that sending or skipping answers uses another of today's uses (true: each model call is one use); the page shows the closed screen if the questions arrive with 0 uses left; a 90 second wait limit in the page (the Worker's is 60).
6. **Turnstile size:** "flexible" normally, "compact" under 360px wide, because the normal widget is 300px wide and would force sideways scrolling on a 320px screen.
7. **The brief says "without scrolling on a laptop or a phone".** Measured: the "Improve my prompt" button is inside the first screen at 375x800 and 1280x800 with the stub widget (65px tall, the real widget's documented height). The footer is below the fold on a phone.

## What was verified, and how

Tools: Playwright 1.63 from npm in `/tmp/siwa-browser`, driving the Chromium already on this machine (`npx playwright install chromium` was blocked by the network, but a browser was present). Mock server `/tmp/siwa-mock/server.mjs` imports `SECURITY_HEADERS` from `site/src/api.js` and sends them on every response. Cloudflare's script URL is answered by a local stub that issues a new fake token on render and on every reset.

- **Policy:** no violation reported by the console or by a `securitypolicyviolation` listener across all runs. A negative control (injecting an inline style attribute and an inline script) was blocked and reported, so the policy was really in force.
- **Behaviour, 25 checks, all pass:** status display; exact request bodies for both turns; fresh token each time; skip sentence; all nine error codes plus unknown code and non-JSON; closed by error; not configured; model error at 0 left; closed, not-configured and failing status on load, with retry; network failure; Turnstile blocked; early press waits then sends once; markup in a server reply stays inert text; waiting screen, seconds counter, reduced motion; no sideways scroll at 320 and 375 in every state; keyboard-only run with a visible focus ring; clipboard contents equal the result.
- **Looked at** the screenshots in both themes and sizes. Fixed after looking: the headline pushed the result down on a phone (now steps aside); wording of two error messages.
- **Contrast** ratios in the design plan are computed, not estimated.
- **Static scan:** none of `innerHTML`, `insertAdjacentHTML`, `document.write`, `eval(`, `new Function`, `style=`, or `on…=` in `site/public`.

## Could not verify

1. **The real Turnstile widget.** The sandbox cannot reach Cloudflare. Its real size, its dark theme, the "flexible" size option and the callback names are from Cloudflare's documentation as I remember it, not re-read today. First thing to check on a live deploy.
2. **The fonts.** This machine has neither Optima, Candara, Iowan nor Palatino, so the screenshots show the fallbacks. The stacks are standard system fonts on Apple and Windows devices; Android will show its default sans and serif.
3. **A screen reader.** Roles, labels, live regions and focus moves are in place and checked in the DOM, but nothing was listened to.
4. **200 percent zoom** was not tested as zoom; 320px width (the same layout condition) was.
5. **Safari and Firefox.** Chromium only.
6. **A real 30 second model wait.** Simulated at 2.6 and 6 seconds.
