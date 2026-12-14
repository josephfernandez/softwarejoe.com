---
title: "What Is an API? Try a Real Request"
description: "API means application programming interface. Send a real request, read the JSON reply and see why zero is different from no answer. No account or API key needed."
focusKeyword: "what is an api"
publishDate: 2026-12-14
relatedHub: "/api-integration-services/"
relatedHubLabel: "See how I connect business apps"
---

## How does an API work?

When you press **Send request**, three things happen.

1. **Your browser asks for data.** The HTTP method `GET` means “read this.” The address identifies an endpoint, the place that accepts the request. Changing London to Tokyo changes that address.
2. **The server replies.** A successful request here returns a status of `200 OK` and a small document in JSON, a text format for exchanging data. Open **See the JSON response** to read it.
3. **The app interprets the answer.** The number next to `shared_minutes` for New York and London is 47,880. The page divides it by 60 and displays **798 shared hours**. A calendar app could use the same reply to suggest a meeting time.

Who decided the numbers would be in minutes? I did when I designed this API. If I silently changed that field to seconds, the app would show a plausible number in the wrong unit. That agreement about field names, meanings and units is part of the interface.

## Can an API return zero and still work?

Choose **Try New York and Tokyo**. The server answers successfully with `shared_minutes` equal to zero. In this model the two teams never share office hours. Now choose **Simulate a lost reply**. The demo skips the request. The page can’t tell whether a meeting fits.

I’d treat those results differently in a booking app. A zero might prompt me to ask if someone can start earlier. A missing reply means I need to check again. If the previous request actually booked a meeting, I’d check for the existing booking before trying a second time.

For a third case, try New York and Auckland. They share **180 hours**, but the JSON says `null` for both start times. There’s no single half-hour meeting slot that works every weekday.

## What does API integration mean?

An API integration connects two pieces of software using the rules they agree on. Imagine a shop that wants its quoting app to update a job board. The quoting app knows the estimate number. The job board needs a customer, a delivery address and a date. I’d [map the fields](/blog/data-mapping/) and ask what should happen if the customer changes the address after the crew leaves.

Other API examples include a weather app requesting tomorrow’s forecast, a store checking a warehouse count and a voice assistant looking up a calendar opening. The app decides how to present the result. Even your browser has APIs. Its [Fetch API](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch) lets this page make the request.

## Try the same API in JavaScript

This example reads the same public file. The response status matters because `fetch` can return a response even for a missing file. The check for an integer also keeps a missing value from turning into a misleading zero.

```js
async function sharedHours() {
  const url = "https://softwarejoe.com/hours/2027/new-york/london.json"
  const response = await fetch(url)
  if (!response.ok) throw new Error("HTTP " + response.status)
  const data = await response.json()
  const minutes = data.shared_minutes
  if (!Number.isInteger(minutes) || minutes < 0) {
    throw new Error("Missing or invalid minutes")
  }
  return minutes / 60
}

sharedHours().then(console.log).catch(console.error)
```

Replace `london` with `tokyo` to get zero. You can also open the [London response](/hours/2027/new-york/london.json) or [Tokyo response](/hours/2027/new-york/tokyo.json) directly. This read-only example needs no key. Other APIs can require credentials and limit who may read or change records.

## Where do the numbers come from?

To check more than two offices, [try the three-city meeting planner](/time-zone-converter/#team-example). A New York team can meet London at 11 AM on March 8, but in Berlin that’s already closing time.

I precomputed [240 city pairs](/office-overlap-2027.csv) for the [2027 office hours comparison](/time-zone-converter/#year). Each office keeps local hours of 9 AM to 5 PM on weekdays, including holidays. The first city sets the dates. The second city can be on a different calendar day. Actual calendars, leave and meeting availability aren’t part of the data.

For New York and London, 246 weekdays have three hours in common and 15 have four. That gives **246 × 3 + 15 × 4 = 798 hours**. You can check the calculation with the [Python source](/office-overlap-2027.py.txt).

The file path follows `/hours/2027/first-city/second-city.json`. Use two different cities from the menus. The `from` and `to` fields identify their time zones. `days_without_overlap` counts weekdays with zero minutes together. The two start fields give the earliest and latest times in the first city for a 30-minute call that fits every weekday.

For the broader definition, see [MDN’s API glossary](https://developer.mozilla.org/en-US/docs/Glossary/API).
