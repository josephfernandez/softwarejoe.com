// Each example uses invented job details. The same catalog drives home, outreach and service pages.
export const services = [
  {
    id: "assistant", slug: "ai-assistant-setup", name: "AI receptionist and website assistant setup",
    summary: "Answer common questions and catch new leads after hours.",
    title: "AI Receptionist Setup for Small Businesses",
    description: "I set up AI receptionists for small businesses. Try four after-hours call examples, see how the office handles corrections and compare answering service costs.",
    opening: "I set up an AI phone receptionist to answer after-hours questions and take callback requests. You decide what it can promise and when a person takes over.",
    deliverable: "What I set up on your phone line",
    includes: [
      ["A greeting and a set of approved answers", "We choose which calls the assistant should take, such as calls after closing or when the team is busy. I configure the greeting, hours, service area and the questions that need a person."],
      ["One place to find callbacks", "I connect your inbox or customer system. We define what each message needs, who follows up and where a correction goes. A time request stays separate from a confirmed booking."],
      ["A backup route and a test plan", "We check what happens if the inbox is down or a caller asks for a person. I help you test the fallback on your phone system and leave your team a checklist for the next time your hours change."]
    ],
    measure: "Compare missed inquiries, useful callbacks and incorrect answers over the same hours each week. If the issue is simply that your hours are hard to find, start by making them visible.",
    bring: "Bring five questions people ask every week and one you always want a person to handle.",
    hub: "/ai-consulting-for-small-business/", hubLabel: "AI consulting",
    guide: "ai-chatbot-for-small-business", guideLabel: "Is a chatbot worth it for a small business?",
    color: "#d4eee6"
  },
  {
    id: "entry", slug: "data-entry-automation", name: "Data entry automation",
    summary: "Move orders from emails and PDFs into your business software.",
    title: "Data Entry Automation Services for Small Businesses",
    description: "I connect incoming emails, forms and PDFs to your spreadsheet or business app, with duplicate checks and a review queue for incomplete orders.",
    opening: "Send me a sample order with customer details removed. I’ll show you how to get the right fields into your spreadsheet or order system and what happens when a detail is missing.",
    cases: [
      ["New order", "PO 1842 · North Yard · 12 blue bins", "The order number is new and the customer and item match the catalog.", "Create one draft order for North Yard. Item B-12, quantity 12, reference PO 1842."],
      ["Duplicate order", "Fwd: PO 1842 · North Yard · 12 blue bins", "North Yard already has an order with that number.", "Keep the original order. Flag the forwarded email for a check and link it to the existing record."]
    ],
    result: "Order system", deliverable: "One route from inbox to order system",
    includes: [
      ["A map of your fields", "We choose one source and destination. I match the customer, item, quantity and reference fields, including names that differ between apps."],
      ["Checks before anything is saved", "I set rules for missing information, repeat orders and unusual quantities. Your team reviews exceptions alongside the original document."],
      ["A record you can trace", "Each draft points back to its source. We test retries so a connection problem won’t silently create another order."]
    ],
    measure: "Time a batch from receipt through review. Include corrections and duplicates. If your supplier can send a consistent spreadsheet that your app already imports, try that first.",
    bring: "Bring a blank order form, a sample row from the destination and a description of the mistake that costs you the most time.",
    hub: "/workflow-automation-consulting/", hubLabel: "Workflow automation",
    guide: "automate-order-entry", guideLabel: "How to test automated order entry with five emails",
    color: "#ffecb7"
  },
  {
    id: "quotes", slug: "quote-automation", name: "Quote automation",
    summary: "Turn job notes into an itemized estimate you can review and send.",
    title: "Quote and Estimate Automation for Service Businesses",
    description: "I build quoting tools that turn field notes into itemized drafts using your price list, with a human approval step before anything goes to a customer.",
    opening: "Your team already wrote down the work at the job site. I can turn those notes into a quote in your own format, with prices pulled from the list you maintain.",
    cases: [
      ["Priced job", "Install two shelves. Three hours of labor.", "The example price list has shelves at $60 each and labor at $80 an hour.", "Shelves $120 + labor $240 = $360 subtotal. Ready for your review."],
      ["Missing price", "Install two shelves with custom brackets. Three hours of labor.", "The price list has no current price for custom brackets.", "Hold the quote. Confirm the bracket quantity and price before calculating a total."]
    ],
    result: "Draft estimate", deliverable: "A quoting tool built around one job type",
    includes: [
      ["A short job form", "I turn the information your estimator actually needs into a phone-friendly form, with space for unusual work."],
      ["Your pricing rules", "You choose where prices live and who can update them. I connect labor, materials and any minimum charges to the draft."],
      ["A reviewable estimate", "The draft shows quantities, rates and open questions. You approve the wording and amount before anything goes out."]
    ],
    measure: "Compare time from the site visit to a reviewed draft and count how often prices need fixing. If every estimate requires a fresh design, start with a checklist for gathering job details.",
    bring: "Bring an old estimate with the customer information removed and one job where a standard price would have been wrong.",
    hub: "/custom-software-development/", hubLabel: "Custom software",
    guide: "how-to-automate-quotes", guideLabel: "How to automate quotes without losing control of prices",
    color: "#ffdbca"
  }
] as const;
