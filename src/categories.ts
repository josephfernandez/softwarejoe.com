// Each job has one permanent destination in its category. A dedicated demo or
// guide can be linked from the job without adding a separate landing page.
type Job = {
  id: string;
  name: string;
  outcome: string;
  scope: string;
  test: string;
  example?: [string, string];
};

type Category = {
  name: string;
  description: string;
  icon: string;
  color: string;
  hub: string;
  guide: [string, string];
  jobs: Job[];
};

export const categories = {
  ai: {
    name: 'AI Setup',
    description: 'Add an AI receptionist, website chat or an assistant for your team.',
    icon: 'assistant', color: '#d4eee6', hub: '/ai-consulting-for-small-business/',
    guide: ['/blog/ai-chatbot-for-small-business/', 'Is a chatbot worth it?'],
    jobs: [
      {
        id: 'receptionist', name: 'AI receptionist',
        outcome: 'Catch missed calls and give your team a clear callback list.',
        scope: 'I set up an after-hours call flow with your greeting, approved answers and a route to a person. Each message includes who called, what they need and when to call back.',
        test: 'Ask for a time that hasn’t been confirmed. The assistant should take a request and leave the calendar alone.',
        example: ['/ai-assistant-setup/#call-demo', 'Try the sample conversation']
      },
      {
        id: 'website-chat', name: 'Website assistant',
        outcome: 'Answer questions about your services and collect inquiries while you’re busy.',
        scope: 'I add chat to your website, connect your service information and route inquiries to the right inbox. You choose when the assistant should hand off to a person.',
        test: 'Ask about a town outside your service list. The assistant should offer to check coverage with you.',
        example: ['/blog/ai-chatbot-for-small-business/', 'Read the chatbot guide']
      },
      {
        id: 'team-setup', name: 'AI tools and training',
        outcome: 'Get your team using an AI tool for a specific task, such as drafting email replies.',
        scope: 'We choose a tool, configure access and practice one recurring task with sample material. Your team gets a reusable template and a checklist for reviewing the result.',
        test: 'Give two teammates the same inquiry. Can both use the template and catch an unsupported promise?',
        example: ['/blog/how-to-use-ai-in-your-business/', 'Choose a first AI task']
      },
      {
        id: 'staff-answers', name: 'Internal knowledge assistant',
        outcome: 'Help staff find answers in your manuals and see the source behind each answer.',
        scope: 'We start with one set of approved documents. I set up search and answers with links to the source, then test which documents each staff role can use.',
        test: 'Ask about a retired policy. The answer should point to the current version or ask a manager for help.',
        example: ['/blog/what-is-a-token-in-ai/#manual', 'Test two versions of a return policy']
      }
    ]
  },
  automation: {
    name: 'Business Automation',
    description: 'Connect your apps for data entry, quotes, follow-ups and payments.',
    icon: 'entry', color: '#ffecb7', hub: '/workflow-automation-consulting/',
    guide: ['/blog/automate-order-entry/', 'Test automated order entry'],
    jobs: [
      {
        id: 'entry', name: 'Data entry automation',
        outcome: 'Move orders from emails and PDFs into your system with duplicate checks.',
        scope: 'I map one order format to the fields in your spreadsheet or business app. Missing units and repeat order numbers go to a review list alongside the source.',
        test: 'Forward the same purchase order twice. Check that only one draft exists.',
        example: ['/data-entry-automation/', 'Try the order example']
      },
      {
        id: 'quotes', name: 'Quote automation',
        outcome: 'Turn job notes and a price list into an estimate you can approve.',
        scope: 'I build a short job form, connect your labor and material rates, and produce a draft in your format. You decide when it goes to the customer.',
        test: 'Remove a part from the price list. The draft should flag the missing amount before anyone sends it.',
        example: ['/quote-automation/#quote-example', 'Try the quote example']
      },
      {
        id: 'follow-up', name: 'Lead follow-up',
        outcome: 'Assign new inquiries to a person and flag those still waiting for a reply.',
        scope: 'I connect a form or inbox to your customer system. New requests get an owner and a due date. A reminder goes to the team when a request sits unanswered.',
        test: 'Reply just before a reminder is due. The system should cancel the reminder and record the reply.',
        example: ['/blog/how-to-automate-lead-follow-up/', 'Try the follow-up worksheet']
      },
      {
        id: 'matching', name: 'Payment matching',
        outcome: 'Match incoming payments to invoices and flag unclear transactions for review.',
        scope: 'I compare invoice references, amounts and customers in your exports. You get proposed matches plus a list of partial payments and conflicting records to investigate.',
        test: 'Try two open invoices for the same amount. Check that a missing reference triggers review.',
        example: ['/workflow-automation-consulting/#payment-example', 'Try four payment examples']
      }
    ]
  },
  software: {
    name: 'Custom Software',
    description: 'Build a customer portal, an internal app or the first version of a product.',
    icon: 'software', color: '#ffdbca', hub: '/custom-software-development/',
    guide: ['/blog/build-vs-buy-software/', 'Should you build or buy?'],
    jobs: [
      {
        id: 'internal-app', name: 'Internal business apps',
        outcome: 'Replace a shared spreadsheet with a job board, permissions and a history of changes.',
        scope: 'We choose the sheet that runs a key process. I turn it into a shared view with an owner, status and next action for each job. We compare imported records against the original.',
        test: 'Have two people change the same job. Verify that neither loses an update without seeing a warning.',
        example: ['/blog/when-to-replace-excel-with-a-web-app/', 'Try the spreadsheet decision tool']
      },
      {
        id: 'portal', name: 'Customer portals',
        outcome: 'Give customers a place to upload files, approve estimates and check progress.',
        scope: 'We start with one reason customers call the office. I build a sign-in page, a project view and an approval step that records who accepted which version.',
        test: 'Use two fictional customer accounts. Each should see only its own projects and the current estimate.',
        example: ['/customer-portal-development/#portal-demo', 'Try the customer portal demo']
      },
      {
        id: 'field-app', name: 'Field service apps',
        outcome: 'Let technicians record a visit, attach photos and hand work back to the office.',
        scope: 'I build a phone-friendly job form and an office view of completed work. We decide which fields and photos are required before a job can move to billing.',
        test: 'Interrupt an upload on a test visit. The technician should see what still needs to sync.',
        example: ['/time-card-calculator/#visit', 'See how a late finish changes job profit']
      },
      {
        id: 'prototype', name: 'Startup prototypes',
        outcome: 'Put one working feature in a customer’s hands before funding a full build.',
        scope: 'We pick one customer action to test. I build the smallest working flow and document which steps your team still handles manually.',
        test: 'Watch someone try the main action without coaching. Record where they hesitate before adding features.',
        example: ['/blog/custom-software-for-startups/', 'Scope your first version']
      }
    ]
  }
} satisfies Record<string, Category>;

export type CategoryId = keyof typeof categories;
export const menu = Object.entries(categories) as [CategoryId, Category][];
