---
title: "How Many Hours Are in a Month?"
description: "A month has 672 to 744 hours and 20 to 23 weekdays. Check work hours left this month, mark days off and compare all 12 months on your schedule."
focusKeyword: "how many hours in a month"
publishDate: 2026-12-14
updatedDate: 2026-12-15
---

## Calendar hours by month length

| Month | Days | Hours |
| --- | ---: | ---: |
| February in a common year | 28 | 672 |
| February in a leap year | 29 | 696 |
| April, June, September, November | 30 | 720 |
| January, March, May, July, August, October, December | 31 | 744 |

When someone asks me to build a scheduling app, I ask **which clock are we using?** If we’re planning daily deliveries, I count dates. If we’re measuring how long a machine ran, I compare two timestamps.

In Los Angeles, March 2026 had 31 days but only **743 elapsed hours** between the two local midnights that started March and April. The clocks skipped an hour on March 8. November gained one, for 721 hours. [See the hour that repeats on November 1](/time-zone-converter/#repeat) in Los Angeles alongside New York’s clock. The [US clock change rules](https://www.nist.gov/pml/time-and-frequency-division/popular-links/daylight-saving-time-dst) explain the switch. Try an overnight shift in the [time duration calculator](/time-duration-calculator/).

## How many work hours are in a month?

At eight hours per weekday, a month has **160 to 184 work hours** before holidays. Two months with the same length can give you different answers.

Take January and March 2027. Both have 31 days. January begins on Friday, so the three days beyond four full weeks are Friday, Saturday and Sunday. March begins on Monday, so all three extra days are weekdays. That gives you **168 hours in January and 184 in March**.

If your shop schedules two-hour appointments, that difference is eight appointments per person. Try both months in the [monthly planner](#month-plan). Mark the dates your office closes, or use the [annual calendar with US holidays](/blog/how-many-business-days-in-a-year/) to start with a list of observed dates. With the two January closures, the gap grows to **32 hours**. [See all 12 months after holidays](/blog/how-many-business-days-in-a-year/#work-by-month).

### How many workdays are left this month?

The [monthly calculator](#month-plan) starts with the date on your device. It counts scheduled days **after today**, through the end of the month. Tap a holiday to take it off the schedule. If you work a Saturday instead, tap that date too.

For example, after Friday, January 22, 2027, there are five weekdays left in January. On an eight-hour schedule that’s 40 hours. Close on Monday and work Saturday instead and you still have 40 hours, on different dates. The daily CSV shows which ones.

For an office that follows US federal holidays, use the [annual work calendar](/blog/how-many-business-days-in-a-year/#work-by-month) to compare the observed dates. The monthly calculator lets you choose your own closures.

### What if I work four days a week?

For a Monday through Thursday schedule, open **Repeat each week** in the calculator and turn off Friday. With eight-hour shifts, March 2027 drops from 184 to **152 hours**. Taking Thursday the 25th off? Select it on the calendar to bring the total to **144 hours**.

### Why do I see 160, 173.33 and 174 hours?

- **160 hours** covers four 40-hour weeks. That fits a 28-day February with no days off.
- **173.33 hours** spreads 52 weeks of 40 hours across 12 equal monthly estimates. Those weeks cover 364 days.
- **173.925 hours**, or about **174**, is the average when you count every Monday through Friday over the full calendar cycle and assign eight hours to each.

For a specific project, use its [start and end dates](/business-days-calculator/). To total actual shifts and breaks, use the [time card calculator](/time-card-calculator/).

## How many business days are in a month?

There are **20 to 23 weekdays** in a calendar month. A business that closes on holidays can have fewer working days. A store that opens on weekends can have more.

Every month has four full weeks, which accounts for 20 weekdays. A 29th, 30th or 31st day can add up to three more. In a leap year, February has 21 weekdays if the 29th falls on Monday through Friday. Otherwise it has 20.

<span id="calendar-study"></span>

## What I found across 4,800 months

I counted each date from January 2000 through December 2399. **22 weekdays was the most common result**, occurring in 1,715 months. A four-week estimate of 160 hours was exact in just 558 of the 4,800 months.

| Weekdays | Hours at 8 per day | Months | Share |
| ---: | ---: | ---: | ---: |
| 20 | 160 | 558 | 11.6% |
| 21 | 168 | 1,328 | 27.7% |
| 22 | 176 | 1,715 | 35.7% |
| 23 | 184 | 1,199 | 25.0% |

<a href="/weekdays-per-month.png" download data-cta="month_chart">Save the chart (PNG)</a> or <a href="/weekdays-per-month.pdf" data-cta="month_chart_pdf">print a one-page reference (PDF)</a>.

The [Gregorian leap year rule](https://aa.usno.navy.mil/faq/leap_years) gives 97 leap days per 400 years. The resulting 146,097 days divide evenly into 20,871 weeks. That’s why the same dates and weekdays line up again after 400 years.

Multiply 20,871 by five and divide by 4,800. You get **21.740625 weekdays per month**. Counting all seven days at 24 hours each gives an average of **730.485 calendar hours per month**. These are calendar counts. They exclude adjustments for local clock changes, holidays and individual schedules.

<a href="/monthly-hours.csv" download data-cta="month_dataset">Download all 4,800 months (CSV)</a> or <a href="/monthly-hours.py.txt" download="monthly-hours.py" data-cta="month_code">get the Python source</a>. Save the script as `monthly-hours.py` and run `python monthly-hours.py` to print the rows. The planner uses an independent JavaScript calculation.

Source for a report or spreadsheet — Joe Fernandez, [Weekdays and work hours across 4,800 months](#calendar-study), Software Joe, December 14, 2026.
