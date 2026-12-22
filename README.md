# Siwa

**Prompt in, better prompt out.**

Siwa is a skill for Claude. You give it a prompt you wrote for any AI model, and it gives you back a version that tells the model what it needs to know: who the result is for, what it is for, and what good looks like. It keeps what you asked for. When something is missing that only you can know, it asks you or marks the spot. It does not make things up.

It works on prompts for writing, coding, research, business tasks, image generators, and instructions for AI assistants and agents.

## What it does and does not do

- It finds what your prompt is missing and fills it in, asking you up to three short questions when it needs facts only you have.
- It removes old tricks that no longer help current models, such as "you are a world-class expert", capital-letter shouting, and "think step by step".
- It returns the improved prompt, a short note on what changed and why, and a list of anything you still need to fill in.
- It does not answer or run your prompt. It only improves it.
- It leaves a good prompt alone and tells you so.

## Install

**In the Claude app (claude.ai or desktop)**

1. On this page, click the green **Code** button, then **Download ZIP**, and unzip the file.
2. Inside, find the folder called `siwa` (the one that contains `SKILL.md`). Zip that folder by itself.
3. In Claude, open **Settings**, find **Skills**, and upload that zip.

**In Claude Code**

Copy the `siwa` folder into `~/.claude/skills/`.

## Use

Ask in your own words:

- "Improve this prompt: write a blog post about our product"
- "Use siwa on this prompt"
- "Why does this prompt give me boring results?" and paste it

## Does it work?

We tested it by running prompts, not by reading them. Eight weak prompts were run as written and again after the skill improved them, and a separate judge compared each pair of results without knowing which was which. This was done twice, with fixes to the skill in between.

- In all 7 cases where the skill changed the prompt, the judge preferred the result from the improved version, and called the difference clear or large.
- The one prompt that was already good was handed back unchanged, as it should be.
- A separate audit of the improved prompts found no invented facts. It did find smaller problems in the first round, which were fixed.

This is a small test with real limits. Read them in [tests/RESULTS.md](tests/RESULTS.md) before relying on the numbers.

## Website

There is also a small website where anyone can paste a prompt and get the improved version back without installing anything. It runs this same skill on an open-weight model (`@cf/qwen/qwen3.8-27b`) on Cloudflare's free plans, allows 30 uses a day, and closes until the next day when they are gone. It is one dark page with a public-domain painting of Alexander the Great (Giuseppe Cades, 1792) in the background. How it works, what it costs, its limits and the one setup step are in [site/README.md](site/README.md).

## What is in this repository

| Path | What it is |
|---|---|
| `siwa/SKILL.md` | The skill itself |
| `EXAMPLES.md` | Before-and-after prompts from the test runs |
| `RESEARCH.md` | The sources behind each rule, and how far each can be trusted |
| `tests/` | The test prompts, every output, the judge's verdicts and the audits, so you can check or repeat the test. Start with `tests/RESULTS.md` |
| `site/` | The website: one page and one Cloudflare Worker, with its tests and audits. Start with `site/README.md` |
| `LICENSE` | MIT licence: free to use, change and share |

## Licence

[MIT](LICENSE)
