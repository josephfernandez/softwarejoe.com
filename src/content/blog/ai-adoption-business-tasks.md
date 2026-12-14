---
title: "AI adoption by industry in 2026 | Sales vs. customer service"
description: "Compare AI use in sales and customer service across 19 industries and seven employer sizes. Download a chart for each group with Census data and survey dates."
focusKeyword: "AI adoption by industry"
publishDate: 2026-12-12
updatedDate: 2026-12-14
relatedHub: "/ai-assistant-setup/"
relatedHubLabel: "See how I set up an AI assistant"
---

## Where the differences were largest

Educational services had the largest observed gap. An estimated **27.4%** of employers reported AI use in sales and marketing and **13.0%** in customer service, a difference of **14.4 percentage points**. Information followed at 13.3 points and real estate and rental at 13.1. The order could change with sampling variation.

The contrast looks different in a construction office. There the estimates were 7.7% and 4.4%, a 3.3-point gap. In manufacturing they were 12.8% and 4.9%, a 7.9-point gap. These figures tell us where businesses said they used AI. They don’t measure the quality of the work or the return on a project.

## Does the pattern hold for a small team?

Yes, in each of the seven published employee groups. Among businesses with one to four employees, the estimates were 13.1% for sales and marketing and 7.1% for customer service. For employers with 250 or more, they were 19.0% and 14.2%.

The largest observed size-group gap was **8.5 points among employers with 100 to 249 employees**. The next group up had the smallest gap at 4.8 points. These tables don’t tell us the rate for a four-person construction firm specifically. For a later survey with different questions, see [AI use at construction firms with 1 to 4 employees](/blog/ai-usage-statistics/?group=sector-23&size=A&period=202624#usage).

For a separate question about how many firms operate in a market, [look up employer counts by state, industry and size](/blog/small-business-statistics/). Those counts come from 2022. Multiplying them by a later AI survey percentage would mix years and populations.

## Read the denominator first

For a more recent two-week measure, [view the November 2026 charts by industry and company size](/blog/ai-usage-statistics/#usage-charts). A question about any business use and one about employees using generative tools can produce different estimates.

To understand what holds teams back, [compare the reasons businesses gave for having no plans to use AI](/blog/ai-adoption-barriers/). That question covers a narrower group of employers.

The national gap of **6.7 percentage points** comes from subtracting 7.6 from 14.3. Some firms may have used AI in both departments. We can’t tell from these totals how many used it only for marketing. We also can’t tell whether a person reviewed each reply or an assistant spoke directly to customers.

For a different view, [explore the Census results by task and team size](/blog/how-to-use-ai-in-your-business/#ai-by-size). Those task percentages cover only employers reporting employee use of generative AI. This comparison covers all employers in scope for each group and includes other forms of AI.

## One inquiry, three decisions

Consider a fictional message left after closing. “We’re in Oxnard. Can someone replace two shelves tomorrow before we open? Same finish as last time.”

**Can the business serve this address?** If the shop has a current list of cities, a simple lookup can settle the city question. If it serves only part of a ZIP code, the next step is asking for the address.

**What should the dispatcher see?** An assistant could draft a short summary with two shelves, a requested time and an unresolved finish. Have the dispatcher check that it preserved the difference between a requested visit and a confirmed booking.

**Can anyone promise tomorrow morning?** The answer depends on the crew schedule, travel time and parts. Until the business can check those reliably, give the customer a callback option.

## A small experiment for Monday

Take ten recent inquiries, remove identifying details and ask a teammate to mark what a good reply must include. Give an assistant the same examples. Count the drafts a teammate could send unchanged, the ones they had to fix and any promises the assistant had no authority to make.

Then time the review. A draft that takes longer to verify than to write is a good reason to narrow the assignment. A reliable summary that a dispatcher can scan between calls might be worth keeping.

If you're considering a public-facing tool, start with [the questions a small business chatbot can handle](/blog/ai-chatbot-for-small-business/).

<span id="method"></span>

## How I calculated the gaps

I used the [U.S. Census Bureau’s 2026 Business Trends and Outlook Survey AI supplement](https://www.census.gov/hfp/btos/downloads/AI_Supplement_Table_2026.xlsx). The [field period](https://www.census.gov/newsroom/press-releases/2026/btos-june-18.html) ran from November 17, 2025 through February 8, 2026. Each respondent looked back six months. This is a snapshot across that survey window. It does not cover the full 2026 calendar year.

1. Use question 2, scope 1, in the national, sector and employment tables. Match the “Yes” estimates for answer 5 (sales and marketing) and answer 6 (customer service) with the same cells in the standard error tables.
2. Subtract customer service from sales and marketing using the published, rounded percentages. Use the national estimates directly. Each sector counts once in the 19-sector comparison. The separate XX category for companies spanning sectors or states is outside that count. The [survey methodology](https://www2.census.gov/data/experimental-data-products/business-trends-and-outlook-survey/methodology.pdf) lists excluded industries, including agricultural production.
3. For a rough uncertainty check, place a range of two published standard errors on either side of each estimate. The ranges overlap in five sectors, including utilities, where the observed difference was only 0.3 points. In 14 they are separate. The workbook does not give the covariance between responses. This screen is descriptive and cannot establish significance for the paired differences.

Sector labels are shortened. The data file includes the original codes. I selected this comparison after exploring the workbook. The result describes one pair of business functions.

## Cite or reproduce this study

Joe Fernandez, [AI adoption by industry in 2026, sales vs. customer service](https://softwarejoe.com/blog/ai-adoption-business-tasks/), Software Joe, December 12, 2026. Author’s calculations from the U.S. Census Bureau BTOS AI supplement.

[Download the Python analysis](/ai-adoption-analysis.py.txt) and save it as `compare.py` beside the original Census workbook. Run `python compare.py AI_Supplement_Table_2026.xlsx > comparison.csv` with Python 3.9 or later. The script checks the source file against the December 12 snapshot and stops if it has changed.

To use a chart in a presentation, [choose an industry or team size](#compare-ai) and download the PNG. Use **Copy chart link** to send readers straight to those figures. Each chart includes the survey dates and source.

[Download the overview chart (SVG)](/ai-adoption-by-industry.svg) or [browse the research library](/research/) for the other studies, sources and correction contact.
