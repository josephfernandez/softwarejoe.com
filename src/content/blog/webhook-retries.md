---
title: "Webhook retries and the transactional outbox pattern"
description: "Does saving pending work stop duplicate tickets? Replay 23 delivery failures and controls with four SQLite strategies, plus the original 48 order sequences."
focusKeyword: "webhook retries"
publishDate: 2026-12-12
updatedDate: 2026-12-13
relatedHub: "/api-integration-services/"
relatedHubLabel: "Plan a reliable app integration"
---

## The update that reopened a canceled order

An order starts at two units. The customer raises it to five and then cancels. The warehouse receives the creation, the cancellation and finally the delayed change to five. All three messages have different IDs.

That’s case 02 above. The rule that ignores repeated IDs accepts all three messages and leaves an open order for five. Checking the order version keeps the cancellation in place.

## What skipping duplicate events accomplished

Across the 48 tests, writing every delivery produced 174 order writes. Recording each event ID once brought that down to 138. Both policies ended with the correct state in **16 of 48 sequences**.

The identical totals hide a tradeoff. Skipping duplicates fixed four sequences that the arrival rule got wrong. It also lost four that the arrival rule got right. Sometimes the last duplicate happened to restore the correct state.

Try **case 10**. The messages arrive as 1, 2, 3, 1. An old creation arrives again after cancellation. Filtering that repeat protects the final state. Now consider 1, 3, 2, 3. Ignoring the second copy of the cancellation preserves an earlier mistake because version 2 already reopened the order.

## Why two cases needed a source check

The version rule wrote to the order table **86 times** and ended correctly in 46 cases. The two failures were 1, 2 and 2, 1. Neither sequence contained the cancellation. The newest message in hand was still outdated.

A final read from the simulated source corrected those two records. That last policy used 48 extra reads and finished with 88 order writes. The simulation assumes every read succeeds and returns the current source record. A real source can be unavailable, delayed or costly to query.

If the next step is dispatch, I'd ask how long an order may sit unchecked before a crew leaves. Fixing a database record later cannot bring back an hour of driving.

## How to test your own integration

1. Create an example order in a test system. Give each event an ID and each complete order snapshot a version assigned by the source.
2. Deliver the cancellation before an older change. Record the final status, quantity, notifications and any work that left the system.
3. Deliver the same message twice. Count changes in the destination and duplicate customer communications separately.
4. Withhold the final message. Check who can discover the disagreement and how the order gets repaired.

The [order entry exercise](/blog/automate-order-entry/) covers repeated requests. The [app integration demo](/api-integration-services/) covers a lost confirmation. Both help distinguish a repeat from an update.

## Method and boundaries

A webhook is a message one app sends to another when something happens. This experiment used a local Python replay and an in-memory SQLite database. It made no network requests. Each message carried a complete snapshot of order O17. A repeated version had the same event ID and content.

I enumerated every ordering of three distinct events (six cases), every distinct ordering with exactly one additional copy of one event (36 cases), and every ordering with one event omitted (six cases). All 48 sequences started with empty tables. Their frequencies are properties of the test design. They do not estimate production error rates.

The arrival policy writes every message. The duplicate filter accepts the first occurrence of each event ID. The version policy uses a [conditional SQLite upsert](https://www.sqlite.org/lang_upsert.html) to accept a newer snapshot. The fourth policy adds one final source check. Counts cover order rows written, excluding the separate table of seen IDs. The score compares the final stored label to the source’s canceled state.

**The snapshot assumption matters.** If a message contains only a quantity change, skipping earlier updates can discard information. This experiment also leaves out concurrent writes, crashes, message authentication and external side effects. It does not prove that a shipment or customer notification can happen only once.

## Reproduce the 48 sequences

Save the [Python code](/webhook-test.py.txt) as `events.py`. Run `python events.py > results.csv` and compare it with the [published CSV](/webhook-test.csv). The script uses the standard library and checks the resulting states against a separate calculation for each sequence.

Joe Fernandez, [Webhook retries](/blog/webhook-retries/), Software Joe, December 12, 2026. [Research library and corrections](/research/).
