---
title: "What Is an API? Try a Real Request"
description: "API means application programming interface. Send a real request, read the JSON reply and see why zero is different from no answer. No account or API key needed."
focusKeyword: "what is an api"
publishDate: 2026-12-14
updatedDate: 2026-12-15
relatedHub: "/api-integration-services/"
relatedHubLabel: "See how I connect business apps"
---

## How does an API work?

An **API call** is one request a program makes. A web **API endpoint** is the address it contacts for a particular operation. Here, the address ends in `new-york/london.json`. Each press of **Send request** asks for that same file until you change a city.

1. **Your browser asks for data.** The HTTP method `GET` means “read this.” The address identifies an endpoint, the place that accepts the request. Changing London to Tokyo changes that address.
2. **The server replies.** A successful request here returns a status of `200 OK` and a small document in JSON, a text format for exchanging data. Open **See the JSON response** to read it.
3. **The app interprets the answer.** The number next to `shared_minutes` for New York and London is 47,880. The page divides it by 60 and displays **798 shared hours**. A calendar app could use the same reply to suggest a meeting time.

Who decided the numbers would be in minutes? I did when I designed this API. If I silently changed that field to seconds, the app would show a plausible number in the wrong unit. That agreement about field names, meanings and units is part of the interface.

## What counts as an API call?

Start with a fresh page. I’ve included the first answer in the page itself, so the demo starts at zero calls.

| Your action | Calls so far | Different addresses |
| --- | --- | --- |
| Send New York and London twice | 2 | 1 |
| Select Tokyo without sending | 2 | 1 |
| Send New York and Tokyo | 3 | 2 |
| Simulate a lost reply | 3 | 2 |

The counter tracks requests this demo starts, even if they fail. The simulation skips the network. Opening a JSON link yourself or running the code elsewhere is outside the counter.

Imagine a chatbot checking an order. If it checks twice, that’s two calls even if you only sent one message. Ask your developer what each check does and which calls the provider bills for.

## Can an API return zero and still work?

Choose **Try New York and Tokyo**. The server answers successfully with `shared_minutes` equal to zero. In this model the two teams never share office hours. Now choose **Simulate a lost reply**. The demo skips the request. The page can’t tell whether a meeting fits.

I’d treat those results differently in a booking app. A zero might prompt me to ask if someone can start earlier. A missing reply means I need to check again. If the previous request actually booked a meeting, I’d check for the existing booking before trying a second time.

For a third case, try New York and Auckland. They share **180 hours**, but the JSON says `null` for both start times. There’s no single half-hour meeting slot that works every weekday.

## What does API integration mean?

An API integration connects two pieces of software using the rules they agree on. Imagine a shop that wants its quoting app to update a job board. The quoting app knows the estimate number. The job board needs a customer, a delivery address and a date. I’d [map the fields](/blog/data-mapping/) and ask what should happen if the customer changes the address after the crew leaves.

Other API examples include a weather app requesting tomorrow’s forecast, a store checking a warehouse count and a voice assistant looking up a calendar opening. The app decides how to present the result. Even your browser has APIs. Its [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) lets this page make the request.

## Try the same API in JavaScript

Choose your cities in the [request demo](#api-demo), then open **Use this request in code**. The JavaScript and Python examples turn the returned minutes into hours. Choose curl for the original JSON. All three use the address shown in the demo.

With New York and London, expect **798 hours**. With New York and Tokyo, expect **0**. In JavaScript, check `response.ok` because `fetch` can return a response for a missing file. Check that the minutes are an integer before dividing by 60. Otherwise, a value like `null` can look like zero hours.

You can also open the [London response](/hours/2027/new-york/london.json) or [Tokyo response](/hours/2027/new-york/tokyo.json) directly. This read-only example needs no key. Other APIs can require credentials and limit who may read or change records.

## Where do the numbers come from?

To check more than two offices, [try the three-city meeting planner](/time-zone-converter/#team-example). A New York team can meet London at 11 AM on March 8, but in Berlin that’s already closing time.

I precomputed [240 city pairs](/office-overlap-2027.csv) for the [2027 office hours comparison](/time-zone-converter/#year). Each office keeps local hours of 9 AM to 5 PM on weekdays, including holidays. The first city sets the dates. The second city can be on a different calendar day. Actual calendars, leave and meeting availability aren’t part of the data.

For New York and London, 246 weekdays have three hours in common and 15 have four. That gives **246 × 3 + 15 × 4 = 798 hours**. You can check the calculation with the [Python source](/office-overlap-2027.py.txt).

The file path follows `/hours/2027/first-city/second-city.json`. Use two different cities from the menus. The `from` and `to` fields identify their time zones. `days_without_overlap` counts weekdays with zero minutes together. The two start fields give the earliest and latest times in the first city for a 30-minute call that fits every weekday.

For the broader definition, see [MDN’s API glossary](https://developer.mozilla.org/en-US/docs/Glossary/API).
