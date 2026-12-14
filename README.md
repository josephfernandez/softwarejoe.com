# Software Joe

[Software Joe](https://softwarejoe.com/) is Joe Fernandez’s collection of interactive engineering lessons, calculators and reproducible software tests.

## Find two bugs hiding in a correct total

A shop has three orders worth $80, $120 and $80. The sales query returns $280. Now change the last order to $95 and the query still says $280. Which rows did it actually use?

[Change the prices on Software Joe](https://softwarejoe.com/sql-join-visualizer/?utm_source=joe_repository&utm_medium=referral&utm_campaign=join_totals#join-totals) or run the notebook to test a fix on 27 sets of prices.

| Exercise | Read the notebook | Run in a browser | Inspect the example |
| --- | --- | --- | --- |
| Five SQL exercises, a missing order and a duplicate | [SQL join practice](public/sql-join-practice.ipynb) | [Google Colab](https://colab.research.google.com/github/josephfernandez/softwarejoe.com/blob/master/public/sql-join-practice.ipynb) | [Trace the matching rows](https://softwarejoe.com/sql-join-visualizer/?utm_source=joe_repository&utm_medium=referral&utm_campaign=join_totals#lab) |
| 28 Python debugging challenges and four code reviews | [Python debugging](public/python-debugging.ipynb) | [Google Colab](https://colab.research.google.com/github/josephfernandez/softwarejoe.com/blob/master/public/python-debugging.ipynb) | [Try a duplicate badge scan](https://softwarejoe.com/python-quiz/?utm_source=joe_repository&utm_medium=referral&utm_campaign=python_quiz#case-04) |

Both notebooks include their sample data and answer keys. You can run them offline in Jupyter with Python 3.9 or later. Start at the top and predict the result of each cell before you run it. Colab may require sign-in.

<img src="public/sql-joins-cheat-sheet.png" alt="SQL join diagrams showing the order and pickup rows returned by five queries" width="480">

[Run 15 SQL practice problems](https://softwarejoe.com/sql-practice/?utm_source=joe_repository&utm_medium=referral&utm_campaign=sql_practice) · [Download the SQLite exercises](public/sql-practice.sql)

[Print the single-page diagram](public/sql-joins-cheat-sheet.pdf) · [Download the sample tables](public/sql-joins.sql) · [Browse the lessons](https://softwarejoe.com/learn/)

## When does 1:30 AM to 1:30 AM take an hour?

[Try the Los Angeles clock change](https://softwarejoe.com/time-duration-calculator/?utm_source=joe_repository&utm_medium=referral&utm_campaign=elapsed_time#changes). A local clock reading and date can identify zero, one or two instants. The [JavaScript calculator](src/lib/duration-zone.mjs) asks which occurrence you mean. The [Python cross-check](scripts/check-time-zones.py) tries each occurrence and converts it back to the starting zone.

To reproduce the comparison from the repository root, install the dependencies with `npm ci` and run `python scripts/check-time-zones.py` with Python 3.10 or later and Node 22. If your system lacks IANA time zone data, install the Python `tzdata` package. There are 1,248 quarter-hour readings across 13 selected date and zone pairs. Of those, 18 happen twice and 114 never occur. The sample deliberately includes clock changes and a skipped date.

## Reproduce a failure

Each link opens a specific case in the browser. Choose another case to compare the inputs and outputs. Use **Copy link to this case** to point a teammate to the same result.

| Experiment | What went wrong | Data and code |
| --- | --- | --- |
| [Invoice OCR](https://softwarejoe.com/blog/invoice-ocr-accuracy/?sample=16#sample) | A scanner joined a crossed-out 41 to a handwritten 36. | [48 readings](public/document-test.csv) · [Python](public/document-test.py.txt) |
| [Voice agent testing](https://softwarejoe.com/blog/ai-voice-agent-testing/?sample=51#sample) | A reply covered a caller’s change of appointment. | [72 recordings tested](public/voice-test.csv) · [Python](public/voice-test.py.txt) |
| [Webhook retries](https://softwarejoe.com/blog/webhook-retries/?sample=2#sample) | A delayed update reopened a canceled order. | [48 sequences](public/webhook-test.csv) · [Python](public/webhook-test.py.txt) |

These tests use synthetic inputs. See the [research library](https://softwarejoe.com/research/) for follow-up studies, methods and limitations. The [two-page worksheet](https://softwarejoe.com/automation-test-worksheet.pdf) includes an exercise and answer key.

### Run the order replay

From the repository root, run `python public/webhook-test.py.txt` with Python 3.13. It uses SQLite from the standard library and prints a CSV. Compare the output with [the published results](public/webhook-test.csv). Each message in this test contains a complete snapshot of the order.

## Run the website

Install dependencies with `npm ci` and start the development server with `npm run dev`. Use `npm run seo:check` to build and check internal links, metadata and sitemap coverage. The static build is in `dist/`.

When adding, renaming or removing a sitemap page, run `npm run redirects:sync` before `npm run seo:check`. Commit the updated `vercel.json` with the page. The generated rules send directory aliases like `/tools` and `/tools/index.html` to `/tools/`. Keep API endpoints, downloads and special routes outside the generated block.

If you edit a lesson, run `npm run notebooks` to regenerate the two downloadable notebooks. The build checks the published files against the generators. The SQL checks compare the visualizer and report totals with SQLite.

[All guides](https://softwarejoe.com/blog/) · [RSS feed](https://softwarejoe.com/rss.xml) · [Automation ROI calculator](https://softwarejoe.com/automation-roi-calculator/)
