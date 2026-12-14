---
title: "AI usage statistics for US businesses in 2026"
description: "Compare two Census measures of AI use by state, industry and employer size. See why 24.6% and 27.9% answer different questions. Download the data and code."
focusKeyword: "AI usage statistics"
publishDate: 2026-12-14
relatedHub: "/ai-consulting-for-small-business/"
relatedHubLabel: "Test an AI workflow with Joe"
---

## Why is employee use higher?

Imagine you run a repair shop. You might answer no if someone asks whether the shop uses AI. Then they ask about your staff. You remember that your dispatcher used a writing assistant to shorten a customer email yesterday.

That’s one possible explanation. The survey gives us two totals. We can’t see how individual employers answered both questions or whether anyone used a tool without permission. The **3.3 percentage point difference** doesn’t measure unauthorized use.

For the first question, businesses could count uses like forecasting and computer vision. The second asks about employees using generative tools for work. **27.9% is a share of employers.** A company with one person using a tool and a company with everyone using it could both answer yes.

## AI adoption by company size

For November 2–15, 2026, the employee question produced a higher estimate in all seven size groups. I found the same pattern in the two preceding periods. That’s **21 out of 21 comparisons** of published percentages. Small differences can reflect sampling variation.

| Employees | Business used AI | Staff used generative AI |
| --- | ---: | ---: |
| 1 to 4 | 23.2% | 25.6% |
| 5 to 9 | 24.6% | 27.7% |
| 10 to 19 | 25.5% | 30.2% |
| 20 to 49 | 28.7% | 34.2% |
| 50 to 99 | 31.9% | 38.7% |
| 100 to 249 | 39.0% | 49.0% |
| 250 or more | 38.7% | 53.3% |

Among [employers with 1 to 4 employees](?group=size-A&period=202624#usage), the difference was 2.4 points. Among [employers with 250 or more](?group=size-G&period=202624#usage), it was 14.6 points. Larger teams have more people who could have used a tool. This table can’t tell you which team has the higher percentage of individual users.

## Does the same pattern hold across industries?

In 16 of the 17 sectors with both estimates available for November 2–15, the employee figure was higher. [Accommodation and food services](?group=sector-72&period=202624#usage) went the other way. An estimated 13.7% reported business AI use and 11.6% reported employee use of generative AI. I left out the two sectors with withheld figures and the separate multi-sector group.

If you’re planning a trial, ask a more specific question. I’d ask the dispatcher to show me the last customer message they rewrote and explain what they checked before sending it. You can [test an AI draft on ten fictional emails](/blog/how-to-use-ai-in-your-business/#email-trial) before using it in your shop.

## How to read and reproduce the figures

I used the [US Census Bureau’s Business Trends and Outlook Survey](https://www.census.gov/hfp/btos/data_downloads). The December 3 release covers work during November 2–15. Businesses answered between November 16 and 29. The other two reference periods ran October 5–18 and October 19–November 1.

- **Who counts.** The [survey methodology](https://www2.census.gov/data/experimental-data-products/business-trends-and-outlook-survey/methodology.pdf) covers employer businesses, with industry exclusions. Businesses without paid employees are outside its scope. Businesses operating across states or sectors have separate groups marked XX. The state file also lists DC and Puerto Rico.
- **What counts.** I used the yes rows for question IDs 7 and 8 in the workbooks. The [survey form](https://www.census.gov/hfp/btos/downloads/BTOS%20Content%20V5%20Core%20and%20SI%20Instrument%20-%20Cycle%202-Tagged.pdf) uses the newer term “Super Intelligence” and identifies it with AI. I use AI here. The older [department comparison](/blog/ai-adoption-business-tasks/) asks different questions over a different period.
- **What’s uncertain.** Nationally, 14.0% answered “do not know” about business use and 14.4% about employee use. I kept these answers in the denominator. The standard error shown for each estimate measures sampling uncertainty in percentage points. It doesn’t establish whether a difference between the two answers is statistically significant.

[Download all 486 rows (CSV)](/ai-usage-2026.csv) or [get my Python code](/ai-usage-2026.py.txt). Each row contains one question for one group and period, including the no and unknown answers. S means suppressed. The columns ending in `_se_pp` are standard errors in percentage points.

Save the [national](https://www.census.gov/hfp/btos/downloads/National.xlsx), [size](https://www.census.gov/hfp/btos/downloads/Employment%20Size%20Class.xlsx), [state](https://www.census.gov/hfp/btos/downloads/State.xlsx) and [sector](https://www.census.gov/hfp/btos/downloads/Sector.xlsx) Excel files in the same folder. Run the script as described at the top of the file. It selects periods 202622 through 202624. Census can revise the source files.
