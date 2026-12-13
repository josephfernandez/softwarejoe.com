const census = 'https://www.census.gov/hfp/btos/downloads/AI_Supplement_Table_2026.xlsx';
export const studies = [
  {
    slug:'ai-adoption-business-tasks', id:'industry', heading:'AI adoption by industry',
    source:'Census Bureau · 2026 AI supplement', original:census,
    finding:'14.3% vs. 7.6%', sub:'Sales and marketing vs. customer service',
    description:'Compare employer use of AI in two business functions across 19 sectors and seven size groups. The tables include standard errors and a check for overlapping ranges.',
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
    csv:'ai-tasks-by-team-size.csv', code:'ai-tasks-analysis.py.txt', period:'2025-11-17/2026-02-08'
  }
];
export function dataRecord(study: typeof studies[number]) {
  const site = 'https://softwarejoe.com';
  const url = site + '/blog/' + study.slug + '/';
  return {
    '@context':'https://schema.org','@type':'Dataset','@id':url+'#dataset',url,
    name:study.heading, description:study.description+' '+study.caveat,
    creator:{'@type':'Person','@id':site+'/about/#joe',name:'Joe Fernandez',url:site+'/about/'},
    publisher:{'@type':'Organization','@id':site+'/#business',name:'Software Joe'},
    datePublished:'2026-12-12',temporalCoverage:study.period,
    isBasedOn:study.original, citation:study.source,
    distribution:{'@type':'DataDownload',encodingFormat:'text/csv',contentUrl:site+'/'+study.csv}
  };
}
