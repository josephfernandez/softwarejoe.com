import {clock, decimal, timesheet} from './time.mjs';
import {exportCard, importCard, invalidFile, maxBytes, nextPeriod, validStart} from './time-card-file.mjs';

const el = id=>document.getElementById(id);
const card=el('card');
const rows=[...card.querySelectorAll('.row')];
const fields=rows.map(row=>[...row.querySelectorAll('input')]);
const read=i=>fields[i].map(input=>input.validity.badInput?'?':input.value.trim());
const iso=d=>d.toISOString().slice(0,10);
const today=new Date();
const monday=new Date(Date.UTC(today.getFullYear(),today.getMonth(),today.getDate()));
monday.setUTCDate(monday.getUTCDate()-(monday.getUTCDay()+6)%7);
const dayLabel=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',timeZone:'UTC'});
const money=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const count=()=>Number(el('period').value);
const dates=()=>Array.from({length:count()},(_,i)=>new Date(Date.parse(el('start').value+'T00:00:00Z')+86400000*i));
const limits=()=>['rate','limit','factor'].map(id=>el(id).value.trim());
const calculate=()=>timesheet(Array.from({length:count()},(_,i)=>read(i)),...limits());
const once=new Set();
function track(name){
  if(!once.has(name)){once.add(name);window.gtag?.('event',name)}
}

function render(){
  const valid=el('start').validity.valid && validStart(el('start').value);
  const list=dates();
  const sheet=calculate();
  const error=valid?sheet.error:'Enter a valid first day in YYYY-MM-DD format.';
  const weeks=card.querySelectorAll('.week');
  weeks[1].hidden=count()===7;
  for(const [i,day] of sheet.days.entries()){
    const row=rows[i];
    const name=valid?dayLabel.format(list[i]):'Day '+(i+1);
    row.querySelector('.day').textContent=name;
    fields[i].forEach((input,j)=>{
      input.setAttribute('aria-label',name+' '+['clock in','clock out','unpaid break in minutes'][j]);
      input.setAttribute('aria-describedby','error-'+i);
      input.setAttribute('aria-invalid',String(!!day.error));
    });
    row.querySelector('.net').textContent=day.error||day.empty?'—':clock(day.minutes)+'\n('+decimal(day.minutes)+' h)';
    row.querySelector('.problem').textContent=day.error||(day.overnight?'Ends next day.':'');
  }
  weeks.forEach((week,i)=>{
    const w=sheet.weeks?.[i];
    week.querySelector('.sum').textContent=error||!w?'':'Week '+(i+1)+' · '+clock(w.minutes)+' · '+decimal(w.minutes)+' hours';
  });
  el('warning').textContent=error||'';
  el('date-range').textContent=valid?iso(list[0])+' through '+iso(list.at(-1)):'';
  el('worked').textContent=error?'—':clock(sheet.minutes);
  el('hours').textContent=error?'—':decimal(sheet.minutes);
  el('extra').textContent=error?'—':clock(sheet.extra);
  el('pay').textContent=error||sheet.cents===null?'—':money.format(sheet.cents/100);
  el('csv').disabled=el('print').disabled=!!error||!sheet.minutes;
  el('next-period').disabled=el('csv').disabled||!nextPeriod(el('start').value,count());
  el('next-period').textContent=count()===7?'Reuse shifts next week':'Reuse shifts next two weeks';
  const any=fields.some((_,i)=>read(i).some(Boolean))||!!el('rate').value;
  el('demo').disabled=any;
  el('clear').disabled=!any;
  el('fill').disabled=!valid||!sheet.days.some(d=>!d.empty&&!d.error);
  const secondWeek=sheet.days.slice(7).some(d=>!d.empty);
  el('period').querySelector('option[value="7"]').disabled=secondWeek;
  el('second-week').hidden=!secondWeek;
  return sheet;
}

function setRow(i,values){ fields[i].forEach((input,j)=>input.value=values[j]); }
function refresh(){
  el('notice').textContent='';
  fileNotice('');
  const sheet=render();
  if(sheet.minutes)track('time_card_used');
}
card.addEventListener('input',refresh);
card.addEventListener('change',render);
el('start').value=iso(monday);
function fileNotice(message,error=false){
  el('file-result').toggleAttribute('data-error',error);
  el('file-result').textContent=message;
}
el('reopen').onclick=()=>el('card-file').click();
el('card-file').onchange=async()=>{
  const file=el('card-file').files[0];
  if(!file)return;
  el('card-file').value='';
  if(file.size>maxBytes)return fileNotice(invalidFile,true);
  el('reopen').disabled=true;
  try{
    const data=importCard(await file.text());
    if(data.error)return fileNotice(data.error,true);
    if((!el('clear').disabled||el('limit').value!=='40'||el('factor').value!=='1.5')&&
      !window.confirm('Replace your current shifts and pay settings with the saved card?'))return;
    el('start').value=data.start;
    el('period').value=String(data.rows.length);
    fields.forEach((_,i)=>setRow(i,data.rows[i]||['','','']));
    ['rate','limit','factor'].forEach((id,i)=>el(id).value=data.limits[i]);
    el('notice').textContent='';
    render();
    fileNotice('Reopened '+el('date-range').textContent+'. Totals recalculated.'+
      (data.legacy?' This older CSV has no pay settings. Check the weekly limit and multiplier.':''));
    track('time_card_reopened');
  }catch{
    fileNotice('Could not read the CSV. Select the original download on this device.',true);
  }finally{el('reopen').disabled=false}
};
el('next-period').onclick=()=>{
  const start=nextPeriod(el('start').value,count());
  if(!start||el('next-period').disabled)return;
  if(!window.confirm('Move these shifts and pay settings to the period starting '+start+'? Save your current CSV first if you need a copy.'))return;
  el('start').value=start;
  el('notice').textContent='';
  render();
  fileNotice('Copied shifts to '+el('date-range').textContent+'. Check the entries and download a new CSV.');
  track('time_card_reused');
};
el('demo').onclick=()=>{
  fileNotice('');
  for(let i=0;i<5;i++)setRow(i,['08:15',i===4?'18:15':'16:45','45']);
  el('rate').value='20';
  el('limit').value='40';
  el('factor').value='1.5';
  render();
  el('notice').textContent='Example loaded. Change any time to try your own shift.';
};
el('clear').onclick=()=>{
  if(!window.confirm('Clear both weeks and the hourly rate?'))return;
  fields.forEach((_,i)=>setRow(i,['','','']));
  el('rate').value='';
  refresh();
};
el('fill').onclick=()=>{
  const days=calculate().days;
  const source=days.findIndex(d=>!d.empty&&!d.error);
  let n=0;
  dates().forEach((date,i)=>{
    if(days[i].empty && date.getUTCDay()%6!==0){
      setRow(i,read(source));
      n++;
    }
  });
  refresh();
  el('notice').textContent=n?'Filled '+n+' empty weekday'+(n===1?'.':'s.'):'No empty weekdays.';
};
el('print').onclick=()=>{track('time_card_print');window.print()};
el('csv').onclick=()=>{
  const text=exportCard(el('start').value,Array.from({length:count()},(_,i)=>read(i)),limits());
  if(!text)return;
  const url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;
  a.download='time-card-'+el('start').value+'.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
  track('time_card_csv');
};
window.addEventListener('pageshow',render);
card.hidden=false;
render();
