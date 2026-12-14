# Product requirements document

## Feature

One pickup notice for a two-counter order

## Owner and release

Shop manager · Oak Store · two-week pilot after the release checks pass.

## User and problem

A customer gets a ready notice after two North scans. Their South items are missing when they arrive.

## Success measure

Review the first 50 split orders. Target zero early notices and one notice per completed order. Pause on any early notice.

## First release

Show which counter is missing. Track distinct counters per shop and order. Queue one notice when both report ready.

## Out of scope

One store, two fixed counters. Staff handle cancellations and changes to the pickup list. No delivery orders.

## Acceptance test · usual case

Given North is ready, when South scans the same order, show “Ready for pickup” and queue one notice.

## Acceptance test · exception

Given only North is ready, a second North scan still shows “Waiting for South”. Repeating a scan after completion queues no extra notice.

## Dependencies and fallback

Each scan needs a shop, order number and counter. Send incomplete scans to a staff review queue without changing the order.

## Open decision

Before the pilot, the manager must decide who checks the review queue when the front desk is closed.

Template by Software Joe · https://softwarejoe.com/blog/prd-template/
