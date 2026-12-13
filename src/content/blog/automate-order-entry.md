---
title: "Order entry automation you can test with five emails"
description: "Try an interactive order entry automation demo. Process five fictional emails, review a correction and replay the batch to check for duplicate orders."
focusKeyword: "how to automate order entry from email"
publishDate: 2026-12-12
relatedHub: "/data-entry-automation/"
relatedHubLabel: "See my data entry automation service"
---

The email most likely to trip up a new order system might be two words long. **“Any update?”** Below those words sits a perfectly valid purchase order you already received yesterday. A tool that reads every attachment as a new sale can send the same job to the shop twice.

Here’s the test I’d run before letting software create orders from a shared inbox. Use a blank spreadsheet and made-up customer names. Keep your real order system disconnected.

## Decide what one order means

If your inbox also receives signed quotes, [try 24 approval messages against two routing rules](/blog/ai-readiness-assessment/#trial). The same reply should land in a different queue if it has already been processed.

Create columns for customer, PO number, revision, item, quantity, unit, source message and status. For this exercise, each customer assigns a unique number to each order. Two customers can both have a PO 1842. One customer sending the same PO twice should leave you with one order.

In a real business, ask whether customers reuse numbers each year, split an order across deliveries or send a separate PO for each job site. Pick the fields that tell those situations apart.

## Put these five messages through in order

[Download the sample orders and test sheet (CSV)](/order-entry-test.csv) to record what happens in your setup.

1. **“North Yard, PO 1842, 12 blue bins.”** Create a draft. Keep a reference to message one so the reviewer can get back to the original.
2. **“Any update?”** Attach the same PO. Record the follow-up against the existing draft. The order count stays at one.
3. **“Correction to 1842. Make that 14.”** Flag the changed quantity. Show the reviewer both 12 and 14. Once they accept, retain the earlier version in the history.
4. **“East Yard, PO 1842, 3 blue bins.”** Create a second draft. If this gets blocked, the duplicate check is ignoring the customer.
5. **“North Yard, PO 1843, 4 filters.”** In this example you sell both single filters and boxes of four. Hold the request for clarification. A guessed unit could turn four filters into sixteen.

After the reviewer approves the correction, you should have two usable draft orders, one unresolved request and a history of all five messages. Run the same batch again to simulate a retry. None of those counts should change.

## Two drafts can still be the wrong two

I ran the five fictional messages through three simple import rules, then sent the same five message IDs through again. Two rules finished with two drafts. Only one kept both buyers’ orders.

**One draft per email.** Five messages created five drafts. Replaying them brought the total to ten. Even “Any update?” opened a new order.

**Keep the first row for each PO number.** The count stayed at two on both passes. Look closer and you’ll see why I wouldn’t ship it. North Yard’s order stayed at 12 bins, East Yard’s three bins disappeared, and the request for filters went straight into the order book without a unit check.

**Check the buyer, PO number and message history.** Both passes ended with two drafts and one question for the office. North Yard’s quantity changed from 12 to 14, East Yard kept its three bins and the filters stayed on hold.

### How to reproduce the comparison

[Download the row-by-row results (CSV)](/order-entry-results.csv). Look at message four for the buyer mix-up, then compare the last line of each pass. In your own test, check the customer and quantity on every draft before trusting the totals.

For a repeatable run, save the [five-message worksheet](/order-entry-test.csv) and the [Python test script (plain text)](/order-entry-replay.py.txt) in the same folder. With Python 3 installed, run `python order-entry-replay.py.txt` there.

This exercise starts with structured rows and assumes a reviewer accepts the one correction. It tests the rules we chose for these messages. It doesn’t measure how accurately a tool reads PDFs or how much time a real team would save.

## Follow order 1842 into the next app

The supplier now has one North Yard order for 14 bins. [Try sending that draft to the order app](/api-integration-services/#office-demo) and see what happens when the confirmation gets lost.

Then take the buyer’s side. North Yard receives only 12 bins, but the supplier bills for all 14. [Run the invoice check](/invoice-automation/#office-demo) to spot the difference.

## Choose the simplest input that passes

If buyers can send a standard export, try importing it first. If the same form arrives as a PDF, check whether its text and rows come through intact. Save language interpretation for the parts that need it, such as the correction in message three. The source record and the duplicate check still matter whichever route you take.

## Include the person doing the review

Time a normal batch and then the same work with draft orders. Include opening attachments, resolving exceptions and fixing errors. In a fictional batch of 20 orders, 60 minutes of typing replaced by 15 minutes of checking and 10 minutes of corrections saves **35 minutes per batch**. At five batches a week that’s 2 hours and 55 minutes.

Use the [manual entry cost worksheet](/blog/cost-of-manual-data-entry/) to put a value on review time. Then include software fees in the [automation ROI calculator](/automation-roi-calculator/). If almost all the time goes into chasing missing units, try changing the order form before paying for an integration.

Before the purchase order arrives, [try a manufacturing RFQ with two quantities](/blog/manufacturing-quoting-software/) to see why the part revision and batch size matter.

For the next step, [inspect the OCR readings from 48 forms](/blog/invoice-ocr-accuracy/) and see how an old quantity can get mixed into the new one.
