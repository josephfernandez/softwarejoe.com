import {allDayFile,deviceDate} from './date-offset.mjs';
import {shiftDate,nextDates} from './calendar-period.mjs';

const el=key=>document.getElementById('period-'+key);
const fields=['start','dir','years','months','weeks','days'].map(el);
const button=document.getElementById('period');
const compact=new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeZone:'UTC'});
const full=new Intl.DateTimeFormat('en-US',{dateStyle:'full',timeZone:'UTC'});
const format=(value,fmt=compact)=>fmt.format(new Date(value));
const record=key=>window.gtag?.('event','date_period_'+key);
let current,automatic=false,used=false;
function show(){
  const values=fields.map(input=>input.value);
  const r=current=shiftDate(...values);
  el('result').hidden=!!r.error;
  el('error').textContent=r.error||'';
  el('status').textContent='';
  el('fallback').hidden=true;
  if(r.error)return;
  el('url').value=location.origin+location.pathname+'#period='+values.join(',');
  el('date').textContent=format(r.end,full);
  el('count').textContent=r.elapsed===0?'Same date':r.elapsed.toLocaleString('en-US')+' calendar day'+(r.elapsed===1?'':'s')+(r.end>r.start?' after ':' before ')+format(r.start);
  const move=r.clamped?'That month has only '+Number(r.anchor.slice(-2))+' days. Use its last day, '+format(r.anchor)+'.':
    r.span?'The same day of the month lands on '+format(r.anchor)+'.':'';
  const walk=r.extra?(r.span?' Then ':'')+(r.extra<0?'Count back ':'Count forward ')+Math.abs(r.extra)+' day'+(Math.abs(r.extra)===1?'':'s')+', including weekends.':'';
  el('explain').textContent=move+walk;
  const rows=nextDates(r);
  el('repeat').hidden=rows.length<2;
  el('repeat').querySelector('tbody').replaceChildren(...rows.map(([fixed,last],i)=>{
    const tr=document.createElement('tr');
    if(fixed!==last)tr.className='changed';
    const th=document.createElement('th');
    th.scope='row';th.textContent=i+1;tr.append(th);
    for(const t of [fixed,last]){
      const cell=document.createElement('td');
      cell.textContent=format(t);tr.append(cell);
    }
    return tr;
  }));
  const diff=rows.findIndex(([a,b])=>a!==b);
  const gap=diff<0?0:Math.abs(Date.parse(rows[diff][0])-Date.parse(rows[diff][1]))/86400000;
  el('drift').textContent=diff<0?'Both methods agree for the dates shown.':
    'At step '+(diff+1)+', counting from the last date shifts the result by '+gap+(gap===1?' day.':' days.');
}
function fill(values){
  fields.forEach((node,i)=>node.value=values[i]??'');
  automatic=false;
  show();
}
function sample(){fill(['2027-01-31','add',0,1,0,0]);record('example')}
function refresh(){
  if(automatic&&el('start').value!==deviceDate()){
    el('start').value=deviceDate();show();
  }
}
button.addEventListener('click',()=>{
  if(!current){
    el('start').value=document.getElementById('start').value||deviceDate();
    automatic=el('start').value===deviceDate();
    show();
  }
  refresh();
});
for(const input of fields)input.oninput=()=>{
  if(input===el('start'))automatic=false;
  show();
  if(!current.error&&!used){used=true;record('used')}
};
el('today').onclick=()=>{automatic=true;el('start').value=deviceDate();show()};
el('example').onclick=sample;
el('copy').onclick=async()=>{
  refresh();
  if(current.error)return;
  const source=current;
  try{
    await navigator.clipboard.writeText(el('url').value);
    record('copy');
    if(source===current)el('status').textContent='Link copied.';
  }catch{
    if(source!==current)return;
    el('fallback').hidden=false;
    el('url').focus();el('url').select();
  }
};
el('save').onclick=()=>{
  refresh();
  if(current.error)return;
  const {start,end}=current;
  const file=allDayFile(end,'period-'+start+'-'+end,'Calendar date from '+start,'Date calculator result.',new Date());
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([file],{type:'text/calendar;charset=utf-8'}));
  a.download='date-'+end+'.ics';a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),10000);
  record('save');
};
function openLink(){
  const hash=location.hash;
  if(hash!=='#period'&&hash!=='#month-end'&&!hash.startsWith('#period='))return;
  button.click();
  if(hash==='#month-end')sample();
  if(hash.startsWith('#period=')){
    const parts=hash.slice(8).split(',');
    const live=parts[0]==='today';
    if(live)parts[0]=deviceDate();
    if(parts.length!==6||shiftDate(...parts).error){
      fill(['','add',0,1,0,0]);
      el('error').textContent='This date link is invalid. Choose a start date and check each number.';
    }else {fill(parts);automatic=live}
  }
  document.getElementById('review').scrollIntoView({block:'start'});
}
document.addEventListener('click',e=>{
  const link=e.target.closest('a');
  if(link&&link.href===location.href&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.shiftKey&&e.button===0&&(link.hash.startsWith('#period=')||['#period','#month-end'].includes(link.hash))){
    e.preventDefault();openLink();
  }
});
button.hidden=false;
window.addEventListener('hashchange',openLink);
window.addEventListener('pageshow',refresh);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
setInterval(refresh,30000);
openLink();
