import {readFileSync} from 'node:fs';

// Federal Reserve Banks, 2026 Report on Microbusinesses, printed page 14.
// Response counts belong to separate questions. Never derive one from the other.
export const firms=readFileSync('public/microbusiness-ai.csv','utf8').trim().split(/\r?\n/).slice(1).map(line=>{
  const [employees,contractors,use,askedUse,core,askedCore]=line.split(',');
  const label=employees==='0'?'No employees, '+(contractors==='Yes'?'with':'no')+' contractors':employees.replace(' to ','–')+' employees';
  return {label,use:Number(use),askedUse:Number(askedUse),core:Number(core),askedCore:Number(askedCore)};
});
export const report='https://www.fedsmallbusiness.org/-/media/project/clevelandfedtenant/fsbsite/reports/2026/2026-microbusinesses-report/2026-report-on-microbusinesses.pdf#page=21';
