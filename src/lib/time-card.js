import {clock, decimal, timesheet} from './time.mjs';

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
const dates=()=>Array.from({length:count()},(_,i)=>new Date(el('start').valueAsNumber+86400000*i));
const limits=()=>['rate','limit','factor'].map(id=>el(id).value.trim());
const calculate=()=>timesheet(Array.from({length:count()},(_,i)=>read(i)),...limits());
const once=new Set();
function track(name){
  if(!once.has(name)){once.add(name);window.gtag?.('event',name)}
}

function render(){
  const valid=el('start').validity.valid;
  const list=dates();
  const sheet=calculate();
  const error=valid?sheet.error:'Choose a valid first day.';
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
  const sheet=render();
  if(sheet.minutes)track('time_card_used');
}
card.addEventListener('input',refresh);
card.addEventListener('change',render);
el('start').value=iso(monday);
el('demo').onclick=()=>{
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
  const sheet=render();
  if(sheet.error||!sheet.minutes||!el('start').validity.valid)return;
  const list=dates();
  const lines=[['Date','Start','End','Ends next day','Unpaid break minutes','Worked minutes','Hours:minutes','Decimal hours']];
  sheet.days.forEach((day,i)=>{
    const [a,b,rest]=read(i);
    lines.push([iso(list[i]),a,b,day.overnight?'Yes':'No',+rest,day.minutes,clock(day.minutes),decimal(day.minutes)]);
  });
  lines.push([],['Period','Minutes','Decimal hours','Overtime minutes']);
  sheet.weeks.forEach((w,i)=>lines.push(['Week '+(i+1),w.minutes,decimal(w.minutes),w.extra]));
  lines.push(['Total',sheet.minutes,decimal(sheet.minutes),sheet.extra]);
  if(sheet.cents!==null){
    lines.push([],['Hourly USD','Weekly threshold hours','Multiplier','Estimated pay USD'],[...limits(),(sheet.cents/100).toFixed(2)]);
  }
  const url=URL.createObjectURL(new Blob([lines.map(row=>row.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const a=document.createElement('a');
  a.href=url;
  a.download='time-card-'+iso(list[0])+'.csv';
  a.click();
  setTimeout(()=>URL.revokeObjectURL(url),10000);
  track('time_card_csv');
};
window.addEventListener('pageshow',render);
card.hidden=false;
render();
