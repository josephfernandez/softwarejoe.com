---
title: "Barriers to AI adoption by business size"
description: "Why did employers plan to skip AI? Compare 11 reasons across seven team sizes, from relevance and privacy to cost, in the 2026 Census AI supplement."
focusKeyword: "barriers to AI adoption"
publishDate: 2026-12-12
relatedHub: "/ai-consulting-for-small-business/"
relatedHubLabel: "Test one task with Joe"
---

## What changes as businesses get larger?

**Lack of fit ranked first in every group.** The share choosing it fell at every step from 63.3% among employers with one to four employees to 42.2% among those with at least 250. The difference between those two estimates is 21.1 percentage points.

The second most frequently selected reason changed. Among each of the five size groups below 100 employees, unfamiliarity with AI capabilities came second. Privacy or security concerns took second place in both larger groups.

Look at the distance between the answers before reading too much into the order. In the smallest group, knowledge and privacy concerns were only 1.1 points apart (21.2% and 20.1%). Among employers with 250 or more employees, privacy concerns were 9.7 points above unfamiliarity (29.7% and 20.0%). These are differences between published estimates. The rankings can shift with sampling variation.

## Does a lower price solve the problem?

Expense ranged from 6.7% to 9.0% across the seven groups. The survey didn’t ask what respondents would do at a different price. A business could say that a tool costs too much and also say that it doesn’t fit the work.

If an owner tells me, “I don’t see where we’d use it,” I’d ask to see the last job that needed a correction. Three different problems can sound like a request for AI.

- **The order number was entered twice.** Start by looking for a unique order ID. [Replay a duplicate order](/blog/automate-order-entry/) before paying for a tool that interprets text.
- **The new quantity was buried in an email.** Give the assistant two fictional messages and ask it to show the requested change alongside the sentence that supports it. Check how long verification takes.
- **The customer asked for an exception.** Ask the person who owns the decision what they need to see. A better handoff may be enough.

If a rule handles the example at lower cost, I’d keep the rule. If interpreting requests takes most of the time, use the [AI readiness checklist](/blog/ai-readiness-assessment/) to plan a small, supervised test.

## Who answered this question?

I used question 13 of the [Census Bureau’s 2026 Business Trends and Outlook Survey AI supplement](https://www.census.gov/hfp/btos/downloads/AI_Supplement_Table_2026.xlsx). The [survey ran from November 17, 2025 through February 8, 2026](https://www.census.gov/newsroom/press-releases/2026/btos-june-18.html). “Next six months” refers to the period after each response.

Scope 6 covers employers that said they had no plans to use AI in any business function over that period. It excludes businesses that were unsure. Someone could have tried AI in the past and still fall into this group. The percentages cannot tell you what share of all small businesses have ruled out AI.

I matched each percentage with its standard error by employer size code and answer ID, then ranked all eleven published shares within each group. Respondents could select several answers. The comparison is descriptive and doesn’t track the same companies as they grow. To see how employers use AI, [compare sales and customer service](/blog/ai-adoption-business-tasks/).

## Reproduce or cite this analysis

Download the workbook and [Python code](/research-2026.py.txt). Save the code as `research.py` and run `python research.py barriers AI_Supplement_Table_2026.xlsx > barriers.csv` with Python 3.9 or later. The script checks the December 12 workbook fingerprint.

Joe Fernandez, [Barriers to AI adoption by business size](/blog/ai-adoption-barriers/), Software Joe, December 12, 2026. Calculations from the Census Bureau BTOS AI supplement. [More studies and corrections](/research/).
