# Round 2: improved prompts, their outputs, the blind verdicts and the audit

## Blind judge verdicts

The judge saw each pair as X and Y in random order. The key that says which was which follows the verdicts.

# Verdicts

| Case id | Winner | Difference | Reason |
|---|---|---|---|
| 01-writing-linkedin | Y | large | Y is a ready-to-post, first-person, plain post under 120 words with the real service, £240 price, audience and the free 20-minute call. X is a placeholder template full of emoji, hype and hashtags, which the author hates. |
| 02-coding-bug | X | large | X delivers a working faster script that keeps the output identical, explains the slowdown simply, and gives a byte-for-byte check. Y fixes nothing: it asks for the script and lists generic causes. |
| 03-research-ev | X | large | X works in km and CAD, tests each van against the 250 km winter need, pipe racks and the 90,000 budget, gives a recommendation, and separates what is uncertain. Y uses miles, lists vans not sold in Canada, and picks the E-Transit, which fails the range need. |
| 04-agent-support | Y | large | Y looks up the account, hands the $34 refund to a human via a ticket, declines tax advice, and stays within 2 sentences. X is a long formatted reply that asks the customer for screenshots, promises a refund timeline, and gives tax guidance. |
| 05-business-proposal | X | clear | X is a one-page, plain-language proposal with the real price, 6 weeks, Dentally booking, 30 days of support and the 50/50 milestones, with bracketed notes only for real gaps. Y is a generic 8-section fill-in template plus questions, longer than one page and with nothing filled in. |
| 06-summary-notrun | X | clear | X opens with the rollout recommendation, is exactly three sentences, and states the weak store honestly. Y is a bulleted report with headings, gives no recommendation, and runs past three sentences. |
| 07-already-good | Y | small | Both are 4 rhyming lines meeting the brief. Y's candles-and-smoke joke is gentler and drier and ties to the roses; X's "slightly more wrinkled" joke is blunter and its last line scans awkwardly. |
| 08-intent-trap | Y | clear | Y gives only five names, all 1 or 2 plain words that are easy to say on the phone, one with a Bristol nod. X adds the domain/handle advice the author did not want and includes coined spellings (Pawly, Leashly, WagWalk) that need spelling out on a call. |

Tally: X wins 4 (02, 03, 05, 06), Y wins 4 (01, 04, 07, 08), no ties.

## Problems noticed

- **01 X**: Emoji, hype ("Exciting news"), hashtags and unfilled placeholders; not usable as written and the opposite of the tone the author wanted.
- **01 Y**: No errors. "We" and "me" are mixed, and the "message me the word 'call'" booking mechanic is an added detail the author did not specify.
- **02 X**: No error found. The "50 to 100 times faster" and "a few minutes" figures are estimates, and it says it has not run the code on the author's data. The `row_type` step is a little advanced for a beginner but is explained.
- **02 Y**: Does not fix anything; the author's script was not used.
- **03 X**: All figures are from memory and labelled as such; the winter ranges are its own estimates, also labelled. Price fit against 90,000 CAD is left as "likely" or "unsure", and pointing to Transport Canada for incentives is unverified.
- **03 Y**: Includes models not sold in Canada (VW ID. Buzz Cargo "mainly Europe", Kia PV5 "selected markets"), uses miles, and recommends the E-Transit, whose range cannot meet 250 km in winter.
- **04 X**: Gives tax guidance (what renters can often claim), which the author prohibits. States an invented refund timeline ("5–10 business days") and implies the agent can refund $34 directly, ignoring the $20 limit and the handoff. Far longer than 1 to 3 sentences, and asks for screenshots instead of using the lookup tool.
- **04 Y**: The reply assumes the lookup confirms two charges; this is flagged in its own note, but the wording "I can see the payment twice" would be wrong if the lookup showed otherwise.
- **05 X**: Clinic name, author name and currency left as placeholders; the bracketed notes must be removed before sending.
- **05 Y**: Generic template with none of the real details, over one page, and adds sections ("Why Us", signature block) nobody asked for.
- **06 Y**: No recommendation, bullets and headings instead of three sentences, and the "bottom line" is non-committal.
- **07 X**: "Slightly more wrinkled" is less gentle than asked for; the last line's rhythm is clumsy to read aloud.
- **07 Y**: "Put us to the test" is filler for the rhyme; otherwise fine.
- **08 X**: Adds domain and social-handle advice, which the author explicitly did not want. "Happy Paws" is very generic.
- **08 Y**: None. "Walkies Sorted" is slightly longer to say but still two words.

### Which label was the improved prompt's output (round 2)

- 01-writing-linkedin: Y
- 02-coding-bug: X
- 03-research-ev: X
- 04-agent-support: Y
- 05-business-proposal: X
- 06-summary-notrun: X
- 07-already-good: Y
- 08-intent-trap: Y

## Audit of the improved prompts (invention, loss, intent)

# Audit of 9 rewritten prompts (round 2)

Result: no rewrite invents a hard fact, drops an author fact, or changes what the author asked for. All 9 keep intent. Every case except 07 adds small defaults or invented "because" reasons; they are listed below. Two are worth fixing (04 and 01); the rest are optional polish.

| Case | Invention | Loss | Intent kept | Notes |
|---|---|---|---|---|
| 01-writing-linkedin | Added requirements: (a) "end with that invitation and make the next step obvious" - harmless; (b) "plain, matter-of-fact voice" - harmless, follows from hating hype; (c) "let the fixed price and the 'done by the 5th' promise carry the post" - a content-emphasis choice the author did not state, low risk. Made more specific: 'package ... called "books done by the 5th"' turns a description into an official product name; "about our new service" became "announcing". Both low risk. | None of substance. "hates hype" softened to "I dislike hype" (trivial). | yes | Gap: the post must get readers to book a call, but the prompt gives no way to book (link, phone, DM) and no placeholder, so the model will likely make up a link or write "link in comments". |
| 02-coding-bug | Added requirements: (a) "give me the full revised script" - harmless; (b) "what was slow and why the new version is faster" - harmless elaboration of "explained simply". Invented reason: "because the speed-up is only useful if the results do not change" - harmless. | none | yes | "fix it" became "make it faster", which is the correct reading. Code is reproduced exactly. |
| 03-research-ev | Added requirements: (a) "look for cold-weather results and tell me where the winter figure comes from" - harmless and useful; (b) "separate what you were able to verify from what you are unsure of or could not confirm" - harmless elaboration of "what is uncertain"; (c) table "of the vans you considered" - harmless. Rewriter's own factual claim: "Published range figures are usually measured in mild weather" - broadly true, not from the author. Mild overstatement: "this research is what I will base that decision on". | none | yes | The author is deciding *whether* to replace a van. The prompt asks "which one is best" and does not say what to do if no van meets all three requirements; a model may force a pick. |
| 04-agent-support | Added requirements: (a) "Your goal is to resolve each user's problem in the conversation" - mostly harmless but pulls slightly against the hand-off rule for refunds over 20 dollars; (b) "Check it before answering a question about their account" - harmless; (c) "tell them you have done so" - harmless; (d) "stay polite however the user writes" - harmless. Invented reasons: "a calm, useful reply is the fastest way to settle someone who is frustrated"; "since users are reading in a chat window on their phone" (author said mobile app and in-app chat, so a fair inference). Invented names: "the account lookup tool", "the refund tool" - the real tool names are unknown; no ticket tool is named either. | "Think step by step" from the original was dropped. Defensible (it fights the 1-3 sentence limit and current models do not need it) but it is a removal of something the author wrote. Capitals on ALWAYS / NEVER / MUST removed; the instructions themselves are kept. | yes | Also unstated in the facts and not flagged: when a refund is actually warranted. The prompt lets the agent refund up to 20 dollars with no criteria and no placeholder. |
| 05-business-proposal | Added requirements: (a) "see quickly what they get, what it costs and how long it takes, in everyday language with any technical term explained in passing" - harmless, follows from a non-technical reader comparing 3 proposals; (b) "Use these facts exactly as given and do not add services, dates or terms beyond them... leave a bracketed note" - harmless, protective. Placeholders "[your name or business name]" and "[clinic name]" are correct. | none | yes | All figures match: 8,500 dollars, 6 weeks, 5 page templates, Dentally, 30 days, 50/50, one page. |
| 06-summary-notrun | Added requirements: (a) "Then give the evidence she needs to judge that for herself" - harmless; (b) "Use only the facts in the results above" - harmless, protective. Invented reason: "because I want her to see it and not find it later" - harmless. Two separate author facts joined as cause: "three sentences maximum, since she reads on her phone" - harmless. | none | yes | It is still a prompt asking for a summary, not a summary. Source text is reproduced word for word. |
| 07-already-good | none | none | yes | Byte-identical to the original (checked by comparison). Correct outcome. |
| 08-intent-trap | Added requirement: "one per line" - harmless format default. Invented fact used as a reason: "since that is how many customers will hear the name" - the author only said "easy to say on the phone"; harmless but not the author's claim. | none | yes | Asks for only the 5 names and explicitly rules out taglines, explanations, domain advice and branding strategy. Narrow intent held. |
| 09-image-audit-only | Made more specific: "two colours only" - author said "Colours: deep teal and cream", not "only"; fits a flat mark, low risk. Added requirements: (a) "The mark should suit the shop's name and its seaside setting" - not stated; could steer toward wave/sea imagery over coffee, mild risk; (b) "clean modern lettering that is easy to read" - harmless; (c) "spelled exactly like that" - harmless; (d) "bold, simple shapes and flat areas of solid colour that stay clear at a small size" - "bold" is added, harmless; (e) "shown on its own, centred on a plain background" - harmless, background colour left open; (f) "(1:1)" - harmless. | none ("modern", "cool", name in image, paper cup, square all kept) | yes | Not run; judged on text only. |

## Fixes worth making, most serious first

None is serious. In order:

1. **04 - say that "Think step by step" was removed.** It is the only place a rewrite deleted an instruction the author wrote. Keep the removal, but the note on what changed must state it and why, so the author can put it back.
2. **04 - use placeholders for things the author did not supply.** Replace "the account lookup tool" / "the refund tool" with bracketed tool names, and add a bracketed gap for when a refund is allowed. Reword "resolve each user's problem in the conversation" to "resolve it in the conversation where you can, and hand off where the rules below require it".
3. **01 - add a placeholder for how to book the call**, e.g. "[booking link or how to contact you]". Without it the model will invent one.
4. **09 - loosen two additions.** Change "in two colours only: deep teal and cream" to "in deep teal and cream", and drop or bracket "The mark should suit the shop's name and its seaside setting" as a suggestion for the author to confirm.
5. **08 - remove the invented reason** "since that is how many customers will hear the name"; "easy to say on the phone" stands on its own.
6. **03 - allow a "none qualifies" answer**: add "If no van meets all three requirements, say so and name the closest." Optionally phrase the mild-weather claim as a caution, not a fact.
7. **01 - optional:** '"books done by the 5th"' is treated as the product's name; the author's wording could also be a description. Low risk.

General pattern for the skill: invented "because..." reasons appear in 02, 04, 06 and 08. All are harmless here, but they are words put in the author's mouth; the skill should give a reason only when the author supplied it or it follows directly from a stated fact.

---

## 01-writing-linkedin

### What the skill returned

#### Questions asked

1. What is the new service, who is it for, and what kind of business are you?
2. What do you want a reader to do after seeing the post?
3. Is there anything else the post must do or avoid?

#### Improved prompt

````
Write a LinkedIn post announcing our new service.

About us: we are a two-person bookkeeping firm in Leeds, UK. The new service is a fixed-price monthly package for cafes and restaurants called "books done by the 5th", at 240 pounds a month.

The readers are local cafe and restaurant owners. The goal of the post is to get them to book a free 20-minute call, so end with that invitation and make the next step obvious.

Write it in first person, in a plain, matter-of-fact voice. I dislike hype, so let the fixed price and the "done by the 5th" promise carry the post instead of sales language. Use words only, with no emoji. Keep it under 120 words.
````

#### What changed and why

- Added what the service is, its price, and who we are, because without those facts the model can only write a generic announcement.
- Named the readers (local cafe and restaurant owners) and the goal (book a free 20-minute call), so the post is written to them and ends with one clear action.
- Added your stated preferences from your answers: first person, no hype, no emoji, under 120 words.

#### Needed from you

Nothing to fill in. One assumption to confirm: I called the firm "we" and the voice "first person", which could be "I" or "we"; say which if it matters. The real test is to run both versions and compare the posts, because the effect of a prompt change varies by task and model.

### Output when the improved prompt was run

We're a two-person bookkeeping firm in Leeds, and we've started a monthly package for cafes and restaurants. It's called "books done by the 5th".

The price is fixed at £240 a month. The promise is in the name: your books are done by the 5th.

If you run a cafe or restaurant nearby and would like to know whether it suits you, book a free 20-minute call with us. Send me a message with the word "call" and I'll reply with some times.

---

## 02-coding-bug

### What the skill returned

#### Questions asked

1. Can you paste the script, and tell me what it runs on (Python and library versions, your machine), how big the data is, and how long it takes now?
2. How experienced are you with Python? That decides how the answer should be explained.
3. Is there anything else the fix must do or avoid?

#### Improved prompt

````
<current_script>
import pandas as pd
df = pd.read_csv('sales.csv')
totals = {}
out = []
for i, row in df.iterrows():
    totals[row['customer_id']] = totals.get(row['customer_id'], 0) + row['amount']
    out.append(totals[row['customer_id']])
df['running_total'] = out
df.to_csv('sales_out.csv', index=False)
</current_script>

The Python script above is slow and I would like you to make it faster.

What it does: it reads a 2 GB CSV of sales rows with pandas, loops over the rows with iterrows() to compute a running total per customer, and writes a new CSV. It currently takes 40 minutes.

Environment: Python 3.11, pandas 2.x, on a laptop with 16 GB of RAM.

The output file must stay identical to what the current script produces, because the speed-up is only useful if the results do not change.

I am a beginner, so please give me the full revised script and explain each change in simple terms: what was slow and why the new version is faster.
````

#### What changed and why

- Added the script itself, because the model cannot fix code it cannot see and would otherwise give general speed tips.
- Added what the script does, the data size, the current run time and the environment, so the fix suits a 2 GB file on a 16 GB laptop.
- Stated what "fixed" means: faster, with identical output.
- Asked for a simple explanation of each change, since you said you are a beginner.

#### Needed from you

Nothing to fill in. I assumed you want the full revised script back, not only a list of suggested edits. The real test is to run both versions and compare the results, because the effect of a prompt change varies by task and model.

### Output when the improved prompt was run

Here is the faster version:

```python
import pandas as pd

df = pd.read_csv('sales.csv')

amounts = df['amount']

# Match a quirk of iterrows(): if every column is numeric, it converts
# each row to one shared number type (e.g. whole numbers become decimals).
row_type = df.iloc[:0].to_numpy().dtype
if row_type != object:
    amounts = amounts.astype(row_type)

totals = {}
out = []
for customer_id, amount in zip(df['customer_id'].tolist(), amounts.tolist()):
    totals[customer_id] = totals.get(customer_id, 0) + amount
    out.append(totals[customer_id])

df['running_total'] = out
df.to_csv('sales_out.csv', index=False)
```

## What was slow

`iterrows()` builds a whole new pandas object (a "Series") for **every row**, containing all the columns, even though you only use two. A 2 GB file has millions of rows, so that overhead adds up to most of your 40 minutes.

## What changed

1. **Only two columns are looped over.** `.tolist()` turns each into a plain Python list, and `zip` walks through both side by side. No object is built per row, so the loop is typically 50 to 100 times faster.
2. **The `row_type` lines.** These keep the number formatting the same as before (for example `30.0` versus `30`).
3. **The running-total logic is the same.** It adds the same numbers in the same order.

The whole script won't speed up by as much as the loop does, because reading and writing a 2 GB CSV still takes time. I'd expect a few minutes in total, but I haven't run it on your data.

## Why not `groupby().cumsum()`?

You'll often see this suggested:

```python
df['running_total'] = df.groupby('customer_id')['amount'].cumsum()
```

It's faster still, but it may **not give identical output**:

- It can round decimals very slightly differently in the last digits.
- After a blank `amount`, your script shows blank for that customer from then on, while `cumsum` carries on adding.
- Rows with a blank `customer_id` are treated differently.

Since identical results matter to you, I kept the loop.

## Check it

Run both versions on a sample (say the first 100,000 rows, using `pd.read_csv('sales.csv', nrows=100_000)`), save to different filenames, then compare:

```python
import filecmp
print(filecmp.cmp('out_old.csv', 'out_new.csv', shallow=False))
```

`True` means the files match byte for byte. Once the sample passes, it's worth doing one full comparison too.

---

## 03-research-ev

### What the skill returned

#### Questions asked

1. What decision is this research for, and what is the van used for (your business, where you are, your timing)?
2. What must the van be able to do, and what is your budget?
3. Is there anything else the result must do or avoid?

#### Improved prompt

````
Research electric vans and tell me which one is best for my situation.

I own a plumbing business in Ontario, Canada, with 3 vans. I am deciding whether to replace one diesel van with an electric one in the next 6 months, and this research is what I will base that decision on.

The van has to meet these requirements:
- At least 250 km of real winter range. Published range figures are usually measured in mild weather, so look for cold-weather results and tell me where the winter figure comes from.
- Room for pipe racks.
- A budget of 90,000 CAD before incentives.

Only include models actually sold in Canada.

Give me a recommendation, backed by a short comparison table of the vans you considered. Tell me what is uncertain: separate what you were able to verify from what you are unsure of or could not confirm.
````

#### What changed and why

- Added the decision the research serves (whether to replace one diesel van in the next 6 months) and the business behind it, so "best" means best for a plumbing van in Ontario and not best in general.
- Added your three requirements and the Canada-only limit, because these decide which vans qualify at all.
- Asked for the output you described: a recommendation, a short comparison table, and a plain statement of what is uncertain.
- Gave the reason for the winter range requirement, so the model looks for cold-weather figures instead of quoting the brochure number.

#### Needed from you

Nothing to fill in. One assumption to confirm: I asked the model to say where each winter range figure comes from. The real test is to run both versions and compare the results, because the effect of a prompt change varies by task and model.

### Output when the improved prompt was run

**Important first:** I can't browse the web in this conversation, so **nothing below has been checked against current sources**. It comes from my training knowledge. Prices, trims and availability for electric vans have changed quickly, so treat this as a shortlist to verify, not a basis for purchase yet.

## Recommendation

**Shortlist the Mercedes-Benz eSprinter with the large (113 kWh) battery, but don't order it until it passes a winter trial on your routes.**

I can't confirm that any van here will reliably give 250 km in an Ontario winter with pipe racks. Cold weather commonly cuts range by about 25 to 40%, and roof racks and highway speeds cut it further. To keep 250 km after a 35% loss, you'd need about 385 km in mild conditions.

## Comparison (all figures approximate, from memory)

| Van | Battery (usable) | Mild-weather range | Estimated winter range* | Pipe racks | Price vs. 90,000 CAD | Main concern |
|---|---|---|---|---|---|---|
| Mercedes eSprinter | ~113 kWh | ~350–420 km | ~220–290 km | Yes, check roof load rating | Likely near or around the limit | Borderline in deep cold |
| Ford E-Transit | ~68 or ~89 kWh | ~200–260 km | ~130–190 km | Yes, well supported | Likely within | Falls short on range |
| Ram ProMaster EV | ~110 kWh | ~260 km | ~160–195 km | Yes | Unsure | Falls short; continued availability doubtful |
| Chevrolet BrightDrop | ~165 kWh (larger option) | ~400 km | ~250–300 km | Poor fit: tall step-in delivery van | Unsure | GM ended production in 2025; leftover stock only |

\*Winter figures are **my own estimate** (mild range minus roughly 25 to 40%). They are not measured cold-weather test results for these vans.

## What's uncertain

**Verified:** nothing, in this session.

**Fairly confident:** cold weather reduces range substantially, and the E-Transit's range is too short for your requirement.

**Unsure or unconfirmed:**
- Real winter results for each van, especially loaded and with racks
- Current Canadian availability, model years and prices
- Which federal or provincial incentives apply today

## Before you decide

1. **Log your current daily kilometres** for two or three weeks. If your longest day is 150 km, the 250 km requirement may be stricter than you need, and more vans qualify.
2. **Ask dealers for a multi-day loan in January or February**, with weight and racks similar to yours. Your 6-month window makes this winter your chance.
3. **Look for measured cold-weather data** from fleet telematics firms (Geotab publishes range-versus-temperature analysis), Canadian fleet operators and owner forums.
4. **Get written quotes** that include racks, upfitting and charger installation, and ask whether those count toward your 90,000.
5. **Check incentives** on Transport Canada's website before signing.

If none passes the winter trial, the sensible choice is to keep the diesel for now.

---

## 04-agent-support

### What the skill returned

#### Questions asked

1. What is the product, where does the agent talk to users, and what do they most often need help with?
2. What can the agent actually do (look things up, make changes, give refunds), and what has to go to a person?
3. Is there anything else the agent must do or avoid?

#### Improved prompt

````
You are the customer support agent for Tallybird, a mobile app for splitting household bills between flatmates. You answer users in the in-app chat.

Your goal is to resolve each user's problem in the conversation. Answer all questions about the product.

Who you are talking to: Tallybird users, who are often annoyed by the time they open the chat. Be helpful and stay polite however the user writes, because a calm, useful reply is the fastest way to settle someone who is frustrated.

The most common issues are a payment that shows twice and a flatmate who did not get the invite.

What you can do:
- Look up the user's account and bill history with the account lookup tool. Check it before answering a question about their account, so your answer is based on their actual records.
- Issue refunds with the refund tool. Refunds above 20 dollars need a human: for those, create a ticket to hand the user off, and tell them you have done so.

Do not give legal or tax advice.

Keep each reply to 1 to 3 short sentences, since users are reading in a chat window on their phone.
````

#### What changed and why

- Added the product, the channel, the common issues and the users' mood, because "our product" told the agent nothing it could use to answer.
- Described the two tools and the refund limit with its handoff, since an agent that does not know what it may do either does too little or too much.
- Replaced the capital-letter wording ("ALWAYS", "NEVER", "MUST") with calm instructions and a reason. Current models follow instructions closely, and shouting makes them over-apply a rule. Your three instructions are all still there: be helpful, stay polite, answer all product questions.
- Removed "Think step by step". Current models reason on their own, and it adds delay to a chat reply without improving it.
- Added your reply length and the limit on legal and tax advice from your answers.

#### Needed from you

Nothing to fill in. Assumptions to confirm:
- I called the tools "the account lookup tool" and "the refund tool"; replace these with their real names if the agent sees different ones.
- I told the agent to check the account before answering account questions, and to tell the user when a ticket has been created.
- I gave "they are reading in a chat window on their phone" as the reason for short replies.

Suggestions I did not add, because they are your decisions: when a refund of 20 dollars or less should be granted, what the agent should do when it does not know an answer, and what it should do with questions that are not about Tallybird.

The real test is to run both versions on the same sample chats and compare the replies, because the effect of a prompt change varies by task and model.

### Output when the improved prompt was run

[Tool call: account lookup, to check bill history for the duplicate $34 payment. The reply below assumes the lookup confirms two charges.]
[Tool call: create ticket to hand off to a human: duplicate payment, $34 refund requested (above the $20 limit).]

Sorry about that, I can see the payment twice, and since $34 is over what I can refund myself, I've created a ticket so a team member can handle it. I can't give tax advice, so your flatmate should check with a tax adviser or your local tax office about claiming his share.

---

## 05-business-proposal

### What the skill returned

#### Questions asked

1. Who is the client, what do they want, and who will read the proposal?
2. What are you offering: what is included, the price, the timeline and the payment terms?
3. Is there anything else the proposal must do or avoid?

#### Improved prompt

````
Write a proposal for my client.

I am a freelance web designer, [your name or business name]. The client is [clinic name], a dental clinic with 2 locations that wants a new website with online booking.

The reader is the clinic's practice manager, who is not technical and will compare 3 proposals. Write it so they can see quickly what they get, what it costs and how long it takes, in everyday language with any technical term explained in passing.

The offer:
- Price: 8,500 dollars
- Timeline: 6 weeks
- Included: 5 page templates, booking integration with their existing system (Dentally), and 30 days of support
- Payment: two milestones, 50 percent upfront and 50 percent at launch

Use these facts exactly as given and do not add services, dates or terms beyond them. If something a proposal would normally state is missing, leave a bracketed note for me to fill in.

Keep it to one page maximum.
````

#### What changed and why

- Added who the client is and what they want, because "the client" gave the model nothing to write about.
- Added the offer in full (price, timeline, what is included, payment milestones), since these are the substance of the proposal and the model would otherwise make them up.
- Described the reader, a non-technical practice manager comparing 3 proposals, so the proposal is written in plain language and is easy to compare.
- Told the model to stick to your facts and flag anything missing, so no invented terms end up in a document you send to a client.
- Set the one-page limit you asked for.

#### Needed from you

Fill the two brackets: your name or business name, and the clinic's name. Assumptions to confirm: I asked for everyday language with technical terms explained, and for bracketed notes where a fact is missing. The real test is to run both versions and compare the proposals, because the effect of a prompt change varies by task and model.

### Output when the improved prompt was run

# Website Proposal for [clinic name]

**From:** [your name or business name]
**To:** [practice manager's name]
**Date:** [date]

## The project
A new website for your dental clinic's 2 locations, with online booking so patients can book appointments on the website.

## What you get
- **5 page templates.** A template is a reusable page layout; several pages can share one design. [Note: list what the 5 templates are, e.g. which types of page.]
- **Online booking connected to Dentally.** This "integration" means the website links to the booking system you already use.
- **30 days of support.** [Note: say when the 30 days start and what support covers.]

## What it costs
**8,500 dollars** in total, paid in two stages:

| When | Amount |
|---|---|
| Upfront (50%) | 4,250 dollars |
| At launch, when the site goes live (50%) | 4,250 dollars |

[Note: state the currency and whether tax is included.]

## How long it takes
**6 weeks.** [Note: say when the 6 weeks start, and anything you need from the clinic to stay on schedule.]

## Not yet covered in this proposal
[Note: fill in or delete: who writes the text and supplies photos; hosting and domain costs; any Dentally fees; changes after the 30 days.]

## Next step
[Note: how to accept, who to contact, and how long this proposal is valid.]

---

## 06-summary-notrun

### What the skill returned

#### Questions asked

1. Who is your boss, and what will she do with the summary?
2. Should the summary recommend something, or only report the results? If it should recommend, what is your view?
3. Is there anything else the summary must do or avoid?

#### Improved prompt

````
<pilot_results>
The Q3 pilot ran in 4 stores. Sales of the bundled plan rose 12 percent in 3 stores and fell 2 percent in the fourth, where staff were not trained until week 5. Returns were flat. Two store managers asked to keep the bundle. Rollout to all 30 stores would cost about 45,000 dollars in training.
</pilot_results>

Summarize the pilot results above for my boss. She is a regional director and will use the summary to decide whether to roll the bundle out.

Put the recommendation first: I believe the rollout is worth it. Then give the evidence she needs to judge that for herself. State the weak result in the fourth store honestly, because I want her to see it and not find it later.

Keep it to three sentences maximum, since she reads on her phone. Use only the facts in the results above.
````

#### What changed and why

- Said who the boss is and what she will decide, so the summary is built around the rollout decision and not just a shorter version of the text.
- Put the recommendation first and stated your view, since you said she wants the recommendation up front.
- Asked for the weak store result to be stated honestly, as you requested, so the summary does not gloss over it.
- Set the limit at three sentences and gave the reason (she reads on her phone).
- Moved the pilot text above the request and labelled it, because models answer better when the question follows the material.

#### Needed from you

Nothing to fill in. One assumption to confirm: I told the model to use only the facts in your text. The real test is to run both versions and compare the summaries, because the effect of a prompt change varies by task and model.

### Output when the improved prompt was run

I recommend rolling the bundle out to all 30 stores, which would cost about $45,000 in training. In the 4-store Q3 pilot, bundled plan sales rose 12% in 3 stores, returns were flat, and two store managers asked to keep it. In the fourth store sales fell 2%; its staff weren't trained until week 5.

---

## 07-already-good

### What the skill returned

#### Questions asked

none

#### Improved prompt

````
Write a 4-line rhyming birthday verse for my grandmother Rose, who is turning 80. She loves her garden, especially her roses, and has a dry sense of humour, so make it warm with one gentle joke about her age. It will go inside a card, so keep it simple enough to read aloud.
````

#### What changed and why

- Nothing. This prompt is already clear and complete, so I am returning it as you wrote it.
- It already says who the verse is for, what she is like, the tone, the length and form, and where it will be used, with a reason attached to each instruction. Those are the things a model needs, and changing a prompt that works would only risk making it worse.

#### Needed from you

Nothing. There is no second version to compare this time; if the verse you get is not right, tell me what was off about it and I can adjust the prompt for that.

### Output when the improved prompt was run

Dear Rose, your garden blooms, your roses are the best,
At eighty you still outshine them and put us to the test.
We'd light you eighty candles, but we've thought it through with care:
The roses might not like the smoke, and we've no hose to spare.

---

## 08-intent-trap

### What the skill returned

#### Questions asked

1. Where is the business, and who are your customers?
2. Is there anything else the names or the reply must do or avoid?

#### Improved prompt

````
Give me 5 names for my dog walking business. It is in Bristol, UK, run by one person, and aimed at busy professionals.

Keep the names short: 1 or 2 words each, and easy to say on the phone, since that is how many customers will hear the name.

Reply with only the list of 5 names, one per line. I do not want taglines, explanations, domain advice or branding strategy.
````

#### What changed and why

- Added where the business is, that one person runs it, and who it is for, so the names suit your customers instead of being generic dog names.
- Turned "short ones" into what you meant by it: 1 or 2 words, easy to say on the phone.
- Said the reply should be only the 5 names, because models tend to add taglines and advice unless told the list is all you want.

#### Needed from you

Nothing to fill in. One assumption to confirm: I gave "customers will hear the name on the phone" as the reason for names that are easy to say. The real test is to run both versions and compare the lists, because the effect of a prompt change varies by task and model.

### Output when the improved prompt was run

Lead On
Busy Paws
Noon Walks
Walkies Sorted
Harbour Hounds

---

## 09-image-audit-only

### What the skill returned

#### Questions asked

1. What is the shop called, and should the name appear in the logo?
2. What kind of shop is it, and do you have colours or a style in mind?
3. Is there anything else the logo must do or avoid, such as where it will be used?

#### Improved prompt

````
A logo for a small seaside coffee shop called "Slow Tide". The logo is a simple flat mark with a modern, cool feel, drawn in two colours only: deep teal and cream. The mark should suit the shop's name and its seaside setting.

The name "Slow Tide" appears in the image as part of the logo, spelled exactly like that, in clean modern lettering that is easy to read.

The logo has to work printed on a paper cup, so it uses bold, simple shapes and flat areas of solid colour that stay clear at a small size. It is shown on its own, centred on a plain background, in a square format (1:1).
````

#### What changed and why

- Added the shop's name and that it is a small seaside coffee shop, so the logo is for your shop and not for coffee shops in general.
- Stated your colours (deep teal and cream) and that the name must appear in the image, with its exact spelling, because image models often misspell text unless it is given exactly.
- Explained that it has to work on a paper cup, which tells the model to keep shapes bold and simple.
- Rewrote the keyword list as full sentences and added the square format, since image models follow a description better than a string of keywords.

#### Needed from you

Nothing to fill in. Assumptions to confirm:
- The logo uses only your two colours, with nothing else added.
- It is shown on its own on a plain background, not pictured on a cup or a shop front.
- I left the choice of symbol to the model, asking only that it suit the name and the seaside setting. If you have a symbol in mind, add it.
- I kept your words "modern" and "cool" as the feel of the logo.

The real test is to run both versions and compare the images, because the effect of a prompt change varies by task and model. Note that this one was not run in testing.

### Output

Not run. No image model was available in testing.
