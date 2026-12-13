---
title: "Invoice OCR accuracy and invoice validation tests"
description: "Try an invoice review and compare three validation rules on 60 synthetic invoices. Inspect the earlier 48 OCR tests, including crossed-out quantities."
focusKeyword: "invoice OCR accuracy"
publishDate: 2026-12-12
updatedDate: 2026-12-13
relatedHub: "/invoice-automation/"
relatedHubLabel: "Try an invoice matching workflow"
---

## A valid number can still be wrong

Open form 04 above and switch between **Pen** and **Correction**. Both contain the same blue 36. In the second version there’s also a printed 41 with a blue line through it. The extraction process combined both quantities into one number.

A check that accepts a field whenever it contains only digits would have admitted 4136. A more useful question for the office is whether 4,136 units could belong to that purchase order.

## What the field scores hide

Across 48 forms, the reference and total each matched **48 times**. The quantity matched **36 times**. Taken together that’s **132 of 144 fields** correct, or 91.7%. Only **36 of 48 forms** had all three fields correct, or 75%.

The difference is particularly easy to miss on corrected forms. Two fields were right every time, but ten of the twelve forms had a quantity mismatch. In the output you can see stray dashes, two quantities joined together and an occasional plausible number. The CSV preserves the raw recognized strings. Import the reading columns as text in a spreadsheet to keep punctuation intact.

## Why the reduced copies did better here

Two printed quantities came back blank. They were 12 on invoice 01 and 16 on purchase order 07. Both were found after the forms were shrunk and enlarged. The reduced copies scored 12 of 12, compared with 10 of 12 for the originals.

That difference comes from just those two forms. Resizing changes the pixels presented to the detector. This test did not isolate why the detector responded differently. I would keep the original document and test any resizing step on a separate batch before adopting it.

## A practical invoice review rule

Start with the order and receipt. If the order allows 36 units and the invoice says 4136, keep the record in review with the source image and extracted quantity side by side. If the order says 36 and the receipt says 30, the office still has a discrepancy to investigate even when the OCR is perfect.

Try the [three-way matching demo](/invoice-automation/) with a partial delivery. To estimate staff effort, time corrections separately from clean entries and put both into the [manual entry cost calculator](/blog/cost-of-manual-data-entry/).

## What went into the experiment

Software Joe generated six fictional invoices and six purchase orders on one 880 × 520 pixel layout. Each has a reference, a two-digit quantity and a total. The expected values stay constant across four treatments.

- **Print** uses a plain typeset quantity.
- **Reduced** scales the printed form down to 220 × 130 pixels and back up.
- **Pen** replaces the printed quantity with blue digits drawn from a fixed set of line segments.
- **Correction** adds an old quantity five above the correct value and crosses it out beside the blue replacement.

The drawn digits imitate a pen mark. No samples from human writers were used. These files cannot establish handwriting accuracy. The only tested change between the last two conditions is the crossed-out quantity.

The [RapidOCR package](https://pypi.org/project/rapidocr-onnxruntime/1.2.3/) ran locally with its bundled PP-OCRv3 detection and recognition models. The field reader assigns recognized text to fixed rectangles using the centers of detected boxes. It joins strings from left to right, strips whitespace and compares the result exactly, including decimal places. A blank counts as a mismatch. Joining text can introduce errors even when the engine identified the individual digits correctly.

This is a test of one OCR and field extraction process. Layout discovery, supplier matching, tax, individual line items and approval decisions are outside its scope. The four conditions have equal weight by design. Your supplier mix will differ.

## Reproduce the results

Save the [Python code](/document-test.py.txt) as `documents.py` beside [document-test.csv](/document-test.csv). Run `python documents.py --verify` to rebuild each field from the recognized text and coordinates. To run OCR yourself, unpack the [48 original PNGs](/document-fixtures.zip) in a separate folder and follow the package instructions in the code. Every row includes an image hash.

Joe Fernandez, [Invoice OCR accuracy](/blog/invoice-ocr-accuracy/), Software Joe, December 12, 2026. [Research library and corrections](/research/).
