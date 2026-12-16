import type { searchEntries } from './search-entries';

// Reuse the destination, title and search terms from the site-wide finder.
// Each description explains what visitors can do at that specific section.
const groups:Record<string,[string, Record<string,string>]> = {
  'time-and-dates':['Schedules, time charts and dates',{
    '/clock-out-calculator/#multiple-breaks':'Find your finish time with two overnight breaks.',
    '/time-card-calculator/#one-shift':'Subtract several breaks from one shift.',
    '/time-card-calculator/#check-shifts':'See whether two entries count the same time twice.',
    '/blog/how-many-hours-in-a-month/#month-plan':'Set your workweek and download the remaining schedule.',
    '/time-zone-converter/#instructions':'Check which Mondays change the time of a New York call in London.',
    '/days-from-today/#delivery':'Race 20 business days against 30 calendar days with holidays.',
    '/time-to-decimal/#pizza':'Convert part of an hour into minutes before Bill eats your slice.',
    '/time-zone-converter/#overlap':'Find a meeting time that works for more than one office.',
    '/time-zone-converter/#event-time':'Send one link so guests see the start in their own time zone.',
    '/discord-timestamp-generator/#weekly':'Copy a series of stream times that display in each viewer’s time zone.',
    '/military-time-converter/#chart':'Choose a minute and save matching 12-hour and 24-hour clocks.',
    '/days-from-today/#period':'Add weeks, months or years and compare repeating dates.',
    '/days-from-today/#between':'Count the days and weeks between any two dates.',
    '/birthday-calculator/#difference':'Compare two birthdays in years, months and days.',
    '/birthday-calculator/#photo':'Check your age on the date a picture was taken.'
  }],
  'pricing-and-costs':['More ways to compare costs',{
    '/invoice-generator/#hourly':'Turn hours and minutes into an invoice line or import shifts from a time card.',
    '/blog/custom-software-for-startups/#startup-example':'See how many orders pay for a build. Compare 53 launch options in Excel.',
    '/hourly-rate-calculator/#salary':'Compare annual and hourly pay using your own schedule.',
    '/weighted-average-calculator/#lines':'Change the order mix to explain why the average wait got longer.',
    '/markup-calculator/#sales-mix':'Check how a change in the number of units sold affects your margin.',
    '/google-workspace-pricing/#seasonal':'Compare the cost of keeping five unused seats through the slow season.',
    '/google-workspace-pricing/#plan-check':'Check your team’s storage and meeting requirements.',
    '/ai-consulting-for-small-business/#quote-check':'Compare setup fees and ongoing support.',
    '/api-integration-services/#connection-cost':'Compare a daily file import, a connector and a custom API.',
    '/blog/how-much-does-custom-software-cost/#per-user':'Compare the cost of software seats with a custom build.',
    '/blog/how-much-does-custom-software-cost/#software-estimate':'Price a custom software project and take the estimate into Excel.'
  }],
  pictures:['Puzzles from the videos and printables',{
    '/spot-the-difference/#hard':'Study one picture. Find five changes from memory and challenge a friend.',
    '/spot-the-difference/#donut-shop':'Find what changed before Bill gets away with the donut.',
    '/spot-the-difference/#harbor-short':'Look for the two changes in the harbor.',
    '/spot-the-difference/#space-round':'Replay the space puzzle from Joe and Bill’s video.',
    '/spot-the-difference/#printables':'Download picture puzzles and their answer keys.',
    '/visual-memory-test/#five-seconds':'Try the five-second challenge from the Short.',
    '/visual-memory-test/#cups':'Follow the donut under three cups. Review every swap after you guess.'
  }],
  automation:['Order tracking and AI tests',{
    '/blog/workflow-automation/#workflow-plan':'Map a workflow or edit six examples and a blank slide in PowerPoint.',
    '/custom-software-development/#job-board':'Try a software demo with two people editing the same cabinet order.',
    '/ai-consulting-for-small-business/#ai-strategy':'Compare three tasks with simpler fixes and save an editable plan.',
    '/blog/custom-software-for-startups/#order-tracker':'Try repeat pickups in a spreadsheet before paying for an app.',
    '/ai-prompt-generator/#shelves':'Try the same customer request twice and compare replies.',
    '/blog/ai-chatbot-for-small-business/#chatbot-test':'Check how a bot handles a handoff before you launch.',
    '/blog/ai-automation/#inbox':'See which word sent a billing complaint to the delivery team.',
    '/ai-consulting-for-small-business/#startup-pilot':'Compare time saved with mistakes that should stop an AI pilot.',
    '/ai-assistant-setup/#booking-test':'Decide what to record after a caller changes plans.',
    '/ai-assistant-setup/#outage-test':'Check what happens when a message fails to reach the dispatcher.'
  }]
};

interface TaskGroup {
  summary:string;
  links:{href:string; title:string; note:string; hint:string}[];
}

export function directoryTasks(rows: Awaited<ReturnType<typeof searchEntries>>): Record<string, TaskGroup> {
  const entries=new Map(rows.map(([url,,title,hint])=>[url,{title,hint}]));
  return Object.fromEntries(Object.entries(groups).map(([id,[summary,tasks]])=>[id,{
    summary,
    links:Object.entries(tasks).map(([href,note])=>{
      const entry=entries.get(href);
      if(!entry)throw new Error('Missing tool in site search: '+href);
      return {href,note,...entry};
    })
  }]));
}
