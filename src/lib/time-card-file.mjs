import {clock, decimal, timesheet} from './time.mjs';

const daily='Date,Start,End,Ends next day,Unpaid break minutes,Worked minutes,Hours:minutes,Decimal hours';
const withLunch='Date,Start,End,Ends next day,Other unpaid minutes,Worked minutes,Hours:minutes,Decimal hours,Lunch out,Lunch in,Lunch minutes,Total unpaid minutes';
const totals='Period,Minutes,Decimal hours,Overtime minutes';
const pay='Hourly USD,Weekly threshold hours,Multiplier,Estimated pay USD';
export const maxBytes=16384;
export const invalidFile='Choose a weekly or biweekly CSV downloaded from this calculator.';
const dateAt=(start,index)=>new Date(Date.parse(start+'T00:00:00Z')+index*86400000).toISOString().slice(0,10);
export const validStart=start=>/^\d{4}-\d\d-\d\d$/.test(start)&&start>='1900-01-01'&&start<='9998-12-31'&&
  Number.isFinite(Date.parse(start+'T00:00:00Z'))&&dateAt(start,0)===start;

export function nextPeriod(start,n) {
  if(!validStart(start)||![7,14].includes(n))return null;
  const next=dateAt(start,n);
  return validStart(next)?next:null;
}

export function exportCard(start,rows,limits){
  const sheet=timesheet(rows,...limits);
  if(!validStart(start)||![7,14].includes(rows.length)||sheet.error||!sheet.minutes)return null;
  const punches=rows.some(r=>r.length===5);
  const lines=[punches?withLunch:daily];
  sheet.days.forEach((d,i)=>{
    const [a,b,rest,out,back]=rows[i];
    const row=[dateAt(start,i),a,b,d.overnight?'Yes':'No',Number(rest),d.minutes,clock(d.minutes),decimal(d.minutes)];
    if(punches)row.push(out,back,d.lunch||0,Number(rest)+(d.lunch||0));
    lines.push(row.join(','));
  });
  lines.push('',totals);
  sheet.weeks.forEach((w,i)=>lines.push(['Week '+(i+1),w.minutes,decimal(w.minutes),w.extra].join(',')));
  lines.push(['Total',sheet.minutes,decimal(sheet.minutes),sheet.extra].join(','));
  // Keep the weekly settings even when the card has no hourly rate.
  lines.push('',pay,[...limits,sheet.cents===null?'':(sheet.cents/100).toFixed(2)].join(','));
  return lines.join('\r\n');
}

// Only accept our own simple, unquoted CSV format. Never import calculated fields.
export function importCard(text) {
  const invalid={error:invalidFile};
  if(typeof text!=='string'||text.length>maxBytes)return invalid;
  const lines=text.replace(/^\uFEFF/,'').replace(/[\r\n]+$/,'').split(/\r?\n/);
  const punches=lines[0]===withLunch;
  if(!punches&&lines[0]!==daily)return invalid;
  const n=lines.indexOf(totals)-2;
  if(![7,14].includes(n)||lines[n+1]!=='')return invalid;
  const start=lines[1].split(',')[0];
  if(!validStart(start))return {error:'Check the first date in your CSV.'};
  const rows=[];
  for(let i=0;i<n;i++){
    const cols=lines[i+1].split(',');
    if(cols.length!==(punches?12:8)||cols[0]!==dateAt(start,i))return {error:'Check the columns and consecutive dates in your CSV.'};
    const [date,a,b,,rest]=cols;
    if(!/^\d{0,4}$/.test(rest))return invalid;
    const row=[a,b,rest==='0'?'':rest];
    if(punches)row.push(cols[8],cols[9]);
    rows.push(row);
  }
  const end=n+3+n/7;
  if(!lines[end]?.startsWith('Total,')||!lines[n+3]?.startsWith('Week 1,')||
    (n===14&&!lines[n+4]?.startsWith('Week 2,')))return invalid;
  // Earlier exports without pay omitted the entire settings block.
  const legacy=lines.length===end+1;
  let limits=['','40','1.5'];
  if(!legacy){
    if(lines.length!==end+4||lines[end+1]!==''||lines[end+2]!==pay)return invalid;
    const values=lines[end+3].split(',');
    if(values.length!==4)return invalid;
    limits=values.slice(0,3);
  }
  const result=timesheet(rows,...limits);
  if(result.error||!result.minutes)return {error:result.error||'This file has no hours to reopen.'};
  return {start,rows,limits,legacy};
}
