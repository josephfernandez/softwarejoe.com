---
title: "When to Replace Excel With a Web App: A Decision Tool"
description: "Keep Excel, add a form, try a shared app or build custom software? Answer four questions and test your choice against a sample job tracker."
focusKeyword: "when to replace Excel with a web app"
publishDate: 2026-12-12
updatedDate: 2026-12-15
relatedHub: "/custom-software-development/#internal-app"
relatedHubLabel: "Explore an internal business app"
---

I’d keep Excel for a workbook people use to explore numbers. I’d consider an app when the workbook has become the place where people **assign work, change job status or grant approvals** and the team can’t reliably tell who did what.

Before you pay to rebuild a spreadsheet, try to reproduce the last mistake. A second copy of the file, an incomplete row and two people approving different versions of a quote call for three different fixes.

## Should you keep Excel or build an app?

Think about one workbook. Choose the answer that describes the problem you actually saw.

<section class="guide-tool" id="excel-decision" aria-label="Spreadsheet decision tool">
  <div id="excel-questions" hidden>
    <label>What is the workbook mainly for?
      <select id="sheet-purpose">
        <option value="">Choose a task</option>
        <option value="analysis">Analysis or forecasting</option>
        <option value="intake">Collecting requests</option>
        <option value="work">Running jobs or approvals</option>
      </select>
    </label>
    <label>Which problem keeps coming back?
      <select id="sheet-failure">
        <option value="">Choose a problem</option>
        <option value="none">No recurring issue</option>
        <option value="copies">People edit different copies</option>
        <option value="fields">Missing or inconsistent fields</option>
        <option value="changes">Lost edits or wrong approval</option>
      </select>
    </label>
    <label>Do different people need different access to individual records?
      <select id="sheet-access">
        <option value="">Choose an answer</option>
        <option value="shared">No, everyone may see all rows</option>
        <option value="roles">Yes, some rows need limits</option>
      </select>
    </label>
    <label>Have you tried the problem in an existing business app?
      <select id="sheet-trial">
        <option value="">Choose an answer</option>
        <option value="untested">No, we haven’t tested one</option>
        <option value="works">Yes, it solved the problem</option>
        <option value="gap">Yes, a required rule was missing</option>
      </select>
    </label>
  </div>
  <div class="budget-result" role="status" aria-atomic="true">
    <strong id="sheet-choice">Find the smallest useful change</strong>
    <span id="sheet-reason">Use the four options below to decide what to try first.</span>
  </div>
  <button type="button" id="sheet-reset" hidden>Start over</button>
  <noscript>Follow the four options below to make the same decision without JavaScript.</noscript>
</section>
<script src="/excel-decision.js" defer></script>

### Keep the workbook

If everyone may see all rows and the trouble is multiple copies, start with one shared file. Microsoft documents [how to co-author an Excel workbook](https://support.microsoft.com/en-us/office/collaborate-on-excel-workbooks-at-the-same-time-with-co-authoring-7152aa8b-b791-414c-a3bb-3024e46fb104) and which setups support it. Have two people edit a test copy at the same time. Then ask both to find the latest change.

For a pickup desk, [try my Excel order tracker](/blog/custom-software-for-startups/#order-tracker). Scan the same order twice at one counter. Can the person at the desk tell which counter is still missing?

### Put a form in front of it

If staff forget the quantity or enter a date five different ways, try a form with required fields and a fixed list of choices. Let the office keep the spreadsheet for analysis. If the information already arrives in a consistent email, [test an automated import](/blog/automate-order-entry/) before making staff fill out another form.

### Try a shared business app

A job board or order system is a good candidate when work changes hands. Test the exact permissions and change history you need using fictional records. If the tool handles the exception, you may already have a solution. Keep Excel available for exports and reporting.

### Scope a custom web app

I’d price a custom build once a required rule has defeated a real trial. Describe the rule in one sentence. For example, “If the estimate changes after approval, stop scheduling until the customer accepts the new version.” Ask for a demonstration of that rule before agreeing to a full migration.

## A practical test with one job and two people

Imagine a cabinet shop tracking installations in a worksheet. The office and installer both open job 1842. The customer approved version 3 of a $900 estimate. While the installer is reading the record, the office adds a $120 shelf and saves version 4.

The installer clicks “Ready to schedule” on the older version. What should happen?

- The office should still see the $1,020 estimate.
- The installer should see that version 4 needs approval.
- The customer’s original approval should stay attached to version 3.
- Scheduling should wait for approval of version 4.

[Try both screens on my sample job board](/custom-software-development/#job-board). Add the shelf and book from the installer’s screen. Check the history, then run the same test in your current setup and a candidate app. The important observation is whether someone has to remember a separate instruction that the software could enforce.

[Download the job tracker test (CSV)](/job-tracker-test.csv) and record what actually happened. Use a copy with invented records.

## What moving from Excel to an app involves

Start with one job type. Give each job a stable ID, list who can change each field and decide where the official version will live. Import a small sample containing a duplicate, a missing value and a cancelled job. Check totals and exceptions alongside the old sheet.

For a pilot, pick one place to accept edits and keep the other available for comparison. Agree on who can stop the pilot, how to export changes and what the team will use if it needs to go back.

Before asking for a quote, list the hours spent correcting this particular problem over a normal week. Compare that with the effort of maintaining a new app. Use the [custom software cost calculator](/blog/how-much-does-custom-software-cost/#software-estimate) to separate the initial build, integration work and monthly costs.
