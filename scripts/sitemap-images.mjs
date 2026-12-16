import { comparisons } from '../src/lib/adoption.mjs';

import { cards } from '../src/lib/spot-cards.mjs';

// Only visitor-facing reference material. Keep design assets and social cards out.
export const sitemapImages = new Map([
  ['/spot-the-difference/', cards.map(card=>card.src)],
  ['/blog/how-much-does-custom-software-cost/', ['/custom-software-cost-breakdown.png']],
  ['/blog/workflow-automation/', ['/quote-approval-workflow.png']],
  ['/blog/how-to-use-ai-in-your-business/', ['/small-business-ai-tasks.png','/microbusiness-ai.png']],
  ['/blog/ai-usage-statistics/', ['/ai-use-by-company-size.png','/ai-use-by-industry.png']],
  ['/blog/ai-adoption-business-tasks/', comparisons().map(row=>row.chart)],
  ['/time-zone-converter/', ['/pacific-eastern-india-time-chart.png','/working-hours-overlap-2027.png']],
  ['/military-time-converter/', ['/military-time-chart.png']],
  ['/time-to-decimal/', ['/minutes-to-decimal-chart.png']],
  ['/markup-calculator/', ['/markup-vs-margin-chart.png']],
  ['/sql-join-visualizer/', ['/sql-joins-cheat-sheet.png']],
  ['/time-card-calculator/', ['/form-previews/sample-time-card.png']],
  ['/contractor-estimate-template/', ['/form-previews/contractor-estimate.png']],
  ['/timesheet-template/', ['/form-previews/weekly-timesheet.png','/form-previews/biweekly-timesheet.png']]
]);
