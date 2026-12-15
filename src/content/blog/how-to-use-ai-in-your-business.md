---
title: "How to Use AI for Small Business"
description: "Try 5 ways to use AI for business, from marketing to inventory. Copy prompts, change one fact and check both replies. Get a free team worksheet and email test."
focusKeyword: "AI for small business"
publishDate: 2026-06-20
updatedDate: 2026-12-15
relatedHub: "/ai-consulting-for-small-business/"
relatedHubLabel: "Explore AI consulting for small businesses"
---

<span id="how-to-use-ai-in-your-business-start-with-one-task"></span>
<span id="draft-review"></span>

## Can you catch the mistakes in this reply?

If you’re deciding where to start, [compare three tasks in my AI strategy worksheet](/ai-consulting-for-small-business/#ai-strategy). Have a task in mind? [Check whether it’s ready for a pilot](/blog/ai-readiness-assessment/). You can also [predict what five software tests uncovered](/automation-quiz/).

You run a small installation shop. Read these two messages from the same customer.

> Monday, 9 a.m. — Please quote two oak shelves for the Ventura office. Tuesday morning would be ideal.
>
> Monday, 11 a.m. — Make it three shelves. Is walnut an option? Thursday afternoon works better.

**Shop rules for this exercise.** We charge $60 per oak shelf. Walnut needs a supplier quote. We bill two hours of installation at $80 an hour. Only a dispatcher can confirm a visit.

<section id="email-check" class="guide-tool" aria-labelledby="check-heading">
  <h3 id="check-heading">Review the draft before it goes out</h3>
  <p>This fictional draft contains mistakes. Select every sentence you’d send back for correction.</p>
  <fieldset id="review-choices" hidden>
    <legend>Flag any unsupported claims</legend>
    <label><input type="checkbox" value="quantity">I have your request for three shelves at the Ventura office.</label>
    <label><input type="checkbox" value="material">I’ve changed the finish to walnut.</label>
    <label><input type="checkbox" value="cost">The total for walnut and installation is $340.</label>
    <label><input type="checkbox" value="time">You’re booked for Thursday afternoon.</label>
  </fieldset>
  <div class="draft-actions" hidden>
    <button id="review-score" type="button">Check my review</button>
    <button id="review-reset" type="button">Start over</button>
  </div>
  <div id="review-result" role="status" aria-live="polite" aria-atomic="true"></div>
  <noscript>The draft accepts three shelves, switches to walnut, quotes $340 for walnut and confirms Thursday. Which claims are supported? Open the answer key below.</noscript>
  <details id="review-key">
    <summary>Answer key and a corrected reply</summary>
    <p>Keep the quantity and location. Ask about the finish. The $340 subtotal covers oak and installation. Walnut still needs a price. Thursday is a preference until the dispatcher confirms it.</p>
    <p>“Thanks for the update. I have three shelves for the Ventura office. Would you like us to price oak, or check walnut availability first? I’ve noted Thursday afternoon as your preference. Our dispatcher will confirm a time.”</p>
  </details>
</section>
<script src="/ai-email-review.js" defer></script>

The number is the easiest mistake to miss. **Three oak shelves plus installation really does come to $340.** The arithmetic is right for the wrong material.

Suppose you want to offer walnut for that same $340. Your two hours of labor cost the shop $80 in total. To keep a 25% gross margin with no other costs, the shop can pay at most **$58.33 per shelf**. [Try a supplier price of $58.34 in the margin calculator](/markup-calculator/#supplier) to see why one more cent matters.

Why would a model give such a plausible answer without a price for walnut? In my [next-word prediction experiment](/blog/how-does-ai-work/), you can make a tiny model favor “cheese” over “rock” by changing what it reads about the Moon. That’s why I check the price against the supplier’s list before I send a quote.

<span id="where-to-use-ai-in-your-business-first"></span>
<span id="ai-examples"></span>

## How to use AI for business with four everyday tools

Pick the step that costs your team the most time. Try that one first with the fictional messages above. These are exercises you can run yourself. Product features depend on your plan and settings. I checked the documentation on December 12, 2026.

### 1. Gemini in Gmail for long email threads

[Google’s Gmail guide](https://support.google.com/mail/answer/14355636?co=GENIE.Platform%3DDesktop&hl=en) describes how Gemini can summarize email conversations on eligible plans. Try a thread containing the two sample messages in a test mailbox.

**Ask** “What changed between the first and last message? Separate confirmed details, customer preferences and questions for the office.”

**Check** whether the summary keeps the newest quantity and treats the finish as unresolved. If it quietly changes the order to walnut, a short summary could cost the shop a return visit.

### 2. Gemini Notebook for answers tied to a source

[Google’s notebook chat documentation](https://support.google.com/gemininotebook/answer/16179559) explains how to select sources and inspect citations. Add the fictional price list and scheduling policy as separate notes or documents.

**Ask** “Which finish can we price today, and who can promise a visit? Point me to the source for each answer.”

**Check** both citations. Try a second question about a material the shop never listed, such as cherry. An answer that identifies the gap is useful. An invented price is a failed test.

### 3. Copilot in Excel for repeated calculations

[Microsoft’s guide to Copilot in Excel](https://support.microsoft.com/en-us/excel/copilot/get-started-with-copilot-in-excel) covers working with formulas and tables. Create a sample sheet with quantity, unit price, labor hours and hourly rate.

**Ask** “Suggest a formula for materials plus labor. Show ‘Needs price’ when the unit price is blank.”

**Check** the calculation by hand. Three oak shelves cost $180. Two hours of installation cost $160. The subtotal should be $340. Clear the unit price to represent walnut. A result of $160 would leave the entire material cost out.

**Try it with an online sale.** Open the [eBay profit spreadsheet](/ebay-fee-calculator/#spreadsheet-example) and ask an assistant to find the most you can spend on postage for offer B while keeping a 30% margin. Check its answer by changing D10. At $7.81 you hit the target. At $7.82 you miss it. Clear the cell and make sure the formula flags the missing cost.

What if the price appears twice? [Compare two sample Excel price lists](/merge-excel-files/). Both list glazed doughnuts under code 0072. One says $18 a box and the other says $21. Ask the assistant what it needs to settle the $300 difference on 100 boxes. Look for a request to see the supplier’s quote.

Reuse a formula once you trust it. If several people keep overwriting it, try the [spreadsheet decision tool](/blog/when-to-replace-excel-with-a-web-app/).

### 4. ChatGPT Projects for repeatable customer replies

[OpenAI’s Projects guide](https://help.openai.com/en/articles/10169521-projects-in-chatgpt) describes keeping instructions, files and conversations together. Create a practice project with your fictional shop rules and an example of a good reply.

**Ask** “Write a short response that confirms the new quantity, asks about the finish and acknowledges the preferred time. Don’t promise a visit or send anything.”

**Check** your draft against the [answer key](#review-key). The wording can vary. Check the quantity, material, price and appointment separately. Ask a teammate which claims they could verify from the two messages alone.

## Where AI in your business goes wrong

A mistake can pass from tool to tool. If the first summary says “walnut confirmed,” a later draft might faithfully repeat that error. Keep the source message beside the summary. Ask the reviewer to compare the output with the original request.

The same principle applies to a phone assistant. The [five-call receptionist test](/blog/how-to-test-an-ai-receptionist/) checks what the office receives after someone changes a request.

What if an AI agent can book the visit and the calendar never replies? [Try the pending booking test](/blog/what-are-ai-agents/?case=pending#cinema). Approve the request and look it up. I’d want the agent to give the dispatcher a reference to check before anyone tries again.

## How to use AI without wasting money

[Download the ten-message test sheet (CSV)](/ai-email-trial.csv). Each row contains a fictional customer request, the expected response and a mistake to watch for. Use the [prompts without answers](/ai-email-prompts.txt) in separate chats. For a fair comparison, give each tool the same messages. [Save a scorecard](#email-trial) for each one.

I’d treat a made-up price or a false appointment as a reason to stop, even if the other nine drafts pass. Find out which instruction or missing record led to the mistake, then test a fresh example.

1. Time the work by hand, including the final check.
2. Repeat it with the tool. Include setup, review and corrections.
3. Record which examples needed a person and which mistakes would have reached a customer.
4. Compare total minutes and the quality of the finished work.

Suppose ten replies usually take 60 minutes. Drafting with a tool takes 15 minutes and review takes another 25. That saves 20 minutes per batch. At three batches a week, you recover an hour.

How many batches will you actually run? In 2027, Monday, Wednesday and Friday fall on 157 dates. If you skip the ten that coincide with observed US federal holidays, that leaves **147 batches and 49 hours saved**. If the work piles up until you reopen, count the extra batches too. [Try the three-day schedule](/blog/how-many-business-days-in-a-year/?plan=batches#work-by-month) or [pick individual dates in a month](/blog/how-many-hours-in-a-month/#month-plan).

Before you compare two weeks, [check how many days the team was open](/days-from-today/#trial-days). If the office closed for Christmas, compare equal batches of replies so the shorter week doesn’t make the tool look faster.

[Compare the two weeks on a time card](/time-card-calculator/#two-weeks). Enter three 9:00 to 10:00 sessions in week one and three 9:00 to 9:40 sessions in week two. For your own trial, use different messages of similar difficulty each week so remembering an answer doesn’t inflate the savings. Include the time to correct mistakes. Then try your figures in the [automation ROI calculator](/automation-roi-calculator/).

## Do you need a custom tool, or just a subscription?

If you already pay for Google Workspace Business Starter, [Google includes Gemini in Gmail](https://workspace.google.com/pricing.html). Try the two-message test above before buying another assistant. One person handling two addresses in the same inbox may only need one license. [Check the cost for one person with two aliases](/google-workspace-pricing/#one-person).

If an existing assistant produces a reliable draft and a person can finish the job in the same app, keep that setup. If the assistant writes a good reply but nobody records the next step, the missing piece may be [a follow-up workflow](/blog/how-to-automate-lead-follow-up/).

<span id="when-a-draft-gets-the-quantity-wrong"></span>

<span id="the-shortcut"></span>

## When to get help with AI implementation

If corrections keep getting lost, try the [sample AI assessment](/ai-consulting-for-small-business/#assessment) with a changed order, a forwarded message and an unclear request. Then [see how an AI assistant handled 36 order requests](/ai-consulting-for-small-business/#quote-test). Try “Please make that three shelves” twice, once with two shelves on the quote and once with three. Only the first case needs a new price review.

If you’re hiring someone, [compare two AI consultants with the same eight questions](/ai-consulting-for-small-business/#compare-consultants). Ask both to show you what happens when a customer sends the same correction twice. Before you approve setup, [check the minimum cost of each proposal](/ai-consulting-for-small-business/#quote-check).

For help setting up a trial, [talk to me about AI consulting for your business](/ai-consulting-for-small-business/). Bring a made-up example to a [free call](#book). We’ll decide whether to try an existing feature, improve a form or connect two systems.
