---
title: "What Is AI Automation? Sort a Pizza Shop’s Inbox"
description: "Can one word send a billing complaint to a delivery driver? Sort 20 pizza shop messages, compare mistakes with manual reviews and download the test."
focusKeyword: "AI automation"
publishDate: 2026-12-15
relatedHub: "/ai-consulting-for-small-business/"
relatedHubLabel: "Plan an AI test for your business"
---

## Why did the driver get a billing complaint?

The customer got the pizza. The problem is the **second charge**. A person can read the first sentence as background. My model gives every familiar word a vote, even when the customer is describing something that went perfectly.

I gave it eight delivery messages and eight billing messages. The word **“the” appeared eight times in Delivery and three times in Billing**. The model learned that “the” was a clue about deliveries. And the customer used it twice.

Choose **Ignore the word “the”** on the first message. Now Billing wins. You can get the same result by crossing out just one “the” on the original ticket. That’s how little it takes to change this decision.

## What happens when a person checks uncertain messages?

Leave “the” in and turn on the review option. Any message with words pointing to both teams goes to a person. The model still makes a prediction. A separate rule decides whether to use it.

| Setting | Right team | Wrong team | For review |
| --- | ---: | ---: | ---: |
| Original model | 13 | 7 | 0 |
| Ignore “the” | 14 | 5 | 1 |
| Review mixed clues | 9 | 3 | 8 |
| Both changes | 11 | 3 | 6 |

Would you read eight messages to prevent four wrong transfers? **If a review takes 30 seconds, those eight checks take four minutes.** They pay for themselves in staff time if each avoided transfer saves more than a minute. That calculation leaves out the customer’s time repeating the story.

Look at [message 11](?message=11#inbox). “Are you still open?” goes to Billing under every setting. The only word it recognizes as a clue is “you.” No delivery words means no conflict. I’d add examples of questions that belong with neither team before testing this on a real queue.

## How is AI automation different from a rule or an AI agent?

Imagine the same complaint arriving three ways.

- **A rule** sends a form marked “Charged twice” to Billing. If customers already pick the right category, I’d keep the rule.
- **AI automation** reads a free-form message and suggests the department. The software follows a fixed procedure for routing or holding it. That’s the experiment above.
- **An AI agent** might decide to look up a receipt, ask which purchase the customer means or request a review. Try the [movie ticket experiment](/blog/what-are-ai-agents/) to see what happens when an agent changes its plan.

The inbox runs a small text classifier in your browser. It has no access to orders or accounts. Routing a complaint gives the model no authority to issue a refund.

## Three examples for a small business

- **“Same leak again.”** The model suggests a follow-up to an existing repair. The software checks for an open ticket at that address.
- **“Make that four.”** The model suggests a change in quantity. The software checks whether the email refers to exactly one order and one item.
- **“Friday works.”** The model suggests an appointment. The software checks whether the proposed time is still free.

If a check fails, give someone the original message and the proposed action. For a concrete example, [replay a changed order](/blog/automate-order-entry/) and see why a second draft can cause trouble.

## How to test AI automation before buying it

Pick one decision that someone on your team makes every day. Write down the possible destinations, including an option for anything outside the list. Then try this with a sample of past messages that you’re allowed to use.

1. Have a teammate label each message before seeing the software’s answer. Agree on how to handle two requests in one message.
2. Keep some examples separate from the ones you use to teach the model. Include corrections, compliments and messages that need a person.
3. Run the proposed workflow with sending turned off. Count successful routes, wrong routes and reviews separately. Time the review work.
4. Compare it with your existing process or [a simple workflow rule](/blog/workflow-automation/). After tuning the settings, repeat the comparison on fresh messages.

### How I scored the pizza shop test

I wrote all 36 fictional messages and chose the expected destinations. My 20 test messages are separate from the 16 training examples. I picked the word to ignore after seeing a mistake, so these results can explain that mistake but can’t predict performance on a new inbox.

I used [multinomial naive Bayes with add-one smoothing](https://scikit-learn.org/stable/modules/naive_bayes.html#multinomial-naive-bayes). Both teams start with equal weight. Each has 42 training words, with 46 distinct words across the two teams. I lowercase the text and count runs of English letters. Unknown words drop out. Repeated words count each time.

For each familiar word, add one to its count on each team and divide each by 88 (42 + 46). Multiply those word scores within each team. The higher product wins. The code adds logarithms to do the same comparison. A tie goes to review. Ignoring “the” skips that word when reading a new message and keeps the training counts fixed.

For the first ticket, Delivery’s score divided by Billing’s is **1.6875**. Each “the” contributes a factor of 9/4. Remove one and the ratio falls to **0.75**, below the 1 needed for Delivery to win. The [downloadable messages and answer key](/pizza-inbox.csv) include both training sets and all four runs.
