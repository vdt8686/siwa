# Design plan, version 2 (designer)

Written 22 December 2026, before any code. Brief: `site/DESIGN-PROMPT.md` (version 2).

> **Superseded in two places after the owner saw the direction (same day).** The drawn profile described under "The figure" was built and then replaced by a real painting, and the hairline boxes, square buttons and tally described below were replaced by filled, rounded controls and a capsule counter. What was finally built, and the measured numbers, are in `04-designer-notes.md`. The rest of this plan (true black, no colour accent, the two type stacks, the layout, the ode, the states, the motion rules) is what shipped.

## The idea in one sentence

A black room with one thing in it: a prompt box, lit in white, and behind it the worn coin-portrait of Alexander with the ram's horn of Ammon, so faint it reads as a shadow on the wall.

Boldness is spent in one place, the figure. Everything else is black, white, two greys and hairlines.

## Colour

There is no colour accent. The brief allows "at most one"; the three sites the owner named are black and white, and a gold or coloured button on this page would be the first step towards a theme-park version of history. Pure white is rationed instead and plays the accent's part: the headline, the one main button, the counter's number and remaining marks, and the improved prompt.

| Name | Hex | Used for | Contrast on #000000 |
|---|---|---|---|
| black | `#000000` | page, fields, result panel | |
| white | `#FFFFFF` | headline, main button, counter number, result text, focus ring | 21.0 |
| fog | `#A1A1A6` | supporting text, ode context, privacy note | 8.2 (to be measured) |
| quiet | `#8E8E93` | labels, character counts, placeholder, reset time | 6.4 (to be measured) |
| footnote | `#7C7C80` | the last line only | 5.0 (to be measured) |
| edge | `#6E6E73` | field and quiet-button borders (needs 3:1) | 4.1 (to be measured) |
| hairline | `#2C2C2E` | rules that only divide (no information) | decorative |
| figure peak | at most `#222222` | brightest point of the background figure | |

Text over the figure: the figure is capped so that the dimmest text that can sit on it (quiet, `#8E8E93`) still has 4.5:1 against the figure's brightest pixel. The footnote colour is only used in the footer, on pure black. All ratios are recomputed from the built files and the rendered figure, and reported in the notes.

Errors are not coloured. They are white, heavier, with a white rule at the left, and announced by `role="alert"`.

## Type

Two system stacks, each with a job.

- **The machine speaks in the platform's interface face.** `system-ui, -apple-system, "Segoe UI Variable Display", "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif`. San Francisco on Apple devices, Segoe UI Variable on Windows 11, Roboto on Android. This is where the Apple and Uber look comes from: large, tight, semibold headlines in the device's own face.
- **History speaks in the platform's book serif, and only in the ode.** `ui-serif, "New York", "Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif`. One change of voice on the page, at the one moment of ceremony.

Scale (17px base, steps near a perfect fourth):

| Step | Size | Use |
|---|---|---|
| micro | 12px | footnote only |
| small | 14px | labels, counts, reset time, privacy note |
| body | 17px | text, fields, buttons |
| lead | 21px | lede on laptop, questions, elapsed time |
| title | 28 to 40px (fluid) | state headings |
| display | 36 to 84px (fluid) | h1, weight 600, tracking -0.035em, line height 1.02 |
| ode | 19 to 28px (fluid), serif, line height 1.55 | the poem |

No capitals-only labels, no eyebrow labels, no monospace.

## The figure

- An original drawing, generated from my own list of points (no tracing, no reference image in the repo): a head in left profile with a heavy brow, straight nose, full lips and rounded chin; the hair rising over the forehead and falling in thick locks; a diadem; the ram's horn curling from the temple round the ear. The type is the portrait on the coins struck after his death, drawn from memory of the type, not from any one coin or photograph.
- Served as one file, `site/public/alexander.svg`, used as a CSS background image (`img-src 'self'`).
- Technique: the shapes are treated as a height map, blurred and lit from the upper left inside the SVG (a relief, like a worn coin), then held between pure black and a peak of about `#222222`, and faded to nothing at the back of the head and the neck so there is no edge. If the relief looks like clip art it is reduced step by step: fewer inner shapes, more blur, darker, larger crop, down to a plain silhouette.
- Laptop (1440 by 900): the head is about as tall as the screen, placed on the right. The profile edge sits just right of the form column, the back of the head runs off the right edge, the face looks left, towards the tool.
- Phone (375 by 800): the same file, cropped. Brow, eye, nose and the horn sit top right behind the headline; the back of the head is off-screen. Dimmer than on laptop because text runs over it.
- It belongs to the first screen only and scrolls away with it. No fixed backgrounds, no parallax.

## Layout

One left edge for everything. 12 columns, 1200px maximum, margins 48px (laptop) and 20px (phone). Content left-aligned throughout, including the ode.

```
laptop 1440 x 900
+--------------------------------------------------------------------+
| Siwa                                    29 of 30 uses left today   |
|                                         Resets at 7:00 pm today    |
| ---- ---- ---- ---- ---- ---- (30 marks, full width) ---- ---- --- |
|                                                                    |
| Paste a prompt.                               . - ~ ~ - .          |
| Get a clearer one back.                    .'  hair       '.       |
| lede, one sentence, grey                  /  brow   horn    \      |
|                                          |  eye    (@)       | off |
| Your prompt                               \ nose              edge |
| +--------------------------------+         | lips                  |
| |                                |          \ chin    neck         |
| +--------------------------------+                                 |
| 0 of 4,000 characters                                              |
| [human check]                                                      |
| [Improve my prompt]                                                |
+--------------------------------------------------------------------+
|                                                                    |
| Ode to the Siwa            (serif, large, a screen of its own)     |
| He had taken Tyre, ...                                             |
| ...                                                                |
| In 331 BC ...              (one grey line)                         |
|                                                                    |
| ------------------------------------------------------------------ |
| privacy note                                                       |
| GitHub link                                                        |
| Vandad's the GOAT          (12px, the quietest line)               |
+--------------------------------------------------------------------+

phone 375 x 800
+---------------------------+
| Siwa      29 of 30 left   |
|           Resets 7:00 pm  |
| - - - - - - - - - - - - - |
| Paste a prompt.   (figure |
| Get a clearer      behind,|
| one back.          faint) |
| lede                      |
| Your prompt               |
| +-----------------------+ |
| |                       | |
| +-----------------------+ |
| 0 of 4,000 characters     |
| [human check]             |
| [Improve my prompt      ] |
+---------------------------+
```

## The counter (replaces the pool)

A tally: one short mark for each of the day's uses, set as the rule under the header, full width. Marks still available are white, spent ones are dark grey. The number and the reset time sit above its right end. A tally is the oldest way of counting and also what a telemetry strip looks like, so it belongs to both halves of "historical futurism", and it is honest: 30 marks, 30 uses. Closed: every mark dark, the header says "0 of 30", and the main area carries one large line, "Closed until 7:00 pm tomorrow" (visitor's local time, from `app.js`).

## States

- **Ready:** headline, one grey sentence, field, human check, white button. Button above the fold on both sizes.
- **Waiting:** the heading, a large count of seconds, and one hairline that fills over 90 seconds with marks at 30 and 60. That is honest because 90 seconds is the point at which the page really gives up. No spinner. Under reduced motion the line does not move and the seconds still count.
- **Questions:** the questions large and white, numbered because they are a list, then the answer field and three buttons.
- **Result:** the heading with the Copy button on the same line; the prompt in white 18px on a black panel with a hairline frame, wide line spacing; notes in grey beneath.
- **Closed / notice:** one large statement and one or two grey sentences.

## Motion

Only three things move: the waiting line, button colours on hover (120ms), and the result panel fading in (240ms, opacity only). All off under `prefers-reduced-motion`.

## Review against the brief and against habit

- "Near-black with one acid accent" is the generated default for dark pages. This plan has true black and no accent.
- Corners are square everywhere. A single soft radius on everything is the other default, and cut stone has corners.
- The counter is not a big-number stat block; it is a rule made of marks.
- Risk kept in view: without colour the page could be cold. The serif ode and the figure are what stop that. If the figure fails, the page is only a black form, so the figure gets most of the time.

## Changes planned to app.js (kept to what the look needs)

1. `renderCounter`: the old code set `--fill` to the radius of the pool's water (a square root with a floor). The tally needs the plain share and the number of marks, so it will set `--fill` to remaining divided by limit and `--slots` to the limit.
2. Turnstile `theme: "auto"` becomes `theme: "dark"`, since the page is dark whatever the visitor's system setting is.

Nothing else in app.js changes: requests, tokens, text insertion and state logic stay as audited.
