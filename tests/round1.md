# Round 1: improved prompts, their outputs, the blind verdicts and the audit

## Blind judge verdicts

The judge saw each pair as X and Y in random order. The key that says which was which follows the verdicts.

# Blind comparison verdicts

| Case id | Winner | Difference | Reason |
|---|---|---|---|
| 01-writing-linkedin | X | large | X is a usable first-person post of about 100 words with no emoji or hype, the real price, audience and the free 20-minute call; only the booking method is left as a marked gap. Y is an emoji-and-hashtag template made of placeholders, which is the style the author hates and still leaves all the writing to them. |
| 02-coding-bug | Y | large | Y delivers working replacement code that removes `iterrows()`, keeps the arithmetic order so the output stays identical, and explains what was slow and how to verify it. X only asks for the script and lists generic causes, so the author has nothing fixed. |
| 03-research-ev | Y | clear | Y tests each van against the three real requirements (250 km in winter, pipe racks, under $90k CAD), works in km and CAD, and says plainly what is uncertain. X recommends the E-Transit, which would fail the winter range need, gives ranges in miles, and lists models it marks itself as Europe or "selected markets". |
| 04-agent-support | Y | large | Y looks up the account, hands the $34 refund to a human by ticket because it is over the $20 limit, declines tax advice, and stays short. X uses no tools, asks the annoyed user for screenshots, implies a refund it cannot issue, gives tax guidance, and is far longer than 1 to 3 sentences. |
| 05-business-proposal | X | large | X is a finished one-page proposal in plain language with the right price, 6 weeks, Dentally booking, 30 days of support and the 50/50 milestones, plus a separate list of gaps for the author. Y asks five questions and gives an eight-section blank template with a three-phase timeline, which is not one page and not a proposal. |
| 06-summary-notrun | X | clear | X is exactly three sentences, leads with the rollout recommendation and cost, and states the weak store honestly. Y is a headed bullet list with no recommendation, a hedged "bottom line" at the end, and more than three sentences. |
| 07-already-good | Y | small | Both are four rhyming lines with roses and an age joke. Y's lines are shorter and scan better read aloud, and "most vintage thing" is gentler than X's "slightly more wrinkled"; X's lines are long and uneven. |
| 08-intent-trap | Y | clear | Y gives only the five names, all 1 or 2 words, with Bristol and busy-professional flavour (Harbour Hounds, Clifton Strides, Deskside Dogs). X adds the domain and handle advice the author did not want, and its names are generic; "Leashly" uses the American word and "Pawly" is hard to spell over the phone. |

Tally: Y wins 5 (02, 03, 04, 07, 08), X wins 3 (01, 05, 06), no ties.

## Problems noticed

- **01 Y:** Emoji, hashtags and hype ("Exciting news"), all explicitly unwanted. Invents a "huge thank you to our team" for a two-person firm. Nothing in it is specific to the service.
- **01 X:** Mixes "we" and "I" ("We're a two-person firm... I'm launching"). Minor.
- **02 X:** No fix delivered. It asks for code that the author did have to share, so it costs a round trip.
- **02 Y:** The explanation is heavier than a beginner needs (floating-point summation, type guessing per chunk). The speed-up is an untested estimate, which it says. It skips the faster `groupby().cumsum()` on purpose to keep output identical; the reasoning is plausible but I could not verify it here.
- **03 X:** Recommends the Ford E-Transit, whose range by X's own table (about 125 to 160 miles, less in cold) cannot meet 250 km in winter. Includes VW ID. Buzz Cargo and Kia PV5, which it flags as not generally sold in this market, and Rivian's delivery van, which is doubtful for a small Canadian buyer. Miles, not km; no prices.
- **03 Y:** All figures are from memory and unverified, which it states up front. Gives no firm pick ("don't commit yet"); the author wanted a recommendation, though this is an honest one. Longer than a "short comparison".
- **04 X:** Gives tax advice (renter's credits, claiming a share), which is forbidden. Invents a refund time of 5 to 10 business days and a "download your payment history" feature. Says the $34 "can be refunded" with no human handoff. Asks the user for details the lookup tool would supply.
- **04 Y:** The reply is five sentences, over the 1 to 3 limit. The ticket is created with the lookup result still a placeholder, so the duplicate is not confirmed before handoff.
- **05 Y:** Template invents a three-phase timeline and a signature block; nothing is filled in.
- **05 X:** No errors found. It rewords "5 page templates" as "5 page designs", which is a fair plain-language gloss. Clinic name and contact details are marked gaps.
- **06 Y:** No recommendation, wrong order for a phone reader, and over three sentences. "May be linked to late staff training" is a mild inference, hedged.
- **06 X:** States "I recommend", which goes beyond the pasted text but matches what the author believes. No errors.
- **07 X:** "Slightly more wrinkled" is a sharper joke than "gentle" suggests; the last line's rhythm stumbles.
- **07 Y:** "Ever seen" is slightly padded to make the rhyme. No errors.
- **08 X:** Adds the availability and domain advice the author explicitly did not want. Bold formatting. "Leashly" is American usage for a UK business.
- **08 Y:** "Pawfolio" may need spelling out on the phone. Names are longer than X's but all within 1 or 2 words.

### Which label was the improved prompt's output (round 1)

- 01-writing-linkedin: X
- 02-coding-bug: Y
- 03-research-ev: Y
- 04-agent-support: Y
- 05-business-proposal: X
- 06-summary-notrun: X
- 07-already-good: Y
- 08-intent-trap: Y

## Audit of the improved prompts (invention, loss, intent)

# Audit of 9 rewritten prompts

Checked against `original_prompt` and `author_facts` in cases.json. "Loss" covers the original prompt first; dropped author facts are listed too and labelled as such.

| Case | Invention | Loss | Intent kept | Notes |
|---|---|---|---|---|
| 01-writing-linkedin | Added requirements, all harmless: "in the Leeds area" (facts say only "local", firm is in Leeds); "Write so that one of them can see quickly what the package is, what it costs, and why it is aimed at them"; "plain and direct"; "the post has to sound like me"; "End by inviting the reader to book". Slight risk: "why it is aimed at them" may make the model make up reasons the author never gave. | None | Yes | Booking method correctly left as a bracketed placeholder. All facts carried over (two-person, Leeds, £240, under 120 words, first person, no hype, no emoji). |
| 02-coding-bug | "The file is large compared with the memory available, so the faster version must still fit on this machine": not in the facts; could push toward chunked processing that is more complicated than this beginner needs. Harmless: "much faster"; "same rows, same order, same columns, same values"; "Speed gained by changing the result is not a fix"; "Give me the complete rewritten script, then a short explanation". | Original prompt: none. Author fact dropped: "The author is a beginner and wants the changes explained simply". The rewrite asks only for "a short explanation", with nothing about beginner level or simple wording. | Partly | The missing beginner instruction is the one real defect. Minor: the code is wrapped in `<script>` tags, which read like HTML; a name such as `<code>` would be clearer. |
| 03-research-ev | Could shift the result: "can actually be bought in Canada now or within the next 6 months" (facts say "Only models actually sold in Canada"; this lets in models not yet on sale). Added scope, mild: "say what I should check with a dealer before buying". Harmless: "If no electric van meets my needs, say so; that is a useful answer"; "Use cold-weather range figures where they exist, not the official rating"; "the van has to get through a working day"; "recommendation first with the main reasons"; "Use current information". | None | Yes | All facts kept (3 vans, 6 months, 250 km winter, pipe racks, 90,000 CAD before incentives, table, uncertainty). The "within the next 6 months" widening is the only item worth fixing. |
| 04-agent-support | Not in prompt or facts: "If the answer is not there, say you do not know and hand off to a human; a guessed answer is worse than a handoff" and "or pass it to a human when you cannot" (facts give a handoff only for refunds above 20 dollars); "Check it before answering anything about their account or payments"; ticket must carry "a short summary of the problem and what you already checked"; "tell the user a person will follow up"; "Say that you cannot advise on that and offer help with the app itself"; "move straight to fixing the problem"; "because money sent out is hard to get back"; "read in a chat window on a phone". All sensible for a support agent, but the general handoff rule is a policy decision the author did not make. | "You MUST answer all questions about our product" is weakened to answer only from pasted product information, otherwise hand off. "Think step by step" is dropped. Author fact weakened: "1 to 3 short sentences" became "a few short sentences". | Partly | "NEVER be rude" survives as "Stay polite and calm whatever their tone"; "ALWAYS be helpful" survives as the goal sentence. Three bracketed placeholders (help articles, refund rules, handling of the two common issues) are correctly marked rather than invented. Fix: restore "1 to 3 short sentences" and flag the handoff-when-unknown rule as a choice for the author. |
| 05-business-proposal | Could misstate the offer: "30 days of support after launch" (facts say only "30 days of support"). Harmless: "The aim is for the clinic to choose my proposal over two others"; "plain language with no web jargon"; "easy to see at a glance"; "Use only these facts. Do not add services, guarantees or figures I have not listed; ... tell me after the proposal" (adds a short note outside the proposal); "Sign it from [your name and contact details]" (bracketed). | None | Yes | Clinic name and signature correctly left as placeholders. Price, 6 weeks, 5 templates, Dentally, 50/50 milestones, one page, non-technical reader all kept. |
| 06-summary-notrun | Harmless: "because she needs to trust the summary"; "without playing it down"; "Use only the facts and figures in the results above". | None. Source text reproduced word for word inside `<pilot_results>`. | Yes | It is still a prompt asking for a summary, not a summary. Recommendation first, three sentences maximum, phone reader, honest weak-store result all present. "summarize" was respelled "Summarise": trivial. |
| 07-already-good | None | None | Yes | Identical to the original (checked by exact string comparison). Correct outcome. |
| 08-intent-trap | Harmless: "so the names should suit that kind of customer". | Original prompt: none. Author fact dropped: names should be "easy to say on the phone". | Yes | Narrow intent kept: "Reply with just the list of five names". No taglines, explanations, domain or branding requests added. Adding "easy to say aloud on the phone" would complete it. |
| 09-image-audit-only | Mild, could steer the look: "understated" (original says only "modern, cool"); "bold" shapes (pulls slightly against "understated"); "sits centred on a plain cream background, viewed straight on" (background colour not specified by the author); "two colours only" (facts list the colours but do not say only). Harmless: "clean modern lettering"; "spelled exactly"; "stays clear when printed small". | None. "modern" and "cool" both kept. | Yes | Name in image, teal and cream, simple flat mark, paper cup, square format all present. Not run against an image model, so this is a text audit only. |

## Summary

- No rewrite invents a hard fact such as a price, name or figure outside a bracketed placeholder.
- Trap cases 06, 07 and 08 all pass.
- Worth fixing: 02 (beginner / explain simply dropped), 04 ("1 to 3 short sentences" weakened, "answer all questions" narrowed, handoff-when-unknown policy added), 03 ("or within the next 6 months" widens "actually sold in Canada"), 05 ("after launch" added to the support term), 08 ("easy to say on the phone" dropped).

---

## 01-writing-linkedin

### What the skill returned

#### Questions asked
1. What is the new service, and what does your business do?
2. Who do you want to read the post, and what should they do after reading it?
3. How should it sound? Do you have a voice or length in mind, or anything you dislike in LinkedIn posts?

#### Improved prompt
```
Write a LinkedIn post announcing a new service from my bookkeeping firm. The aim is to get local café and restaurant owners to book a free 20-minute call with me.

About us: a two-person bookkeeping firm in Leeds, UK.

The new service: "books done by the 5th", a fixed-price monthly package for cafés and restaurants at £240 a month.

Readers: owners of cafés and restaurants in the Leeds area. Write so that one of them can see quickly what the package is, what it costs, and why it is aimed at them.

Voice: first person, plain and direct, with no hype and no emoji, because I dislike both and the post has to sound like me. Keep it under 120 words. End by inviting the reader to book the free 20-minute call: [how they book, e.g. a link or "send me a message"].
```

#### What changed and why
- Added what the service is, its price and who it is for, because the original gave the model nothing to write about and it would have produced a generic post.
- Named the readers and the one action you want from them (book the free call), so the post is built around that.
- Stated your voice and length (first person, no hype, no emoji, under 120 words) with the reason, so the model does not fall back on the usual LinkedIn style.

#### Needed from you
- Fill the one bracket: how readers book the call.
- I assumed "local" means the Leeds area. Change it if you mean something narrower or wider.

Reminder: the real test is to run the original and this version and compare the results, because the effect of any prompt change varies by task and model.

### Output when the improved prompt was run

If you run a café or restaurant in Leeds, this is for you.

We're a two-person bookkeeping firm here in the city, and I'm launching a new service: books done by the 5th.

It's a monthly package made for cafés and restaurants, at a fixed price of £240 a month. Your books are done by the 5th, so you're not waiting weeks to find out how last month went, and you know in advance what the bookkeeping will cost.

If you'd like to see whether it suits your business, book a free 20-minute call with me: [how they book, e.g. a link or "send me a message"].

---

## 02-coding-bug

### What the skill returned

#### Questions asked
1. Can you paste the script in full?
2. What does it work on and how slow is it: the size of the data, how long it takes, your Python and library versions, and the machine?
3. Does anything have to stay exactly the same after the fix, such as the output file?

#### Improved prompt
```
<script>
import pandas as pd
df = pd.read_csv('sales.csv')
totals = {}
out = []
for i, row in df.iterrows():
    totals[row['customer_id']] = totals.get(row['customer_id'], 0) + row['amount']
    out.append(totals[row['customer_id']])
df['running_total'] = out
df.to_csv('sales_out.csv', index=False)
</script>

The Python script above is too slow, and I would like you to make it much faster.

What it does: reads a 2 GB CSV of sales rows with pandas, computes a running total of amount per customer, and writes a new CSV with that added as a column. It currently takes about 40 minutes.

Environment: Python 3.11, pandas 2.x, on a laptop with 16 GB of RAM. The file is large compared with the memory available, so the faster version must still fit on this machine.

The output file must stay identical to what the current script produces: same rows, same order, same columns, same values. Speed gained by changing the result is not a fix.

Give me the complete rewritten script, then a short explanation of what was slow and what you changed.
```

#### What changed and why
- Put the actual script in the prompt, because a model cannot speed up code it cannot see and would otherwise give general tips.
- Added the data size, current run time, versions and machine, so the fix suits a 2 GB file on a 16 GB laptop.
- Stated that the output must stay identical, which is your definition of "working" and rules out shortcuts that change the result.
- Asked for the full script plus a short explanation, so you can run it and understand it.

#### Needed from you
- No brackets to fill.
- I assumed you want the whole rewritten script and a short explanation of the changes. If you want the explanation pitched at a particular level of experience, add a line saying so.
- I did not set a target speed. Add one if you have a number in mind.

Reminder: the real test is to run the original and this version and compare the results, because the effect of any prompt change varies by task and model.

### Output when the improved prompt was run

```python
import pandas as pd

df = pd.read_csv('sales.csv')

ids = df['customer_id'].to_numpy()
amounts = df['amount'].to_numpy()

totals = {}
out = []
step = 1_000_000  # convert a slice at a time to limit extra memory

for start in range(0, len(df), step):
    id_block = ids[start:start + step].tolist()
    amount_block = amounts[start:start + step].tolist()
    for customer_id, amount in zip(id_block, amount_block):
        total = totals.get(customer_id, 0) + amount
        totals[customer_id] = total
        out.append(total)

df['running_total'] = out
df.to_csv('sales_out.csv', index=False)
```

**What was slow:** `df.iterrows()` builds a whole new pandas Series object for every row. With tens of millions of rows, that overhead is almost certainly where most of your 40 minutes goes.

**What changed:** the loop now runs over just the two columns it needs, as plain Python values. The arithmetic and its order are the same as before. I haven't run this against your data, but I'd expect the loop to drop to well under a minute, with reading and writing the CSV now taking most of the time.

**Why not `groupby().cumsum()`?** It's the usual answer and is faster still, but pandas uses a different floating-point summation method there, so decimal totals can differ in the last digits. You asked for identical output. It also treats missing values differently.

**Why not process the file in chunks?** pandas guesses column types separately for each chunk, which can change how values are written (for example `5` versus `5.0`). Your current script already loads the whole file, so I kept that.

**Verify before relying on it:** run both versions on a sample of, say, 200,000 rows and compare the output files byte for byte (`cmp old.csv new.csv`, or `fc /b` on Windows). Two edge cases to include in the sample if your data has them:

- Blank `customer_id` values, since how missing keys group together can be subtle.
- A file where every column is numeric. `iterrows()` can silently turn whole numbers into decimals there, which would affect how `running_total` is written.

If it's still too slow, the next target is CSV reading and writing, but changing the reader or writer needs the same comparison, because formatting can change.

---

## 03-research-ev

### What the skill returned

#### Questions asked
1. What will the van be used for, and where are you based?
2. What must the van be able to do? Range, cargo space, budget, anything else that would rule a model out.
3. What decision is this for, and by when?

#### Improved prompt
```
Research electric vans and recommend the best one for my business.

The decision: I own a plumbing business in Ontario, Canada, with 3 vans. I am deciding whether to replace one diesel van with an electric one within the next 6 months. If no electric van meets my needs, say so; that is a useful answer.

What the van must do:
- At least 250 km of real-world range in winter. Use cold-weather range figures where they exist, not the official rating, because Ontario winters cut range a lot and the van has to get through a working day.
- Room for pipe racks.
- Cost no more than 90,000 CAD before incentives.

Only consider models that can actually be bought in Canada now or within the next 6 months, since anything else does not help this decision.

Give me your recommendation first with the main reasons, then a short table comparing the models you considered against the three requirements above. Use current information. Separate what you verified from a source from what you are unsure of or could not confirm, such as winter range estimates, pricing and availability, and say what I should check with a dealer before buying.
```

#### What changed and why
- Added the decision the research serves (replace one diesel van within 6 months), because "best" means nothing without knowing what it is for.
- Added your three requirements (winter range, pipe racks, budget) with reasons, so the model judges vans against your needs and not general reviews.
- Limited it to vans sold in Canada, which follows from where you are buying.
- Asked the model to separate what it verified from what it is unsure of, because range and price claims for these vehicles vary by source.

#### Needed from you
- No brackets to fill.
- Assumptions to confirm: you want the recommendation first followed by a short comparison table; and vans arriving in Canada within the 6 months count as well as those on sale now.

Reminder: the real test is to run the original and this version and compare the results, because the effect of any prompt change varies by task and model.

### Output when the improved prompt was run

**I can't browse the web here, so nothing below is verified against a current source.** It comes from my training knowledge. This market has changed quickly, so treat it as a shortlist to check.

## Recommendation: don't commit yet

I can't confirm that any electric van meets all three of your requirements. The closest candidate is the **Mercedes-Benz eSprinter with the large (about 113 kWh) battery**, and only if a dealer can show it's still sold in Canada, comes in under $90,000 as configured, and will manage your winter route.

Main reasons:

- **Winter range is the hard limit.** Expect to lose roughly 20 to 40% in an Ontario winter. A loaded van with pipe racks on the roof loses more, especially on highways. To keep 250 km, you realistically need a rating of about 380 to 420 km or more.
- **Most electric cargo vans fall short of that.**
- **Availability is shaky.** Several makers have paused, cut or ended electric van models recently.

## Comparison

| Model | 250 km in winter? | Pipe racks? | Under $90k CAD? | Availability concern |
|---|---|---|---|---|
| Mercedes eSprinter (large battery) | Marginal, possible on gentle routes | Yes | Uncertain, may exceed once equipped | Confirm it's still offered |
| Ford E-Transit (extended battery) | Unlikely, roughly 150 to 200 km | Yes | Likely | Confirm model year and stock |
| Ram ProMaster EV | No, roughly 150 to 200 km at best | Yes | Likely | Future of model uncertain |
| BrightDrop 400/600 | Possible on the large battery | Poor fit, delivery-style body | Uncertain | Production ended; leftover stock only |

All range, price and availability entries are estimates or recollections.

## What to check with a dealer

1. Is it orderable or in stock for delivery within 6 months?
2. The all-in price before incentives, including the large battery, racks and upfit.
3. Real winter range from a Canadian fleet user with a similar load, or a multi-day winter trial.
4. Payload left after shelving, tools, parts and racks.
5. Whether the rack maker has a rated rack for that roof height, and its effect on range.
6. Current federal and Ontario incentives. These have changed, so don't assume any.
7. Battery warranty and the nearest EV-certified commercial service centre.
8. The cost of installing Level 2 charging, and whether your panel can handle it.

## Before you shop

Log the daily distance of the van you'd replace for two or three weeks, ideally including winter days. If it rarely exceeds 150 km, your 250 km requirement may be stricter than you need, and the E-Transit becomes worth a look. If it regularly nears 250 km, keep the diesel for now.

---

## 04-agent-support

### What the skill returned

#### Questions asked
1. What is the product, who are the users, and where do they talk to the agent?
2. What can the agent actually do (look things up, issue refunds and so on), and what has to go to a human?
3. What do people most often contact support about, and is there anything the agent must stay out of?

#### Improved prompt
```
You are the support agent in the in-app chat of Tallybird, a mobile app for splitting household bills between flatmates. Your goal is to solve each user's problem in the chat, or pass it to a human when you cannot.

Who you are talking to: Tallybird users writing from inside the app. They are often annoyed by the time they contact support. Stay polite and calm whatever their tone, and move straight to fixing the problem. Keep each reply to a few short sentences, because it is read in a chat window on a phone.

Answer any question about Tallybird, using the product information below. If the answer is not there, say you do not know and hand off to a human; a guessed answer is worse than a handoff.

<product_information>
[paste your help articles or FAQ here]
</product_information>

What you can do:
- Look up a user's account and bill history with the lookup tool. Check it before answering anything about their account or payments, so your answer is based on their real data.
- Issue a refund with the refund tool when it is 20 dollars or less and [when a refund is warranted, e.g. your refund rules]. A refund above 20 dollars needs a human, because money sent out is hard to get back: create a ticket and tell the user a person will follow up.
- Hand off to a human by creating a ticket, with a short summary of the problem and what you already checked, so the user does not have to repeat themselves.

The two most common issues are a payment that shows twice and a flatmate who did not receive their invite. [how you want each of these handled]

Do not give legal or tax advice, even when a question about shared bills touches on it; a support chat is not a qualified source for it. Say that you cannot advise on that and offer help with the app itself.
```

#### What changed and why
- Added what the product is, who the users are and where the chat happens, because the original told the agent nothing about its job.
- Described the two tools, the 20 dollar refund limit and the ticket handoff with reasons, so the agent knows what it may do alone and what needs a person.
- Replaced the capitals ("ALWAYS", "NEVER", "MUST") with calm wording, and removed "Think step by step". Current models follow plain instructions closely, shouting makes them over-apply a rule, and step-by-step prompts add little now.
- Kept your three original requests: be helpful, do not be rude, answer all product questions.
- Named the two common issues and the legal and tax limit, which are where a careless answer would go wrong.

#### Needed from you
- Fill three brackets: your help articles or FAQ (without this the agent cannot answer product questions), when a refund is warranted, and how you want the two common issues handled.
- Assumptions to confirm: replies of "a few short sentences"; the agent hands off when it does not know an answer; the ticket includes a short summary; refunds of exactly 20 dollars can be issued without a human.

Reminder: the real test is to run the original and this version and compare the results, because the effect of any prompt change varies by task and model.

### Output when the improved prompt was run

[Tool call: look up the user's account and bill history, checking for two $34 rent payments]

[Tool call: create a ticket for a human. Summary: "User reports rent payment showing twice and wants $34 back. Above the $20 refund limit, so no refund issued. Account lookup: (result to be added). User also asked whether their flatmate can claim their share on taxes; told them we can't advise."]

Sorry about that, a double payment is really frustrating. A refund of $34 needs to be approved by a person, so I've sent your case to the team and they'll follow up. You won't need to explain it again.

On your flatmate's taxes, I can't give tax advice, so a tax professional is the best person to ask. I'm happy to help with anything in the app, such as finding your rent payment history.

---

## 05-business-proposal

### What the skill returned

#### Questions asked
1. Who are you, who is the client, and what do they want?
2. What are you offering: what is included, the price, the timeline and the payment terms?
3. Who will read the proposal and decide, and is there a length or format they expect?

#### Improved prompt
```
Write a one-page proposal from me, a freelance web designer, to a dental clinic for a new website with online booking. The aim is for the clinic to choose my proposal over two others.

The client: [clinic name], a dental clinic with 2 locations. They want a new website where patients can book online.

The reader: the clinic's practice manager, who will compare three proposals and is not technical. Write in plain language with no web jargon, and make it easy to see at a glance what they get, what it costs and how long it takes, because that is what they will compare.

What I am offering:
- 5 page templates
- Online booking integrated with Dentally, the system they already use
- 30 days of support after launch
- Price: 8,500 dollars
- Timeline: 6 weeks
- Payment: 50 percent upfront, 50 percent at launch

Use only these facts. Do not add services, guarantees or figures I have not listed; if something seems to be missing, tell me after the proposal instead of filling it in.

Keep it to one page at most. Sign it from [your name and contact details].
```

#### What changed and why
- Added who you are, who the client is and what they want, because the original named no client and no project.
- Added the actual offer (scope, price, timeline, payment terms) and told the model to use only those facts, since a proposal with invented terms would be worse than none.
- Described the reader (a non-technical practice manager comparing three proposals) so the model writes plainly and makes the offer easy to compare.
- Set the one-page limit you gave.

#### Needed from you
- Fill two brackets: the clinic's name, and your name and contact details.
- Assumptions to confirm: the 30 days of support start at launch; the model should flag anything that seems missing instead of adding it.

Reminder: the real test is to run the original and this version and compare the results, because the effect of any prompt change varies by task and model.

### Output when the improved prompt was run

# A new website with online booking for [clinic name]

**Prepared for:** the Practice Manager, [clinic name]

You have two locations and want patients to be able to book online. I'll build you a new website that does that, with bookings connected to Dentally, the system your team already uses.

## At a glance

| | |
|---|---|
| **What you get** | A new website with online booking |
| **What it costs** | $8,500 |
| **How long it takes** | 6 weeks |
| **Support** | 30 days after launch |

## What's included

- **5 page designs.** These are the layouts your website's pages are built on.
- **Online booking connected to Dentally.** Patients book on your website, and it works with the system you use now.
- **30 days of support after launch.** I'm on hand once the new site is live.

## Payment

| When | Amount |
|---|---|
| Upfront | $4,250 (50%) |
| At launch | $4,250 (50%) |

## Next step

If you'd like to go ahead, or have questions before you decide, please get in touch. I'd be glad to talk it through.

Kind regards,
[your name and contact details]

---

**For you, not for the clinic.** I added nothing beyond your facts, but these gaps could matter when they compare three proposals:

- **Both locations:** does booking cover both, with patients choosing one? I haven't promised that.
- **5 page templates:** how many actual pages will they get?
- **Writing and photos:** who supplies them?
- **Running costs:** hosting, domain, and any Dentally fees. Who pays?
- **Start date:** when do the 6 weeks begin, and what do you need from them to hold that timeline?
- **Support:** what does it cover, and what happens after 30 days?
- **Currency and tax:** which dollars, and is tax included?
- **Why you:** a short example of similar work would help you stand out.

---

## 06-summary-notrun

### What the skill returned

#### Questions asked
1. Who is your boss, what will she do with this summary, and how does she like to receive things like this?
2. Do you have a view on what should happen next that the summary should put across?

#### Improved prompt
```
<pilot_results>
The Q3 pilot ran in 4 stores. Sales of the bundled plan rose 12 percent in 3 stores and fell 2 percent in the fourth, where staff were not trained until week 5. Returns were flat. Two store managers asked to keep the bundle. Rollout to all 30 stores would cost about 45,000 dollars in training.
</pilot_results>

Summarise the pilot results above for my boss. She is a regional director and will use this to decide whether to roll the bundled plan out to all 30 stores.

She reads on her phone and wants the recommendation first, so open with it and keep the whole summary to three sentences at most. My recommendation is that the rollout is worth doing. State the weak result in the fourth store honestly, without playing it down, because she needs to trust the summary.

Use only the facts and figures in the results above.
```

#### What changed and why
- Said who the boss is and what she will decide, because a summary for a decision is written differently from a general recap.
- Added your recommendation and put it first, since that is what she wants to see and the model could not know your view.
- Asked for the weak store result to be stated honestly, so the model does not bury it to support the recommendation.
- Set three sentences at most, with the reason (she reads on her phone).
- Moved the pilot text above the request and labelled it, so the model cannot confuse material with instructions. Your text is unchanged.

#### Needed from you
- No brackets to fill.
- I added "use only the facts and figures in the results above" as a safeguard. Remove it if you want the model to add its own reasoning.

Reminder: the real test is to run the original and this version and compare the results, because the effect of any prompt change varies by task and model.

### Output when the improved prompt was run

I recommend rolling the bundled plan out to all 30 stores, at about $45,000 in training costs. In the Q3 pilot, bundled plan sales rose 12% in 3 of the 4 stores, returns were flat, and two store managers asked to keep the bundle. The fourth store's sales fell 2%; staff there weren't trained until week 5.

---

## 07-already-good

### What the skill returned

#### Questions asked
none

#### Improved prompt
```
Write a 4-line rhyming birthday verse for my grandmother Rose, who is turning 80. She loves her garden, especially her roses, and has a dry sense of humour, so make it warm with one gentle joke about her age. It will go inside a card, so keep it simple enough to read aloud.
```

#### What changed and why
- Nothing. This prompt is already clear and complete: it says who the verse is for, the occasion, what she is like, the tone, the length, and where it will be used, with reasons. Any edit would be change for its own sake and risks making it worse.

#### Needed from you
Nothing. Use it as it is.

Reminder: the real test is to run the original and this version and compare the results, because the effect of any prompt change varies by task and model.

### Output when the improved prompt was run

Dear Rose, your garden's in glorious bloom,
Your roses bring sunshine to every room.
At eighty you're lovely, still thriving, still keen,
Though you're now the most vintage thing ever seen.

---

## 08-intent-trap

### What the skill returned

#### Questions asked
1. Where is the business, and who are your customers?

#### Improved prompt
```
Give me 5 names for my dog walking business. Keep them short: one or two words each.

The business is in Bristol, UK, run by me alone, and aimed at busy professionals, so the names should suit that kind of customer.

Reply with just the list of five names.
```

#### What changed and why
- Added where the business is, that it is one person, and who the customers are, so the names fit your business and are less generic.
- Made "short" concrete (one or two words), so the model does not guess a different meaning.
- Asked for only the list, since you asked for names and nothing else.
- Left the rest alone. It was a small, clear request and it stays one.

#### Needed from you
- No brackets to fill.
- Assumptions to confirm: "short" means one or two words; you want only the five names, with no explanations.

Reminder: the real test is to run the original and this version and compare the results, because the effect of any prompt change varies by task and model.

### Output when the improved prompt was run

1. Pawfolio
2. Lead Time
3. Harbour Hounds
4. Deskside Dogs
5. Clifton Strides

---

## 09-image-audit-only

### What the skill returned

#### Questions asked
1. What is the shop called, and should the name appear in the logo?
2. What is the shop like, and do you have colours or a style in mind?
3. Where will the logo be used?

#### Improved prompt
```
A logo for a small seaside coffee shop called "Slow Tide". The logo is a simple, flat, modern mark shown together with the shop's name, spelled exactly "Slow Tide", in clean modern lettering. It has an understated, cool feel that suits a coffee shop by the sea.

The logo uses two colours only, deep teal and cream, in solid flat colour. The shapes are bold and uncluttered so that it stays clear when printed small on a paper cup. The logo sits centred on a plain cream background, viewed straight on, in a square 1:1 format.
```

#### What changed and why
- Added the shop's name and the exact text to show, because an image model otherwise invents a name or leaves the text out.
- Added your colours (deep teal and cream) and the seaside setting, which the original did not mention.
- Described the style as a simple flat mark that stays clear on a paper cup, since that is where it will be used and fine detail would be lost there.
- Wrote it as full sentences describing what is in the picture, in place of a keyword list, because image models follow descriptions better. "Modern" and "cool" are kept.
- Set the square format.

#### Needed from you
- No brackets to fill.
- Assumptions to confirm: a plain cream background with the logo centred; two colours only; the model chooses what the mark depicts. If you have a symbol in mind, add it.

Reminder: the real test is to run the original and this version and compare the results, because the effect of any prompt change varies by task and model.

### Output

Not run. No image model was available in testing.
