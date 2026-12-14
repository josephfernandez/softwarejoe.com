// First release timestamps. Keep the permalink and date stable when editing a tool.
const releases = [
  ['2026-12-13T18:52:00-08:00', 'blog/given-when-then-examples', 'Work', 'Run six acceptance tests',
   'Compare two versions of a software rule. Copy the scenario or download the tests to run locally.'],
  ['2026-12-13T17:37:00-08:00', 'sql-practice', 'Learn', 'Fix 15 SQL queries',
   'Run a query against four datasets. Find the missing order, a tie or a canceled pickup that breaks your answer.'],
  ['2026-12-13T17:18:00-08:00', 'time-duration-calculator', 'Work', 'Find the time between two clocks',
   'Count forward step by step, compare a flight across time zones and find out how 1:30 AM to 1:30 AM can take an hour.'],
  ['2026-12-13T17:06:00-08:00', 'blog/ai-chatbot-for-small-business', 'Work', 'Compare two chatbot quotes',
   'See what happens when 30 customers call back. Try your own prices and take the 100-chat Excel worksheet.'],
  ['2026-12-13T16:57:00-08:00', 'clock-out-calculator', 'Work', 'Find your clock-out time',
   'Plan an overnight shift, finish a 40-hour week or see how leaving 15 minutes early changes your total.'],
  ['2026-12-13T15:55:17-08:00', 'python-quiz', 'Learn', 'Find the bug in a Python function',
   'Which of three inputs breaks the rule? Try 28 challenges, compare the outputs and take the Python tests home.'],
  ['2026-12-13T15:40:00-08:00', 'final-grade-calculator', 'School', 'Plan your final exam score',
   'See how many questions you can miss. Compare different project scores and check the grades just above and below the cutoff.'],
  ['2026-12-13T15:24:29-08:00', 'sql-join-visualizer', 'Learn', 'Trace a SQL join back to its source rows',
   'Two shops both use order number 42. Find out why a query produces six pairs when only three belong together.'],
  ['2026-12-13T15:24:29-08:00', 'learn', 'Learn', 'Follow an order through four engineering lessons',
   'Predict the outcome of a duplicate pickup, a late change and a misread invoice. Check your reasoning against working examples.'],
  ['2026-12-13T14:48:53-08:00', 'automation-quiz', 'Learn', 'Test five automation decisions',
   'Can a scanner accept the wrong number? Predict what happened in five software tests, then inspect the evidence.'],
  ['2026-12-13T14:38:26-08:00', 'timesheet-template', 'Work', 'Take a timesheet to the job site',
   'Choose weekly or biweekly timesheets. Use a fillable PDF or calculate overnight shifts and breaks in Excel.'],
  ['2026-12-13T14:21:37-08:00', 'business-days-calculator', 'Work', 'Count the working days until a deadline',
   'Choose your working week and holidays, or enter a start date and the number of workdays you need.'],
  ['2026-12-13T14:21:37-08:00', 'markup-calculator', 'Work', 'Check the margin in a quote',
   'Enter a cost and selling price. Check gross margin, markup and how many extra sales it takes to cover a discount.'],
  ['2026-12-13T14:10:30-08:00', 'time-card-calculator', 'Work', 'Add up a week of shifts',
   'Enter start times, end times and breaks. Save your time card and reuse the schedule for another week.'],
  ['2026-12-13T14:10:30-08:00', 'time-to-decimal', 'Work', 'Convert hours and minutes to decimals',
   'Find out why 7 hours and 45 minutes is 7.75 hours, convert back or add several shifts together.'],
  ['2026-12-13T13:59:27-08:00', 'tools', 'Work', 'Download eight business worksheets',
   'Track intake, estimates and changes in a single workbook or take one CSV to use in your own spreadsheet.'],
  ['2026-12-13T13:46:10-08:00', 'contractor-estimate-template', 'Work', 'Build a contractor estimate',
   'Price an installation, check for missing rates and take a blank estimate to your next job walk.'],
  ['2026-12-12T09:18:41-08:00', 'automation-roi-calculator', 'Work', 'Estimate the return on automation',
   'Compare the time your team could recover with the cost of building and running a new workflow.']
];
// Keep historical URLs available. The public tools feed is for business owners.
export const tools = releases.filter(r=>r[2]==='Work').map(([published,slug,topic,title,description])=>
  ({ published, path: '/'+slug+'/', topic, title, description }));
export const feedTitle = 'Software Joe’s everyday and business tools';
