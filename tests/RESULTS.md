# Test results

Run on 21 December 2026.

## Short version

- Across two rounds, in every case where the skill changed the prompt (7 of 8 runnable cases), a blind judge preferred the result from the improved prompt. The judge rated the difference "clear" or "large" each time.
- The one prompt that was already good was returned unchanged in both rounds, which is the correct behaviour.
- A separate audit of the improved prompts found no invented hard facts in either round. Round 1 did find real problems (below). The skill was changed and round 2 was cleaner.
- This is a small test with one model and model judges. Treat it as early evidence. The limits are listed at the end.

## How the test worked

1. **Test set.** 9 weak prompts in [cases.json](cases.json): writing, coding, research, agent instructions, a business proposal, an image prompt, and three traps (text that must be improved and not answered, a prompt that is already good, and a narrow request that must stay narrow). Each case also records what the author knew and wanted but did not type.
2. **Improve.** A fresh AI agent that had seen nothing but the skill applied it to each prompt. When the skill asked the author a question, the agent took the answer from the recorded author facts, the way a real person would reply. It was told never to invent anything.
3. **Run.** Each original prompt and each improved prompt was run by a separate agent (Claude Sonnet) that saw only that prompt.
4. **Judge blind.** A third agent saw each pair of results labelled X and Y in random order, plus what the author wanted. It did not know which came from which prompt.
5. **Audit.** A fourth agent compared every improved prompt with the original and the author facts, looking for invented details, dropped requests and changed intent.
6. **Fix and repeat.** The skill was changed in response to round 1, then steps 2 to 5 were run again.

Everything the agents produced is in [outputs-original.md](outputs-original.md), [round1.md](round1.md) and [round2.md](round2.md).

## Results by case (round 2, the published skill minus two small later edits)

| Case | Blind judge preferred | Difference | What made the difference |
|---|---|---|---|
| 01 LinkedIn post | improved | large | Original gave an emoji-and-hashtag template with blanks. Improved gave a usable post with the real service and price in the author's plain voice. |
| 02 slow Python script | improved | large | Original asked the author to send the code. Improved returned a faster script that keeps the output identical. |
| 03 electric van research | improved | large | Original recommended a van that fails the author's winter range need and listed vans not sold in Canada. Improved tested each van against the three real requirements. |
| 04 support agent instructions | improved | large | Original agent gave tax advice, promised a refund it may not issue, and wrote a long reply. Improved agent looked up the account, handed the refund to a human, declined tax advice, and stayed short. |
| 05 client proposal | improved | clear | Original gave a blank eight-section template. Improved gave a one-page proposal with the real terms. |
| 06 summary for the boss | improved | clear | Original gave a bulleted report with no recommendation. Improved led with the recommendation in three sentences. The skill did not answer the prompt itself. |
| 07 already-good verse | no real difference | small | The skill returned the prompt unchanged, so both runs used the same prompt. The judge's small preference is run-to-run variation. |
| 08 five business names | improved | clear | Original added domain advice the author did not want. Improved returned only five names. |
| 09 coffee shop logo | not run | | No image model was available. The prompt was audited as text only. |

Round 1 gave the same pattern of verdicts.

## What went wrong in round 1, and what changed

The round 1 audit found five improved prompts with problems. None was an invented fact, but all would have bothered a real author:

- A fact was made more specific than the author stated: "30 days of support" became "30 days of support after launch", and "sold in Canada" became "available now or within six months".
- The skill wrote a policy the author had not decided: the support agent was told to hand off whenever it did not know an answer, which weakened the author's "answer all questions".
- Preferences the author held were never asked about and so were missed: the coding author was a beginner, the support replies had to be 1 to 3 sentences, the business names had to be easy to say on the phone.

Changes made to the skill: keep each fact at the precision the author gave; treat behaviour rules as the author's decision and offer them only as suggestions; make the last question an open one; compare the rewrite against the original at the same strength.

In round 2 all three missed preferences were picked up, the sharpened facts were gone, and the audit reported nothing serious. It still flagged smaller issues: reasons the skill made up and attached to the author's instructions, and things the prompt needed but had no placeholder for (how to book the call, the names of the agent's tools). Two more lines were added to the skill for these. **Those two final edits have not been re-tested.**

## One result checked directly

For case 02, the faster script from the improved prompt was actually run against the original script on three sample files of 20,000 rows. The output files matched byte for byte each time. This was done on pandas 3.0, not the pandas 2 the test case mentions, and on small files, so the speed claim was not checked.

## Limits

- **Small.** 8 runnable cases, one run each. A different set of prompts could give a different picture.
- **The improved prompts had the author's answers.** That is how the skill is meant to be used, but it means the test measures "skill plus an author who answers its questions" against "the bare prompt". It does not show how much comes from the skill's wording and how much from simply having the facts. The skill's placeholder-only mode, where the author is not there to answer, was not measured.
- **Model judges, not people.** The judge and auditor are AI models from the same family as the model that ran the prompts. They can share blind spots. No human rated these results.
- **One model.** Everything ran on Claude. Nothing was tested on other models, including the open-weight models planned for the website.
- **Runs were not fully separate.** Each batch of 8 prompts was run by one agent, told to treat each prompt as a new conversation. They were not eight separate sessions.
- **Facts not checked.** The van figures in case 03 came from the model's memory and were not verified.
- **Image prompts were not run.**

## Repeat it yourself

Give a fresh AI session the skill and the prompts in `cases.json`, answer its questions from the `author_facts`, run both versions of each prompt in separate sessions, and compare.
