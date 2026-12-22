# The Siwa website

A single web page where anyone can paste a prompt and get a clearer one back. It runs the Siwa skill (the same `siwa/SKILL.md` in this repository) on an open-weight AI model hosted by Cloudflare.

## How it looks

One dark page: a black background, white and grey type, no colour. Behind the prompt box, in dark grey, is a painting of Alexander the Great. It fades into the page and scrolls away with the first screen. The boxes, buttons and the counter of uses left are filled and rounded. Below the tool is a short poem, "Ode to the Siwa", and the last line of the page is the owner's footnote. There is no light theme.

The painting is Giuseppe Cades, "Alexander the Great Refuses to Take Water" (1792), which is in the public domain. The page credits it in the footer. It is served from this site as two files in `site/public` (`alexander-shadow.webp`, about 47 KB, and `alexander-shadow.jpg`, about 122 KB, for browsers that cannot show the first). Both were converted to dark grey before being added and carry no camera or location data. The page loads no fonts, images or scripts from anywhere else, apart from Cloudflare's human check.

## What it costs

Nothing, while the Cloudflare account stays on its free plans.

The site uses four Cloudflare services (Workers, Workers AI, Durable Objects and Turnstile), each on its free allowance. When a free allowance runs out, Cloudflare stops serving until the next day. It does not start charging. A bill is only possible if someone upgrades the account to a paid plan, so do not do that unless you mean to.

The site also protects itself. It counts its own uses and closes for the day before Cloudflare's allowance is reached. "Open-weight" means there is no licence fee for the model. The computing is still paid for by someone; here it is covered by Cloudflare's free allowance.

## The daily limit

- The whole site: **30 uses a day**.
- One visitor: **4 uses a day**.
- A use is one call to the model. If the model asks questions first, the answer is a second use.
- The count starts again at midnight UTC (7 pm in Toronto in winter, 8 pm in summer). The page shows the time in each visitor's own time zone.
- A use is spent even if the model fails. That is deliberate: otherwise someone could make the model fail on purpose and use it for free.

**To change the limits**, open `wrangler.jsonc` at the top of the repository and find the block called `vars`:

| Setting | What it means | Now |
|---|---|---|
| `DAILY_LIMIT` | uses for the whole site per day | 30 |
| `VISITOR_LIMIT` | uses for one visitor per day | 4 |
| `MAX_PROMPT_CHARS` | longest prompt allowed, in characters | 4000 |
| `MAX_ANSWERS_CHARS` | longest answer to the model's questions | 2000 |
| `MAX_OUTPUT_TOKENS` | how long the model's reply may be | 700 |
| `MODEL` | which AI model is used | `@cf/qwen/qwen3.8-27b` |
| `EXTRA_PARAMS_JSON` | extra settings passed to the model | `{}` |
| `TURNSTILE_SITEKEY` | the public half of the human check | empty until set |

Change the number between the quotes, save, and deploy again. Do not raise `DAILY_LIMIT` much above 30 without checking the Workers AI usage page in Cloudflare first: each use costs roughly 250 to 400 of the 10,000 free units a day.

## The one manual step

The site checks that each visitor is a person, using Cloudflare Turnstile. That check has two keys. The public one goes in `wrangler.jsonc` (`TURNSTILE_SITEKEY`). The secret one must never be written in this repository, so you paste it into Cloudflare yourself:

1. Sign in to the Cloudflare dashboard.
2. Open **Workers & Pages**.
3. Click the Worker named **siwa**.
4. Open **Settings**, then **Variables and Secrets**.
5. Click **Add**, choose the type **Secret**, name it exactly `TURNSTILE_SECRET`, paste the secret key as the value, and save.

Until both keys are in place the page says "This site is not open yet" and refuses every request. That is the intended behaviour, not a fault.

## How to run the tests

You need Node.js installed. In the top folder of the repository:

```
npm install
npm test
```

All tests should pass (226 at the time of writing). They need no internet connection and no Cloudflare account. To check that the site would build for Cloudflare without publishing anything:

```
npx wrangler deploy --dry-run --outdir /tmp/siwa-dry
```

`site/test/injection-cases.json` holds ten trick prompts (asking the model for its instructions, telling it to change role, fake tags and so on) with a note on what a correct reply does. The tests prove the parts the server controls. After the site is live, paste each of the ten into it once and compare the reply with the note.

## Known limits

Collected from the audits in `site/audits/`. None of these has been hidden or fixed by wording.

**Not yet tried against the real services**
- No real model call and no real human check has been made from this code. The model's reply format, whether 700 output tokens is enough once the model's "thinking" is counted, and the real Turnstile widget all need checking on the first live deploy. If every reply fails with "the AI model gave a reply this site could not use", the thinking setting is the likely cause, and `EXTRA_PARAMS_JSON` is where to change it.
- The site closes itself for the day when Cloudflare says the free allowance is used up. The words Cloudflare uses for that have not been seen yet, so the match is a best guess. A brief "busy" or "rate limit" message does not close the site; it counts as an ordinary failed attempt.
- The page has only been run in Chrome, and never with a screen reader.

**The model must not give out its instructions**
- The server blocks any reply that copies eight or more words in a row from the instructions, however it is spaced, capitalised or accented. The visitor gets nothing from a blocked reply.
- It cannot block a loose rewording, a translation, or a copy in code (for example base64). A test records this on purpose.
- The skill text is public in this repository anyway. The block protects how the site behaves; it is not guarding a secret.
- A visitor who pastes text from the skill itself to improve it will be refused, because the reply would repeat that text.

**Limits and counting**
- One visitor means one internet address. People sharing an address (an office, a phone network) share 4 uses. Someone who changes address gets 4 more. The site-wide 30 still holds.
- The count resets at midnight UTC, so a visitor can use 4 just before it and 4 more just after. By design.
- The number on the page can be a few seconds old. The real count is always checked on the server.
- Loading the page and reading the count needs no human check, so a flood of page loads could use up Cloudflare's free allowance for the day and take the site offline until it resets. A short cache in the site reduces this but does not remove it. It cannot cost money. A rate-limit rule in the Cloudflare dashboard would help further; it has not been set up.

**Other**
- Very long prompts in Chinese, Japanese or Korean, with long answers, can be too big to send. The page says so before sending.
- If the site has two addresses (a custom domain and a `workers.dev` one), the human check solved on one works only on that one.
- What a visitor types is sent to Cloudflare to run the model and to check the human test. This site stores and logs none of it. It keeps a daily count per visitor under a scrambled key that changes every day; the raw internet address is never stored.
- The result is written by a machine and can be wrong.
