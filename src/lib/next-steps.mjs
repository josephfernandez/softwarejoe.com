// A reader should be able to tell what they'll do at the destination.
// Keep each path distinct from the current article's own examples and service link.
const guide=(slug,label)=>({href:'/blog/'+slug+'/',label});
const tool=(slug,label)=>({href:'/'+slug+'/',label});

export const nextSteps={
  'what-is-an-api':[
    guide('webhook-retries','See what happens when messages arrive out of order'),
    guide('what-are-ai-agents','See an AI agent handle a missing ticket confirmation')
  ],
  'data-mapping':[
    guide('automate-order-entry','Find the correction in five order emails'),
    guide('given-when-then-examples','Turn a mapping rule into an acceptance test')
  ],
  'small-business-statistics':[
    guide('ai-adoption-business-tasks','Compare sales and customer service AI use across 19 industries'),
    guide('minimum-viable-product','Test demand with a bakery ordering experiment')
  ],
  'how-much-does-it-cost-to-make-an-app':[
    guide('minimum-viable-product','Test whether customers come back before paying for a build'),
    guide('given-when-then-examples','Write a test for an exception in your booking rules')
  ],
  'minimum-viable-product':[
    guide('prd-template','Write a one-page brief for your first feature'),
    guide('build-vs-buy-software','Compare a custom build with an existing tool')
  ],
  'what-is-a-token-in-ai':[
    tool('ai-prompt-generator','Build a prompt and change one fact to test the reply'),
    guide('ai-voice-agent-testing','Hear what happens when a caller changes the date')
  ],
  'prd-template':[
    guide('webhook-retries','Compare four ways to retry a failed webhook'),
    guide('build-vs-buy-software','Compare your feature with an existing product')
  ],
  'ai-adoption-barriers':[
    guide('how-to-use-ai-in-your-business','Check an AI draft against the original customer email'),
    guide('how-does-ai-work','See how training examples change an AI prediction')
  ],
  'ai-usage-statistics':[
    guide('ai-adoption-barriers','See why employers said they had no plans to use AI'),
    guide('small-business-statistics','Compare employer counts across states and industries')
  ],
  'ai-adoption-business-tasks':[
    guide('ai-readiness-assessment','Check whether a task is ready for an AI trial'),
    guide('ai-voice-agent-testing','Test how a voice agent handles a correction')
  ],
  'ai-chatbot-for-small-business':[
    guide('ai-receptionist-vs-answering-service','Compare the cost of AI and human call answering'),
    guide('ai-voice-agent-testing','Check what happens when a caller changes an appointment')
  ],
  'ai-readiness-assessment':[
    guide('how-to-use-ai-in-your-business','Try four AI tools on one customer order'),
    guide('given-when-then-examples','Turn a business rule into a test you can run')
  ],
  'ai-receptionist-vs-answering-service':[
    guide('ai-voice-agent-testing','Replay a booking interrupted by a caller'),
    guide('ai-chatbot-for-small-business','Estimate the cost of handling requests by chat')
  ],
  'ai-voice-agent-testing':[
    guide('ai-receptionist-vs-answering-service','Price the same calls with two answering services'),
    guide('given-when-then-examples','Test back-to-back appointments and canceled reminders')
  ],
  'answering-service-for-contractors':[
    guide('how-to-automate-lead-follow-up','Stop reminders after a customer books a visit'),
    guide('client-intake-form-template','Build a client intake form for the first call')
  ],
  'automate-order-entry':[
    guide('webhook-retries','Replay a failed delivery without duplicating an order'),
    guide('given-when-then-examples','Test how an order system handles the last item in stock')
  ],
  'build-vs-buy-software':[
    guide('when-to-replace-excel-with-a-web-app','Decide whether to keep the spreadsheet'),
    guide('given-when-then-examples','Write a test for the feature you need')
  ],
  'change-order-template':[
    tool('markup-calculator','Check the margin on extra labor and materials'),
    tool('timesheet-template','Record extra hours on a printable timesheet')
  ],
  'client-intake-form-template':[
    guide('workflow-automation','Map the handoff from intake to approval'),
    tool('contractor-estimate-template','Turn a new request into an itemized estimate')
  ],
  'cost-of-manual-data-entry':[
    guide('invoice-ocr-accuracy','Check which invoice fields a scanner misread'),
    guide('how-many-business-days-in-a-year','Count working days and hours after holidays')
  ],
  'custom-software-for-startups':[
    guide('when-to-replace-excel-with-a-web-app','Decide when your spreadsheet needs a web app'),
    guide('client-intake-form-template','Decide what to ask a new client on the first screen')
  ],
  'given-when-then-examples':[
    guide('webhook-retries','Run the same delivery failure against four designs'),
    guide('workflow-automation','Test an approval after the customer changes a quote')
  ],
  'ai-automation':[
    guide('how-does-ai-work','Change what a tiny model learns about the Moon'),
    tool('automation-roi-calculator','Compare the time saved with the cost of checking mistakes')
  ],
  'what-are-ai-agents':[
    guide('how-does-ai-work','Teach a tiny language model to predict the next word'),
    guide('ai-voice-agent-testing','See how a second voice changes an appointment')
  ],
  'how-does-ai-work':[
    guide('how-to-use-ai-in-your-business','Spot unsupported claims in an AI reply'),
    tool('automation-quiz','Predict the outcome of five software experiments')
  ],
  'how-many-hours-in-a-month':[
    tool('timesheet-template','Print a weekly or biweekly timesheet'),
    tool('clock-out-calculator','Find your finish time after a break')
  ],
  'how-many-business-days-in-a-year':[
    tool('timesheet-template','Print a weekly or biweekly timesheet'),
    tool('clock-out-calculator','Find your finish time after a lunch break')
  ],
  'how-much-does-custom-software-cost':[
    guide('cost-of-manual-data-entry','Estimate the staff cost of entering 1,000 records'),
    guide('webhook-retries','See why an integration quote should include retry tests')
  ],
  'how-to-automate-lead-follow-up':[
    guide('webhook-retries','Test a repeat delivery after a timeout'),
    guide('given-when-then-examples','Check that a canceled booking stops its reminder')
  ],
  'how-to-automate-quotes':[
    tool('markup-calculator','Check how a discount changes the profit on a quote'),
    guide('client-intake-form-template','Collect the details you need before quoting')
  ],
  'how-to-test-an-ai-receptionist':[
    guide('hvac-answering-service','Check a schedule change on an HVAC call'),
    guide('how-to-automate-lead-follow-up','Check for duplicate follow-ups after a call')
  ],
  'how-to-use-ai-in-your-business':[
    guide('ai-chatbot-for-small-business','Compare two chatbot quotes using the same 100 chats'),
    guide('workflow-automation','Decide which steps can use a simple rule')
  ],
  'hvac-answering-service':[
    guide('how-to-test-an-ai-receptionist','Run five after-hours test calls'),
    guide('answering-service-for-contractors','Check the handoff from caller to contractor')
  ],
  'invoice-ocr-accuracy':[
    guide('automate-order-entry','Review a changed quantity before saving the order'),
    guide('how-does-ai-work','Explore how examples influence a prediction')
  ],
  'manufacturing-quoting-software':[
    guide('how-to-automate-quotes','Turn a pricing rule into a quote for review'),
    guide('change-order-template','Document a price change after approval')
  ],
  'plumbing-hvac-employment':[
    guide('how-many-business-days-in-a-year','Plan staffing hours for a four-day or five-day week'),
    guide('answering-service-for-contractors','Plan call coverage when the crew is busy')
  ],
  'ventura-county-technology-report':[
    guide('plumbing-hvac-employment','Compare peak employment months by state'),
    guide('ai-adoption-business-tasks','Compare AI use across 19 industries')
  ],
  'webhook-retries':[
    guide('custom-software-for-startups','Test a pickup app with a duplicate order'),
    tool('sql-join-visualizer','Find out why joining two tables can multiply rows')
  ],
  'when-to-replace-excel-with-a-web-app':[
    guide('build-vs-buy-software','Compare buying software with building an app'),
    guide('workflow-automation','Map the steps behind the spreadsheet')
  ],
  'workflow-automation':[
    guide('client-intake-form-template','Draft a client intake form for a new workflow'),
    guide('cost-of-manual-data-entry','Measure how much a manual step costs')
  ]
};
