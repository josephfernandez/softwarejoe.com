---
title: "When did plumbing and HVAC employment peak in each state?"
description: "Explore monthly 2025 plumbing and HVAC contractor employment in every state. Compare peaks, check the Ventura County numbers and download the data."
focusKeyword: "plumbing and HVAC employment by state"
publishDate: 2026-12-12
relatedHub: "/workflow-automation-consulting/"
relatedHubLabel: "Review your dispatch workflow with Joe"
---

## State peaks fell in nine different months

In 2025, **34 states** recorded their highest employment in June, July or August. The other 16 peaked outside those months. One reached its high in January. Counting the states gives each one the same weight, while the national series reflects the number of jobs.

- **June through August** — four states peaked in June, 21 in July and nine in August.
- **September through December** — one peaked in September, four in October, two in November and seven in December.
- **January through May** — Oregon peaked in January and Maine in May.

California reached 128,076 jobs in July. Here in Ventura County, employment rose from 2,727 in January to a high of 2,935 in August. The county’s spread was 7.6% of the low, compared with 3.3% statewide.

## What I’d check before changing phone coverage

For another local hiring comparison, the [Ventura County technology report](/blog/ventura-county-technology-report/) tracks computer services over four years using the same BLS program.

These figures count covered payroll jobs across plumbing and HVAC contractors combined. A company doing long construction projects and a residential repair shop can both contribute to the totals. The series can’t tell you how many calls a dispatcher missed or whether a change in staffing was caused by demand.

To answer that question for your shop, group last year’s inbound requests by month. Count distinct jobs alongside total calls so that a customer who rang three times about the same appointment doesn’t look like three sales. Compare the busiest months for new requests with the months when callbacks waited longest.

If the two sets of months differ, try the [HVAC answering service handoff test](/blog/hvac-answering-service/). It follows a customer who calls back before the dispatcher has read the first message.

## How to reproduce the numbers

I used the [BLS Quarterly Census of Employment and Wages](https://www.bls.gov/cew/additional-resources/open-data/) files for [Q1](https://data.bls.gov/cew/data/api/2025/1/industry/23822.csv), [Q2](https://data.bls.gov/cew/data/api/2025/2/industry/23822.csv), [Q3](https://data.bls.gov/cew/data/api/2025/3/industry/23822.csv) and [Q4](https://data.bls.gov/cew/data/api/2025/4/industry/23822.csv) of 2025, retrieved December 12, 2026.

1. Filter to [industry 23822](https://www.bls.gov/cew/classifications/industry/industry-titles.htm) and [private ownership code 5](https://www.bls.gov/cew/classifications/ownerships/ownership-titles.htm). Use the published national series directly. Keep DC and Ventura County out of the 50-state count.
2. Join each area’s three monthly employment levels per quarter in calendar order. All 53 areas had 12 published values. The [BLS definition](https://www.bls.gov/help/def/en.htm) uses the pay period containing the 12th of the month.
3. Find the largest and smallest values in each row. Divide their difference by the low and multiply by 100. Round the percentage to one decimal. For ties use the earliest month. Each state had a unique high.

This is a one-year snapshot. Growth during the year can shift the high toward December. Repeat the calculation across several years before treating a peak as seasonal.

The [research library](/research/) includes the [Python code for this analysis](/plumbing-hvac-analysis.py.txt) and the data downloads.

**Suggested citation** — Joe Fernandez, [Plumbing and HVAC contractor employment by state, 2025](/blog/plumbing-hvac-employment/), Software Joe, December 12, 2026. Calculations from BLS QCEW.
