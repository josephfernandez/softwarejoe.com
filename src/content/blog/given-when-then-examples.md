---
title: "Given When Then Examples You Can Run"
description: "Run six Given When Then examples, compare two versions of each rule and download the acceptance criteria as a Gherkin feature file or runnable JavaScript tests."
focusKeyword: "given when then examples"
publishDate: 2026-12-13
updatedDate: 2026-12-14
relatedHub: "/custom-software-development/#project-scope"
relatedHubLabel: "Build a sample project brief"
---

<a href="/shop-examples.feature" download="shop-examples.feature" data-cta="scenario_feature">Download the six examples as a Gherkin file</a> or [get the JavaScript tests](#run-the-tests-locally). The examples run here with fictional data. They never place an order or send a message.

## How to write acceptance criteria a developer can test

Imagine you’re hiring someone to build a pickup app. Your user story might be “As a customer, I want to know when my whole order is ready so I only have to make one trip.”

That tells me why the feature matters. Before I quote the work, I’d ask the shop owner for an example of a time someone made two trips.

Suppose half the order is at the North counter and half is at South. North scans twice. The app announces that the order is ready. The customer drives over and finds out South is still packing.

“Send one notification per order” sounds precise. It even passes a test that counts notifications at the end of the day. It misses the early message.

Here are the three checks I’d bring to the next conversation.

| Given | When | Then |
| --- | --- | --- |
| Neither counter is ready | North scans | The customer sees “Waiting for South” |
| Only North is ready | North scans again | The customer still sees “Waiting for South” |
| Only North is ready | South scans | The customer sees “Ready for pickup” |

You can [replay those three scans in the working prototype](/blog/custom-software-for-startups/?pickups=AAB#pickup-lab). Watch the second step. That’s where the two approaches disagree.

## A Given When Then template

Start with a real decision and change the names or numbers before sharing it. Use this as a starting point for a developer brief, issue or test plan.

```gherkin
Scenario: [one decision the user cares about]
  Given [the starting condition that changes the answer]
  When [one action or event happens]
  Then [a specific result someone can check]
```

For **Given**, include the detail that would change the answer. For **When**, pick one moment. For **Then**, describe what the customer or teammate can observe. [Cucumber’s Gherkin reference](https://cucumber.io/docs/gherkin/reference/) explains how those steps fit into a scenario. [Martin Fowler’s overview](https://martinfowler.com/bliki/GivenWhenThen.html) shows how the same pattern works in other tests.

### What if there are several correct outcomes?

Write a separate scenario for each business rule. An appointment ending at 10 AM can leave the next hour open at a fitting room. A cleaning crew that needs 15 minutes between visits would reject the same booking.

If you’re comparing bids, ask both developers to show what happens to an **old approval link** when a price changes. [Try the customer portal example](/customer-portal-development/#portal-demo) before you decide which behavior belongs in the quote. Then [choose a portal setup and download the Excel launch checklist](/custom-software-development/?project=portal#project-scope) to record what the customer and office each saw.

### What makes an example too vague?

“Then the order is processed correctly” leaves everyone guessing. “Then the customer sees ‘Only 1 available’ and the cart still shows two lamps” gives a reviewer two things to verify. The stock example above checks the message. If preserving the cart matters, add a check for it too.

## Run the tests locally

<a href="/shop-tests.mjs.txt" download="shop-tests.mjs.txt" data-cta="scenario_tests">Download the JavaScript tests as plain text</a>. Review the file and save a copy as `shop-tests.mjs`. With a recent version of Node.js installed, run this command from that folder.

```sh
node --test shop-tests.mjs
```

Each of the six tests first checks that the original rule gets the example wrong, then checks that the revision gets it right. As an experiment, change the revised free-shipping comparison from `>=` to `>`. The test at exactly $50 should fail.

The [Gherkin download](/shop-examples.feature) describes the same decisions in plain language. To run it with Cucumber, a developer needs to connect the steps to your application using [step definitions](https://cucumber.io/docs/cucumber/step-definitions/). The standalone JavaScript tests exercise the small rules on this page. They cannot tell you whether your own app behaves that way.

When you’re ready to scope a project, put these tests into a [product requirements document](/blog/prd-template/). Include one ordinary case, one repeated action and one case where the right answer changes by a single minute or cent. Bring those examples to a [project scoping call](#book).
