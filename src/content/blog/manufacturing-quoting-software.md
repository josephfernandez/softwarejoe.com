---
title: "Manufacturing quoting software: a two-batch RFQ test"
description: "Test quoting software with a 10-piece and 100-piece order. Change setup, material and run costs, then download a manufacturing RFQ template."
focusKeyword: "manufacturing quoting software"
publishDate: 2026-12-12
updatedDate: 2026-12-13
relatedHub: "/quote-automation/"
relatedHubLabel: "Explore quote automation for your shop"
---

## Ask the vendor to quote the same part twice

A buyer requests 10 parts and asks for a second price at 100. We’ll hold the drawing revision, material and process constant. The question for manufacturing quoting software is whether someone else in the shop can explain the difference between the two prices.

A request for quotation (RFQ) records what the buyer wants. The worksheet above estimates a narrow slice of production cost. It doesn’t set the selling price. Download the [manufacturing RFQ template](/manufacturing-rfq.csv) to keep both quantities, the source drawing and outstanding questions together.

## What the two-batch test measures

In this fictional shop, setup costs $240 per batch. Each piece uses $6 in material and four minutes of machine time at $90 per hour. That’s another $6 of run cost per piece.

- **10 pieces.** Setup contributes $24 per piece. Add $12 in variable cost for **$36 per piece**, or $360 total.
- **100 pieces.** Setup contributes $2.40 per piece. The same $12 of variable cost brings it to **$14.40 per piece**, or $1,440 total.

Try doubling setup to $480. The ten-piece cost rises by $24 per piece, while the hundred-piece cost rises by $2.40. If your software produces the same increase for both quantities, check whether it applied the setup charge to every part.

The calculator rounds each batch total to cents before dividing by quantity. It assumes one setup per batch, equal production time for each good part and no scrap. Add inspection, outside processing, yield loss, freight and your pricing rules separately. Check which costs the shop rate already covers.

## Check the selling price on the 10-piece batch

Choose “Markup on cost” in the [markup calculator](/markup-calculator/) and enter $36. A 25% markup adds $9 to each piece, so the customer pays $45. The $9 accounts for 20% of that sale.

Now ask the vendor for a 25% gross margin. The same $36 has to cover 75% of the sale, so the price is $36 ÷ 0.75, or $48. On ten pieces, that one setting changes the quote by $30. Check the label on the percentage field before saving a default for the whole shop. If the buyer asks for 10% off the $45 price, [check the margin after the discount](/markup-calculator/#batch). Gross profit on ten parts drops from $90 to $45.

## Four questions for a quoting software demo

1. **Can I see the source of a price?** Change one material rate and ask which open quotes used it. A historical customer quote should still show the original rate.
2. **What happens when revision C arrives?** Start with revision B. Change the finish on the new drawing. Check that the old outside processing estimate is marked for review.
3. **Can I split a delivery?** Two runs of 50 can require two setups. At the original rates, two setups and 100 pieces cost $1,680. A single run costs $1,440. Confirm what the buyer actually requested.
4. **Can the accepted quote become one order?** Forward the acceptance twice. [Run the five-message test](/blog/automate-order-entry/#office-demo) and check the resulting order book.

## What I’d automate in a small shop

I’d start with the handoff between the RFQ inbox and the estimator. Pull out the part reference, revision, requested quantities and due date. Put missing material specs in a review queue. Let the estimator decide whether the old process still applies.

If your bottleneck is waiting for an outside supplier, timing the estimator’s typing alone gives a misleading result. Track both clocks for five requests. Then decide whether you need a reminder, a better estimating tool or a [connection to the order system](/api-integration-services/).
