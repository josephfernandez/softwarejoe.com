import {betweenDates,rangeLink} from './date-range.mjs';
import {deviceDate,compareDates} from './date-offset.mjs';
import {holidays} from './calendar.mjs';

const get=id=>document.getElementById(id);
const set=(id,s)=>get(id).textContent=s;
const dayFormat=new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'});
const monthFormat=new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'long',year:'numeric'});
const label=date=>dayFormat.format(new Date(date));
const units=(n,name)=>n+' '+name+(n===1?'':'s');
const track=name=>window.gtag?.('event','date_range_'+name);

function monthTables(rows){
  const container=get('range-months');
  container.replaceChildren();
  let month,body,tr;
  for(const row of rows){
    const date=new Date(row.date);
    const column=(date.getUTCDay()+6)%7;
    if(month!==row.date.slice(0,7)){
      month=row.date.slice(0,7);
      const table=document.createElement('table');
      table.createCaption().textContent=monthFormat.format(date);
      const head=table.createTHead().insertRow();
      for(const day of ['Mo','Tu','We','Th','Fr','Sa','Su']){
        const th=document.createElement('th');
        th.scope='col';
        th.textContent=day;
        head.append(th);
      }
      body=table.createTBody();
      container.append(table);
      tr=null;
    }
    if(!tr||!column)tr=body.insertRow();
    while(tr.cells.length<column)tr.insertCell();
    const cell=tr.insertCell();
    cell.className=row.kind;
    cell.textContent=String(date.getUTCDate());
    cell.title=label(row.date)+' · '+row.reason;
    cell.setAttribute('aria-label',cell.title);
  }
}

export function setupRange(updateTitle){
  const start=get('range-start'),end=get('range-end'),both=get('both'),federal=get('range-federal');
  const range=get('date-range'),toggle=get('between'),normal=get('add-days');
  const field=get('range-url'),details=get('range-details');
  let initialized=false,used=false,current;
  function draw(){
    const r=betweenDates(start.value,end.value,both.checked,federal.checked);
    current=r;
    set('range-status','');
    get('range-fallback').hidden=true;
    get('range-results').hidden=!!r.error;
    set('range-error',r.error||'');
    if(r.error)return;
    set('range-days',r.days.toLocaleString('en-US'));
    set('range-weeks',[r.weeks&&units(r.weeks,'week'),(r.extra||!r.weeks)?units(r.extra,'day'):''].filter(Boolean).join(', '));
    set('range-business',r.business===null?'—':r.business.toLocaleString('en-US'));
    set('range-off',r.business===null?'Check settings':units(r.weekends,'weekend day')+(r.closed.length?' · '+units(r.closed.length,'holiday'):''));
    const reverse=start.value>end.value?'The end date comes first. ':'';
    const summary=r.first===r.last?(r.include?'The same date counts once.':'Both dates are the same. No days have elapsed.'):
      r.include?'Counting both '+label(r.first)+' and '+label(r.last)+'.':
      'Counting the days after '+label(r.first)+' through '+label(r.last)+'.';
    set('range-summary',reverse+summary+' Business days run Monday to Friday.');
    set('range-warning',r.business===null?'Holiday data covers 2026–2028. Turn off the holiday option for a weekday count.':'');
    details.hidden=r.business===null||(!r.rows.length&&!r.closed.length);
    get('range-key').hidden=!r.rows.length;
    details.querySelector('summary').textContent=r.rows.length?'Check the dates counted':'See skipped holidays';
    get('range-closures').replaceChildren(...r.closed.map(date=>{
      const li=document.createElement('li');
      li.textContent=label(date)+' · '+holidays[date];
      return li;
    }));
    monthTables(r.rows);
    field.value=location.origin+location.pathname+r.hash;
  }
  function mode(active,plan,period=false){
    if(active&&(!initialized||plan)){
      start.value=plan?.start||get('start').value||deviceDate();
      end.value=plan?.end||compareDates(start.value,get('offset').value).date||start.value;
      both.checked=plan?.include??false;
      federal.checked=plan?.federal??get('federal').checked;
      initialized=true;
    }
    range.hidden=!active;
    get('period-panel').hidden=!period;
    get('period').setAttribute('aria-pressed',String(period));
    get('offset-view').hidden=get('embed').hidden=active||period;
    toggle.setAttribute('aria-pressed',String(active));
    normal.setAttribute('aria-pressed',String(!active&&!period));
    updateTitle();
    if(active)draw();
  }
  function update(){
    draw();
    if(!current.error&&!used){used=true;track('used')}
  }
  for(const input of [start,end,both,federal])input.oninput=update;
  for(const button of range.querySelectorAll('[data-now]'))button.onclick=()=>{
    (button.dataset.now==='0'?start:end).value=deviceDate();
    update();
  };
  get('period').onclick=()=>mode(false,null,true);
  normal.onclick=()=>mode(false);
  toggle.onclick=()=>mode(true);
  get('range-copy').onclick=async()=>{
    if(!current||current.error)return;
    const copy=current;
    try{
      await navigator.clipboard.writeText(field.value);
      if(current===copy)set('range-status','Link copied.');
      track('copied');
    }catch{
      if(current!==copy)return;
      get('range-fallback').hidden=false;
      field.focus();field.select();
    }
  };
  const examples=new Map([
    ['#holiday-count','#between=2026-12-14,2026-12-29,0,1'],
    ['#prototype-week','#between=2027-01-04,2027-01-08,1,1'],
    ['#trial-days','#between=2026-12-14,2026-12-27,1,1']
  ]);
  function load(){
    const hash=location.hash;
    const plan=rangeLink(examples.get(hash)??hash);
    if(hash==='#between'||plan){
      mode(true,plan);
      if(examples.has(hash))details.open=true;
      get('review').scrollIntoView({block:'start',behavior:'instant'});
    }else if(hash.startsWith('#between=')){
      mode(true);
      end.value='';
      draw();
      set('range-error','This date link is invalid. Check the dates and enter them again.');
    }else if(!hash||['#review','#embed','#delivery'].includes(hash)||/^#(days|plan|race)=/.test(hash)){
      mode(false);
    }
  }
  for(const link of document.querySelectorAll('a[href^="#"]')){
    if(link.hash==='#between'||examples.has(link.hash))link.addEventListener('click',e=>{
      if(location.hash===link.hash){e.preventDefault();load()}
    });
  }
  load();
  // On first navigation the browser may scroll to the written example
  // after the module runs. Keep the active calculation in view on arrival.
  if(examples.has(location.hash)){
    const initial=location.hash;
    window.addEventListener('pageshow',()=>requestAnimationFrame(()=>{
      if(location.hash===initial&&!range.hidden)get('review').scrollIntoView({block:'start',behavior:'instant'});
    }),{once:true});
  }
  window.addEventListener('hashchange',load);
  return plan=>{
    mode(true,plan);
    details.open=true;
    details.querySelector('summary').focus({preventScroll:true});
    details.scrollIntoView({block:'center'});
  };
}
