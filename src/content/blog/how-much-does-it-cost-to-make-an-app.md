---
title: "How Much Does It Cost to Make an App? Free Calculator"
description: "Compare the cost of a web, iPhone or Android app. Change the hours, rate and store fees, test a feature and download a one-year and three-year budget."
focusKeyword: "how much does it cost to make an app"
publishDate: 2026-12-13
relatedHub: "/custom-software-development/#prototype"
relatedHubLabel: "Talk through an app with Joe"
---

## What does the bike shop get for $8,500?

A rider scans a code at the shop or follows a link, chooses a repair and picks an open slot. The mechanic sees the booking on a schedule. The rider can cancel from a confirmation link. The shop collects payment at the counter.

Here’s how I’d break down the **76 hours** in the starting web budget.

| Work included | Hours |
| --- | ---: |
| **Plan the booking** · Agree on the repair types, hours and cancellation rule. | 8 |
| **Design the screens** · Walk a rider and a mechanic through one repair. | 16 |
| **Build the booking service** · Reserve the slot, send the email and handle a cancellation. | 24 |
| **Test shared behavior** · Try a double booking, a missing email and an expired link. | 16 |
| **Finish the mobile website** · Check the form on phones and publish it. | 12 |

The first four rows add up to 64 hours that I’d expect to reuse across platforms. The last row depends on the launch. I allowed 24 hours for each store app instead of 12 for the website. That includes packaging, device testing and submission work. These are example allowances for comparing bids. Ask your developer to replace each with an estimate for your project.

At $100 per hour, the website costs $7,600 to build. Add $75 per month for hosting, email and routine upkeep to get **$8,500 in the first year**. A revision to the booking rules, paid ads and a major operating system upgrade would each need a separate estimate.

## Does launching on both iPhone and Android double the cost?

In this example, **Android adds $2,425 to an iPhone launch**. That covers 24 hours of work and a $25 registration. The shop still runs one schedule and one booking service. If a supplier proposes two separate builds, ask which parts of the quote repeat and why.

For a new US store account I’ve used the [Apple Developer Program’s $99 annual membership](https://developer.apple.com/programs/whats-included/) and [Google Play’s $25 one-time registration](https://support.google.com/googleplay/android-developer/answer/6112435?hl=en), checked December 13, 2026. The three-year comparison includes three Apple payments and one Google payment for a two-store launch. The example assumes standard fees, no in-app purchases and no separate account charges for the website.

## How much does one more feature cost?

Suppose the mechanic wants a picture of the broken part before the appointment. In the [calculator](#app-cost), turn on **Let customers attach a photo**. I allowed 12 shared hours for storage, access controls and deletion, plus four hours on each platform for choosing the file, showing progress and retrying a failed upload.

At the original rate, that adds **$1,600 for one platform or $2,000 for both store apps**. I’ve held monthly charges flat to isolate the engineering work. Ask what storage and support will cost at the number of photos you expect.

Before paying for that feature, I’d invite ten riders to email a photo after booking. Ask the mechanic which photos changed what they did before the rider arrived. If none helped, keep the simpler form for now.

## One test I’d put in the quote

Open the last Saturday slot on two phones. Have both riders confirm it before either phone refreshes. The shop should see **one booking**, one rider should get a confirmation and the other should see the remaining times. If both riders get a confirmation, the shop has a problem even if the calendar eventually shows one name.

I’d ask each bidder to show me this test and point to the line that pays for it. You can put the expected result into a [one-page product brief](/blog/prd-template/) and use the [software quote comparison](/blog/how-much-does-custom-software-cost/#compare-quotes) when the bids come back.
