# Software Joe

[Software Joe](https://softwarejoe.com/) is Joe Fernandez’s collection of business software experiments, small tools and implementation guides.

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

[All guides](https://softwarejoe.com/blog/) · [RSS feed](https://softwarejoe.com/rss.xml) · [Automation ROI calculator](https://softwarejoe.com/automation-roi-calculator/)
