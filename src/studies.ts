import { joe, business } from './lib/identity.mjs';
import { checked, credits, thirty, heading, creditUrl, csvPath } from './lib/assessment-credits.mjs';
export const assessmentCredits = {
  '@context':'https://schema.org','@type':'Dataset',
  '@id':'https://softwarejoe.com/ai-consulting-for-small-business/#credit-data',
  url:creditUrl,name:heading,
  description:`Published AI assessment fees, deadlines and qualifying actions from ${credits.length} providers. ${thirty} list 30 days. The sample only includes offers with a credit and a stated time limit.`,
  measurementTechnique:'Manual review of provider pricing pages on December 15, 2026. One public offer per provider with a dollar fee and a stated credit window.',
  creator:joe,publisher:business,datePublished:checked,
  distribution:{'@type':'DataDownload',encodingFormat:'text/csv',contentUrl:'https://softwarejoe.com'+csvPath}
};
const census = 'https://www.census.gov/hfp/btos/downloads/AI_Supplement_Table_2026.xlsx';
export const officeStudy = {
  '@context':'https://schema.org','@type':'Dataset','@id':'https://softwarejoe.com/time-zone-converter/#dataset',
  url:'https://softwarejoe.com/time-zone-converter/#year',
  name:'2027 working hours overlap across 16 cities',
  description:'Total shared minutes, weekday counts and half-hour meeting starts across 240 ordered city pairs. Both offices work 09:00 to 17:00 Monday through Friday including holidays.',
  measurementTechnique:'Intersection of local office intervals in UTC for each of 261 source weekdays using IANA 2026f.',
  creator:joe,
  publisher:business,
  datePublished:'2026-12-14',temporalCoverage:'2027-01-01/2027-12-31',
  distribution:{'@type':'DataDownload',encodingFormat:'text/csv',contentUrl:'https://softwarejoe.com/office-overlap-2027.csv'}
};
export const weekdays = {
  '@context':'https://schema.org','@type':'Dataset','@id':'https://softwarejoe.com/business-days-calculator/#dataset',
  url:'https://softwarejoe.com/business-days-calculator/#study',
  name:'Weekdays per year across a 400-year calendar cycle',
  description:'Annual Monday through Friday counts and hours at eight hours per weekday for 2000 through 2399. Holidays and time off are included in the weekday counts.',
  measurementTechnique:'Enumeration of every date in one Gregorian calendar cycle using Python datetime.',
  creator:joe,
  publisher:business,
  datePublished:'2026-12-13',
  distribution:{'@type':'DataDownload',encodingFormat:'text/csv',contentUrl:'https://softwarejoe.com/weekday-counts.csv'}
};
export const rounding = {
  '@context':'https://schema.org','@type':'Dataset','@id':'https://softwarejoe.com/time-to-decimal/#dataset',
  url:'https://softwarejoe.com/time-to-decimal/#experiment',
  name:'Time card rounding across five shifts',
  description:'Counts of possible shifts where adding rounded decimal hours gives a lower, equal or higher result than converting the total minutes once. Each shift runs from 8 hours to 8 hours and 59 minutes in whole-minute steps.',
  measurementTechnique:'Exact counts of ordered sequences grouped by total minutes and summed hundredths of an hour.',
  creator:joe,
  publisher:business,
  datePublished:'2026-12-13',
  distribution:{'@type':'DataDownload',encodingFormat:'text/csv',contentUrl:'https://softwarejoe.com/time-rounding.csv'}
};
export const studies = [
  {
    slug:'ai-usage-statistics',id:'usage',heading:'AI usage statistics for US businesses in 2026',
    source:'Census Bureau · Business Trends and Outlook Survey · December 3, 2026',
    original:'https://www.census.gov/hfp/btos/data_downloads',
    finding:'21 of 21',sub:'Size and period comparisons with a higher estimate for employee use',
    description:'Compare business use of AI with employee use of generative AI across three survey periods by size, state and sector.',
    caveat:'Both estimates count employers. The difference cannot tell you how many people used an unapproved tool.',
    csv:'ai-usage-2026.csv',code:'ai-usage-2026.py.txt',period:'2026-10-05/2026-11-15',published:'2026-12-14'
  },
  {
    slug:'small-business-statistics',id:'firms',heading:'US small business statistics by state and industry',
    source:'Census Bureau · 2022 Statistics of U.S. Businesses',
    original:'https://www.census.gov/data/datasets/2022/econ/susb/2022-susb.html',
    finding:'86,320',sub:'Extra firm counts when adding the states and DC',
    description:'Compare employer firms and establishments across the US, 50 states and DC. Choose an industry and enterprise size to see the difference.',
    caveat:'A firm can appear in several states. Use the national row for a national count. The table excludes nonemployer businesses.',
    csv:'employer-counts-2022.csv',code:'employer-counts.py.txt',period:'2022',published:'2026-12-14'
  },
  {
    slug:'how-many-hours-in-a-month',id:'months',heading:'Weekdays and work hours across 4,800 months',
    source:'Software Joe · Gregorian calendar · December 14, 2026',original:'https://aa.usno.navy.mil/faq/leap_years',
    finding:'1,715 of 4,800',sub:'Months with exactly 22 weekdays',
    description:'Count Monday through Friday in each calendar month from 2000 through 2399. Compare calendar hours with eight-hour weekdays.',
    caveat:'The counts include holidays and assume 24 hours per calendar day. Actual shifts vary by workplace.',
    csv:'monthly-hours.csv',code:'monthly-hours.py.txt',period:'2000-01-01/2399-12-31',
    published:'2026-12-14',fragment:'#calendar-study'
  },
  {
    slug:'what-is-a-token-in-ai',id:'formats',heading:'CSV vs JSON token counts',
    source:'Software Joe · tiktoken 0.14.0 · December 13, 2026',original:'https://github.com/openai/tiktoken',
    finding:'115 vs 263',sub:'Tokens in ten calendar rows as CSV vs compact JSON objects with o200k_base',
    description:'Compare three four-column tables at ten sizes in four formats. Inspect each input and check 240 counts with two encodings.',
    caveat:'The counts measure text length. They cannot establish answer quality or total request cost.',
    csv:'token-formats.csv',code:'token-format-study.py.txt',period:'2026-12-13',
    published:'2026-12-13',fragment:'#format-study'
  },
  {
    slug:'custom-software-for-startups',id:'pickups',heading:'Split pickup confirmations across two shops',
    source:'Software Joe · Python and SQLite · December 13, 2026',original:'/startup-mvp-kit.zip',
    finding:'522 of 1,364',sub:'Sequences with a wrong decision when counting rows',
    description:'Try the same order number at two shops. Compare confirmation decisions for every sequence of up to five reports drawn from four fictional updates.',
    caveat:'These are simulated decisions with fixed pickup lists. The test excludes delivery, concurrent updates and cancellations.',
    csv:'pickup-tests.csv',code:'pickup-tests.py.txt',period:'2026-12-13',
    published:'2026-12-13',fragment:'#pickup-lab'
  },
  {
    slug:'how-much-does-custom-software-cost',id:'rates',heading:'Software developer hourly rates on federal contracts',
    source:'US General Services Administration · CALC+ · December 13, 2026',original:'https://api.gsa.gov/acquisition/calc/v3/api/ceilingrates/?search=labor_category:Software+Developer&export=y',
    finding:'$125.97',sub:'Median hourly ceiling across 222 listings',
    description:'See the price distribution for the exact title “Software Developer” and try three hourly rates on the same build. Compare the median listing with the median across 194 contracts.',
    caveat:'These are federal contract ceilings. Actual purchases and private quotes may differ.',
    csv:'developer-rates.csv',code:'developer-rates.py.txt',period:'2026-12-13',
    published:'2026-12-13',fragment:'#developer-rates'
  },
  {
    slug:'ai-voice-agent-testing',id:'voice',heading:'AI voice agent testing with overlapping speech',
    source:'Software Joe · 72 synthetic audio trials',original:'https://huggingface.co/Systran/faster-whisper-base.en',
    finding:'13 of 24',sub:'Overlapping clips where the proposed appointment stayed at the original time',
    description:'Compare transcripts for 12 scheduling corrections with two synthetic voices, background noise and an overlapping reply.',
    caveat:'One speech recognizer and one time extraction rule. No calls to a commercial receptionist.',
    csv:'voice-test.csv',code:'voice-test.py.txt',period:'2026-12-12'
  },
  {
    slug:'invoice-ocr-accuracy',id:'document',heading:'Invoice OCR accuracy on corrected forms',
    source:'Software Joe · 48 synthetic forms',original:'https://pypi.org/project/rapidocr-onnxruntime/1.2.3/',
    finding:'2 of 12',sub:'Forms with a crossed-out quantity where all three fields matched',
    description:'See the images, expected values and OCR readings for six fictional invoices and six purchase orders in four conditions.',
    caveat:'One fixed layout and programmatically drawn digits. The results cannot measure real handwriting accuracy.',
    csv:'document-test.csv',code:'document-test.py.txt',period:'2026-12-12'
  },
  {
    slug:'webhook-retries',id:'webhook',heading:'Webhook retries and out-of-order updates',
    source:'Software Joe · 48 local SQLite replays',original:'https://www.sqlite.org/lang_upsert.html',
    finding:'46 of 48',sub:'Delivery sequences that ended correctly when the newest order version won',
    description:'Replay a creation, quantity change and cancellation across duplicate, late and missing deliveries. Compare four ways of updating one record.',
    caveat:'Each event contains a complete order snapshot. The test measures final state and writes, with no live services or external actions.',
    csv:'webhook-test.csv',code:'webhook-test.py.txt',period:'2026-12-12'
  },
  {
    slug:'ventura-county-technology-report', id:'ventura', heading:'Ventura County technology report',
    source:'Bureau of Labor Statistics · 2022–2025 QCEW', original:'https://www.bls.gov/cew/additional-resources/open-data/',
    finding:'+173 jobs', sub:'Change in annual average private payroll jobs in computer systems design and related services',
    description:'Follow four years of Ventura County employment and establishment counts. Compare local computer services with California and the U.S., then examine four local subindustries.',
    caveat:'This measures an industry. It includes nontechnical staff at these firms and misses technology roles in other industries.',
    csv:'ventura-tech.csv', code:'research-2026.py.txt', period:'2022/2025'
  },
  {
    slug:'ai-adoption-barriers', id:'barriers', heading:'Barriers to AI adoption by business size',
    source:'Census Bureau · 2026 AI supplement', original:census,
    finding:'63.3%', sub:'Cited a lack of fit among the smallest employers with no plans to use AI',
    description:'Compare eleven reasons employers gave for having no plans to use AI over the next six months. View each of seven employee groups with standard errors.',
    caveat:'The survey allowed multiple answers. These percentages describe only businesses that reported no plans to use AI.',
    csv:'ai-adoption-barriers.csv', code:'research-2026.py.txt', period:'2025-11-17/2026-02-08'
  },
  {
    slug:'cost-of-manual-data-entry', id:'admin', heading:'The cost of manual data entry',
    source:'Bureau of Labor Statistics · May 2025 OEWS', original:'https://www.bls.gov/news.release/archives/ocwage_05152026.htm',
    finding:'16 h 40 min', sub:'Time released by cutting one minute from each of 1,000 entries',
    description:'Try ten national median wage benchmarks and five review-time scenarios. Enter your own volume, minutes and wage to see the labor value of a process change.',
    caveat:'The wage estimates are observed. The time scenarios are illustrative. A reduction in effort may leave payroll unchanged.',
    csv:'admin-time-cost.csv', code:'research-2026.py.txt', period:'2025-05'
  },
  {
    slug:'ai-adoption-business-tasks', id:'industry', heading:'AI adoption by industry',
    source:'Census Bureau · 2026 AI supplement', original:census,
    finding:'14.3% vs. 7.6%', sub:'Sales and marketing vs. customer service',
    description:'Compare employer use of AI in two business functions across 19 sectors and seven size groups. Download a chart for each group with standard errors and survey dates.',
    caveat:'The same employer could use AI for both functions. The size groups and sectors are separate breakdowns.',
    csv:'ai-adoption-by-industry.csv', code:'ai-adoption-analysis.py.txt', period:'2025-11-17/2026-02-08'
  },
  {
    slug:'plumbing-hvac-employment', id:'trades', heading:'Plumbing and HVAC employment by state',
    source:'Bureau of Labor Statistics · 2025 QCEW', original:'https://www.bls.gov/cew/additional-resources/open-data/',
    finding:'21 of 50 states', sub:'States that shared the national July peak',
    description:'Explore 12 monthly payroll counts for each state, DC, the U.S. and Ventura County. Compare the high and low months for private plumbing and HVAC contractors.',
    caveat:'Both trades are grouped together. Payroll jobs tell us little about when callers need help.',
    csv:'plumbing-hvac-employment-2025.csv', code:'plumbing-hvac-analysis.py.txt', period:'2025-01/2025-12'
  },
  {
    slug:'how-to-use-ai-in-your-business', id:'tasks', heading:'Generative AI tasks by team size',
    source:'Census Bureau · 2026 AI supplement', original:census,
    finding:'83.6%', sub:'Writing or editing among the smallest teams using generative AI',
    description:'Compare ten reported tasks across five employer size groups. Among firms with one to four employees reporting generative AI use, 83.6% reported writing or editing.',
    caveat:'The task shares cover only employers reporting employee use of generative AI. Firms could select several tasks.',
    fragment:'#ai-by-size',csv:'ai-tasks-by-team-size.csv', code:'ai-tasks-analysis.py.txt', period:'2025-11-17/2026-02-08'
  }
];
export function dataRecord(study: typeof studies[number]) {
  const site = 'https://softwarejoe.com';
  const url = site + '/blog/' + study.slug + '/';
  return {
    '@context':'https://schema.org','@type':'Dataset','@id':url+'#dataset',url,
    name:study.heading, description:study.description+' '+study.caveat,
    creator:joe,
    publisher:business,
    datePublished:study.published ?? '2026-12-12',temporalCoverage:study.period,
    ...(['voice','document','webhook','pickups','formats','months'].includes(study.id) ? {measurementTechnique:study.source} : {isBasedOn:study.original}), citation:study.source,
    ...(study.id==='usage'?{hasPart:{
      '@type':'Dataset',name:'AI use by industry and employer size',url:url+'#by-industry-and-size',
      description:'Three two-week comparisons for each of 19 sectors and seven employee groups, including standard errors and withheld results.',
      creator:joe,publisher:business,isBasedOn:study.original,temporalCoverage:study.period,
      distribution:{'@type':'DataDownload',encodingFormat:'text/csv',contentUrl:site+'/ai-industry-size.csv'}
    }}:{}),
    distribution:{'@type':'DataDownload',encodingFormat:'text/csv',contentUrl:site+'/'+study.csv}
  };
}

export const regionalCounties=['Ventura','Santa Barbara','San Luis Obispo'];
const countyOrigin='https://softwarejoe.com';
const regionalUrl=countyOrigin+'/blog/ventura-county-technology-report/#three-counties';
const regionalTitle='Computer services jobs in Ventura, Santa Barbara and San Luis Obispo counties';
export const regionalJobs={
  '@context':'https://schema.org','@type':'Dataset','@id':regionalUrl+'-data',url:regionalUrl,name:regionalTitle,
  description:'Monthly private payroll jobs in computer systems design and related services across three California counties. Includes the four subindustries for April through June in both years. Suppressed values are blank.',
  creator:joe,publisher:business,datePublished:'2026-12-16',temporalCoverage:'2025-04/2026-06',
  spatialCoverage:regionalCounties.map(name=>({'@type':'Place',name:name+' County, California'})),
  isBasedOn:'https://www.bls.gov/cew/additional-resources/open-data/csv-data-slices.htm',
  distribution:{'@type':'DataDownload',encodingFormat:'text/csv',contentUrl:countyOrigin+'/tri-county.csv'}
};
