---
title: "Free AI readiness assessment for small businesses"
description: "Check one task before investing in AI. Download your pilot plan, try 24 sample quote replies and see how two inbox rules handle costly mistakes."
focusKeyword: "AI readiness assessment"
publishDate: 2026-12-12
relatedHub: "/ai-consulting-for-small-business/"
relatedHubLabel: "Plan an AI pilot with Joe"
---

## How to repeat the experiment

The spreadsheet includes the message, whether it has already been recorded, the expected route, my reasoning and both rules’ results. Each row starts fresh. Two identical messages can have different answers because the shop may already have recorded one.

1. **Set the ground rules.** Route only an unconditional approval of Q-104 v2 that the shop hasn’t already recorded to approval review. Keep every other message in the general inbox.
2. **Hide the answers.** Give your tool only the message, the “Seen before” flag and the ground rules. Keep the answer key and the other rules’ results out of its input.
3. **Record the first answer.** Fill in “Your result” with the route the tool chose. Count false alarms and missed approvals separately. Log anything it couldn’t classify for human review.
4. **Change the test.** Have someone else write fresh cases before you tune the system. Include a request to change a price, a forwarded approval and a typo in the job number.

To reproduce my counts, save the test code as `quote-review.mjs` and run `node quote-review.mjs` with Node.js. The file includes the cases and both rules. It runs offline.

## How far do these results travel?

If your team is still looking for a task worth testing, [see why other businesses chose to wait](/blog/ai-adoption-barriers/). It’s worth settling the question of fit before comparing vendors.

I wrote the examples and the rules together to expose failure modes. The sample deliberately includes tricky messages. It can’t tell you how often they occur in your business or how an AI model would perform. Neither rule checks the sender’s identity. The duplicate flag assumes your system already knows which messages it processed.

For a real pilot I’d time the entire job, including how long the estimator spends looking for missed replies. You can use the [automation ROI calculator](/automation-roi-calculator/) to see how much review time you can afford. If the bigger issue is repeat attachments, [try processing the same five orders twice](/blog/automate-order-entry/).

If your team works in Ventura County, [try an Oxnard dispatch example](/software-developer-ventura-county/#local-ai) before we meet.

**Suggested citation** — Joe Fernandez, [Software Joe quote approval routing test, version 1](/blog/ai-readiness-assessment/#trial), December 12, 2026.
