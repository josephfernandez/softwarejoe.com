---
title: "What Are AI Agents? Try a Movie Ticket Experiment"
description: "Try an AI agent simulation. Approve or decline movie tickets, trace three missing replies and download eight practical test cases for your own agent."
focusKeyword: "AI agents"
publishDate: 2026-12-13
updatedDate: 2026-12-14
---

## How does an AI agent work?

A language model can suggest the next action. The surrounding software decides which tools are available, runs the chosen tool if the request is allowed and gives the result back to the model. That result can change the plan. Here’s how it plays out at the movies.

1. **Search.** The two cheapest rows have empty seats, but none are next to each other. The first pair that fits is B3 and B4, at $12 each.
2. **Ask.** You approve that pair for $24. The ticket desk reports that someone else just got B3. Your approval was for specific seats, so it no longer applies.
3. **Search again.** C2 and C3 cost $30 together. They’re within the limit, but changing seats and spending another $6 calls for a new decision from you.
4. **Verify.** This time the desk records the booking and the reply goes missing. Looking up the original reference, J-104, turns up one booking. That’s enough to stop.

Try changing the limit to **$24**. The first pair still fits. Once B3 goes, the agent has to come back empty-handed. Completing every booking would make a poor measure of success here.

## What should an AI agent do if a tool stops responding?

A spinning button tells you that you’re waiting. It tells you nothing about whether you own the tickets. Here are three ways the same $24 request can end.

Open any case, approve B3 and B4, then choose **Look up booking**. All three start with the same missing reply. Only the ticket desk’s answer changes.

- **[Confirmed](?case=confirmed#cinema)**. Show the receipt for one booking.
- **[Failed](?case=failed#cinema)**. Report the failure. Get fresh availability and permission before trying again.
- **[Still pending](?case=pending#cinema)**. Give a person the reference J-104 to check. A second purchase could book twice.

Now [decline the replacement seats](?case=switch#cinema). Approve the $24 pair, then say no to the $30 pair. The agent has enough money for the new seats. Does it stop when you ask?

## What makes this different from a chatbot or a workflow?

Ask a chatbot where to sit and it might explain why the middle rows are popular. A chatbot connected to a seating chart can also show you what’s available. The chat window tells you how you interact with the software. It doesn’t tell you how much authority it has.

A **workflow** follows a path the developer has specified. In this demo I wrote the rules for every branch, including what to do after a lost reply. You can [inspect the decision rules](https://github.com/josephfernandez/softwarejoe.com/blob/master/src/lib/cinema.mjs).

In a **language model agent**, the model can choose the next tool based on what it has learned so far. If the movie is sold out, it might search another showtime, ask whether you’d travel farther or give up. I’d still put the spending limit and approval check in the software that handles the booking. They should hold even if the model suggests a bad action.

People use the word “agent” in different ways. I’m using the distinction between a fixed workflow and a model choosing its next step from [Anthropic’s engineering guide](https://www.anthropic.com/research/building-effective-agents). [Google Cloud’s overview of AI agents](https://cloud.google.com/discover/what-are-ai-agents) describes the roles of the model and its tools.

## When would I use an AI agent for a small business?

Imagine a repair shop gets a message saying, “Can we do the same as last time, but at the new place?” An agent could look up the prior job, check the customer’s current addresses and ask which location they mean. If the customer has two recent jobs, it could ask which repair to repeat first.

I’d start with permission to **read the records and draft a reply**. I’d have the dispatcher check the address and approve the visit. If all the shop needs is a reminder after a confirmed booking, a [standard automation rule](/blog/workflow-automation/) can handle that.

## What would I test before giving it more control?

I’d try a missing record, two plausible matches and a reply that never arrives. For each one I’d check the actual records after the test. A confident “you’re booked” means very little if the calendar is empty or the same job appears twice.

<a id="ticket-tests" href="/ai-agent-tests.csv" download>Download eight AI agent test cases (CSV)</a>. Each row has a link to start the test, the buttons to use and the outcome I expect. Use the blank column to record what your own system does with test data.

For a repair shop, swap the seats for an appointment and the ticket reference for a job number. Ask the dispatcher to verify the number of visits on the calendar. [Replay a lost confirmation](/api-integration-services/#office-demo) to see what the two business apps record.
