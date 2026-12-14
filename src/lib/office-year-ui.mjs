import {included,city,locations,officeYear,describeDay,hours,csvText} from './office-year.mjs';

const el=id=>document.getElementById('year-'+id);
const from=el('from'),to=el('to'),date=el('date'),start=el('start');
const slug=zone=>zone.split('/')[1].toLowerCase();
const events=new Set();
function track(name){
  if(events.has(name))return;
  events.add(name);
  window.gtag?.('event','zone_year_'+name);
}

let report;
function readDay(){
  const day=describeDay(report,date.value);
  el('times').textContent=day.info;
  start.hidden=!day.href;
  if(day.href)start.href=day.href;
  else start.removeAttribute('href');
  el('message').textContent='';
  el('manual').hidden=true;
  el('copy').disabled=!included(date.value);
}
function render(){
  report=officeYear(from.value,to.value);
  el('total').textContent=report.heading;
  el('advice').textContent=report.advice;
  el('city').textContent=city(from.value);
  el('bars').replaceChildren(...report.counts.map(([minutes,n])=>{
    const item=document.createElement('li');
    const label=document.createElement('strong'),meter=document.createElement('i'),count=document.createElement('span');
    label.textContent=hours(minutes);
    meter.setAttribute('aria-hidden','true');
    meter.style.setProperty('--share',100*n/report.days.length+'%');
    count.textContent=n+' weekday'+(n===1?'':'s');
    item.append(label,meter,count);
    return item;
  }));
  readDay();
}
for(const input of [from,to])input.onchange=()=>{
  if(from.value===to.value){
    if(input===from)to.value=report.from;
    else from.value=report.to;
  }
  render();
  track('compare');
};
date.oninput=()=>{readDay();track('date')};
el('example').onclick=()=>{
  from.value='America/Los_Angeles';
  to.value='Pacific/Auckland';
  date.value='2027-03-15';
  render();
  track('compare');
  document.getElementById('year').scrollIntoView();
  from.focus({preventScroll:true});
};
start.onclick=()=>{
  track('open');
  setTimeout(()=>{
    document.getElementById('converter').scrollIntoView({block:'start'});
    document.getElementById('date').focus({preventScroll:true});
  },0);
};
el('file').onclick=()=>{
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csvText(report)],{type:'text/csv;charset=utf-8'}));
  a.download=slug(from.value)+'-'+slug(to.value)+'-2027.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  track('csv');
};
function share(){
  return 'https://softwarejoe.com/time-zone-converter/?offices='+[slug(from.value),slug(to.value),date.value].join(',')+'#year';
}
el('copy').onclick=async()=>{
  const url=share();
  try{
    await navigator.clipboard.writeText(url);
    if(share()===url)el('message').textContent='Link copied.';
    track('copy');
  }catch{
    if(share()!==url)return;
    const field=el('manual');
    field.hidden=false;
    field.value=url;
    field.select();
    el('message').textContent='Use Copy on your device.';
  }
};

const params=new URLSearchParams(location.search);
const [a,b,day]=params.get('offices')?.split(',')||[];
const find=key=>locations.find(zone=>slug(zone)===key);
if(find(a)&&find(b)&&a!==b&&included(day)){
  date.value=day;
  if(date.value){
    from.value=find(a);
    to.value=find(b);
  }else date.value='2027-03-15';
}
render();
for(const node of document.querySelectorAll('#year .pick,#year .actions,#year-example,#single-day label'))node.hidden=false;
