// Use civil dates throughout. No clock changes or fractions of a day.
const day=86400000;
const iso=t=>new Date(t).toISOString().slice(0,10);
const from=(year,month,date)=>Date.UTC(year,month-1,date);
const parts=s=>s.split('-').map(Number);
function checked(s){
  if(!/^\d{4}-\d{2}-\d{2}$/.test(s)||s<'1900-01-01'||s>'2200-12-31')return null;
  const t=from(...parts(s));
  return Number.isFinite(t)&&iso(t)===s?t:null;
}
function anniversary(year,month,date,march){
  const t=from(year,month,date);
  return month===2 && date===29 && !march && new Date(t).getUTCMonth()===2?t-day:t;
}
function breakdown(birth,ref,march) {
  const [y,m,d]=parts(birth);
  let years=new Date(ref).getUTCFullYear()-y;
  if(anniversary(y+years,m,d,march)>ref)years--;
  const start=anniversary(y+years,m,d,march);
  let months=0,anchor=start;
  for(let i=1;i<=11;i++){
    const last=new Date(from(y+years,m+i+1,0)).getUTCDate();
    const next=from(y+years,m+i,Math.min(d,last));
    if(next>ref)break;
    months=i;
    anchor=next;
  }
  return {years,months,days:(ref-anchor)/day};
}

export function birthday({month,date,year='',asOf,march=false}){
  const ref=checked(asOf);
  if(ref===null)return {error:'Choose a calculation date from 1900 through 2200.'};
  if(!month||!date)return {error:'Choose a month and day.'};
  const md=String(month).padStart(2,'0')+'-'+String(date).padStart(2,'0');
  if(checked('2000-'+md)===null)return {error:'That day doesn’t occur in this month.'};
  const y=new Date(ref).getUTCFullYear();
  let next=anniversary(y,+month,+date,march);
  if(next<ref)next=anniversary(y+1,+month,+date,march);
  const result={next:iso(next),until:(next-ref)/day};
  if(year==='')return result;
  if(!/^\d{4}$/.test(year)||+year<1900||+year>2200)
    return {error:'Use a four-digit birth year from 1900 through 2200 or leave it blank.'};
  const birth=year+'-'+md;
  const born=checked(birth);
  if(born===null)return {error:'February 29 needs a leap year. Check the year or leave it blank.'};
  if(born>ref)return {error:'Choose a birth date on or before the calculation date.'};
  const alive=(ref-born)/day;
  const milestone=Math.max(1000,Math.ceil(alive/1000)*1000);
  return {...result,alive,age:breakdown(birth,ref,march),milestone,
    milestoneDate:iso(born+milestone*day),tenThousand:iso(born+10000*day)};
}
