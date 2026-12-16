---
title: "AI usage statistics for US businesses in 2026"
description: "Compare two Census measures of AI use by state, industry and employer size. See why 24.6% and 27.9% answer different questions. Download the data and code."
focusKeyword: "AI usage statistics"
publishDate: 2026-12-14
updatedDate: 2026-12-15
relatedHub: "/ai-consulting-for-small-business/"
relatedHubLabel: "Test an AI workflow with Joe"
---

## Why is employee use higher?

Imagine you run a repair shop. You might answer no if someone asks whether the shop uses AI. Then they ask about your staff. You remember that your dispatcher used a writing assistant to shorten a customer email yesterday.

That’s one possible explanation. The survey gives us two totals. We can’t see how individual employers answered both questions or whether anyone used a tool without permission. The **3.3 percentage point difference** doesn’t measure unauthorized use.

For the first question, businesses could count uses like forecasting and computer vision. The second asks about employees using generative tools for work. **27.9% is a share of employers.** A company with one person using a tool and a company with everyone using it could both answer yes.

## Do employers know when staff use generative AI?

For November 2–15, an estimated **14.4% of US employers** answered “do not know” when asked if employees used generative AI for work. In [New York](?state=NY&measure=unsure#state-map), nearly as many employers said they didn’t know (19.5%) as said yes (19.6%). The survey can’t tell us what those employees actually did.

I checked three consecutive two-week periods from October 5 through November 15. In **25 of 36 states** with all three estimates published, at least 10% answered “do not know” each time. That count uses the published estimates, which have sampling error. It excludes 14 states with missing figures, DC, Puerto Rico and businesses operating across states. [Compare the three periods](#unsure-history).

If you run a business, try asking your team which tools helped with last week’s work. “How did you turn those meeting notes into a proposal?” gives people a specific example to walk through.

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

**What if you have no employees?** The Census table starts at one employee. The Federal Reserve Banks asked businesses with no employees about AI too. [See the figures for owners working with and without contractors](/blog/how-to-use-ai-in-your-business/#ai-without-employees). The surveys cover different periods and questions, so I wouldn’t use them to calculate a change over time.

## Does the same pattern hold across industries?

In 16 of the 17 sectors with both estimates available for November 2–15, the employee figure was higher. [Accommodation and food services](?group=sector-72&period=202624#usage) went the other way. An estimated 13.7% reported business AI use and 11.6% reported employee use of generative AI. I left out the two sectors with withheld figures and the separate multi-sector group.

If you’re planning a trial, ask a more specific question. I’d ask the dispatcher to show me the last customer message they rewrote and explain what they checked before sending it. You can [test an AI draft on ten fictional emails](/blog/how-to-use-ai-in-your-business/#email-trial) before using it in your shop.

## By industry and size

Does the pattern for all employers hold for a small team in your line of work? I checked each of 19 industries at seven company sizes. Only **92 of the 133 groups** had both estimates available in all three periods.

- In 59 groups, the employee figure was higher all three times.
- In three groups, it was lower all three times.
- In the remaining 30, the direction changed or the published figures tied at least once.

All three groups with consistently lower staff estimates were in accommodation and food services. You can check [5 to 9 employees](?group=sector-72&size=B&period=202624#usage), [10 to 19](?group=sector-72&size=C&period=202624#usage) and [20 to 49](?group=sector-72&size=D&period=202624#usage). This industry includes hotels as well as restaurants.

Take the 10-to-19 group in November. Business use was 14.5% and staff use was 12.9%. The 1.6-point gap is smaller than the 2.01-point standard error for staff use alone. I’d ask which tasks the team tried before assuming a real difference. These comparisons count groups equally. They don’t estimate a percentage of businesses or test statistical significance.

[Download all 399 industry and size comparisons (CSV)](/ai-industry-size.csv) or [get the extraction code](/ai-industry-size.py.txt). I used the [Census sector by employment size workbook](https://www.census.gov/hfp/btos/downloads/Sector%20by%20Employment%20Size%20Class.xlsx) and excluded the separate multi-sector category. The last column subtracts business use from staff use in percentage points. If either estimate is withheld, the difference stays unavailable.

### What about businesses with fewer than ten employees?

Among employers with 1 to 4 employees, the staff estimate was higher in all three periods in **13 of 15 industries** with complete data. Among employers with 5 to 9 employees, that happened in **7 of 15**. I counted an industry only when Census published both estimates for all three periods in that size group. Each industry counts once.

Look at [retailers with 1 to 4 employees](?group=sector-44&size=A&period=202624#usage-history). The staff estimate was higher in the first period, lower in the second and higher again in the third. The middle difference was just 1.1 percentage points. A change in direction can reflect sampling variation. The survey can’t tell us what happens when a particular shop hires its fifth employee.

Choose a group above and open **Compare three periods** to save a chart for a slide or copy the figures with their source. The chart uses a common scale from 0 to 100%. A withheld value stays blank on the scale.

## How to read and reproduce the figures

I used the [US Census Bureau’s Business Trends and Outlook Survey](https://www.census.gov/hfp/btos/data_downloads). The December 3 release covers work during November 2–15. Businesses answered between November 16 and 29. The other two reference periods ran October 5–18 and October 19–November 1.

- **Who counts.** The [survey methodology](https://www2.census.gov/data/experimental-data-products/business-trends-and-outlook-survey/methodology.pdf) covers employer businesses, with industry exclusions. Businesses without paid employees are outside its scope. Businesses operating across states or sectors have separate groups marked XX. The state file also lists DC and Puerto Rico.
- **What counts.** I used the yes rows for question IDs 7 and 8 and the “do not know” rows for the uncertainty comparison. The [survey form](https://www.census.gov/hfp/btos/downloads/BTOS%20Content%20V5%20Core%20and%20SI%20Instrument%20-%20Cycle%202-Tagged.pdf) uses the newer term “Super Intelligence” and identifies it with AI. I use AI here. The older [department comparison](/blog/ai-adoption-business-tasks/) asks different questions over a different period.
- **What’s uncertain.** Nationally, 14.0% answered “do not know” about business use and 14.4% about employee use. I kept these answers in the denominator. The standard error shown for each estimate measures sampling uncertainty in percentage points. It doesn’t establish whether a difference between the two answers is statistically significant.

[Download 486 national, size, state and industry rows (CSV)](/ai-usage-2026.csv) or [get my Python code](/ai-usage-2026.py.txt). Each row contains one question for one group and period, including the no and unknown answers. S means suppressed. The columns ending in `_se_pp` are standard errors in percentage points.

Save the [national](https://www.census.gov/hfp/btos/downloads/National.xlsx), [size](https://www.census.gov/hfp/btos/downloads/Employment%20Size%20Class.xlsx), [state](https://www.census.gov/hfp/btos/downloads/State.xlsx) and [sector](https://www.census.gov/hfp/btos/downloads/Sector.xlsx) Excel files in the same folder. Run the script as described at the top of the file. It selects periods 202622 through 202624. Census can revise the source files.
