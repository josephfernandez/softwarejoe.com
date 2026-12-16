// Move straight to the destination month once, then count whole UTC dates.
// The original day matters for a series that crosses a short month.
const iso=t=>new Date(t).toISOString().slice(0,10);
const day=86400000;
const valid=s=>/^\d{4}-\d\d-\d\d$/.test(s)&&s>='1900-01-01'&&s<='2200-12-31'&&Number.isFinite(Date.parse(s))&&iso(Date.parse(s))===s;
export function shiftDate(start,direction,years,months,weeks,days){
  if(!valid(start))return {error:'Choose a start date from 1900 through 2200.'};
  const values=[years,months,weeks,days];
  if(!['add','subtract'].includes(direction)||values.some(v=>!/^\d{1,6}$/.test(v)))
    return {error:'Enter a whole number in each box. Use 0 for unused units.'};
  const sign=direction==='add'?1:-1;
  const span=sign*(12*Number(years)+Number(months));
  const extra=sign*(7*Number(weeks)+Number(days));
  if(Math.abs(span)>3611||Math.abs(extra)>110000)return {error:'The result falls outside 1900–2200.'};
  const [y,m,d]=start.split('-').map(Number);
  const last=new Date(Date.UTC(y,m+span,0)).getUTCDate();
  const t=Date.UTC(y,m+span-1,Math.min(d,last));
  const end=iso(t+extra*day);
  if(!valid(end))return {error:'The result falls outside 1900–2200.'};
  return {start,end,span,extra,anchor:iso(t),clamped:d>last,elapsed:Math.abs((Date.parse(end)-Date.parse(start))/day)};
}

export function nextDates(first){
  if(!first.span||first.extra)return [];
  const {start,span}=first,dir=span>0?'add':'subtract';
  const shift=(date,n)=>shiftDate(date,dir,0,Math.abs(span)*n,0,0).end;
  const rows=[];
  let previous=start;
  for(let i=1;i<=3;i++){
    const fixed=shift(start,i);
    previous=shift(previous,1);
    if(!fixed||!previous)break;
    rows.push([fixed,previous]);
  }
  return rows;
}
