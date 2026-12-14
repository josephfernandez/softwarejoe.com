---
title: "What Is a Minimum Viable Product (MVP)?"
description: "Change who comes back to a fictional bakery, see why two sellouts can be misleading and plan your own minimum viable product with a fillable one-page PDF."
focusKeyword: "minimum viable product"
publishDate: 2026-12-13
relatedHub: "/custom-software-development/#prototype"
relatedHubLabel: "Plan a first release with Joe"
---

## What did the bakery actually learn?

In the starting example, Ada and Ben bought a second box. Divide those **two returning buyers by the six who could come back**. That’s about 33%. Dividing by all twelve orders would count two purchases from the same person as two chances to return.

In the [bakery experiment](#bread-test), swap Ira and Joy for Cam and Dee. Four of six buyers now return, or about 67%. The owner sees exactly the same $96 in sales. Only the second version meets the bakery’s target.

There’s a catch. **What if Ada tried to reorder but the bakery had already sold out?** I’d give each first-week buyer until Thursday at noon to reserve a second box. Then I’d release the remaining slots to new customers. Otherwise I could be measuring how fast people check their phones.

The example assumes everyone got that opportunity, each buyer can order one box per week and new customers fill all the spare slots. Four returns is a rule I chose for this exercise. Six people are too few to estimate long-term demand. And $96 is revenue. You still have to pay for ingredients, packaging and the baker’s time.

## How to build a minimum viable product

I use the [test plan](/mvp-test-plan.pdf) to make five decisions before writing code.

1. **Pick a customer and a moment.** A commuter wants bread on Friday but can’t reach the bakery before the shelves empty.
2. **Write down the risky assumption.** Someone who tries a reserved box will want another at the same price, even without a discount.
3. **Deliver the smallest useful service.** Accept reservations by text, set aside labeled boxes and confirm a pickup time. The buyer gets bread. The owner can manage six orders on paper.
4. **Choose the test in advance.** Offer all six buyers the same reservation window next week. Count how many pay for another box. Decide what you’ll do if the result is close.
5. **Act on what happened.** Below four returns, ask why. At four or more, run the service again with a different group. If people keep coming back and the owner starts losing track of reservations, test a small order screen.

Eric Ries describes an MVP in terms of [what a team can learn from customers for the effort it puts in](https://leanstartup.co/resources/articles/what-is-an-mvp/). In this case, an automated reminder system would make the service easier to operate. I’d wait to build it until I knew which part of the service people wanted again.

## Prototype, MVP or finished product?

**Prototype.** Customers tap through a mock reservation. Can they find the pickup time?

**Manual MVP.** Customers pay for a box and collect it on Friday. Do they buy again at $8?

**Expanded service.** Customers can manage a weekly reservation and skip a week. Can the bakery handle more orders without missing pickups?

A prototype can double as an MVP when it tests the assumption that matters. A clickable checkout can tell me whether someone understands the interface. For repeat purchases, I need to give them something worth buying a second time.

## Two more MVP examples

**A software service for contractors.** An estimator spends Friday afternoon checking bids. Offer a manual review that flags missing materials on one real estimate. Have the estimator verify each finding. The next signal is whether they bring you a second estimate and pay for another review. Try the [contractor estimate example](/contractor-estimate-template/) to see the inputs.

**An AI tool for busy shops.** A shop wants help answering customer emails. Start with a person reviewing every draft and keeping the final send button. Try [ten fictional customer emails](/blog/how-to-use-ai-in-your-business/#email-trial) before using any real messages. Check whether staff choose the tool again after they have to fix a wrong price or an unsupported promise.

## When should I pay for software development?

I’d look for two pieces of evidence. Customers keep choosing the service, and a specific manual step is getting in the way. Measure how long that step takes and what a mistake costs. If that work takes ten minutes a week, I’d need a good reason to replace it.

When a missed pickup costs a customer a trip, the first feature might be a rule that waits until every package is ready. You can [try that working startup prototype](/blog/custom-software-for-startups/#pickup-lab) and see what happens when a counter reports the same pickup twice.
