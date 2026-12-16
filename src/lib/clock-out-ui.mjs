import {clock, decimal, timesheet} from './time.mjs';
import {importCard, maxBytes, nextPeriod} from './time-card-file.mjs';
import {compare, displayTime, plan, timeValue} from './clock-out.mjs';

const el=id=>document.getElementById(id);
const breaks=document.querySelectorAll('[data-break]');
const offsets=document.querySelectorAll('[data-offset]');
const tracked=new Set();
function track(event) {
  if (tracked.has(event)) return;
  tracked.add(event);
  window.gtag?.('event',event);
}

let weekly=false, timed=false, current, fileVersion=0;
const key='softwarejoe.shift.v1';
const list=el('break-list');
function renumber(){
  [...list.children].forEach((row,i)=>{
    const n=i+2;
    const [from,back]=row.querySelectorAll('input');
    from.id='out-'+n;back.id='back-'+n;
    const labels=row.querySelectorAll('span');
    labels[0].textContent='Break '+n;labels[1].textContent='Back '+n;
    row.querySelector('button').setAttribute('aria-label','Remove break '+n);
  });
}
function appendBreak(out='',back=''){
  const row=el('break-row').content.firstElementChild.cloneNode(true);
  const [from,to]=row.querySelectorAll('input');
  from.value=out;to.value=back;
  row.querySelector('button').onclick=()=>{
    const next=row.nextElementSibling?.querySelector('input')||el('add-break');
    row.remove();renumber();update();next.focus();
  };
  list.append(row);
  renumber();
  return from;
}
el('add-break').onclick=()=>{const input=appendBreak();update();input.focus()};
list.oninput=()=>update();
const shiftFields=()=>({start:el('start').value,goal:el('daily').value,rest:el('rest').value,
  ...(timed?{lunchOut:el('lunch-out').value,lunchIn:el('lunch-in').value,
    extraBreaks:[...list.children].map(row=>[...row.querySelectorAll('input')].map(field=>field.value))}:{})});
function breakMode(value) {
  timed=value;
  el('rest').hidden=el('break-presets').hidden=el('unpaid-label').hidden=timed;
  el('extra-breaks').hidden=el('lunch-times').hidden=el('punch-label').hidden=!timed;
  el('change-break').setAttribute('aria-expanded',String(timed));
  el('change-break').textContent=timed?'Use minutes':'Use break times';
}
function breakdown(p){
  if(!p.lunch)return displayTime(p.at)+' + '+clock(p.needed)+' work + '+clock(p.rest)+' unpaid.';
  if(!p.rest)return 'You reach the goal before taking a break. No break deducted.';
  if(p.ranges.length>1){
    const taken=p.ranges.filter(r=>r.from<p.needed+p.rest);
    return clock(p.needed)+' work + '+p.rest+' min unpaid ('+taken.map(r=>r.to-r.from).join(' + ')+').'+
      (taken.length<p.ranges.length?' Later breaks don’t count.':'');
  }
  const {out,back}=p.lunch;
  return clock(out)+' worked before the break. '+clock(p.rest)+' unpaid. '+clock(p.needed-out)+
    ' to work after '+displayTime(p.at+back)+(p.at+back>=1440?' (next day)':'')+'.';
}
function showComparison() {
  const test=compare(current,el('leave').value);
  el('leave').setAttribute('aria-invalid',String(!!test.error));
  const info=el('compare-info');
  info.classList.toggle('warning',!!test.error);
  if(test.error){ info.textContent=test.error;return; }
  const delta=test.difference;
  const difference=delta===0?'Right on target':clock(Math.abs(delta))+(delta<0?' short':' over');
  info.textContent=(test.overnight?'Next day. ':'')+clock(test.minutes)+' worked'+
    (weekly?', '+clock(test.total)+' this week':'')+' ('+decimal(test.total)+' hours). '+difference+'.'+
    (current.lunch?' '+test.unpaid+' min unpaid.':'');
}
function update(interaction=true) {
  const data=shiftFields();
  if(weekly){data.goal=el('week').value;data.already=el('already').value;}
  current=plan(data);
  const {field,error,needed,end,rest,target,before}=current;
  const extraFields=[...list.querySelectorAll('input')].map(input=>input.id);
  const waiting=weekly&&field==='already'&&!data.already;
  for (const id of ['start','daily','week','already','rest','lunch-out','lunch-in',...extraFields]) {
    el(id).setAttribute('aria-invalid',String(!waiting&&id===field));
  }
  for (const button of breaks) button.setAttribute('aria-pressed',String(data.rest!==''&&+button.dataset.break===Number(data.rest)));
  el('save').disabled=end===undefined;
  el('headline').textContent=waiting?'Hours so far':error?'Check your entry':end!==undefined?'Clock out at':needed<=0?'Weekly goal reached':'Plan a shorter shift';
  el('result').textContent=error?'':end!==undefined?displayTime(end):needed<=0?clock(before)+' worked':clock(needed)+' left';
  el('day').textContent=end!==undefined?(end>=1440?'Next day · ':'Same day · ')+timeValue(end):'';
  el('math').textContent=waiting?'Enter hours from completed shifts or use a saved time card. Enter 0 if this is your first shift.':error || (needed<=0
    ? (needed===0?'You’re exactly on target.':'You’re '+clock(-needed)+' over your goal.')+' No more hours needed.'
    : end===undefined?(current.lunch&&current.at+current.lunch.back>=1440?'Your return time falls on the next day. ':'')+
      'Work and unpaid breaks must total less than 24 hours. Plan one shift at a time.'
    : (weekly?clock(target)+' goal − '+clock(before)+' worked = '+clock(needed)+' left. ':'')+
      breakdown(current));
  const valid=!error&&needed>0;
  el('leave').disabled=!valid;
  el('leave').value=end===undefined?'':timeValue(end);
  for (const button of offsets) {
    const duration=needed+rest+Number(button.dataset.offset);
    button.disabled=end===undefined||duration<=(current.lunch?0:rest)||duration>=1440;
  }
  if (end!==undefined) showComparison();
  else {
    el('leave').removeAttribute('aria-invalid');
    el('compare-info').classList.remove('warning');
    el('compare-info').textContent=valid?'Try a departure time to see your progress.':'';
  }
  if(interaction&&end!==undefined) {
    track('clock_out_used');
    if(current.lunch)track('clock_out_lunch');
    if(current.ranges?.length>1)track('clock_out_multiple');
  }
}
function clearFile() {
  ++fileVersion;
  el('file').value='';
  el('choices').replaceChildren();
  el('notice').textContent='';
}
function mode(value, interaction=true) {
  weekly=value;
  el('single').setAttribute('aria-pressed',String(!weekly));
  el('weekly').setAttribute('aria-pressed',String(weekly));
  el('prior').hidden=el('many').hidden=!weekly;
  el('one').hidden=el('save').hidden=weekly;
  clearFile();
  update(interaction);
}
el('weekly').onclick=()=>{mode(true);track('clock_out_week');};
el('single').onclick=()=>mode(false);
el('change-break').onclick=()=>{
  breakMode(!timed);
  update();
  el(timed?'lunch-out':'rest').focus();
};
for(const id of ['start','daily','rest','already','week','lunch-out','lunch-in']) el(id).oninput=()=>{
  if(id==='already')clearFile();
  update();
};
for(const button of breaks) button.onclick=()=>{el('rest').value=button.dataset.break;update();};
el('leave').oninput=()=>{showComparison();if(el('leave').getAttribute('aria-invalid')==='false')track('clock_out_compare');};
for(const button of offsets) button.onclick=()=>{
  el('leave').value=timeValue(current.end+Number(button.dataset.offset));
  showComparison();
  track('clock_out_compare');
};
el('file').onchange=async()=>{
  const file=el('file').files[0];
  clearFile();
  const version=fileVersion;
  if(!file)return;
  const notice=el('notice');
  try{
    if(file.size>maxBytes)throw Error();
    const card=importCard(await file.text());
    if(version!==fileVersion)return;
    if(card.error)throw Error();
    const {weeks}=timesheet(card.rows,...card.limits);
    notice.textContent='Choose a week to replace the hours above.';
    weeks.forEach(({minutes},i)=>{
      const start=i?nextPeriod(card.start,7):card.start;
      const choice=document.createElement('button');
      choice.textContent='From '+start+' · '+clock(minutes);
      choice.onclick=()=>{
        clearFile();
        el('already').value=clock(minutes);
        notice.textContent='Using hours for the week starting '+start+'.';
        el('already').focus();
        update();
        track('clock_out_csv');
      };
      el('choices').append(choice);
    });
  }catch{
    if(version===fileVersion)notice.textContent='Couldn’t read that file. Choose an original Software Joe CSV. Hours above are unchanged.';
  }
};

const message=el('saved');
const hint='Remember your start, hours and unpaid breaks in this browser.';
function saved(data) {
  el('forget').hidden=false;
  message.textContent='Saved here for next time · '+displayTime(data.at)+' · '+clock(data.target)+' work · '+data.rest+' min unpaid.';
}
el('save').onclick=()=>{
  try{
    const data=shiftFields();
    if(current.lunch)data.rest=String(current.rest);
    localStorage.setItem(key,JSON.stringify(data));
    saved(current);
    track('clock_out_saved');
  }catch{message.textContent='Your browser couldn’t save this shift.';}
};
el('forget').onclick=()=>{
  try{
    localStorage.removeItem(key);
    el('forget').hidden=true;
    message.textContent='Saved shift removed from this browser.';
  }catch{message.textContent='Your browser couldn’t remove this shift.';}
};
function loadShift({start,goal,rest,lunchOut,lunchIn,extraBreaks=[]}) {
  list.replaceChildren();
  for(const [out,back] of extraBreaks)appendBreak(out,back);
  breakMode(lunchOut!==undefined);
  el('lunch-out').value=lunchOut??'';
  el('lunch-in').value=lunchIn??'';
  el('start').value=start;
  el('daily').value=goal;
  el('rest').value=rest;
}
el('reset').onclick=()=>{
  loadShift({start:'08:00',goal:'8',rest:'30'});
  el('week').value='40';
  el('already').value='';
  mode(false,false);
  el('start').focus();
};
el('night').hidden=false;
el('night').onclick=()=>{
  loadShift({start:'21:00',goal:'8',rest:'45',lunchOut:'23:45',lunchIn:'00:15',extraBreaks:[['02:30','02:45']]});
  mode(false,false);
  el('leave').value='02:35';
  showComparison();
  track('clock_out_night');
  el('start').focus({preventScroll:true});
  el('planner').scrollIntoView({block:'start'});
};
message.textContent=hint;
try{
  const data=JSON.parse(localStorage.getItem(key));
  if(data&&['start','goal','rest'].every(k=>typeof data[k]==='string')){
    const value=plan({start:data.start,goal:data.goal,rest:data.rest,lunchOut:data.lunchOut,lunchIn:data.lunchIn,extraBreaks:data.extraBreaks});
    if(value.end!==undefined){loadShift(data);saved(value);}
  }
}catch{ /* The calculator also works with storage disabled. */ }
mode(false,false);
el('planner').removeAttribute('inert');
