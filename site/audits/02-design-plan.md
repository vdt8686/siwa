# Design plan for the Siwa page (builder 2)

Written before any front-end code, as `site/DESIGN-PROMPT.md` asks.

## The idea, in one sentence

The page is the spring at Siwa seen from above: a round stone pool that holds today's uses as water, sits beside the prompt box, shrinks a little each time someone uses the site, ripples while the model works, and lies dry when the day's uses are gone.

The pool is the one bold thing. Everything else (type, fields, buttons) is quiet and flat so the pool and the result carry the page. The pool is also the only round shape on the page; every other edge is nearly square.

## Colours

Ratios are WCAG contrast ratios, computed with the WCAG 2 formula (script, not by eye).

### Light theme: the salt flat at midday

| Name | Hex | Used for | Contrast |
|---|---|---|---|
| Salt | `#EDF2EF` | page background | |
| Shell | `#FBFDFC` | text boxes, pool bed | |
| Lake ink | `#0F2E2E` | all main text | 12.8 on Salt, 14.2 on Shell, 11.8 on Clear water |
| Reed | `#47605D` | secondary text, footnote | 6.0 on Salt, 6.6 on Shell, 5.5 on Clear water |
| Spring | `#0A6F6A` | the one accent: water, main button, links | 5.3 on Salt, 5.9 on Shell; Shell text on a Spring button 5.9 |
| Stone | `#6F8783` | field borders, pool rim | 3.4 on Salt, 3.8 on Shell (interface parts need 3) |
| Clear water | `#D9ECE8` | the result panel only | |
| Date (errors only) | `#96381C` | error text and its rule | 6.4 on Salt, 7.1 on Shell |

### Dark theme: the oasis at night

| Name | Hex | Used for | Contrast |
|---|---|---|---|
| Night | `#0E1C2A` | page background | |
| Dune shadow | `#17293A` | text boxes, pool bed | |
| Moonlit salt | `#E7EEF0` | all main text | 14.7 on Night, 12.6 on Dune shadow, 11.2 on Deep water |
| Haze | `#A9BBC4` | secondary text, footnote | 8.7 on Night, 7.5 on Dune shadow, 6.7 on Deep water |
| Spring | `#79CFC5` | the one accent | 9.5 on Night, 8.2 on Dune shadow; Night text on a Spring button 9.5 |
| Stone | `#6F8794` | field borders, pool rim | 4.6 on Night, 3.9 on Dune shadow |
| Deep water | `#123440` | the result panel only | |
| Date (errors only) | `#F2A88E` | error text and its rule | 8.8 on Night, 7.6 on Dune shadow |

Date is a working colour for errors, not a second accent: it never appears unless something has gone wrong.

## Type

System fonts only, two families with different jobs.

- **Page voice (headline, labels, buttons, body):** `Optima, Candara, "Gill Sans Nova", "Gill Sans", "Segoe UI", "Noto Sans", sans-serif`. Optima and Candara are flared, stone-cut sans faces, which suits an oracle's inscription without any ornament. Phones without either fall through to their normal sans.
- **The result (the improved prompt only):** `"Iowan Old Style", "Palatino Linotype", Palatino, "Book Antiqua", "Noto Serif", Georgia, serif`. The improved prompt is the one piece of writing on the page, so it alone is set as a document, in a book face with more line height. No monospace anywhere.

Scale (ratio about 1.25, base 17px): 13 / 15 / 17 / 21 / 28 / headline 32 to 50 (fluid). Result text 18px on 1.65 line height. Lines capped at 68 characters for the result and 60 for body copy. Sentence case everywhere; no capitals-only labels.

## Layout

Left-aligned text throughout. The block as a whole is centred in the window.

Phone (375 wide): the count sits in the top row so it is seen first, and the whole action fits on one screen.

```
Siwa                    (pool) 27 of 30
                               uses left today
Paste a prompt.
Get a clearer one back.
One line of explanation.

Your prompt
+-----------------------------------+
|                                   |
|                                   |
+-----------------------------------+
0 of 4,000 characters
[ human check                       ]
[ Improve my prompt                 ]

privacy note, link
Vandad's the GOAT
```

Laptop (1280 wide): two columns. The tool is on the left; the pool stands on the right, large, and stays in view.

```
Siwa
                                                   .-''''-.
Paste a prompt.                                   /  water \
Get a clearer one back.                           \        /
One line of explanation.                           '-....-'
                                                  27 of 30
Your prompt                                       uses left today
+----------------------------------------+        Resets at 7:00 pm
|                                        |
|                                        |
+----------------------------------------+
0 of 4,000 characters
[ human check ]  [ Improve my prompt ]

privacy note, link                     Vandad's the GOAT (last line, smallest)
```

## The four moments

1. **Empty and ready.** Headline, one sentence, the box, the button. The pool is full to the level of today's count.
2. **Waiting.** The form steps aside. A larger pool sends out slow ripples; a line says what is happening, how long it can take, and counts the seconds honestly (no fake progress bar, since the site cannot know how far along the model is). With reduced motion the rings stand still and the seconds still count.
3. **Questions.** The questions as a numbered list (it is a real sequence the answers refer to), one answer box, "Send answers" and "Skip questions", and a plain note that the second step uses another of today's uses.
4. **Result.** The improved prompt on the Clear water panel in the book face, with "Copy prompt" as the main button beside the heading. Notes sit under it in the quiet page voice.

**Closed** is a designed state, not an error: the pool is a dry bed with a salt ring, and the heading reads "Closed until 7:00 pm" in the visitor's own time.

## Motion

- Water level changes when a use is spent (answers the visitor's action).
- Ripples only while waiting.
- The result panel rises 8px into place once.
- All three are switched off under `prefers-reduced-motion`.

## Check against the brief's "do not produce" list

- Cream background, serif headline, terracotta accent: no. The light background is a cool mineral white, the headline is a flared sans, the accent is lake teal. The serif is used only for the result text.
- Near-black with one neon accent: this was the risk for the dark theme. First draft had a near-black background with a bright aqua. Revised to a clearly blue night (`#0E1C2A`) with a soft, greyed aqua (`#79CFC5`), and the dark theme's identity comes from the pool, not from a glowing accent.
- Identical rounded cards with soft grey shadows: there are no cards and no shadows. Sections are separated by space. The only tinted surface is the result.
- Also avoided, from the design guidance: capitals-only eyebrow labels, one coloured word in the headline, middle-dot strings, arrows on buttons, monospace data labels, numbered markers where there is no sequence.

## What changed during this review

- Dark palette softened as described above.
- The count was first drawn as a number inside the pool. Moved the number beside the pool, because text over a moving water edge cannot keep a 4.5 to 1 contrast at every level.
