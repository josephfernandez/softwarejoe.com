---
title: "What Is Workflow Automation? Examples & Free Template"
description: "Follow a quote through to the invoice. Edit six workflow examples, download a PowerPoint flowchart template and test what happens when an approval arrives twice."
focusKeyword: "workflow automation"
publishDate: 2026-12-12
updatedDate: 2026-12-15
relatedHub: "/workflow-automation-consulting/"
relatedHubLabel: "Explore workflow automation services"
---

## Try a workflow automation example

A customer approves quote **Q-104** for two oak shelves at $60 each and three hours of labor at $80 an hour. That’s $360. The office needs to book a visit. Change any part of this fictional job to see what happens next.

<div id="job-example">
  <div class="job-heading"><span>Installation desk</span><span>Q-104</span></div>
  <fieldset hidden>
    <legend>What happens next?</legend>
    <label><input type="checkbox" id="job-change">The customer adds a third shelf</label>
    <label id="job-approval" hidden><input type="checkbox" id="job-approve">The customer approves the new $500 quote</label>
    <label><input type="checkbox" id="job-copy">The same approval arrives twice</label>
    <label><input type="checkbox" id="job-call">The customer books by phone</label>
    <div id="job-report" hidden>
      <label for="job-work">Installer’s report</label>
      <select id="job-work">
        <option value="waiting">Work still in progress</option>
        <option value="match">Finished as quoted</option>
        <option value="extra">Finished · 1 extra hour</option>
      </select>
    </div>
  </fieldset>
  <div class="job-result" aria-live="polite" aria-atomic="true">
    <div class="job-total"><strong id="job-price">$360</strong><span id="job-stage">Approved · v1</span></div>
    <div id="job-math">2 shelves × $60 + 3 hours × $80</div>
    <dl>
      <dt>Work order</dt><dd id="job-order">One job ready to schedule.</dd>
      <dt>Follow-up</dt><dd id="job-follow">Remind the coordinator to book the visit.</dd>
      <dt>Installation</dt><dd id="job-install">Waiting for a visit.</dd>
      <dt>Invoice</dt><dd id="job-invoice">Wait for installation and a check against the $360 quote.</dd>
    </dl>
    <div id="job-next">Next up · The coordinator calls to arrange a visit.</div>
  </div>
  <button type="button" hidden>Reset example</button>
</div>
<script src="/workflow-example.js" defer></script>

The example uses fixed rules and sample prices. It never contacts a customer or creates an invoice. Here’s the reasoning behind each step.

## 1. Keep the approved quote intact

The third shelf costs another $60. In this example the installer needs an extra hour as well. Three shelves at $60 plus four hours at $80 brings the revised subtotal to **$500**. The customer has approved $360 so far.

I’d keep version 1 on file and create version 2 as a draft. The estimator reviews the extra hour and sends the revision for approval. Until the customer approves version 2, the job stays on hold. If a visit is already on the calendar, the coordinator calls to confirm the scope before dispatching anyone.

[Walk through the original estimate](/blog/how-to-automate-quotes/) to see which prices to save with the quote.

## 2. Give a repeated approval somewhere to land

Suppose the customer signs on a phone and forwards the confirmation to the office. The inbox now contains two messages about one job.

I’d look up the customer and quote number first. Then I’d compare the revision number on the approval with the one awaiting a decision.

- **Same revision, already approved.** Record the second message on the existing job. Leave the schedule alone.
- **Older revision.** Keep the new quote on hold. A second copy of the original signature cannot approve a different price.
- **Missing quote number.** Give the coordinator the message to match by hand. Two customers can share a last name.

Try the [five-email order entry test](/blog/automate-order-entry/) to check how an inbox handles a forwarded attachment and a genuine second order.

## 3. Check the booking before sending a reminder

At 9 a.m. the job needs a visit. At 9:10 the customer phones and books Thursday. A reminder set for 9:15 could still go out if it only checks the original email.

Have the coordinator record the booking against Q-104. When the reminder comes due, look up the current booking again. If the visit is booked, cancel the scheduling reminder. If the calendar is unavailable, ask the coordinator to check. A booking still leaves any price change waiting for approval.

The [follow-up worksheet](/blog/how-to-automate-lead-follow-up/) covers other reasons to pause a message, including a reply and a request to stop.

## 4. Match the finished work to the approved price

[Book the visit in the example](#job-example) and select “Finished · 1 extra hour.” On the original quote, the installer’s time and materials now total $440. The customer agreed to $360.

On the revised job, three shelves and five hours total $580 against a $500 approval. Either way, the office has an $80 difference to investigate. I’d have the coordinator check whether the customer requested extra work or the shop simply took longer than expected. An extra hour on a time card doesn’t authorize a higher bill.

## Workflow diagram for a quote approval

Follow the arrows from the signed estimate to the yellow box. If the customer signed the $360 version and the $500 revision is still open, take the **Yes** branch. The estimator needs to check the new price. If the latest version is signed, take the **No** branch and open the job once.

<a href="/quote-approval-workflow.png" data-cta="workflow_chart_open"><img src="/quote-approval-workflow.png" width="1120" height="1420" loading="lazy" style="display:block;width:100%;max-width:560px;height:auto;margin:1.5rem auto;border-radius:14px" alt="Quote approval flowchart. Match the signed estimate to the customer and quote number. If a new price awaits approval, ask the estimator to review it. Otherwise open one job for scheduling." /></a>

[Make your own flowchart](#workflow-plan) or <a href="/quote-approval-workflow.png" download data-cta="workflow_chart_download">download the quote diagram (PNG)</a>. For a team exercise, cover the two outcomes and ask a colleague what should happen if the same signed copy arrives again.

## How to build your first automated workflow

Pick a recent job that needed someone to step in. Remove customer details, then fill out these five lines with your team.

| Question | Example from Q-104 |
| --- | --- |
| What starts the workflow? | A signed quote arrives. |
| Which record should change? | The work order tied to the customer and quote number. |
| What can happen automatically? | Log the approval and assign one scheduling task. |
| What stops it? | A newer quote, missing details or a conflicting booking. |
| Who resolves the problem? | The coordinator checks the job and contacts the estimator. |

Try the rules in a copy of your spreadsheet or a test account. Run a routine order, a correction and a duplicate. Then have a teammate book the visit by phone. Check the number of jobs, the approved amount and the reminders still waiting to go out. [Try a canceled pickup reminder](/blog/given-when-then-examples/#case-reminder) to see why a scheduled message needs a final check.

Try a different kind of input in [my AI automation experiment](/blog/ai-automation/). The word “the” changes where a pizza shop sends a billing complaint. Try routing messages with conflicting clues to a person and check how many mistakes get through.

If the order arrives as free text, an AI tool could suggest which fields changed. Try [my sample AI assessment](/ai-consulting-for-small-business/#assessment) to see how a plausible draft can miss the quantity. Once the numbers are confirmed, a simple comparison can check the revision.

## Is it worth automating?

Suppose the office handles 25 jobs a week. Saving eight minutes per job frees 200 minutes. If five exceptions take ten extra minutes each, the net time saved is **150 minutes a week**. That’s two and a half hours you could use for something else. Payroll only falls if the change reduces paid hours.

[Try those 25 jobs in the automation ROI calculator](/automation-roi-calculator/#workflow). Change five corrections to eight. Even with two hours saved each week, would the time cover the first year’s costs? If most of your delay comes from waiting for approvals, start by making the revised price and the next decision easy to find.

If orders travel between two apps, [replay a cancellation followed by a late update](/blog/webhook-retries/). Checking for duplicates alone can leave the order open.

I can help you map one job across the apps you already use. For a [workflow automation consultation](/workflow-automation-consulting/), bring a sample estimate and one example of a change your team had to fix by hand.
