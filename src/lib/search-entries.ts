import { getCollection } from 'astro:content';

// Short display names for narrow screens. Keep search vocabulary out of page metadata.
const pages = [
  ['/merge-excel-files/', 'Tool', 'Merge Excel files', 'combine compare two excel spreadsheets sheets xlsx match ID stack rows duplicate conflicting price supplier lists without losing either version conflicts 300 doughnut donut prices per box 18 21'],
  ['/combine-images/', 'Tool', 'Combine two images', 'image combiner side by side photos pictures put two stack vertically horizontal join merge png jpg before after photo maker pixel comparison compare images change checker difference diff versions picture drag drop'],
  ['/spot-the-difference/', 'Tool', 'Spot the difference game with Joe and Bill', 'find five differences between two pictures robot receipt puzzle harbor scenes changes game play games printable puzzles pdf answers key try something fun'],
  ['/spot-the-difference/#five-seconds', 'Tool', 'Timed picture challenge', 'five second challenge 5 second timed game timer rematch spot two differences new round pictures countdown find changes quick'],
  ['/spot-the-difference/#lineup', 'Tool', 'Find the Fake', 'find odd one out spot the fake robot Bill copies impostor five rounds'],
  ['/spot-the-difference/#hard', 'Tool', 'Hard spot the difference from memory', 'hard mode find five changes without hints challenge peeks one picture'],
  ['/spot-the-difference/#puzzle-embed', 'Tool', 'Embed a puzzle on your site', 'free daily picture spot the difference game widget html website offline download'],
  ['/spot-the-difference/#printables', 'Tool', 'Printable spot the difference pictures', 'printable puzzles download PNG QR code replay PDF answer key share save'],
  ['/spot-the-difference/#donut-shop', 'Tool', 'Find five changes in the donut shop', 'bill robot game doughnut doughnuts donuts shop puzzle softwarejoe com bill youtube five changes'],
  ['/spot-the-difference/#harbor-short', 'Tool', 'Crab game from the Short', 'crab flag harbor game moustache mustache two changes both 5 seconds five seconds youtube short spot the difference can you find both'],
  ['/spot-the-difference/#space-round', 'Tool', 'The missing ring in space', 'planet ring puzzle 5 differences midnight delivery game said wrong youtube'],
  ['/time-zone-converter/#instructions', 'Guide', '9 AM in New York, what time in London?', 'big ben clock trial hour late alibi bill meeting monday 9 am 1 pm 2 pm march 15 2027 time change'],
  ['/google-workspace-pricing/#plan-check', 'Tool', 'Which Workspace edition fits?', 'google workspace plan finder pooled storage calculator gmail meet participants recording calls limit'],
  ['/google-workspace-pricing/#seasonal', 'Guide', 'Why five empty chairs cost $315', 'five 5 chairs seats empty workspace google email bill unused licenses 315'],
  ['/spot-the-difference/#daily', 'Tool', 'Daily spot the difference puzzle', 'today daily picture challenge five hidden changes'],
  ['/explore/#desk', 'Tool', 'What did Bill steal from Joe’s desk?', 'compare two images find changed pixels donut doughnut desk picture difference challenge image comparison code robot video take missing object youtube shorts watch disappeared stole stolen game beat was framed sprinkles spot before mystery mysteries covered prove ate'],
  ['/memory-card-game/', 'Tool', 'Memory card game', 'matching games match pairs concentration cards solo vs robot bill two player printable play friend'],
  ['/visual-memory-test/', 'Tool', 'Visual memory test', 'memory games remember objects desk pictures daily challenge five seconds untimed Bill play two people timer share challenge link friend account'],
  ['/visual-memory-test/#five-seconds', 'Tool', 'Which square had the donut?', 'where was memory test remember everything doughnut game Bill Joe challenge 5 five second seconds crumbs explain short youtube'],
  ['/visual-memory-test/#cups', 'Tool', 'Cup shuffle · Follow the donut', 'three cups which cup game shuffle find hidden under swaps moving track robot Joe Bill doughnut'],
  ['/what-is-a-hitbox/', 'Guide', 'What is a hitbox?', 'hitboxes hit box meaning game games collision detection tap tapped miss missed ring planet radius click wrong video Joe Bill puzzle watch fix'],
  ['/how-image-comparison-works/', 'Guide', 'How image comparison works', 'video watch pixel difference image subtraction RGB color camera slip Joe Bill desk experiment offline lab'],
  ['/custom-software-development/', 'Service', 'Build a custom app with Joe', 'custom software development services hire developer app project scope web application internal small business worth'],
  ['/custom-software-development/#development-timeline', 'Tool', 'Software development timeline', 'development schedule project estimate team review'],
  ['/custom-software-development/#job-board', 'Service', 'Internal business app demo', 'job board sample order tracker custom internal software duplicate order office installer job history two people editing same record approval'],
  ['/custom-software-development/#what-is-custom-software', 'Guide', 'What is custom software?', 'example configure connect build customer portal integration manual revisions'],
  ['/custom-software-development/#mvp-development', 'Service', 'MVP development services', 'founders developer hire pilot dispatch'],
  ['/workflow-automation-consulting/', 'Service', 'Automate a workflow', 'workflow automation consulting consultant services'],
  ['/ai-consulting-for-small-business/', 'Service', 'AI consulting for small businesses', 'consultant consultants implementation strategy assessment services small business entrepreneurs hire hiring compare interview questions worksheet word'],
  ['/ai-consulting-for-small-business/#ai-strategy', 'Tool', 'AI strategy consulting for small business', 'compare three tasks prioritize projects AI strategy consultant template pilot plan worksheet Word roadmap automation simpler alternative time saved weekly'],
  ['/ai-consulting-for-small-business/#quote-test', 'Research', 'AI order change test', 'qwen qwen3 quote approved quantity shelves prompts paired requests order review test scorecard excel'],
  ['/ai-consulting-for-small-business/#assessment-credits', 'Research', 'When do AI audit credits expire?', 'AI assessment fees implementation credit expiration deadline booking date consultant terms'],
  ['/ai-consulting-for-small-business/#quote-check', 'Tool', 'AI consulting cost calculator', 'compare ai consultant costs fees price pricing quote proposal support minimum commitment assessment audit setup months credit'],
  ['/ai-prompt-generator/', 'Tool', 'AI prompt generator', 'prompt builder generator maker writer chatgpt claude gemini free create write follow up compare two ai replies assistants responses answers scorecard'],
  ['/ai-prompt-generator/#stock', 'Tool', 'Supply order prompt and follow-up', 'build test AI assistant change delivery date check account order stock deadline delay packs boxes'],
  ['/ai-prompt-generator/#shelves', 'Tool', 'Compare AI assistants on a business task', 'order changes Q-104 signed quote shelves replies approval review prompts score test'],
  ['/faq-page/', 'Tool', 'FAQ page examples', 'frequently asked questions accordion template free html editor builder website site make how to create faq bakery pickup hours order confirmation policy home services photo studio download add scripts'],
  ['/chatbot-builder/', 'Tool', 'Free chatbot builder', 'chatbot examples chat widget website download embed html scripts maker FAQ buttons build create conversation'],
  ['/automation-roi-calculator/', 'Tool', 'Calculate automation ROI', 'payback return savings calculator time saved break even workflow automation roi excel worksheet correction cost rework save by automating this'],
  ['/#book', 'Service', 'Talk to Joe about a project', 'hire developer engineer joe fernandez book call contact email meeting consultation help get quote'],
  ['/time-card-calculator/#one-shift', 'Tool', 'One shift with multiple breaks', 'several breaks unpaid punches one shift multiple periods subtract two breaks offline widget embed'],
  ['/time-card-calculator/#split-shifts', 'Tool', 'Split shift calculator', 'two shifts same day split shifts unpaid gap morning evening hours'],
  ['/time-card-calculator/#check-shifts', 'Tool', 'Check overlapping shifts', 'handoff time two shift correction time card checker duplicate hours overnight next day shifts missing blank unpaid break time card calculator paste notes double shift extra hour bill worked 16 hours in 15 hours sixteen fifteen puzzle clock punch night morning'],
  ['/time-card-calculator/', 'Tool', 'Add up my work hours', 'military time card calculator timecard 2200 0600 weekday names shift notes work schedule clock shift lunch break breaks overtime overnight weekly biweekly total hours worked timesheet add up paste shifts from excel google sheets print printable signature without pay'],
  ['/final-grade-calculator/', 'Tool', 'What do I need on my final?', 'grade calculator weighted grades exam score pass passing percentage class marks assignment miss questions'],
  ['/python-quiz/', 'Lesson', 'Practice Python debugging', 'quiz exercises challenges beginner programming coding tests code notebook colab jupyter problems puzzles learn'],
  ['/sql-join-visualizer/', 'Lesson', 'See how SQL joins work', 'join visualizer sql joins cheat sheet diagram pdf examples duplicates tables database left right inner outer learn practice exercises answers sum distinct double counting notebook sqlite colab'],
  ['/sql-practice/', 'Lesson', 'SQL practice problems', 'online editor playground exercises questions answers beginner beginners learn database sqlite group by window functions coding query queries challenges debugging joins'],
  ['/discord-timestamp-generator/', 'Tool', 'Discord timestamp generator', 'discord time converter countdown unix seconds timestamp format code relative local time stream event'],
  ['/discord-timestamp-generator/#livestream', 'Tool', 'Livestream time in Discord', 'post London Saturday Tokyo guests time preview livestream date Sunday stream March'],
  ['/discord-timestamp-generator/#agenda', 'Tool', 'Move Discord timestamps', 'bulk multiple timestamps converter convert several tags paste announcement message event delay reschedule stream later earlier agenda'],
  ['/discord-timestamp-generator/#weekly', 'Tool', 'Weekly Discord schedule', 'recurring timestamps generator series stream weekly copy multiple dates time zones daylight saving events clocks'],
  ['/time-zone-converter/#office-chart', 'Research', 'Working hours overlap chart', '2027 shared hours by city 16 offices printable PDF time zone matrix daily call times'],
  ['/time-zone-converter/#year', 'Research', '2027 office hours across 16 cities', 'annual shared working hours office schedules overlap time zone comparison weekday data csv meetings London New York Auckland'],
  ['/time-zone-converter/#team-example', 'Guide', 'Plan a meeting across three time zones', 'latest recurring shared time office hours New York London Berlin Mondays calendar save weekly'],
  ['/time-zone-converter/#overlap', 'Tool', 'Find shared working hours', 'office work overlap cities remote teams time zones recurring weekly meeting daylight savings meeting calendar download ics multiple cities schedule three six'],
  ['/ist-to-est/', 'Tool', 'IST to EST time converter · India and New York', 'India time New York eastern time EDT ET Indian standard now Mumbai Bengaluru New Delhi Kolkata paste list interviews times conversion chart clock daylight saving CSV'],
  ['/time-zone-converter/#utc-offset', 'Guide', 'Convert UTC and GMT offsets', 'fixed offset time zone converter plus minus half hour quarter hour'],
  ['/time-zone-converter/#india', 'Guide', 'India, New York and California meeting times', 'PST IST Mumbai Bengaluru New Delhi San Francisco Seattle daylight saving'],
  ['/time-zone-converter/#event-time', 'Tool', 'Share an event in local time', 'event time announcer zone converter widget embed website calendar link webinar guest local time meeting invite New York'],
  ['/time-zone-converter/#hours', 'Tool', 'Hourly time zone conversion chart', 'cities quarter hour 15 30 45 minutes half past compare CSV download UTC offsets'],
  ['/time-zone-converter/#zone-chart', 'Tool', 'Pacific, Eastern and India time chart', 'time chart printable pdf png pst est ist pdt edt daylight saving India US Los Angeles New York hourly spreadsheet csv'],
  ['/pst-to-ist/', 'Tool', 'PST to IST converter · California and India time', 'IST to PST Pacific time India to California time to India shift schedule weekend Seattle San Francisco Los Angeles Mumbai Bangalore Bengaluru New Delhi PDT to IST California to India time workweek CSV calendar'],
  ['/pst-to-est/', 'Tool', 'PST to EST and EST to PST converter', 'Pacific to Eastern time Eastern to Pacific time PDT EDT PT ET Los Angeles LA California New York live event hour chart broadcast fixed standard time'],
  ['/time-zone-converter/', 'Tool', 'Time zone converter', 'time conversion chart hourly world time zones meeting planner multiple cities compare multi city pacific eastern pdt edt daylight saving utc london new york weekly call'],
  ['/military-time-converter/', 'Tool', 'Military time converter', '24 hour clock converter to 12 hour am pm regular time convert shifts schedule 1730 0000 2400 midnight noon current local military time right now'],
  ['/military-time-converter/#chart', 'Tool', 'Military time chart', 'printable military time conversion chart pdf png image 24 hour table analog clock faces'],
  ['/time-calculator/', 'Tool', 'Time calculator', 'time addition calculator time adder add time subtract adding hours and minutes seconds durations clips video lengths running total time math hours minutes from now ago current clock time'],
  ['/time-duration-calculator/', 'Tool', 'Time duration calculator', 'elapsed hours minutes seconds between two times difference dates clock time zone city cities zones locations flight daylight saving dst overnight break long until'],
  ['/clock-out-calculator/#multiple-breaks', 'Tool', 'Clock out with multiple breaks', 'night shift two unpaid breaks overnight exact punches leave early'],
  ['/clock-out-calculator/', 'Tool', 'When can I clock out?', 'clockout time calculator shift end lunch break return back in out punch punches after lunch leave get off work weekly goal unpaid hours 8 40 overnight when'],
  ['/birthday-calculator/#difference', 'Tool', 'Age difference calculator', 'age gap calculator birthday difference between two people compare birthdays days apart birth dates born twice as old day reach other'],
  ['/birthday-calculator/#billion', 'Tool', 'Age in seconds', 'how many seconds old am i hours minutes age in hours live age clock one billion seconds birthday milestone'],
  ['/birthday-calculator/#photo', 'Tool', 'How old was I in this photo?', 'photo date age picture when taken jpeg jpg camera exif how old was i then'],
  ['/birthday-calculator/', 'Tool', 'Birthday & age calculator', 'how old am i age on date how old will i be in months weeks years how many days until my birthday calculator date of birth days alive countdown have been 10000 days old milestone ten thousand days'],
  ['/days-from-today/#delivery', 'Tool', 'Shipping race · 20 business days or 30 calendar days?', 'delivery date free express shipping paid 12 box boxes parcel win beat bill mustache moustache picture race youtube shorts'],
  ['/days-until-calculator/', 'Tool', 'Days until calculator', 'live countdown day counter how many weeks days until date left event christmas new year tracker calendar nights milestones printable widget share embed website'],
  ['/days-until-calculator/#since', 'Tool', 'Days since calculator', 'how many days since a date day counter day 100 milestone count up days passed starting from january 1'],
  ['/days-from-today/#period', 'Tool', 'Add or subtract months, weeks and years', 'date calculator days calendar month end monthly repeat January 31 leap year reminder before after'],
  ['/days-from-today/#between', 'Tool', 'Days between dates', 'how many weeks from date difference calculator calendar days two dates including both weekends holiday'],
  ['/days-from-today/', 'Tool', 'Days from today calculator', 'date calculator what is 5 7 10 15 30 60 90 calendar days from today working business days weekdays add subtract ago before after delivery deadline skip holidays US deadline review dates Christmas office closures calendar file ics'],
  ['/business-days-calculator/', 'Tool', 'Count business days between dates', 'calculator deadline working days workdays calendar holidays weekdays include end date'],
  ['/business-days-calculator/#rest-year', 'Tool', 'How many business days are left this year?', 'remaining working days workdays from today until end of year holidays closures'],
  ['/time-to-decimal/#pizza', 'Tool', 'Check Bill’s pizza timer', 'pizza test video joe robot stole steal tiny dot lunch pizza clock half hour 0.45 0.30'],
  ['/time-to-decimal/', 'Tool', 'Convert hours and minutes to decimals', 'time clock conversion chart minutes to decimal printable calculator hh mm ss decimal hours seconds spreadsheet column list batch convert excel google sheets'],
  ['/timesheet-template/', 'Tool', 'Download a blank timesheet', 'time sheet template printable weekly biweekly excel pdf attendance work hours'],
  ['/google-workspace-pricing/', 'Tool', 'Google Workspace pricing calculator', 'google workspace business starter standard plus plans cost per user monthly annual flexible gmail licenses spreadsheet accounts year seasonal hires cheaper compare months'],
  ['/google-workspace-annual-vs-flexible/', 'Guide', 'Google Workspace Annual vs Flexible video', 'watch seasonal comparison business starter contract billing'],
  ['/ebay-fee-calculator/', 'Tool', 'eBay fee calculator', 'ebay fees profit seller selling price calculator us promoted listing shipping charges postage compare offers target margin break even ebay profit spreadsheet excel fees calculator'],
  ['/project-budget-template/', 'Tool', 'Project budget template for Excel', 'project budget example spreadsheet costs calculator forecast expense tracker track website payment paid record invoices unpaid deposits'],
  ['/invoice-generator/', 'Tool', 'Free invoice generator', 'invoice maker pdf logo printable contractor template billing deposit approved changes freelance credit billable hours calculator hourly rate time card csv make create no signup sign up account registration draft payment save editable invoice reopen repeat same customer reuse client json'],
  ['/invoice-generator/#hourly', 'Tool', 'Billable hours calculator', 'bill client work time card csv shifts minutes'],
  ['/invoice-generator/#net-30', 'Guide', 'Net 30 payment terms and due dates', 'calculate invoice date deadline net30 meaning calendar days weekends month end'],
  ['/contractor-estimate-template/', 'Tool', 'Free estimate maker', 'contractor estimate template generator logo quote construction excel pdf printable convert invoice'],
  ['/hourly-rate-calculator/', 'Tool', 'Hourly rate calculator', 'how much should I charge per hour freelance rate calculator contractor hourly rate billable rate calculator cost client pricing monthly expenses fixed fee project quote revision'],
  ['/hourly-rate-calculator/#salary', 'Tool', 'Salary to hourly and hourly to salary', 'convert wage gross annual pay to hourly calculator paid weeks'],
  ['/weighted-average-calculator/', 'Tool', 'Weighted average calculator', 'weighted mean value weights averages of percentages groups prices quantity ratings paste table Excel spreadsheet sumproduct combined rate conversion price per item'],
  ['/weighted-average-calculator/#excel-formula', 'Guide', 'Weighted average in Excel', 'weighted mean formula SUMPRODUCT Google Sheets template download spreadsheet weights calculator xlsx'],
  ['/weighted-average-calculator/#order-mix', 'Guide', 'Average of averages', 'average two averages order mix groups combined minutes saved per order weighted average'],
  ['/weighted-average-calculator/#lines', 'Guide', 'Simpson’s paradox example', 'two lines got faster wait time times coffee sandwiches average went up'],
  ['/markup-calculator/', 'Tool', 'Profit margin and markup calculator', 'compare offers discounts gross percentage vs versus pricing selling price mark up discount job cost labor materials contractor construction maximum cost fixed price budget target gross margin'],
  ['/markup-calculator/#sales-mix', 'Tool', 'Sales mix calculator for two products', 'weighted gross profit margin blended combined margins product mix units price'],
  ['/automation-quiz/', 'Lesson', 'Test five AI and automation examples', 'quiz practice failures workshop slides'],
  ['/learn/', 'Lesson', 'Learn software engineering', 'practice code programming interactive examples quiz student beginners lessons'],
  ['/tools/#joe-and-bill', 'Tool', 'Play along with Joe & Bill', 'joe and bill videos from youtube shorts channel softwarejoe tv games episodes'],
  ['/tools/#widgets', 'Tool', 'Free calculator widgets for your website', 'embeddable widgets copy HTML code iframe offline download calculators preview'],
  ['/tools/#widget-days-from-today', 'Tool', 'Date calculator widget', 'embed date calendar planner days delivery business website HTML code'],
  ['/tools/#widget-work-hours', 'Tool', 'Work hours calculator widget', 'embed shift hours with multiple breaks website HTML code'],
  ['/tools/#widget-software-cost', 'Tool', 'Software cost calculator widget', 'embed build vs buy subscription users seats website HTML code'],
  ['/tools/#widget-shift-checker', 'Tool', 'Shift overlap widget', 'embed two shifts checker double counted website HTML code'],
  ['/tools/', 'Tool', 'Browse all tools and templates', 'calculator calculators excel spreadsheets worksheets downloads free'],
  ['/explore/', 'Guide', 'Explore software and AI', 'experiments curiosity interactive discover try fun demonstrations playground'],
  ['/research/', 'Research', 'Explore Joe’s research and tests', 'studies datasets data methods source experiments evidence'],
  ['/blog/', 'Guide', 'Browse all guides', 'blog articles writing newsletter rss'],
  ['/about/', 'About', 'Meet Joe Fernandez', 'who biography experience meta resume background portfolio about'],
  ['/', 'About', 'Software Joe home', 'homepage'],
  ['/software-developer-ventura-county/#shop-example', 'Tool', 'Crew dispatch test', 'four checks offline phone app field service scheduling job changed stop installer dispatcher worksheet fillable PDF checklist'],
  ['/software-developer-ventura-county/', 'Service', 'Hire a developer in Ventura County', 'local oxnard california software engineer near me custom software development ai consultant camarillo thousand oaks simi valley crew app dispatch phone offline'],
  ['/ai-assistant-setup/', 'Service', 'AI receptionist', 'assistant phone chatbot booking calls small business setup set up'],
  ['/ai-assistant-setup/#call-demo', 'Service', 'AI receptionist demo', 'four sample calls voicemail price appointment after hours'],
  ['/ai-consulting-for-small-business/#startup-pilot', 'Tool', 'AI pilot scorecard', 'AI consulting for startups test a feature compare time saved mistakes review draft ten orders Excel worksheet'],
  ['/ai-assistant-setup/#booking-test', 'Tool', 'AI receptionist booking quiz', 'Tuesday Thursday lunch two calls day book crew shelves appointment callback booking Joe Bill demo YouTube Shorts dispatcher'],
  ['/ai-assistant-setup/#outage-test', 'Tool', 'AI receptionist outage quiz', 'missed message inbox backup voicemail delivery failure Joe Bill demo YouTube'],
  ['/api-integration-services/#connection-cost', 'Tool', 'API integration cost calculator', 'compare import connector subscription review staff fees setup custom API five years'],
  ['/api-integration-services/', 'Service', 'Connect apps with an API', 'integration services sync data systems integrations'],
  ['/customer-portal-development/', 'Service', 'Build a customer portal', 'development client login approvals'],
  ['/data-entry-automation/', 'Service', 'Automate data entry', 'automation services orders imports'],
  ['/invoice-automation/#bill-quiz', 'Tool', 'Which invoice is wrong? Play three rounds', 'invoice quiz bill quiz 216 game send back three rounds bins'],
  ['/invoice-automation/#same-total', 'Tool', 'Same total · Which bill is wrong?', 'Joe Bill $216 two bills same total puzzle wrong number bins video'],
  ['/invoice-automation/#three-way-match', 'Tool', 'Three-way invoice matching calculator', '3 way match matching in accounts payable receipt purchase order excel worksheet price quantity reconciliation bills'],
  ['/invoice-automation/', 'Service', 'Invoice automation demo', 'automate automated invoices bills accounts payable duplicate processing check bill receipt'],
  ['/quote-automation/', 'Service', 'Automate quotes and estimates', 'quote automation services bids pricing'],
];
const extras: Record<string,string> = {
  'data-mapping': 'field mapping example source target transformation API data map spreadsheet xlsx shipping ZIP',
  'how-to-use-ai-in-your-business': 'chatgpt for small business AI prompts for small business customer service ten email templates draft reply test scorecard marketing prompts sales customer reviews inventory examples sales reports team worksheet',
  'workflow-automation': 'workflow automation examples template map design trigger reminders personal tests flowchart workflow diagram PNG SVG signed quote job approval revised price',
  'what-is-an-api': 'api examples meaning simple terms explained how do apis work HTTP GET endpoint fetch JSON response JavaScript integration example web requests playground API call Python curl',
  'what-is-a-token-in-ai': 'AI tokens calculator counter tokenizer count GPT emoji words prompt length token IDs API token cost calculator input output pricing per million monthly cl100k_base o200k_base text encodings csv vs json token counts tables formats tiktoken',
  'ai-automation': 'what is ai automation examples artificial intelligence vs rules support email routing small business inbox message classification pizza classifier naive bayes',
  'what-are-ai-agents': 'how do ai agents work agentic artificial intelligence explained movie tickets seats booking budget simulator tools vs chatbot workflow small business examples',
  'how-does-ai-work': 'how ai works artificial intelligence explained generative language models llm tokens predict predictor prediction next word machine learning text playground experiment moon cheese chatbot invent delivery date hallucination hallucinations generate reply attention llms large learn context',
  'how-much-does-custom-software-cost': 'pricing prices price budget build custom integration cost development rates software project quote comparison bids request quotation rfq template sample example word download',
  'ai-usage-statistics': 'how many companies use ai percentage employers business statistics adoption large compare state industry sector company size census workers employees generative hospitality construction',
  'small-business-statistics': 'how many small businesses are there in the us employer firms by state industry market size employees establishments census',
  'how-many-hours-in-a-month': 'monthly work hours business days weekdays per month business days month planner schedule 160 173 174 720 744',
  'how-many-business-days-in-a-year': 'working hours in a year work hours annual days PTO planning vacation calculator 4 day week weekday 2080',
  'how-much-does-it-cost-to-make-an-app': 'mobile app development cost calculator make an app build iphone android ios web price budget store fees',
  'minimum-viable-product': 'what is an MVP examples startup minimum viable product template manual test repeat customers bakery validation prototype',
  'prd-template': 'product requirements document PRD template example markdown word software specification founder MVP',
  'given-when-then-examples': 'acceptance criteria template user story examples BDD behavior driven development Gherkin Cucumber product requirements test cases',
  'custom-software-for-startups': 'startup customize existing app customization prototype scope python order pickup tests mvp build compare proposals bids worksheet developer quotes bid comparison handoff requirements',
  'ai-chatbot-for-small-business': 'chatbots affordably affordable chatbot pricing plans conversation resolution ROI cost excel audit monthly',
  'ai-receptionist-vs-answering-service': 'answering service pricing plans calls per minute live receptionist comparison telephone',
  'webhook-retries': 'queue retry duplicate delivery idempotency',
};

export async function searchEntries() {
  // Preserve tie order across clean and incremental builds.
  const posts = (await getCollection('blog')).filter(p => !p.data.draft)
    .sort((a,b) => a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
  const articles = posts.flatMap(({id, data}) => {
    const path = '/blog/' + id + '/';
    const title = id==='custom-software-for-startups' ? 'Custom software development for startups and MVP planning' : data.title;
    const entries = [[path, 'Guide', title, [data.description, extras[id]].join(' ')]];
    if (id==='change-order-template') {
      entries.push([path+'#workbench', 'Tool', 'Change order log in Excel', 'change order template contractor construction pending approved changes log xlsx spreadsheet calculator materials labor credit deposit']);
    }
    if (id==='what-is-an-api') {
      entries.push([path+'#sync-example', 'Tool', 'API integration · One-way vs two-way sync', 'what is api integration example two way sync one way synchronization data import job board conflicting edits']);
    }
    if (id==='custom-software-for-startups') {
      entries.push([path+'#startup-example', 'Tool', 'Startup break-even calculator', 'custom software MVP launch delay cost break even weekly orders build payback Excel plan spreadsheet weeks saved']);
      entries.push([path+'#order-tracker', 'Tool', 'Order tracker template for Excel', 'customer order tracking spreadsheet pickup log download shop orders check in repeat scans']);
      entries.push([path+'#hiring-a-developer', 'Guide', 'Hiring a developer', 'startup software developer interview questions sheet hire freelancer agency independent compare candidates PDF checklist team support handoff']);
    }
    if (id==='ai-chatbot-for-small-business') {
      entries.push([path+'#chatbot-cost', 'Tool', 'Chatbot cost calculator · $50 to $140 a month', 'compare plans chats pay bot break even receipt scarf repeat calls shorts']);
      entries.push([path+'#chatbot-test', 'Tool', 'Test a chatbot with 10 customer questions', 'chatbot tests checklist example scripts handoff service inbox support bot evaluation sheet small business AI launch before test cases']);
    }
    if (id==='how-many-hours-in-a-month') {
      entries.push([path+'#month-plan', 'Tool', 'Work hours left this month', 'workdays business days remaining weekdays working days calendar shifts next compare planner']);
      entries.push([path+'#how-many-business-days-are-in-a-month', 'Guide', 'Business days in a month', 'how many weekdays per month average monthly work days']);
    }
    if (id==='how-many-business-days-in-a-year') {
      entries.push([path+'#pto-planner','Tool','PTO planner · Find your longest break','maximize vacation time off hours paid days holidays long weekend 2027 2028 32 hours four day workweek calendar']);
      entries.push([path+'#work-by-month','Tool','Business days by month','working days hours monthly task minutes schedule federal holidays 2026 2027 2028']);
    }
    if (id==='how-much-does-custom-software-cost') {
      entries.push([path+'#per-user', 'Tool', 'Per-user software subscription cost calculator', 'per user software pricing licenses seats monthly cost annual subscription vs custom build base fee included users extra seats']);
      entries.push([path+'#integration-cost', 'Guide', 'Custom integration cost', 'one way import vs two way sync how much estimates sample price bids job board wrong door joe bill delivery address change twelve twenty one']);
      entries.push([path+'#compare-quotes', 'Tool', 'Software total cost of ownership calculator', 'tco calculator compare bids quotes staff hours fees break even one way two way sync']);
      entries.push([path+'#software-estimate', 'Tool', 'Custom software development cost calculator', 'software development budget in Excel project cost estimation startup template calculator tracking invoices spreadsheet xlsx']);
    }
    if (id==='workflow-automation') {
      entries.push([path+'#workflow-plan', 'Tool', 'PowerPoint flowchart templates', 'editable workflow diagrams maker process map pptx slides blank starter six examples business approvals flow chart']);
    }
    if (id==='ai-automation') {
      entries.push([path+'#inbox', 'Tool', 'Pizza inbox', 'Joe Bill robot sort 20 customer messages delivery billing charged twice wrong team']);
    }
    if (id==='how-to-use-ai-in-your-business') {
      entries.push(
        [path+'#ai-marketing', 'Guide', 'AI example for a bakery promotion', 'discount social post advertising offer second loaf half price'],
        [path+'#ai-leads', 'Guide', 'AI example for a quote follow-up', 'sales delivery chairs estimate check date use in business development'],
        [path+'#ai-reviews', 'Guide', 'AI example for customer reviews', 'feedback comments count duplicates waiting'],
        [path+'#ai-stock', 'Guide', 'AI inventory example', 'late supply order stock packs boxes delivery deadline'],
        [path+'#ai-sales', 'Guide', 'AI sales report example', 'receipt refund daily net total duplicate']
      );
      entries.push([path+'#ai-without-employees', 'Research', 'AI use at businesses without employees', 'AI without employees microbusiness statistics contractors Federal Reserve 2025 small business credit survey 2026 chart data']);
    }
    if (id==='ai-usage-statistics') {
      entries.push([path+'#usage-charts', 'Research', 'AI adoption chart by industry and company size', 'usage statistics charts printable download png pdf census']);
      entries.push([path+'#usage-history', 'Research', 'Business AI use over three survey periods', 'compare adoption by team size industry state timeline presentation slide export census statistics data source']);
    }
    return entries.sort(([a],[b])=>a<b?-1:a>b?1:0);
  });
  return [...pages, ...articles];
}
