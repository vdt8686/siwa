# Design prompt for the Siwa website (version 2)

> **Note added at the final audit, 22 December 2026.** After this brief was written the owner changed two things, and the page follows him, not the text below: the background is a real painting in dark grey (Giuseppe Cades, "Alexander the Great Refuses to Take Water", 1792, public domain, credited in the footer) instead of an original drawing, and the boxes, buttons and counter are filled and rounded. Everything else below still applies. See `audits/04-designer-notes.md` and `audits/05-final-audit.md`.

This prompt was written by applying the Siwa skill to the owner's requests. It is the brief the front-end designer works from. Version 1 (a light, oasis-themed page) was built and then replaced when the owner gave the direction below.

## What the owner asked

> the site needs to be visually appealing, and have vandads the goat as a footnote, do research on website design, and write a prompt using the skill to design the clean website

> no the design needs to be very visually appealing, think SpaceX, Uber, Apple, the website needs to be very well coded, have Alexander the Great be involved in an ode, have the Vandad's the GOAT footer, design it like those websites, with historical futurism vibe, the design should be advanced, I'm thinking almost gray shadow of Alexander the Great, on the dark black background into the background of the website

> it needs to look real, no gimmicks

> have the ode to the siwa

## Improved prompt

```
Redesign the front end of the Siwa website: one page where a visitor pastes a prompt and gets back an improved version. The page already works. Its behaviour, in site/public/app.js, has been audited and must keep working exactly as site/SPEC.md describes ("Page behaviour" and "Security headers" are requirements). Your job is how it looks, how it reads, and the quality of the HTML and CSS. Read site/SPEC.md, the current site/public files and site/audits/03-audit-of-frontend.md before you change anything, so you do not undo a fix.

The look the owner wants: the restraint and precision of the SpaceX, Uber and Apple websites, applied to an ancient subject. He calls it "historical futurism". It must look real and have no gimmicks.

What that means in practice:
- A true black background. Type does most of the work: large, confident, tightly set headlines; small, quiet supporting text; a strict grid; a lot of empty space. Almost no colour: white and greys, with at most one restrained accent used for the single main action and the live counter.
- Behind the content, a large shadow of Alexander the Great: a dark grey figure barely lifted off the black, so that it reads as a presence in the room and never competes with the text. The owner described it as "almost gray shadow of Alexander the Great, on the dark black background, into the background of the website". Make it an original drawing, served from the site as an SVG file or built in CSS: a classical head in profile, as on the ancient coins that show him wearing the ram's horn of the god Ammon, whose oracle he visited at Siwa. Do not copy any particular photograph, statue photo or modern artwork. It has to hold up as a serious piece of art direction at full laptop size and still look right, cropped, on a phone. If your first drawing looks like clip art or a cartoon, it has failed "no gimmicks": redraw it, or simplify it until it reads as a shadow.
- "Advanced" comes from precision, not effects: exact alignment, a real type scale, considered spacing at every screen width, crisp hairlines, fast loading, and motion only where it answers something the visitor did or shows the wait. No gradient blobs, glow, glass panels, particle fields, parallax, scroll-jacking, typewriter text, emoji or stock-icon rows. Respect prefers-reduced-motion.
- The tool is still the first thing on the page. A first-time visitor should understand in a few seconds that they paste a prompt and get a better one back, and should reach the button without scrolling on a laptop or a phone.
- The four states must each look designed: ready, waiting for the model (this can take 30 to 60 seconds, so show honestly that work is happening), the skill's questions, and the result. The improved prompt is the payoff and should be the most satisfying thing on the page to read and copy.
- The daily counter stays prominent and honest. The site has about 30 uses a day. Show how many are left, and make the closed state look intended, with the reopening time in the visitor's local time. Replace the pool graphic from version 1 with something that fits this design.
- One theme only: dark. The owner asked for a black page, so do not build a light theme.

The ode: below the tool, give its own section to the poem that follows, titled "Ode to the Siwa". Set it as the one moment of ceremony on the page: generous space, larger type, nothing decorative around it. Use the text exactly as written, including the line breaks.

    Ode to the Siwa

    He had taken Tyre, and Egypt had opened its gates,
    and still he turned from the river into the sand,
    days to the west, where the guides lost the road,
    to stand in a small stone room and ask.

    No army walks that far for an answer.
    A king walks that far for a question
    worth the walking.

    What he asked, he told no one.
    What he heard, he carried to the edge of the world.

    The spring is still there, among the palms.
    The room is still there, open to the sky.

    Bring it what you mean to ask.
    Leave with it said plainly.

Under the ode, one small line of context in plain words: in 331 BC Alexander the Great crossed the desert to consult the oracle of Ammon at the Siwa oasis, and what he asked was never recorded.

Footer: the short privacy note (what you paste is sent to Cloudflare to run the model, this site stores nothing, the output is written by a machine and can be wrong), a link to https://github.com/vdt8686/siwa, and the line "Vandad's the GOAT" as the last line of the page. It should be legible and clearly the quietest thing on the page.

"Very well coded" means: semantic HTML with one h1 and a sensible heading order; CSS organised around custom properties for colour, type and spacing, with no dead rules and no !important; no layout shift when states change; no horizontal scroll at any width from 320 pixels up; and nothing that fails an HTML validator.

Hard limits, from the site's security rules and its zero-cost goal:
- No external fonts, images, icon sets, scripts or stylesheets. System font stacks only, chosen on purpose (for example the platform's own interface face, which is what gives Apple's pages their look on Apple devices). Any graphics are made with CSS, or are SVG files served from the site itself.
- No inline styles and no inline scripts in the HTML, since the content security policy blocks them.
- No libraries, frameworks or build step.
- All text from the visitor or the server is put on the page as text, never as HTML. Do not change how app.js inserts text.
- Meets WCAG 2.2 AA on the black background: text contrast at least 4.5 to 1 (3 to 1 for large text and interface parts), visible keyboard focus, touch targets at least 24 by 24 pixels, labels on every input, status changes announced to screen readers, usable at 200 percent zoom. The background figure must never reduce text contrast below those ratios.

Before coding, write a short design plan in site/audits/04-design-plan.md: the idea in one sentence, the colours with hex values and contrast ratios, the type stacks and scale, how the background figure is drawn and placed at phone and laptop widths, and a text sketch of the layout. Then build it. Then look at it in a real browser at 375 by 800 and 1440 by 900 in every state, and compare it honestly with the standard of the sites the owner named. Fix what falls short, and say plainly in your notes what still does.
```

## What changed and why

- Turned "SpaceX, Uber, Apple" and "historical futurism" into things a designer can check: black background, type-led, strict grid, almost no colour, and a named list of effects to avoid, because "no gimmicks" is the owner's own test.
- Specified the Alexander shadow as an original drawing based on the ancient horned-coin portraits, since those tie him to Siwa and the site cannot load outside images.
- Wrote the ode and fixed its wording in the prompt, so the designer sets the text and does not invent history.
- Dropped the light theme, because the owner asked for a black page.
- Said what "very well coded" means, so it can be audited.
- Kept the behaviour, security rules, counter and footer line unchanged.

## Needed from you

- The ode is my draft. Change any line you like.
- Two details in it come from the ancient accounts and are not certain history: that the guides lost the road, and that he told no one what he asked. The one-line note under the ode says only what is generally agreed.
- The Alexander shadow will be an original drawing, not a photograph of a real statue. If you would prefer a photograph of an ancient bust, I need a public-domain image file from you or your go-ahead to download one.
- I assumed a dark theme only.

The real test is to run both versions and compare the results.
