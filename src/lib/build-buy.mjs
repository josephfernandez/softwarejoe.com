export const examples=[
  {name:'Buy', setup:600, fees:250, hours:6},
  {name:'Connect', setup:3000, fees:300, hours:2},
  {name:'Build', setup:12000, fees:100, hours:1}
];

// Monthly labor is rounded once to cents. Work in cents from there.
export function compare(options, hourly, months) {
  const cents=n=>Math.round(n*100);
  const rows=options.map(o=>({
    name:o.name,setup:cents(o.setup),
    monthly:cents(o.fees)+Math.round(cents(o.hours)*cents(hourly)/100)
  }));
  function at(m){
    const totals=rows.map(r=>r.setup+r.monthly*m);
    const [first,second]=[...totals].sort((a,b)=>a-b);
    const winners=rows.filter((r,i)=>totals[i]===first).map(r=>r.name);
    return {totals,label:winners.join(' + '),tie:winners.length>1,gap:second-first};
  }
  const spans=[];
  for(let m=1;m<=60;m++){
    const {label,tie}=at(m);
    const last=spans.at(-1);
    if(last?.label===label)last.end=m;
    else spans.push({label,tie,start:m,end:m});
  }
  return {...at(months),rows,spans};
}
