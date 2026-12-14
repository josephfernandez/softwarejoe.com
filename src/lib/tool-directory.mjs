// Keep existing analytics names stable when changing the order of the directory.
export const toolGroups = [
  {id: 'time-and-dates', name: 'Time and dates', items: [
    ["/time-card-calculator/", "Time card calculator", "Paste shifts like 9 PM to 5 AM. Check overlaps, breaks, overtime and estimated pay.", "tools_calc_timecard"],
    ["/timesheet-template/", "Weekly and biweekly timesheets", "Download Excel sheets that add up shifts or fill in a one-page PDF.", "tools_timesheet"],
    ["/time-zone-converter/", "Time zone converter", "Compare up to six cities, find shared office hours and save 12 weekly calls to your calendar.", "tools_zones"],
    ["/time-duration-calculator/", "Time duration calculator", "Count elapsed time between two clocks or dates, even across time zones.", "tools_calc_9"],
    ["/clock-out-calculator/", "Clock out calculator", "Find when your shift ends with lunch or see when you’ll reach your weekly hours.", "tools_calc_7"],
    ["/time-to-decimal/", "Time to decimal", "Convert a time or a spreadsheet column and check rounding. Print the minutes chart.", "tools_calc_decimal"],
    ["/days-from-today/", "Days from today", "Find 30, 60 or 90 days from today or count days and weeks between dates.", "tools_days_from_today"],
    ["/business-days-calculator/", "Business days calculator", "Count working days between dates or find a future date. Print the 2027 calendar.", "tools_calc_4"],
    ["/blog/how-many-hours-in-a-month/", "Monthly hours calculator", "Check business days in a month, change your workweek and download a daily schedule.", "tools_month_hours"],
    ["/blog/how-many-business-days-in-a-year/", "Annual work calendar", "Count working days and hours after holidays and vacation. Print the year or download each day.", "tools_calc_10"],
  ]},
  {id: 'pricing-and-costs', name: 'Pricing and costs', items: [
    ["/markup-calculator/", "Profit margin and markup calculator", "Price a job and see when a 10% discount cuts gross profit in half.", "tools_calc_5"],
    ["/project-budget-template/", "Project budget template for Excel", "Track payments, unpaid bills and future work against a budget.", "tools_budget"],
    ["/invoice-generator/", "Free invoice generator", "Bill for approved work, subtract deposits and save a PDF without signing up.", "tools_invoice"],
    ["/contractor-estimate-template/", "Contractor estimate template", "Make an estimate, print it or start an invoice from it. Get Excel and PDF templates.", "tools_estimate"],
    ["/blog/how-much-does-it-cost-to-make-an-app/", "App development cost calculator", "Price the same booking app for the web, iPhone or Android. Download a three-year budget.", "tools_app_cost"],
    ["/blog/how-much-does-custom-software-cost/#compare-quotes", "Software quote comparison", "See which bid costs less after setup, monthly fees and staff time.", "tools_calc_2"],
    ["/blog/ai-receptionist-vs-answering-service/#answering-cost", "Answering service costs", "Price the same calls by minute, per call or by distinct caller.", "tools_calc_1"],
    ["/blog/ai-chatbot-for-small-business/#chatbot-cost", "Chatbot cost calculator", "Compare per-chat and per-resolution prices on 100 chats. Download the Excel worksheet.", "tools_calc_8"],
  ]},
  {id: 'automation', name: 'Automation', items: [
    ["/blog/data-mapping/", "Data mapping template", "Fix a shipment and use a blank Excel map to plan the fields in your own app.", "tools_mapping"],
    ["/chatbot-builder/", "Free chatbot builder", "Customize three replies and a handoff. Copy the widget or save the HTML.", "tools_chat_builder"],
    ["/automation-roi-calculator/", "Automation ROI", "Estimate hours saved and the time it takes to recover your setup cost.", "tools_calc_0"],
    ["/blog/cost-of-manual-data-entry/#study", "Manual data entry costs", "Compare the cost of typing records with the cost of reviewing them.", "tools_calc_3"],
    ["/blog/build-vs-buy-software/#decision", "Build vs buy calculator", "Compare buying, connecting and building software. Download the Excel decision matrix.", "tools_calc_6"],
    ["/blog/what-is-a-token-in-ai/", "AI token counter", "Count tokens in a prompt and compare how two encodings split the same text.", "tools_calc_11"],
    ["/blog/how-to-use-ai-in-your-business/#email-trial", "AI email test", "Copy ten customer prompts, check the replies and save your scorecard.", "tools_calc_12"],
  ]},
];
