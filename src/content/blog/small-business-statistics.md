---
title: "US Small Business Statistics by State and Industry"
description: "How many small businesses are there in the US? Compare 2022 Census figures by state, industry and company size. Download a chart or copy the figures and source."
focusKeyword: "small business statistics"
publishDate: 2026-12-14
relatedHub: "/custom-software-development/"
relatedHubLabel: "Plan a first version with Joe"
---

## How many small businesses are there in the US?

The [SBA Office of Advocacy’s February 2026 FAQ](https://advocacy.sba.gov/wp-content/uploads/2026/02/FINAL_FAQsAboutSmallBusiness_2026_012826.pdf#page=1) gives a headline of **36,207,130**. Its breakdown lists 29,811,495 businesses without paid employees and 6,395,635 with employees. The figures draw on 2022 records. The publication date and the year measured are different.

I checked the employer figure against the [Census Bureau’s 2022 Statistics of U.S. Businesses](https://www.census.gov/data/datasets/2022/econ/susb/2022-susb.html). In that file, 6,395,635 is the total for **all employer sizes**. The row for fewer than 500 employees contains 6,374,594 firms. The difference is 21,041, the number of large businesses the FAQ lists separately.

I use the SBA figure when quoting its national summary and the Census size rows for the comparisons in the tool. If you’re building a staff scheduling app, there’s another useful distinction. Of those 6,374,594 smaller employer firms, **5,720,093 had fewer than 20 employees**. That leaves 654,501 in the 20 to 499 group.

## What percentage of retail locations do small businesses run?

In 2022, US retail firms with fewer than 500 employees operated **68.7% of retail establishments** in the Census employer data. Those firms made up **99.6% of retail employer firms**. Both numbers are correct. The difference is what you count.

- **Firms** · 643,115 of 645,404 retail employers had fewer than 500 employees.
- **Locations** · Those firms operated 718,945 of 1,045,890 retail establishments.

That leaves **2,289 larger firms running 326,945 locations**. A software vendor selling one license per firm would see a very different market from a vendor charging per location. Neither share measures sales or revenue.

[Download the US retail chart (PNG)](/retail-firms-and-locations-2022.png) · [Open the US retail chart](?region=00&sector=44-45&band=0#business-chart) or [compare California with the US](?region=06&sector=44-45&band=0#business-chart). For your own report, choose an area and industry above. Open “Compare shares and download a chart” to save a PNG or copy the supporting figures with a link to that view.

## How many potential customers does that leave?

Imagine selling software that routes work between a central office and several job sites. An owner might buy one company subscription, while a branch manager might buy a license for each location. Those two plans call for different counts.

Try [California construction](/blog/small-business-statistics/?region=06&sector=23&band=0#employers). Of 83,428 smaller employer firms, 75,950 were under 20 employees. If the product only makes sense for teams of 20 or more, that leaves **7,478 firms** in the smaller employer group. A temporary job site needn’t be a separate business establishment. I’d ask contractors who schedules the crew, who pays for software and how many jobs share a dispatcher before predicting sales.

## Why the state totals don’t add up

I added the under-500 counts for the 50 states and DC and compared them with the national row. The state rows added up to **6,460,914 firms**. That’s 86,320 more than the national total. The establishment counts added up to 6,912,462, exactly matching the national figure.

A company with offices in three states can appear in all three state rows. That creates two extra counts for one firm. So the gap of 86,320 cannot tell us how many companies cross state lines. Use the national row for a national question. The same caution applies when combining industries.

The [2026 map of business AI use by state](/blog/ai-usage-statistics/#state-map) handles this differently. That survey groups employers operating in multiple states separately. Multiplying a state’s 2022 firm count here by its 2026 AI use estimate would mix different years and groups of businesses.

## How I checked the numbers

I used the [Census file with detailed enterprise sizes](https://www2.census.gov/programs-surveys/susb/tables/2022/us_state_naics_detailedsizes_2022.txt). The [Census glossary](https://www.census.gov/programs-surveys/susb/about/glossary.html) explains how firms and establishments are counted. The industry comes from the establishment. The employee range applies to the enterprise, so a small branch of a large chain can fall outside the under-500 group.

- I kept the published all-industry total and 19 named sectors for the nation, 50 states and DC. The total includes unclassified businesses. The [Census scope and methodology](https://www.census.gov/programs-surveys/susb/technical-documentation/methodology.html) describe which industries the program covers.
- I used the firm and establishment columns for all sizes, under 500 and under 20. I subtracted the under-20 values from the under-500 values for the 20 to 499 range.
- The file had no mining, quarrying, and oil and gas extraction row for DC. I left that combination out of the CSV. The remaining 1,039 combinations produce 4,156 rows across four overlapping size choices.

I cross-checked the subtraction against the [Census table with broader size bands](https://www2.census.gov/programs-surveys/susb/tables/2022/us_state_6digitnaics_2022.txt). In 999 cases the file listed both 20 to 99 and 100 to 499 employees. Adding the two rows matched the subtraction for both firms and establishments every time. The other 40 cases lacked at least one of those rows, so I relied on the published under-500 and under-20 totals.

[Download the Python script](/employer-counts.py.txt) and save it as `counts.py`. Run `python counts.py us_state_naics_detailedsizes_2022.txt` beside the downloaded source file to reproduce the [CSV](/employer-counts-2022.csv) and the data used by the calculator. The script uses the Python standard library.

To calculate each percentage, divide the count for that size group by the all-size count for the same area, industry and measure. The all-size chart splits firms and sites into three groups. I calculated the 500-or-more group by subtracting the under-500 counts from the totals. I checked this calculation against the broader Census table. All 1,010 published pairs matched. Of the 29 combinations without a separate 500-or-more row, 17 had a nonzero difference. Treating every blank as zero would miss those firms or locations. Percentages are rounded separately.

To cite this comparison, include Joe Fernandez, *US Small Business Statistics by State and Industry*, Software Joe, December 14, 2026, and the 2022 Census SUSB reference year. Use “Copy link to this view” to include the selected area, industry and size.
