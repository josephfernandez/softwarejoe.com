import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { missingPage, nearbyPage } from '../src/lib/page-suggestion.mjs';
import { findPages, searchDirectory, restoreDayResult } from '../src/lib/find.mjs';

const read = path => readFileSync('dist/' + path,'utf8');
const index = JSON.parse(read('find.json'));
const lookup=new Map(index.map(page=>[page[0],page]));
for(let n=1;n<=1000;n++)for(const kind of ['business ','calendar '])for(const direction of ['ago','from today']){
  const [row]=findPages(index,n+' '+kind+'days '+direction);
  assert.equal(row[0],'/days-from-today/#days='+(direction==='ago'?-n:n)+',0'+(kind==='business '?',business':''));
  assert.deepEqual(restoreDayResult(lookup,row[0]),row);
}
for(const [text,spec] of [['six weeks from today','add,0,0,6'],['in 2 months','add,0,2,0'],['What date was one year ago?','subtract,1,0,0']]){
  const [row]=findPages(index,text);
  assert.equal(row[0],'/days-from-today/#period=today,'+spec+',0');
  assert.deepEqual(restoreDayResult(lookup,row[0]),row);
}
for(const spec of ['add,1,1,0','add,0,0,0','add,0,0,101','other,0,0,1','subtract,00,1,0']){
  assert.equal(restoreDayResult(lookup,'/days-from-today/#period=today,'+spec+',0'),undefined);
}
for(const text of ['0 days ago','-8 days ago','1.5 days from now','1001 days from today','10 days ago for a client','invoice 90 days from today']){
  assert(!findPages(index,text).some(([path])=>path.includes('#days=')),text);
}
for(const href of ['#days=1,0','/days-from-today/#days=0,0','/days-from-today/#days=1001,0','/days-from-today/#days=3,0,other','https://example.com/']){
  assert.equal(restoreDayResult(lookup,href),undefined);
}
for(const [query,n] of [['in 30 minutes',30],['What time will it be in 8 hours?',480],
  ['What time was it 2h 15m ago?',-135],['one hour from now',60],['in 4 hours and 25 minutes',265],
  ['90 mins ago',-90],['1000 hours from now',60000]]){
  const [row]=findPages(index,query);
  assert.equal(row[0],'/time-calculator/#now='+n,query);
  assert.deepEqual(restoreDayResult(lookup,row[0]),row);
}
for(const query of ['0 hours ago','-5 min ago','90 minutes ago for Joe','in 2 days 3 hours','6.2 hours ago','in 3 hours ago','60001 min from now']){
  assert(!findPages(index,query).some(([path])=>path.includes('#now=')),query);
}
for(const hash of ['0','-0','+45','0045','60001','9?other','9.5','2h','-60&foo']){
  assert.equal(restoreDayResult(lookup,'/time-calculator/#now='+hash),undefined);
}
const articles = index.map(([url])=>url).filter(url=>url.startsWith('/blog/') && url!=='/blog/');
assert.deepEqual(articles,[...articles].sort());
const sitemap = [...read('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
assert.equal(new Set(index.map(([url])=>url)).size,index.length);
assert.deepEqual(new Set(index.map(([url])=>url.split('#')[0])),new Set(sitemap));
for (const [url,kind,title,tags] of index) {
  assert.ok(/^\/(?!\/)/.test(url) && !url.includes('?'));
  assert(['Service','Guide','Tool','Lesson','Research','About'].includes(kind));
  assert(title && tags);
  const [path,fragment]=url.split('#');
  const html=read(path.slice(1)+'index.html');
  assert(html.includes('id="finder"'),path);
  if (fragment) assert(html.includes('id="'+fragment+'"'));
}
const missing=read('404.html');
assert(missing.includes('content="noindex"')&&missing.includes('id="suggestion"'));
for(const [request,dest] of [
  ['/invoice-genrator/','/invoice-generator/'],
  ['/tools/timecardcalculator/','/time-card-calculator/'],
  ['/blog/what-is-an-aip.html','/blog/what-is-an-api/'],
  ['/time-zone-convertr/index.html','/time-zone-converter/'],
  ['/business-days-calcluator/','/business-days-calculator/'],
  ['/blog/what-is-an-api/',''],
  ['//example.com/time-card-calculator/',''],
  ['/some-other-topic/',''],
  ['/blog/what-is-an-ai/',''],
  ['/api/merge-excel-files/',''],
  ['/account/time-card-calculator/',''],
  ['/time-card-calculator.exe',''],
  ['/tim%65-card-calculator/','']
])assert.equal(missingPage(index,request)?.[0]||'',dest,request);
assert.equal(nearbyPage([['/business-a/','','A'],['/business-b/','','B']],'businessc'),undefined);
assert.equal(nearbyPage([['//other.site/time-card-calculator/','','Not local']],'timecardcalculator'),undefined);
const cases={
  'embed a daily picture puzzle':'/spot-the-difference/#puzzle-embed',
  'pizza timer':'/time-to-decimal/#pizza',
  'pizza test':'/time-to-decimal/#pizza',
  'time to decimal':'/time-to-decimal/',
  'shift handoff time':'/time-card-calculator/#check-shifts',
  'ai order change test':'/ai-consulting-for-small-business/#quote-test',
  'qwen scorecard':'/ai-consulting-for-small-business/#quote-test',
  'merge excel files':'/merge-excel-files/',
  'compare two excel files':'/merge-excel-files/',
  'Combine these supplier lists without losing either version of a conflicting price.':'/merge-excel-files/',
  'image combiner':'/combine-images/',
  'put two pictures side by side':'/combine-images/',
  'before and after photo':'/combine-images/',
  'combine images':'/combine-images/',
  'spot the difference':'/spot-the-difference/',
  'five second challenge':'/spot-the-difference/#five-seconds',
  '5 second challenge':'/spot-the-difference/#five-seconds',
  'timed spot the difference':'/spot-the-difference/#five-seconds',
  'find the fake':'/spot-the-difference/#lineup',
  'odd one out':'/spot-the-difference/#lineup',
  'fake robot':'/spot-the-difference/#lineup',
  'spot the difference hard':'/spot-the-difference/#hard',
  'hard spot the difference':'/spot-the-difference/#hard',
  'find five changes from memory':'/spot-the-difference/#hard',
  'daily spot the difference':'/spot-the-difference/#daily',
  'daily picture puzzle':'/spot-the-difference/#daily',
  'spot the difference games':'/spot-the-difference/',
  'spot the difference printable':'/spot-the-difference/#printables',
  'spot the difference pictures':'/spot-the-difference/#printables',
  'printable puzzles':'/spot-the-difference/#printables',
  'joe and bill':'/spot-the-difference/',
  'bill robot puzzle':'/spot-the-difference/',
  'missing donut':'/explore/#desk',
  'visual memory test':'/visual-memory-test/',
  'memory test':'/visual-memory-test/',
  'Which square had the donut?':'/visual-memory-test/#five-seconds',
  'cup shuffle':'/visual-memory-test/#cups',
  'which cup':'/visual-memory-test/#cups',
  'follow the donut':'/visual-memory-test/#cups',
  'You have 5 seconds. Where was the donut?':'/visual-memory-test/#five-seconds',
  'memory test donut':'/visual-memory-test/#five-seconds',
  'Bill’s 5-second challenge':'/visual-memory-test/#five-seconds',
  'doughnut memory':'/visual-memory-test/#five-seconds',
  'I can explain the crumbs':'/visual-memory-test/#five-seconds',
  'desk mystery':'/explore/#desk',
  'sprinkles':'/explore/#desk',
  'donut':'/spot-the-difference/#donut-shop',
  'five seconds':'/spot-the-difference/#harbor-short',
  'memory game':'/memory-card-game/',
  'memory card game':'/memory-card-game/',
  'matching pairs game':'/memory-card-game/',
  'concentration game':'/memory-card-game/',
  'matching games':'/memory-card-game/',
  'what disappeared':'/explore/#desk',
  'watch the desk':'/explore/#desk',
  'can you beat my code':'/explore/#desk',
  'missing doughnut':'/explore/#desk',
  'bill stole my donut':'/explore/#desk',
  'what did the robot steal':'/explore/#desk',
  'desk game':'/explore/#desk',
  'I was framed':'/explore/#desk',
  'Can you spot what disappeared before my code does?':'/explore/#desk',
  'Watch the desk. What did the robot steal? #Shorts':'/explore/#desk',
  'how many chats pay for a $140 bot':'/blog/ai-chatbot-for-small-business/#chatbot-cost',
  'What did Bill take?':'/explore/#desk',
  '20 business days or 30 calendar days':'/days-from-today/#delivery',
  'shipping race':'/days-from-today/#delivery',
  'free box':'/days-from-today/#delivery',
  'Bill mustache':'/days-from-today/#delivery',
  'free shipping':'/days-from-today/#delivery',
  'delivery date':'/days-from-today/',
  'what date is 60 days from today?':'/days-from-today/#days=60,0',
  'what is 90 days from today':'/days-from-today/#days=90,0',
  'what day will it be in 75 days?':'/days-from-today/#days=75,0',
  'in 24 business days':'/days-from-today/#days=24,0,business',
  '15 working days from now':'/days-from-today/#days=15,0,business',
  '1 day ago':'/days-from-today/#days=-1,0',
  '1000 calendar days before today':'/days-from-today/#days=-1000,0',
  'date calculator':'/days-from-today/',
  'add months to a date':'/days-from-today/#period',
  'subtract weeks':'/days-from-today/#period',
  'delivery date calculator':'/days-from-today/',
  'shipping calculator':'/ebay-fee-calculator/',
  '20 business days from today':'/days-from-today/#days=20,0,business',
  'two calls':'/ai-assistant-setup/#booking-test',
  'joe and bill videos':'/tools/#joe-and-bill',
  'youtube channel':'/tools/#joe-and-bill',
  'two calls which day did you book':'/ai-assistant-setup/#booking-test',
  'tiny dot':'/time-to-decimal/#pizza',
  'big ben':'/time-zone-converter/#instructions',
  'clock trial':'/time-zone-converter/#instructions',
  '9 am in New York':'/time-zone-converter/#instructions',
  'empty chairs':'/google-workspace-pricing/#seasonal',
  'five empty seats':'/google-workspace-pricing/#seasonal',
  '$315':'/google-workspace-pricing/#seasonal',
  'donut shop':'/spot-the-difference/#donut-shop',
  'softwarejoe.com/bill':'/spot-the-difference/#donut-shop',
  'crab game':'/spot-the-difference/#harbor-short',
  '5 seconds':'/spot-the-difference/#harbor-short',
  'Spot the difference in 5 seconds. Can you find both?':'/spot-the-difference/#harbor-short',
  'planet ring':'/spot-the-difference/#space-round',
  'job board demo':'/custom-software-development/#job-board',
  'change order log':'/blog/change-order-template/#workbench',
  'merge excel':'/merge-excel-files/',
  '$300 doughnut':'/merge-excel-files/',
  'change order excel':'/blog/change-order-template/',
  'excel change order log':'/blog/change-order-template/#workbench',
  'software development timeline':'/custom-software-development/#development-timeline',
  'internal business app':'/custom-software-development/#job-board',
  'what is custom software':'/custom-software-development/#what-is-custom-software',
  'software subscription cost calculator':'/blog/how-much-does-custom-software-cost/#per-user',
  'monthly software cost':'/blog/how-much-does-custom-software-cost/#per-user',
  'base fee included users':'/blog/how-much-does-custom-software-cost/#per-user',
  'per user software pricing':'/blog/how-much-does-custom-software-cost/#per-user',
  'software development budget excel':'/blog/how-much-does-custom-software-cost/#software-estimate',
  'ai adoption slide':'/blog/ai-usage-statistics/#usage-history',
  'ai usage chart':'/blog/ai-usage-statistics/#usage-charts',
  'ai adoption by industry chart':'/blog/ai-usage-statistics/#usage-charts',
  'construction ai usage':'/blog/ai-usage-statistics/',
  'ai usage statistics':'/blog/ai-usage-statistics/',
  'how many companies use ai':'/blog/ai-usage-statistics/',
  'how many small businesses are using AI?':'/blog/ai-usage-statistics/',
  'what percentage of companies use AI':'/blog/ai-usage-statistics/',
  'how do I use AI in my business?':'/blog/how-to-use-ai-in-your-business/',
  'how can I use AI in my company':'/blog/how-to-use-ai-in-your-business/',
  'how to make AI useful in my business':'/blog/how-to-use-ai-in-your-business/',
  'using AI for business':'/blog/how-to-use-ai-in-your-business/',
  'AI bakery promotion':'/blog/how-to-use-ai-in-your-business/#ai-marketing',
  'AI quote follow up':'/blog/how-to-use-ai-in-your-business/#ai-leads',
  'how to use AI in business development':'/blog/how-to-use-ai-in-your-business/#ai-leads',
  'AI customer review example':'/blog/how-to-use-ai-in-your-business/#ai-reviews',
  'AI inventory example':'/blog/how-to-use-ai-in-your-business/#ai-stock',
  'AI sales report example':'/blog/how-to-use-ai-in-your-business/#ai-sales',
  'how many small businesses in the us':'/blog/small-business-statistics/',
  'small business statistics':'/blog/small-business-statistics/',
  'minimum viable product':'/blog/minimum-viable-product/',
  'what is an mvp':'/blog/minimum-viable-product/',
  'mvp':'/blog/minimum-viable-product/',
  'mvp development services':'/custom-software-development/#mvp-development',
  'AI strategy consultant':'/ai-consulting-for-small-business/#ai-strategy',
  'AI strategy template':'/ai-consulting-for-small-business/#ai-strategy',
  'compare three tasks':'/ai-consulting-for-small-business/#ai-strategy',
  'order tracker template':'/blog/custom-software-for-startups/#order-tracker',
  'customer order tracking spreadsheet':'/blog/custom-software-for-startups/#order-tracker',
  'developer interview sheet':'/blog/custom-software-for-startups/#hiring-a-developer',
  'freelancer vs agency':'/blog/custom-software-for-startups/#hiring-a-developer',
  'how to hire a startup developer':'/blog/custom-software-for-startups/#hiring-a-developer',
  'Tuesday or Thursday':'/ai-assistant-setup/#booking-test',
  'receptionist outage':'/ai-assistant-setup/#outage-test',
  'Bill lunch quiz':'/ai-assistant-setup/#booking-test',
  'calculator widgets':'/tools/#widgets',
  'date calculator widget':'/tools/#widget-days-from-today',
  'work hours widget':'/tools/#widget-work-hours',
  'software cost widget':'/tools/#widget-software-cost',
  'build vs buy widget':'/tools/#widget-software-cost',
  'shift overlap widget':'/tools/#widget-shift-checker',
  'compare developer quotes':'/blog/custom-software-for-startups/',
  'compare mvp proposals':'/blog/custom-software-for-startups/',
  'custom software development for startups':'/blog/custom-software-for-startups/',
  'customize startup software':'/blog/custom-software-for-startups/',
  'startup break even calculator':'/blog/custom-software-for-startups/#startup-example',
  'MVP launch delay':'/blog/custom-software-for-startups/#startup-example',
  'startup break even excel':'/blog/custom-software-for-startups/#startup-example',
  'startup mvp':'/blog/custom-software-for-startups/',
  'mvp examples':'/blog/minimum-viable-product/',
  'business day calculator':'/business-days-calculator/',
  'how many business days are left this year':'/business-days-calculator/#rest-year',
  'working days remaining this year':'/business-days-calculator/#rest-year',
  'what is an AI':'/blog/how-does-ai-work/',
  'what is an API':'/blog/what-is-an-api/',
  'multiple breaks':'/time-card-calculator/#one-shift',
  'one shift with multiple breaks':'/time-card-calculator/#one-shift',
  'time card calculater':'/time-card-calculator/',
  'timecardcalculator':'/time-card-calculator/',
  'time zone convertr':'/time-zone-converter/',
  'invoce generator':'/invoice-generator/',
  'invoice genrator':'/invoice-generator/',
  'split shift calculator':'/time-card-calculator/#split-shifts',
  'time card calculator':'/time-card-calculator/',
  '16 hours in 15 hours':'/time-card-calculator/#check-shifts',
  'Bill worked sixteen hours in fifteen hours':'/time-card-calculator/#check-shifts',
  'extra hour':'/time-card-calculator/#check-shifts',
  'double shift':'/time-card-calculator/#check-shifts',
  'night shift overlap':'/time-card-calculator/#check-shifts',
  'printable time card calculator':'/time-card-calculator/',
  'print time card without pay':'/time-card-calculator/',
  'time clock calculator':'/time-card-calculator/',
  'timesheet calculator':'/time-card-calculator/',
  'time clock conversion chart':'/time-to-decimal/',
  'sales mix calculator':'/markup-calculator/#sales-mix',
  'add time':'/time-calculator/',
  'what time is it in India':'/ist-to-est/',
  'compare two versions of a picture':'/combine-images/',
  'what time is 9am eastern in california':'/pst-to-est/',
  'when can I leave':'/clock-out-calculator/',
  'average price per item':'/weighted-average-calculator/',
  'how much do I save by automating this':'/automation-roi-calculator/',
  'weighted average calculator':'/weighted-average-calculator/',
  'weighted average excel template':'/weighted-average-calculator/#excel-formula',
  'average of averages':'/weighted-average-calculator/#order-mix',
  'weighted mean':'/weighted-average-calculator/',
  'average of percentages':'/weighted-average-calculator/',
  'weighted grade calculator':'/final-grade-calculator/',
  'simpsons paradox':'/weighted-average-calculator/#lines',
  'weighted gross margin':'/markup-calculator/#sales-mix',
  'markup vs margin calculator':'/markup-calculator/',
  'maximum cost fixed price':'/markup-calculator/',
  'contractor markup calculator':'/markup-calculator/',
  'AI consulting fees':'/ai-consulting-for-small-business/#quote-check',
  'AI consultant cost':'/ai-consulting-for-small-business/#quote-check',
  'ai consulting services':'/ai-consulting-for-small-business/',
  'AI implementation services':'/ai-consulting-for-small-business/',
  'AI receptionist':'/ai-assistant-setup/',
  'AI receptionist demo':'/ai-assistant-setup/#call-demo',
  'how to test an AI receptionist':'/blog/how-to-test-an-ai-receptionist/',
  'AI receptionist for small business':'/ai-assistant-setup/',
  'custom software development':'/custom-software-development/',
  'ai prompt generator':'/ai-prompt-generator/',
  'chatgpt prompt builder':'/ai-prompt-generator/',
  'prompt maker':'/ai-prompt-generator/',
  'compare two AI replies':'/ai-prompt-generator/',
  'compare ChatGPT Claude Gemini':'/ai-prompt-generator/',
  'ai marketing prompts':'/blog/how-to-use-ai-in-your-business/',
  'ai email prompts':'/blog/how-to-use-ai-in-your-business/',
  'ai prompts for small business':'/blog/how-to-use-ai-in-your-business/',
  'ai for small business':'/blog/how-to-use-ai-in-your-business/',
  'time between two times':'/time-duration-calculator/',
  'multiple time zone converter':'/time-zone-converter/',
  'meeting calendar download':'/time-zone-converter/#overlap',
  'shared working hours':'/time-zone-converter/#overlap',
  'est to pst':'/pst-to-est/',
  'ist to est':'/ist-to-est/',
  'est to ist':'/ist-to-est/',
  'india time to est':'/ist-to-est/',
  'edt to ist':'/ist-to-est/',
  'new york to india time':'/ist-to-est/',
  'pst to ist':'/pst-to-ist/',
  'ist to pst':'/pst-to-ist/',
  'california to india time':'/pst-to-ist/',
  'india time to california time':'/pst-to-ist/',
  'pdt to ist':'/pst-to-ist/',
  'seattle to india time':'/pst-to-ist/',
  'pst to est':'/pst-to-est/',
  'pacific to eastern time':'/pst-to-est/',
  'eastern to pacific time':'/pst-to-est/',
  'pdt to edt':'/pst-to-est/',
  'time zone converter':'/time-zone-converter/',
  'AI without employees':'/blog/how-to-use-ai-in-your-business/#ai-without-employees',
  'GMT offsets':'/time-zone-converter/#utc-offset',
  'time converter':'/time-zone-converter/',
  'time conversion chart':'/time-zone-converter/#hours',
  'time zone conversion chart':'/time-zone-converter/#hours',
  'time zone chart csv':'/time-zone-converter/#hours',
  'time zone meeting planner':'/time-zone-converter/',
  'editable invoice':'/invoice-generator/',
  'reuse invoice customer':'/invoice-generator/',
  'save invoice draft':'/invoice-generator/',
  'military time converter':'/military-time-converter/',
  'military time':'/military-time-converter/',
  'what time is it in military time right now':'/military-time-converter/',
  'military time card calculator':'/time-card-calculator/',
  'military time with lunch':'/time-card-calculator/',
  '2200-0600':'/time-card-calculator/',
  'military time chart':'/military-time-converter/#chart',
  'military time chart png':'/military-time-converter/#chart',
  'military clock faces':'/military-time-converter/#chart',
  '24 hour clock converter':'/military-time-converter/',
  'military time to regular time':'/military-time-converter/',
  'time calculator':'/time-calculator/',
  'weekly schedule':'/timesheet-template/',
  'weekly Discord schedule':'/discord-timestamp-generator/#weekly',
  'time addition calculator':'/time-calculator/',
  'time adder':'/time-calculator/',
  'add hours and minutes':'/time-calculator/',
  'video clip lengths':'/time-calculator/',
  'elapsed time':'/time-duration-calculator/',
  'hours between times':'/time-duration-calculator/',
  'flight duration':'/time-duration-calculator/',
  'chatbot cost calculator':'/blog/ai-chatbot-for-small-business/#chatbot-cost',
  'website chatbot builder':'/chatbot-builder/',
  'chatbot examples':'/chatbot-builder/',
  'faq':'/faq-page/',
  'faq page':'/faq-page/',
  'faq template':'/faq-page/',
  'frequently asked questions':'/faq-page/',
  'how to create a faq page':'/faq-page/',
  'faq accordion':'/faq-page/',
  'chat widget':'/chatbot-builder/',
  'test my chatbot':'/blog/ai-chatbot-for-small-business/#chatbot-test',
  'chatbot test cases':'/blog/ai-chatbot-for-small-business/#chatbot-test',
  'chatbot checklist':'/blog/ai-chatbot-for-small-business/#chatbot-test',
  'ai chatbot for small business':'/blog/ai-chatbot-for-small-business/',
  'chatbot pricing':'/blog/ai-chatbot-for-small-business/',
  'clock out with multiple breaks':'/clock-out-calculator/#multiple-breaks',
  'clock out after lunch':'/clock-out-calculator/',
  'when can I leave work':'/clock-out-calculator/',
  'clock out':'/clock-out-calculator/',
  'sql joins cheat sheet':'/sql-join-visualizer/',
  'sql practice answers':'/sql-practice/',
  'sql practice problems':'/sql-practice/',
  'practice sql online':'/sql-practice/',
  'time difference between two cities':'/time-duration-calculator/',
  'python notebook':'/python-quiz/',
  'minutes to decimal chart':'/time-to-decimal/',
  'how many hours did I work':'/time-card-calculator/',
  'lunch break':'/time-card-calculator/',
  'minutes to hours':'/time-to-decimal/',
  'blank time sheet':'/timesheet-template/',
  'how many questions can I miss':'/final-grade-calculator/',
  'what grade do I need on my final?':'/final-grade-calculator/',
  'how many workdays are left this month':'/blog/how-many-hours-in-a-month/#month-plan',
  'business days left this month':'/blog/how-many-hours-in-a-month/#month-plan',
  'hours left this month':'/blog/how-many-hours-in-a-month/#month-plan',
  'PTO planner':'/blog/how-many-business-days-in-a-year/#pto-planner',
  'maximize PTO 2027':'/blog/how-many-business-days-in-a-year/#pto-planner',
  '32 hours PTO':'/blog/how-many-business-days-in-a-year/#pto-planner',
  'business days by month':'/blog/how-many-business-days-in-a-year/#work-by-month',
  'working hours in a year':'/blog/how-many-business-days-in-a-year/',
  'how many business days in a year':'/blog/how-many-business-days-in-a-year/',
  'prd template':'/blog/prd-template/',
  'product requirements document':'/blog/prd-template/',
  'how many days until my birthday':'/birthday-calculator/',
  'how many days old am i':'/birthday-calculator/',
  'how many days have i been alive':'/birthday-calculator/',
  'age calculator':'/birthday-calculator/',
  'age difference calculator':'/birthday-calculator/#difference',
  'age gap calculator':'/birthday-calculator/#difference',
  'birthday difference calculator':'/birthday-calculator/#difference',
  'twice as old':'/birthday-calculator/#difference',
  'how old was i in this photo':'/birthday-calculator/#photo',
  'how old will i be':'/birthday-calculator/',
  'age on date':'/birthday-calculator/',
  'how many seconds old am i':'/birthday-calculator/#billion',
  'age in hours':'/birthday-calculator/#billion',
  'automation roi calculator':'/automation-roi-calculator/',
  'automation roi excel':'/automation-roi-calculator/',
  'birthday':'/birthday-calculator/',
  '10000 days old':'/birthday-calculator/',
  'ten thousand days':'/birthday-calculator/',
  'discord timestamp':'/discord-timestamp-generator/',
  'discord time converter':'/discord-timestamp-generator/',
  'move discord timestamps':'/discord-timestamp-generator/#agenda',
  'bulk discord timestamps':'/discord-timestamp-generator/#agenda',
  'discord countdown':'/discord-timestamp-generator/',
  'weekly discord timestamps':'/discord-timestamp-generator/#weekly',
  'recurring Discord events':'/discord-timestamp-generator/#weekly',
  'livestream in Discord':'/discord-timestamp-generator/#livestream',
  'memory game without a timer':'/visual-memory-test/',
  'FAQ page without scripts':'/faq-page/',
  'compare AI assistants':'/ai-prompt-generator/#shelves',
  'delivery date prompt':'/ai-prompt-generator/#stock',
  'birthday calculator':'/birthday-calculator/',
  '10 business days from today':'/days-from-today/#days=10,0,business',
  '30 days from today':'/days-from-today/#days=30,0',
  '90 days from today':'/days-from-today/#days=90,0',
  'days between dates':'/days-from-today/#between',
  'how many days until':'/days-until-calculator/',
  'days until calculator':'/days-until-calculator/',
  'how many days until my birthday':'/birthday-calculator/',
  'days until Christmas':'/days-until-calculator/',
  'printable countdown tracker':'/days-until-calculator/',
  'countdown widget':'/days-until-calculator/',
  'weeks between dates':'/days-from-today/#between',
  'days since calculator':'/days-until-calculator/#since',
  'how many days since a date':'/days-until-calculator/#since',
  'day 100 milestone':'/days-until-calculator/#since',
  'custom software development ventura county':'/software-developer-ventura-county/',
  'software developer near me':'/software-developer-ventura-county/',
  'crew dispatch checklist':'/software-developer-ventura-county/#shop-example',
  'offline crew worksheet':'/software-developer-ventura-county/#shop-example',
  'ai consultant oxnard':'/software-developer-ventura-county/',
  'date calculator':'/days-from-today/',
  'workdays':'/business-days-calculator/',
  'margin':'/markup-calculator/',
  'PyThOn practice':'/python-quiz/',
  'learn to code':'/learn/',
  'SQL LEFT JOIN':'/sql-join-visualizer/',
  'custom startup software':'/blog/custom-software-for-startups/',
  'printable India time chart':'/time-zone-converter/#zone-chart',
  'workspace plan finder':'/google-workspace-pricing/#plan-check',
  'meet recording':'/google-workspace-pricing/#plan-check',
  'workspace pooled storage':'/google-workspace-pricing/#plan-check',
  'google workspace business starter':'/google-workspace-pricing/',
  'event time announcer':'/time-zone-converter/#event-time',
  'time zone widget':'/time-zone-converter/#event-time',
  'what is a hitbox':'/what-is-a-hitbox/',
  'hitbox meaning':'/what-is-a-hitbox/',
  'collision detection':'/what-is-a-hitbox/',
  'I tapped the ring':'/what-is-a-hitbox/',
  'image subtraction':'/how-image-comparison-works/',
  'how image comparison works':'/how-image-comparison-works/',
  'workspace video':'/google-workspace-annual-vs-flexible/',
  'annual vs flexible':'/google-workspace-annual-vs-flexible/',
  'google workspace cost per user':'/google-workspace-pricing/',
  'ebay profit spreadsheet':'/ebay-fee-calculator/',
  'workflow diagram':'/blog/workflow-automation/',
  'powerpoint flowchart templates':'/blog/workflow-automation/#workflow-plan',
  'pptx':'/blog/workflow-automation/#workflow-plan',
  'flowchart':'/blog/workflow-automation/#workflow-plan',
  'workflow automation template':'/blog/workflow-automation/',
  'token counter':'/blog/what-is-a-token-in-ai/',
  'token cost calculator':'/blog/what-is-a-token-in-ai/',
  'api token pricing':'/blog/what-is-a-token-in-ai/',
  'app development cost calculator':'/blog/how-much-does-it-cost-to-make-an-app/',
  'how much does it cost to make an app':'/blog/how-much-does-it-cost-to-make-an-app/',
  'ai tokens':'/blog/what-is-a-token-in-ai/',
  'csv vs json':'/blog/what-is-a-token-in-ai/',
  'how ai works':'/blog/how-does-ai-work/',
  'next word predictor':'/blog/how-does-ai-work/',
  'app cost':'/blog/how-much-does-it-cost-to-make-an-app/',
  'software cost':'/blog/how-much-does-custom-software-cost/',
  'estimate maker':'/contractor-estimate-template/',
  'free estimate generator':'/contractor-estimate-template/',
  'project budget template':'/project-budget-template/',
  'hourly rate calculator':'/hourly-rate-calculator/',
  'contractor hourly rate':'/hourly-rate-calculator/',
  'billable rate calculator':'/hourly-rate-calculator/',
  'freelance rate calculator':'/hourly-rate-calculator/',
  'how much should I charge per hour':'/hourly-rate-calculator/',
  'salary to hourly':'/hourly-rate-calculator/#salary',
  'hourly to salary':'/hourly-rate-calculator/#salary',
  'billable hours calculator':'/invoice-generator/#hourly',
  'hourly invoice':'/invoice-generator/',
  'freelance invoice generator':'/invoice-generator/',
  'ebay fees':'/ebay-fee-calculator/',
  'ebay profit calculator':'/ebay-fee-calculator/',
  'invoice maker':'/invoice-generator/',
  'contractor invoice template':'/invoice-generator/',
  'invoice automation':'/invoice-automation/',
  'duplicate invoice':'/invoice-automation/',
  '3 way matching in accounts payable':'/invoice-automation/#three-way-match',
  'same total':'/invoice-automation/#same-total',
  'which bill is wrong':'/invoice-automation/#same-total',
  'three way match':'/invoice-automation/#three-way-match',
  'workflow automation services':'/workflow-automation-consulting/',
  'how many hours did I work today':'/time-card-calculator/',
  'what is an api':'/blog/what-is-an-api/',
  'what is API':'/blog/what-is-an-api/',
  'AI agent':'/blog/what-are-ai-agents/',
  'net 30 payment terms':'/invoice-generator/#net-30',
  'invoice due date':'/invoice-generator/#net-30',
  'api meaning':'/blog/what-is-an-api/',
  'api examples':'/blog/what-is-an-api/',
  'API call example':'/blog/what-is-an-api/',
  'API endpoint':'/blog/what-is-an-api/',
  'how do APIs work':'/blog/what-is-an-api/',
  'api integration services':'/api-integration-services/',
  'api integration':'/blog/what-is-an-api/#sync-example',
  'what is api integration':'/blog/what-is-an-api/#sync-example',
  'what is an api integration':'/blog/what-is-an-api/#sync-example',
  'api integration examples':'/blog/what-is-an-api/#sync-example',
  'two way sync':'/blog/what-is-an-api/#sync-example',
  'api integration example':'/blog/what-is-an-api/#sync-example',
  'invoice quiz':'/invoice-automation/#bill-quiz',
  'wrong door':'/blog/how-much-does-custom-software-cost/#integration-cost',
  'custom integration cost':'/blog/how-much-does-custom-software-cost/#integration-cost',
  'api integration cost calculator':'/api-integration-services/#connection-cost',
  'compare connector fees':'/api-integration-services/#connection-cost',
  'data mapping template':'/blog/data-mapping/',
  'field mapping':'/blog/data-mapping/',
  'how much does custom software cost':'/blog/how-much-does-custom-software-cost/',
  'chatbots':'/blog/ai-chatbot-for-small-business/',
  'get a quote':'/#book',
  'hire Joe':'/#book',
  'about':'/about/',
  'paste shifts from excel':'/time-card-calculator/',
  'weekday shift notes':'/time-card-calculator/',
  'google sheets time card':'/time-card-calculator/',
  'excel timesheet':'/timesheet-template/',
  'calculators':'/tools/',
  'excel':'/tools/',
  'research':'/research/',
  'guides':'/blog/'
};
for(const [q,url] of Object.entries(cases)) assert.equal(findPages(index,q)[0]?.[0],url,q);
assert.deepEqual(findPages(index,' '),[]);
for(const path of sitemap){
  const dialog=read(path.slice(1)+'index.html').split('id="finder"')[1].split('</dialog>')[0];
  const shortcuts=[...dialog.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);
  assert.deepEqual(shortcuts,[
    '/time-card-calculator/',
    '/time-zone-converter/',
    '/time-duration-calculator/',
    '/days-from-today/',
    '/invoice-generator/',
    '/markup-calculator/',
    '/blog/how-does-ai-work/',
    '/blog/what-is-an-api/',
    '/blog/how-much-does-custom-software-cost/',
    '/#book'
  ],path);
  const codes=[...dialog.matchAll(/data-destination="([a-z]+)"/g)].map(m=>m[1]);
  assert.equal(new Set(codes).size,shortcuts.length,path);
  for(const dest of shortcuts)assert(index.some(([url])=>url===dest),dest);
}
assert.deepEqual(findPages(index,'missingzz'),[]);
for(const [query,url] of [
  ['Can I add up overnight shifts with a lunch break?', '/time-card-calculator/'],
  ['working hours overlap chart', '/time-zone-converter/#office-chart'],
  ['Can I combine schedules for my London and New York offices?', '/time-zone-converter/#year'],
  ['Work out the profit on a job after a discount', '/markup-calculator/'],
  ['Compare adoption of AI between large and small US companies', '/blog/ai-usage-statistics/'],
  ['Answering service pricing','/blog/ai-receptionist-vs-answering-service/'],
  ['Business days in a month','/blog/how-many-hours-in-a-month/#how-many-business-days-are-in-a-month'],
  ['Where can I make a free invoice without signing up?', '/invoice-generator/'],
  ['How much does it cost to build custom software?', '/blog/how-much-does-custom-software-cost/'],
  ['What is an AI agent and what can it do?', '/blog/what-are-ai-agents/'],
  ['Bespoke software cost','/blog/how-much-does-custom-software-cost/']
])assert.equal(findPages(index,query)[0]?.[0],url,query);
for(const q of ['convert PDF to Excel','when is the next full moon?', 'When is my next dentist appointment?','How to start a business in New York','What is the best business credit card?','Can AI suggest an affordable app to design my kitchen?','What is the weather in London?']){
  assert.deepEqual(findPages(index,q),[],q);
}
assert.equal(searchDirectory(index,'margin calculator').related,false);
assert.equal(searchDirectory(index,'Work out the profit on a job after a discount').related,true);

// A user can reach each standalone tool through the same topic that its
// visible links and structured data point back to. Validate the rendered HTML.
const topics={
  'time-and-dates':['days-until-calculator','military-time-converter','discord-timestamp-generator','birthday-calculator','days-from-today','time-zone-converter','ist-to-est','pst-to-est','pst-to-ist','time-card-calculator','time-calculator','time-duration-calculator','time-to-decimal','timesheet-template','business-days-calculator','clock-out-calculator'],
  'pricing-and-costs':['markup-calculator','hourly-rate-calculator','weighted-average-calculator','google-workspace-pricing','ebay-fee-calculator','project-budget-template','invoice-generator','contractor-estimate-template'],
  'pictures':['spot-the-difference','combine-images','visual-memory-test','memory-card-game'],
  'automation':['automation-roi-calculator','chatbot-builder','merge-excel-files','faq-page','ai-prompt-generator']
};
const directory=read('tools/index.html');
const jumps=[...directory.matchAll(/<details class="more-tools".*?<\/details>/gs)];
assert.equal(jumps.length,4);
const destinations=new Set();
for(const [html] of jumps){
  const links=[...html.matchAll(/<a href="([^"]+)".*?><strong[^>]*>([^<]+)<\/strong>/g)];
  assert(links.length);
  for(const [,url,title] of links){
    assert(!destinations.has(url),url);
    destinations.add(url);
    assert(index.some(([href,,name])=>href===url && name===title),url);
    const [path,id]=url.split('#');
    assert(id&&read(path.slice(1)+'index.html').includes('id="'+id+'"'),url);
  }
}
const base='https://softwarejoe.com';
for(const [id,slugs] of Object.entries(topics)){
  const section=directory.split('id="'+id+'"')[1]?.split('</section>')[0];
  const name=section?.match(/<h2\b[^>]*>([^<]+)<\/h2>/)?.[1];
  assert(name,id);
  for(const slug of slugs){
    const path='/'+slug+'/';
    assert(section.includes('href="'+path+'"'),id+' missing '+path);
    const html=read(slug+'/index.html');
    const crumb=html.match(/<nav\b[^>]*aria-label="Breadcrumb"[^>]*>(.*?)<\/nav>/s)?.[1];
    assert(crumb,slug);
    const links=[...crumb.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([^<]+)<\/a>/g)].map(m=>[m[1],m[2]]);
    assert.deepEqual(links,[['/tools/','Free tools'],['/tools/#'+id,name]],slug);
    const title=html.match(/<h1\b[^>]*>([^<]+)<\/h1>/)?.[1];
    const data=[...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
      .map(m=>JSON.parse(m[1])).filter(s=>s['@type']==='BreadcrumbList');
    assert.equal(data.length,1,slug);
    assert.deepEqual(data[0].itemListElement,[...links,[path,title]].map(([url,label],i)=>({
      '@type':'ListItem',position:i+1,item:base+url,name:label
    })),slug);
  }
}
console.log('Tool categories, return links and breadcrumb markup match for '+Object.values(topics).flat().length+' tools.');
console.log(index.length+' finder destinations match the sitemap and '+Object.keys(cases).length+' searches passed.');
