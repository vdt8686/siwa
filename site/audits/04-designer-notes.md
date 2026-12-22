# Designer notes, version 2

Written 22 December 2026. Brief: `site/DESIGN-PROMPT.md` (version 2). Plan: `04-design-plan.md`.

## Result first

- **The page is rebuilt as a black, type-led page with a real painting of Alexander in shadow behind the tool, the ode in its own section, and "Vandad's the GOAT" as the last and quietest line.** All behaviour works as before.
- **Two things changed after the plan, on the owner's instruction passed on by the lead:** the background is now Giuseppe Cades's painting, not my drawing, and the controls are filled and rounded instead of thin outlined boxes. Both are done and checked.
- **Everything I was asked to confirm passes** (details under "Verified"). Nothing was deployed and no git command was run.
- **Decisions for the lead / owner:**
  1. `site/SPEC.md` still says "Light and dark via `prefers-color-scheme`". The page is dark only, as the owner asked. The spec line needs changing; I did not edit the spec.
  2. `site/DESIGN-PROMPT.md` still describes an original drawing of the horned coin portrait. It no longer matches what is live in `site/public`.
  3. The text fields keep one thin line round them. See "Where I did not follow an instruction to the letter".
  4. I did not check the painting's public-domain status or where the files came from. I used the two files the lead prepared, as given.

## What I built

**Files in `site/public`:** `index.html` and `style.css` rewritten; `app.js` two small changes (below); `favicon.svg` redrawn (white horn curl on black); `alexander-shadow.webp` (47 KB) and `alexander-shadow.jpg` (122 KB) added, copied unchanged from `/tmp/cades-work/`. `alexander.svg` (my drawing) was created and then deleted; nothing refers to it.

**The look.** True black. No colour anywhere: white, two greys, and two dark surface tones. White is rationed to the headline, the one main button, the counter's number and bar, and the improved prompt. Type is the device's own interface face (San Francisco on Apple devices, Segoe on Windows, Roboto on Android) set large and tight; the ode alone is in the device's book serif.

**The painting.** Cades, "Alexander the Great Refuses to Take Water" (1792), as the dark grey image the lead prepared. It fills the first screen behind the tool and scrolls away with it; the bottom fades into the page.
- Laptop: Alexander (seated, helmeted, pointing) sits to the right of the tool at 90 percent of the file's brightness. Behind the column of text the picture is held at about 27 percent, clearing towards him, so the text has near-black behind it.
- Phone: cropped so his head and helmet sit top right, beside the last line of the headline, at 42 percent, dropping to 28 percent once there are questions or a result to read.
- The image is never brightened. It is an `<img>` inside `<picture>` (WebP first, JPEG fallback), `alt=""` and `aria-hidden`, since it is decoration.
- Footer credit added above the last line, worded as instructed.

**Controls.** Text fields: dark filled surface, 16px corners, comfortable padding. Result panel, closed sign and counter: filled surface, 20px corners, no outline. Buttons: pills; the main one solid white with black text, the others a quiet dark fill. Focus is a 2px white ring with a gap, on everything.

**Counter** (replaces the pool, and my first tally of dashes): a compact capsule top right with the number large, "of 30 uses left today", the reset time in the visitor's local time, and a slim white bar showing the share left. Closed: the number reads 0, the bar is empty, the line reads "Opens again at ...", and where the prompt box stood there is a sign, "Closed until 7:00 PM today".

**States.**
- Ready: headline, one sentence, field, human check, button. Button bottom at 785 of 900 on laptop and 679 of 800 on phone.
- Waiting: the seconds counted in words, and one bar that fills over 90 seconds with 30, 60 and 90 marked. That is honest: 90 seconds is when the page really gives up. No spinner.
- Questions: the questions large and white, numbered (they are a list), the answer field, three buttons.
- Result: heading and Copy button on one line, the prompt in white at 19px with wide line spacing on its own panel, notes in grey below.
- Error: a filled panel with white, heavier text above the button (also `role="alert"`).

**The ode.** Its own section: title in the serif at 56px on laptop, the poem at 26px beside it on laptop and beneath it on phone, text and line breaks exactly as given, long lines on a phone turning over with a hanging indent as verse is printed. One grey line of context beneath. Nothing decorative.

**Code.** One `h1`, headings in order. CSS built on custom properties for colour, type, space and radius. No unused class or variable (checked by script). No inline styles or scripts. No libraries.

## Every change to app.js

1. `renderCounter` (4 lines became 2). The old code set `--fill` to the radius of the pool's water, a square root with a floor of 0.2. The bar needs the plain share, so it now sets `--fill` to remaining divided by limit. Display only.
2. Turnstile option `theme: "auto"` became `theme: "dark"`. The page is black whatever the visitor's system setting is; "auto" would draw a white widget for anyone whose device is in light mode. Display only.

Nothing else: requests, tokens, `textContent` insertion and the state logic are untouched (`diff` against the audited file shows only these lines).

## Verified, and how

Chrome (`/usr/bin/google-chrome`) driven by Playwright from `/tmp/siwa-v2`, against a local server that runs the real `handleRequest` from `site/src/api.js` (so the real `SECURITY_HEADERS`), with a fake model and a human-check stub that refuses reused tokens. Nothing was added to the repo for this.

| Check | Result |
|---|---|
| Content security policy, real header set | No violation and no page error in any run |
| The earlier auditor's 21 browser checks, re-run on the new page | 21 of 21 pass. This covers the full two-turn flow with exact request fields, no token reuse, markup shown as text, every error message, closed and not-configured states, double submit, the 90 second limit, keyboard order and focus rings, live regions, reduced motion |
| No sideways scroll | 0 px overflow at 320, 375, 720, 768, 1024, 1440, 1920; at 320 also with 250-character unbroken strings, in every state |
| Contrast against what is really painted | 1,050 text and border samples, 6 states at 5 screen sizes, each measured against the brightest pixel actually behind it (painting included). 0 below AA. Lowest text 4.86 to 1; lowest field border 3.7 to 1 |
| `npm test` | 225 of 225 pass |
| `npx wrangler deploy --dry-run --outdir /tmp/siwa-dry4` | Bundles (53 KiB) |
| HTML and CSS validity | Nu validator (run locally): no errors, no warnings |
| Screenshots looked at | `/tmp/siwa-shots-v2/`: six states plus full page at 375x800 and 1440x900, and ready at 320, 768, 1024x700, 1920 |

Two checks needed adjusting to the new page, not the page to the checks: the reduced-motion check named the old pool's elements, and the double-submit check's three clicks needed a longer stub delay to land before the token arrived.

Colours against black / against the field surface: white 21.0 / 17.0; body grey `#AEAEB2` 9.5 / 7.7; label grey `#98989D` 7.3 / 5.9; footnote `#7C7C80` 5.05 (footer only); field line `#808085` 5.3 / 4.3; black on the white button 21.0.

## Where I did not follow an instruction to the letter

- **"No thin outlined rectangles."** The two text fields keep a 1px mid-grey line. The fill alone is 1.2 to 1 against black, and the brief makes WCAG AA a hard limit (an input's edge needs 3 to 1). The panels, counter and buttons have no outline. If the owner prefers no line at all, it is one declaration to remove, and the fields then fail that one criterion.
- **"No `!important`."** There is exactly one, on `[hidden]`, because the audit requires that rule to survive unchanged.
- **Turnstile holder.** Done as asked (filled, rounded), but Cloudflare's widget is its own bordered box, so it will look like a box in a box. I could only see the stub, not the real widget.

## Honest comparison with SpaceX, Uber, Apple

- **Holds up:** the restraint, the black, the type scale and spacing, the absence of effects, the states. The laptop first screen with the painting reads as a designed page, not a template.
- **Falls short:**
  - Those sites use custom typefaces and art-directed photography shot for the layout. This page uses system fonts (it will look best on Apple devices and plainer on Android and Linux) and a painting cropped by rule, not composed per screen size.
  - On a phone the painting is mostly texture. Alexander's head is in frame, but the scene cannot be read at that size and brightness.
  - At tablet widths (around 768) the painting sits behind the form at low strength; it passes contrast but is the least resolved size.
  - On a short laptop screen (1024x700) the button clears the fold by 6px; in the error state it does not, on phone or short laptop.
  - The painting was not preloaded or given a low-quality placeholder, so on a slow connection the page is plain black for a moment and the picture appears when it arrives.

## Not verified

- The real Turnstile widget (the sandbox cannot load it), including how the dark theme looks in the holder.
- Safari and Firefox. Chrome only. The laptop treatment uses `mask-image` and the phone step-back uses `:has()`; both are in all current browsers, and without them the page still works (the picture is just a little stronger).
- A screen reader was not listened to.
- 200 percent zoom was tested as its equivalent width (720x450), not as zoom.

## My drawn figure (for the record)

Before the owner chose the painting I drew the horned coin profile as an SVG relief (shapes as a height map, blurred and lit inside the file). It read as a serious sculpted head on laptop, peaked at `#2E2E2E`, and passed contrast, but it cost 0.4 to 1.5 seconds to rasterise on this machine. It is removed; the scripts that generated it were in `/tmp/fig` and are not in the repo.
