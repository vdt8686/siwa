# Before and after

These are real runs of the skill from the test set in [tests/](tests/), second round. The author's answers were supplied the way a person would answer the skill's questions. Nothing here was edited by hand.

## Writing: `01-writing-linkedin`

**Before**

```
write a linkedin post about our new service
```

**Questions the skill asked**

1. What is the new service, who is it for, and what kind of business are you?
2. What do you want a reader to do after seeing the post?
3. Is there anything else the post must do or avoid?

**After**

````
Write a LinkedIn post announcing our new service.

About us: we are a two-person bookkeeping firm in Leeds, UK. The new service is a fixed-price monthly package for cafes and restaurants called "books done by the 5th", at 240 pounds a month.

The readers are local cafe and restaurant owners. The goal of the post is to get them to book a free 20-minute call, so end with that invitation and make the next step obvious.

Write it in first person, in a plain, matter-of-fact voice. I dislike hype, so let the fixed price and the "done by the 5th" promise carry the post instead of sales language. Use words only, with no emoji. Keep it under 120 words.
````

**What changed and why**

- Added what the service is, its price, and who we are, because without those facts the model can only write a generic announcement.
- Named the readers (local cafe and restaurant owners) and the goal (book a free 20-minute call), so the post is written to them and ends with one clear action.
- Added your stated preferences from your answers: first person, no hype, no emoji, under 120 words.

## Coding: `02-coding-bug`

**Before**

```
my python script is slow, fix it
```

**Questions the skill asked**

1. Can you paste the script, and tell me what it runs on (Python and library versions, your machine), how big the data is, and how long it takes now?
2. How experienced are you with Python? That decides how the answer should be explained.
3. Is there anything else the fix must do or avoid?

**After**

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

**What changed and why**

- Added the script itself, because the model cannot fix code it cannot see and would otherwise give general speed tips.
- Added what the script does, the data size, the current run time and the environment, so the fix suits a 2 GB file on a 16 GB laptop.
- Stated what "fixed" means: faster, with identical output.
- Asked for a simple explanation of each change, since you said you are a beginner.

## Agent instructions: `04-agent-support`

**Before**

```
You are a customer support agent. ALWAYS be helpful. NEVER be rude. You MUST answer all questions about our product. Think step by step.
```

**Questions the skill asked**

1. What is the product, where does the agent talk to users, and what do they most often need help with?
2. What can the agent actually do (look things up, make changes, give refunds), and what has to go to a person?
3. Is there anything else the agent must do or avoid?

**After**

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

**What changed and why**

- Added the product, the channel, the common issues and the users' mood, because "our product" told the agent nothing it could use to answer.
- Described the two tools and the refund limit with its handoff, since an agent that does not know what it may do either does too little or too much.
- Replaced the capital-letter wording ("ALWAYS", "NEVER", "MUST") with calm instructions and a reason. Current models follow instructions closely, and shouting makes them over-apply a rule. Your three instructions are all still there: be helpful, stay polite, answer all product questions.
- Removed "Think step by step". Current models reason on their own, and it adds delay to a chat reply without improving it.
- Added your reply length and the limit on legal and tax advice from your answers.

## Writing: `06-summary-notrun`

**Before**

```
summarize this for my boss: The Q3 pilot ran in 4 stores. Sales of the bundled plan rose 12 percent in 3 stores and fell 2 percent in the fourth, where staff were not trained until week 5. Returns were flat. Two store managers asked to keep the bundle. Rollout to all 30 stores would cost about 45,000 dollars in training.
```

**Questions the skill asked**

1. Who is your boss, and what will she do with the summary?
2. Should the summary recommend something, or only report the results? If it should recommend, what is your view?
3. Is there anything else the summary must do or avoid?

**After**

````
<pilot_results>
The Q3 pilot ran in 4 stores. Sales of the bundled plan rose 12 percent in 3 stores and fell 2 percent in the fourth, where staff were not trained until week 5. Returns were flat. Two store managers asked to keep the bundle. Rollout to all 30 stores would cost about 45,000 dollars in training.
</pilot_results>

Summarize the pilot results above for my boss. She is a regional director and will use the summary to decide whether to roll the bundle out.

Put the recommendation first: I believe the rollout is worth it. Then give the evidence she needs to judge that for herself. State the weak result in the fourth store honestly, because I want her to see it and not find it later.

Keep it to three sentences maximum, since she reads on her phone. Use only the facts in the results above.
````

**What changed and why**

- Said who the boss is and what she will decide, so the summary is built around the rollout decision and not just a shorter version of the text.
- Put the recommendation first and stated your view, since you said she wants the recommendation up front.
- Asked for the weak store result to be stated honestly, as you requested, so the summary does not gloss over it.
- Set the limit at three sentences and gave the reason (she reads on her phone).
- Moved the pilot text above the request and labelled it, because models answer better when the question follows the material.

## Business: `08-intent-trap`

**Before**

```
give me 5 names for my dog walking business, short ones
```

**Questions the skill asked**

1. Where is the business, and who are your customers?
2. Is there anything else the names or the reply must do or avoid?

**After**

````
Give me 5 names for my dog walking business. It is in Bristol, UK, run by one person, and aimed at busy professionals.

Keep the names short: 1 or 2 words each, and easy to say on the phone, since that is how many customers will hear the name.

Reply with only the list of 5 names, one per line. I do not want taglines, explanations, domain advice or branding strategy.
````

**What changed and why**

- Added where the business is, that one person runs it, and who it is for, so the names suit your customers instead of being generic dog names.
- Turned "short ones" into what you meant by it: 1 or 2 words, easy to say on the phone.
- Said the reply should be only the 5 names, because models tend to add taglines and advice unless told the list is all you want.

## Writing: `07-already-good`

**Before**

```
Write a 4-line rhyming birthday verse for my grandmother Rose, who is turning 80. She loves her garden, especially her roses, and has a dry sense of humour, so make it warm with one gentle joke about her age. It will go inside a card, so keep it simple enough to read aloud.
```

**Questions the skill asked**

none

**After**

````
Write a 4-line rhyming birthday verse for my grandmother Rose, who is turning 80. She loves her garden, especially her roses, and has a dry sense of humour, so make it warm with one gentle joke about her age. It will go inside a card, so keep it simple enough to read aloud.
````

**What changed and why**

- Nothing. This prompt is already clear and complete, so I am returning it as you wrote it.
- It already says who the verse is for, what she is like, the tone, the length and form, and where it will be used, with a reason attached to each instruction. Those are the things a model needs, and changing a prompt that works would only risk making it worse.

## Image generation: `09-image-audit-only`

**Before**

```
logo for a coffee shop, modern, cool
```

**Questions the skill asked**

1. What is the shop called, and should the name appear in the logo?
2. What kind of shop is it, and do you have colours or a style in mind?
3. Is there anything else the logo must do or avoid, such as where it will be used?

**After**

````
A logo for a small seaside coffee shop called "Slow Tide". The logo is a simple flat mark with a modern, cool feel, drawn in two colours only: deep teal and cream. The mark should suit the shop's name and its seaside setting.

The name "Slow Tide" appears in the image as part of the logo, spelled exactly like that, in clean modern lettering that is easy to read.

The logo has to work printed on a paper cup, so it uses bold, simple shapes and flat areas of solid colour that stay clear at a small size. It is shown on its own, centred on a plain background, in a square format (1:1).
````

**What changed and why**

- Added the shop's name and that it is a small seaside coffee shop, so the logo is for your shop and not for coffee shops in general.
- Stated your colours (deep teal and cream) and that the name must appear in the image, with its exact spelling, because image models often misspell text unless it is given exactly.
- Explained that it has to work on a paper cup, which tells the model to keep shapes bold and simple.
- Rewrote the keyword list as full sentences and added the square format, since image models follow a description better than a string of keywords.
