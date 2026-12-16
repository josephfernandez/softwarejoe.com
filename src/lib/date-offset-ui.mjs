import {terms} from './invoice-dates.mjs';
import {betweenDates} from './date-range.mjs';
import {setupRange} from './date-range-ui.mjs';
import {compareDates,deviceDate,dateFile} from './date-offset.mjs';

import {dateLinks,readPlan,readRace} from './date-links.mjs';
const byId=id=>document.getElementById(id);
const start=byId('start'),offset=byId('offset'),federal=byId('federal');
const presets=Array.from(document.querySelectorAll('[data-quick-days]'));
const table=Array.from(document.querySelectorAll('[data-span]'));
const dateFormat=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const weekday=new Intl.DateTimeFormat('en-US',{weekday:'long',timeZone:'UTC'});
const format=(date,fmt=dateFormat)=>date?fmt.format(new Date(date+'T00:00:00Z')):'—';
const track=name=>window.gtag?.('event','date_'+name);
const fullDate=new Intl.DateTimeFormat('en-US',{dateStyle:'full',timeZone:'UTC'});
const intro=byId('date-intro'),answer=byId('date-answer'),race=byId('race'),rematch=byId('rematch');
const title=byId('date-title'),defaultTitle=title.textContent;
const deliveries=document.querySelectorAll('[data-delivery]');
const span=byId('see-span');
const campaign=new URLSearchParams(location.search).get('utm_campaign');
let racing=false, businessFirst=false;
let automatic=true, displayedDay;
let used=false;

function updateTitle(){
  title.textContent=!byId('period-panel').hidden?'Date calculator':race.hidden||byId('offset-view').hidden?defaultTitle:'Bill’s shipping race';
}
function lead(result){
  const {start,days,date}=result;
  const count=Math.abs(days),relative=start===deviceDate();
  const delivery=racing&&(days===30||days===20)&&compareDates(start,20,federal.checked).business;
  const free=delivery&&compareDates(start,30).date;
  race.hidden=!free;
  updateTitle();
  intro.hidden=!!date;
  answer.hidden=!date||!!free;
  if(free){
    const gap=(Date.parse(delivery)-Date.parse(free))/86400000;
    const margin=Math.abs(gap);
    byId('winner').textContent=gap===0?'Both boxes arrive together.':
      (gap>0?'Free shipping':'The $12 box')+' wins by '+margin+' day'+(margin===1?'':'s')+'.';
    for(const option of deliveries){
      const n=Number(option.dataset.delivery);
      option.setAttribute('aria-pressed',String(n===days));
      option.firstElementChild.textContent=format(n===30?free:delivery);
    }
    rematch.textContent=start==='2026-12-18'?'Try March 1, 2027':'Replay December 18, 2026';
  }else if(date){
    const origin=relative?'today':format(start);
    const direction=days<0?' before ':relative?' from ':' after ';
    const verb=relative&&days<0?' was':' is';
    const finish=businessFirst?result.business:date;
    answer.firstElementChild.textContent=count+(businessFirst?' business':'')+' day'+(count===1?'':'s')+direction+origin+(finish?verb:'');
    const rule=federal.checked?'Mon–Fri, excluding observed US federal holidays.':'Mon–Fri, including holidays.';
    answer.lastElementChild.textContent=finish?format(finish,fullDate)+'.':'Check holiday settings below.';
    const note=byId('date-rule');
    note.hidden=!businessFirst||!finish;
    note.textContent=rule;
  }
  if(!date||free)byId('date-rule').hidden=true;
  span.hidden=true;
  if(days>0&&days<=93){
    const period=betweenDates(start,date,false,federal.checked);
    if(period.business!==null){
      const n=period.business;
      span.textContent='See '+n+(federal.checked?' business day':' weekday')+(n===1?'':'s')+' in '+count+' calendar day'+(count===1?'':'s');
      span.hidden=false;
    }
  }
}

function show(){
  const result=compareDates(start.value,offset.value,federal.checked);
  for(const button of presets)button.setAttribute('aria-pressed',String(result.days===Number(button.dataset.quickDays)));
  byId('error').textContent=result.error||'';
  byId('outputs').hidden=!!result.error;
  byId('sharing').hidden=!!result.error;
  byId('share-error').hidden=!result.error;
  byId('copy-status').textContent='';
  byId('race-status').textContent='';
  lead(result);
  // Share a fixed finish date without carrying over the start date or work schedule.
  const today=deviceDate();
  displayedDay=today;
  let available=false;
  for(const [kind,target] of [['calendar',result.date],['business',result.business]]){
    const link=byId(kind+'-until');
    link.hidden=!target||target<=today||(kind==='business'&&target===result.date);
    link.removeAttribute('href');
    if(link.hidden)continue;
    const same=result.date===result.business;
    link.dataset.count=same?'both':kind;
    const label=same?'Both counts':kind==='calendar'?'Calendar':'Business';
    link.textContent=label+' · '+format(target)+' →';
    link.href='/days-until-calculator/#until='+target;
    available=true;
  }
  byId('countdowns').hidden=!available;
  if(result.error)return;
  const links=dateLinks(start.value,result.days,federal.checked);
  byId('plan-url').value=race.hidden?links.link+(businessFirst?',business':''):links.link.replace('#plan=','#race=');
  byId('snippet').value=links.code;
  byId('preview').href=links.preview;
  byId('embed-choice').textContent='Starts at '+result.days+' day'+(Math.abs(result.days)===1?'':'s')+
    (federal.checked?' with observed US holidays excluded from business days (2026–2028).':'. Business days count Monday through Friday.');
  const {date,business,days,weekends,holidays=[]}=result;
  const count=Math.abs(days),sign=Math.sign(days);
  for(const [key,value] of [['calendar',date],['business',business]]){
    byId(key+'-label').textContent=count+' '+key+' day'+(count===1?'':'s');
    byId(key+'-date').textContent=format(value);
    byId(key+'-day').textContent=value?format(value,weekday):'Check settings';
  }
  document.querySelector('[data-save="business"]').disabled=!business;
  byId('notice').textContent=result.warning||'';
  const skip=business?' Skipped '+weekends+' weekend day'+(weekends===1?'':'s')+
    (holidays.length?' and '+holidays.length+' holiday'+(holidays.length===1?'':'s'):'')+' for the business date.':'';
  byId('count').textContent='Counting '+(sign>0?'forward':'back')+' from '+format(start.value)+', excluding the start date.'+skip;
  byId('holidays').hidden=!holidays.length;
  byId('holidays').querySelector('ul').replaceChildren(...holidays.map(row=>{
    const li=document.createElement('li');
    li.textContent=format(row.date)+' · '+row.status;
    return li;
  }));
  const when=start.value===deviceDate()?'today':format(start.value);
  byId('other-dates').textContent='More dates '+(sign>0?'from ':'before ')+when;
  let missing=false;
  for(const button of table){
    const n=sign*Number(button.dataset.span);
    const pair=compareDates(start.value,n,federal.checked);
    const cells=button.closest('tr').cells;
    cells[1].textContent=format(pair.date);
    cells[2].textContent=format(pair.business);
    if(!pair.business)missing=true;
    button.textContent=String(n);
    button.setAttribute('aria-pressed',String(n===days));
  }
  byId('table-note').hidden=!missing;
  const invoice=byId('invoice-date');
  invoice.hidden=!terms.includes(days);
  if(!invoice.hidden){
    invoice.href='/invoice-generator/#net='+start.value+','+days;
    invoice.textContent='Use '+format(date)+' as a Net '+days+' invoice due date →';
  }
  byId('custom').href='/business-days-calculator/#count='+[start.value,days,Number(federal.checked)].join(',');
  return result;
}

for(const kind of ['calendar','business']){
  const link=byId(kind+'-until');
  link.onclick=()=>track('countdown_'+link.dataset.count);
}
function change(){
  if(show()&&!used){used=true;track('used')}
}
function rollover(){
  const current=deviceDate();
  if(displayedDay!==current){
    if(automatic)start.value=current;
    show();
  }
}
start.oninput=()=>{automatic=false;change()};
offset.oninput=federal.onchange=change;
byId('today').onclick=()=>{
  automatic=true;
  start.value=deviceDate();
  change();
};
for(const button of presets){
  button.onclick=()=>{
    offset.value=button.dataset.quickDays;
    change();
    track('preset');
  };
}
for(const button of table){
  button.onclick=()=>{
    offset.value=button.textContent;
    change();
    offset.focus({preventScroll:true});
    byId('review').scrollIntoView({block:'start'});
    track('preset');
  };
}
for(const button of document.querySelectorAll('[data-save]')){
  button.onclick=()=>{
    rollover();
    const result=show();
    const kind=button.dataset.save;
    if(!result||(!result.business&&kind==='business'))return;
    const blob=new Blob([dateFile(result,kind)],{type:'text/calendar;charset=utf-8'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download=kind+'-'+(kind==='calendar'?result.date:result.business)+'.ics';
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
    track('save_'+kind);
  };
}
function loadPlan(){
  const hash=location.hash;
  const today=deviceDate();
  const shared=readRace(hash);
  racing=!!shared||hash==='#delivery'||(['bill_parcel','bill_rush'].includes(campaign)&&/^#plan=2026-12-18,(20|30),1$/.test(hash));
  const priority=/^#(?:days|plan)=/.test(hash)&&hash.endsWith(',business');
  const source=priority?hash.slice(0,-',business'.length):hash;
  const plan=shared||readPlan(hash==='#delivery'?'#plan=2026-12-18,30,1':source,today);
  if(plan||hash.startsWith('#race=')||hash==='#review'||!hash||hash.startsWith('#plan=')||hash.startsWith('#days=')){
    businessFirst=priority && !!plan;
    automatic=plan?.automatic??true;
    start.value=plan?.start??today;
    offset.value=plan?.days??(hash==='#review'?10:30);
    federal.checked=plan?.federal??(hash==='#review');
  }
  if(hash==='#embed'){
    byId('embed').open=true;
    byId('embed').scrollIntoView({block:'start'});
  }
  show();
}
for(const [button,field,kind] of [['copy-plan','plan-url','link'],['copy-race','plan-url','race'],['copy-code','snippet','widget']]){
  byId(button).onclick=async()=>{
    rollover();
    const input=byId(field),value=input.value;
    const sharing=field==='plan-url'&&!race.hidden;
    const status=byId(kind==='race'?'race-status':'copy-status');
    try{
      await navigator.clipboard.writeText(value);
      track((sharing?'race':kind)+'_copy');
      if(value===input.value)status.textContent=sharing?'Race link copied.':kind==='link'?'Link copied.':'Embed code copied.';
    }catch{
      if(value!==input.value)return;
      byId('embed').open=true;
      input.focus();
      input.select();
      byId('copy-status').textContent='Text selected. Use Copy on your device.';
    }
  };
}
byId('preview').onclick=()=>track('widget_preview');
byId('fixed').hidden=byId('copy-code').hidden=false;
start.value=deviceDate();
loadPlan();
const openRange=setupRange(updateTitle);
span.onclick=()=>{
  const result=show();
  if(!result||span.hidden)return;
  openRange({start:result.start,end:result.date,include:false,federal:federal.checked});
  track('span');
};
for(const option of deliveries)option.onclick=()=>{
  offset.value=option.dataset.delivery;
  change();
  track('delivery_select');
};
rematch.onclick=()=>{
  automatic=false;
  start.value=start.value==='2026-12-18'?'2027-03-01':'2026-12-18';
  federal.checked=true;
  change();
  track('rematch');
};
byId('replay').hidden=false;
byId('replay').onclick=e=>{
  if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
  if(location.hash==='#delivery'){
    e.preventDefault();
    loadPlan();
    byId('add-days').click();
    focusRace();
  }
  track('delivery');
};
function focusRace(){
  if(location.hash==='#delivery'||(location.hash.startsWith('#race=')&&!race.hidden)){
    rematch.focus({preventScroll:true});
    race.scrollIntoView({block:'center'});
  }
}
if(!race.hidden&&location.hash.startsWith('#race='))track('race_open');
// Selecting the same result again after editing won't fire hashchange.
document.addEventListener('click',event=>{
  const link=event.target.closest('#finder a');
  if(!link||link.pathname!==location.pathname||!link.hash.startsWith('#days=')||
    event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
  if(location.hash===link.hash){
    event.preventDefault();
    loadPlan();
    byId('add-days').click();
  }
  requestAnimationFrame(()=>window.scrollTo({top:0,behavior:'instant'}));
});
window.addEventListener('hashchange',loadPlan);
window.addEventListener('hashchange',focusRace);
for(const link of document.querySelectorAll('a[href^="#plan="]')){
  link.addEventListener('click',event=>{
    if(event.button||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    if(location.hash===link.hash){
      loadPlan();
      byId('add-days').click();
    }else location.hash=link.hash;
    byId('review').scrollIntoView({block:'start'});
  });
}
byId('review').removeAttribute('inert');
window.addEventListener('pageshow',()=>{rollover();show()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)rollover()});
setInterval(rollover,30000);
