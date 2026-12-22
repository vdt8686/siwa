# Research behind Siwa

This is the evidence the skill is built on. It was gathered on 21 December 2026.

**How to read this.** "Read directly" means the source page itself was opened and read for this project. "Abstract only" means only the summary was read. "Vendor claim" means the company that makes the model says so, usually without publishing the data. "Study" means independent researchers measured it.

No claim below was re-measured by us. The only thing this project measured itself is in [tests/RESULTS.md](tests/RESULTS.md).

## Sources

### Official guides from model makers (vendor claims, read directly)

| Source | What it says that we used |
|---|---|
| [Anthropic: Prompting best practices](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/claude-prompting-best-practices) | Be clear and explicit. Test the prompt on a colleague with no context. Explain the reason behind an instruction so the model can generalise. Say what to do, not what to avoid. 3 to 5 varied examples, kept separate from instructions. XML tags when a prompt mixes instructions, context and data. Long documents go first, the question last (they report up to 30 percent better answers in their tests). Soften forceful wording such as "CRITICAL: You MUST", because current models over-apply it. Prefer a general instruction over a hand-written step-by-step plan. |
| [OpenAI: Using GPT-5.5](https://developers.openai.com/api/docs/guides/latest-model/gpt-5.5) | Shorter, outcome-first prompts: give the goal, success criteria and constraints, and let the model choose the path. Remove step-by-step process text and inherited instructions from older prompts. Keep "ALWAYS/NEVER" for true hard limits. State what success means and when to stop. |
| [OpenAI: GPT-5 prompting guide](https://developers.openai.com/cookbook/examples/gpt-5/gpt-5_prompting_guide) | Contradictory instructions waste the model's effort. An emphatic "be THOROUGH" instruction that helped older models caused over-searching on the newer one (reported from Cursor). For low-risk steps, proceed on a reasonable assumption and state it; ask first for destructive ones. Using the model to improve a prompt works best with small edits that keep the rest intact. |
| [OpenAI: prompt guidance (current flagship)](https://developers.openai.com/api/docs/guides/prompt-guidance) | When moving to a new model, remove broad instructions one at a time and test. For unattended work, define how to verify the result. Give audience and purpose when writing for others. |
| [Google: Gemini prompt design strategies](https://ai.google.dev/gemini-api/docs/prompting-strategies) | Generic prompts give generic answers; supply context. State constraints and the response format. Keep examples few and consistent, since too many cause over-copying. For the newest models: be direct, avoid persuasive language, define ambiguous terms, and do not ask for step-by-step reasoning because the model already reasons internally. Long context first, question last. |
| [Google: Gemini image generation](https://ai.google.dev/gemini-api/docs/image-generation) | Image prompts are written as descriptive sentences covering subject, composition, camera angle, lighting, style, exact text and aspect ratio. Only part of this long page was read. |

### Independent studies

| Source | What was tested | Finding | How far we trust it |
|---|---|---|---|
| [Wharton Prompting Science Report 4: Playing Pretend](https://gail.wharton.upenn.edu/research-and-insights/playing-pretend-expert-personas/) (read directly) | Expert and low-knowledge personas, 6 models, two hard question sets, 25 runs per question | Expert personas did not reliably improve accuracy. One model out of six showed a modest gain on one set. Low-knowledge personas often hurt. | Good for factual accuracy. It did not test tone or writing quality, and the models were 2025 models. |
| [Wharton Report 2: The Decreasing Value of Chain of Thought](https://gail.wharton.upenn.edu/research-and-insights/tech-report-chain-of-thought/) (summary read) | "Think step by step" on reasoning and non-reasoning models | Small gains on models that already reason, with 20 to 80 percent more time. Modest gains but more variable answers on older non-reasoning models. | Good. Same limits as above. |
| [Wharton Report 3: I'll pay you or I'll kill you](https://gail.wharton.upenn.edu/research-and-insights/techreport-threaten-or-tip/) (summary read) | Offering tips and making threats | No significant improvement on hard benchmarks. | Good. |
| [Wharton Report 1: Prompt Engineering is Complicated and Contingent](https://gail.wharton.upenn.edu/research-and-insights/tech-report-prompt-engineering-is-complicated-and-contingent/) (summary read) | Politeness and other small wording changes, 100 runs per question | Effects differ question by question and mostly cancel out on average. | Good. This is why the skill tells authors to run both versions. |
| [Huang and Barlacchi 2026: Detecting and Rewriting Underspecified Questions](https://arxiv.org/abs/2602.11938) (abstract only) | Questions that cannot be answered without more context, in common test sets | 16 to over 50 percent of questions were underspecified. Models did worse on them. Rewriting them to be fully specified improved accuracy. | Medium. Abstract only; the rewriting was an upper-bound experiment. |
| [Ambig-SWE](https://arxiv.org/abs/2502.13069) (search summary only) | Coding agents given underspecified tasks | Agents that guess instead of asking do worse. Useful clarifying questions drove the gains. | Medium. Not read in full. |
| [The Prompt Report](https://arxiv.org/abs/2406.06608) (abstract only) | Survey of the field | Catalogues 58 text prompting techniques. | Used as a map of techniques, not as proof that any one works. |
| [GEPA](https://arxiv.org/abs/2507.19457) (abstract only) | Automatic prompt optimisation using test results | Beats earlier optimisers by over 10 percent on its benchmarks. | Relevant to the later website and fine-tuning question, not to the skill itself. It needs a scored test set per task, which a one-off prompt does not have. |

### Existing tools and skills looked at

- [Anthropic Console prompt improver](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompt-improver): rewrites a prompt template in four steps and adds reasoning instructions and examples. Anthropic reported a 30 percent accuracy gain on one classification task in 2024. It targets developers' reusable templates and adds step-by-step reasoning, which the later evidence above argues against for current models.
- OpenAI's prompt optimizer in its developer playground: similar purpose, tied to OpenAI models.
- Public prompt-improver skills on GitHub and skills.sh (for example `christabone/claude-prompt-improvement`, `joshuadavidthomas/agent-skills` improving-prompts, and several named `prompt-optimizer`). Only their listings and descriptions were read, not their full text. Several advertise role assignment, chain-of-thought builders or "58 techniques", which is the older style. None of the listings we saw mentions testing by running the prompts.

## Where sources disagree

- **Roles and personas.** All three vendors still suggest giving the model a role. The Wharton study found expert personas do not improve factual accuracy. These fit together if a role is used for voice, perspective and audience and not as a quality booster. That is the position the skill takes. It is our reading, not a tested result.
- **Examples.** Google's guide says to always include examples. Anthropic says 3 to 5. Both warn that models over-copy them. Since the skill cannot know the author's real examples, it never invents them and asks for the author's own.
- **Asking versus assuming.** The coding-agent research favours asking questions. OpenAI's guide favours proceeding on stated assumptions for low-risk work. The skill asks at most three questions, only about facts the author alone knows, and otherwise proceeds with marked placeholders and assumptions.
- **Step-by-step instructions.** Older guidance and Anthropic's 2024 improver add them. Current guidance from all three vendors and the Wharton study say they add little on models that reason by themselves. The skill leaves them out unless the author wants to see the working.

## What is thin or unknown

- Most vendor advice comes without published data. We are taking it on their word.
- The independent studies used 2025 models and multiple-choice questions. Whether the findings hold for writing, coding and agents on today's models is an assumption.
- Nobody we found has published a test of a prompt-improvement tool on everyday prompts with the results judged blind. Our own test is small; see its limits in the results file.


## Added 22 December 2026: technical builds, agents and delegation

The skill gained notes for technical builds, agents that work in a loop, and prompts that brief another model. What they rest on:

- **Small verified steps, a progress note, and a clean state between sessions.** Anthropic, "Effective harnesses for long-running agents" (https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents). It reports that an agent given only a high-level prompt tends to attempt everything at once and run out of context mid-way, and that asking for incremental progress plus a written progress file worked best in their experiments. Read directly; their evidence is their own experiments, not a controlled study.
- **Context is limited, so briefs must be self-contained and lean.** Anthropic, "Effective context engineering for AI agents" (https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents). Read directly.
- **Plan before build, root cause before fix, review before ship, stop conditions.** These are engineering practice, seen packaged as agent commands in gstack and its fork pstack (https://github.com/no-session/pstack). Only pstack's README was read; its skill files were not reachable when checked. Treat this as practitioner convention, not tested evidence.

Not yet tested: these notes have not been through the blind A/B test set in `tests/`. Cases for technical-build and agent prompts need adding.
