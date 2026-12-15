import {mountAgeClock} from './age-clock-ui.mjs';
import {setupGap} from './age-difference-ui.mjs';
import {photoDate} from './photo-date.mjs';
import {birthday} from './birthday.mjs';
import {drawCard} from './birthday-card.mjs';
import {deviceDate,allDayFile} from './date-offset.mjs';

const el=id=>document.getElementById('b-'+id);
const write=(id,v)=>{el(id).textContent=v};
const show=(id,visible)=>{el(id).hidden=!visible};
const value=id=>el(id).value;
const fmt=(date,style)=>new Date(date+'T00:00:00Z').toLocaleDateString('en-US',{timeZone:'UTC',...style});
const full=date=>fmt(date,{month:'long',day:'numeric',year:'numeric'});
const weekday=date=>fmt(date,{weekday:'long'});
const amount=(n,unit)=>n.toLocaleString('en-US')+' '+unit+(n===1?'':'s');
let result, custom=false, example=false, today=deviceDate();
const photoHelp='Use a photo’s date without uploading it.';
let readId=0;
const sent=new Set();
function track(event){
  if(sent.has(event))return;
  sent.add(event);
  window.gtag?.('event','birthday_'+event);
}
const ageTimer=mountAgeClock(track,save);
function render(){
  const month=value('month'), date=value('day'),year=value('year').trim();
  const asOf=custom?value('asof'):today;
  const leap=month==='2'&&date==='29';
  document.getElementById('february').hidden=!leap;
  show('reference',custom);
  el('custom').setAttribute('aria-expanded',String(custom));
  write('custom',custom?'Use today':'Use another date or photo');
  const r=birthday({month,date,year,asOf,march:leap&&value('rule')==='mar'});
  const ok=!r.error;
  result=ok?r:null;
  show('error',!ok&&!!month&&!!date&&!!asOf);
  write('error',r.error||'');
  show('welcome',!ok&&!custom);
  for(const id of ['answer','actions'])show(id,ok);
  ageTimer.update(r.age&&!example?{
    date:[year,month.padStart(2,'0'),date.padStart(2,'0')].join('-'),asOf:custom?asOf:null
  }:null);
  show('age',!!r.age&&!example);
  show('years',!!r.age&&!example);
  show('try',ok&&example);
  show('save',ok&&!example);
  show('card',ok&&!example);
  show('ten',!!r.age&&r.milestone!==10000);
  show('milestone-save',!!r.age);
  write('message','');
  if(!r.age){
    for(const id of ['alive','exact','months','weeks','milestone','when','ten'])write(id,'');
  }
  if(!ok){
    for(const id of ['count','date','from'])write(id,'');
    el('picture').setAttribute('aria-label','Birthday card preview');
    el('card').open=false;
    el('picture').getContext('2d').clearRect(0,0,1200,520);
    return;
  }
  write('count',r.until===0?(custom?'Birthday!':'Happy birthday!'):amount(r.until,'day')+' to go');
  write('date',weekday(r.next)+', '+full(r.next));
  write('from',(example?'Example · ':'')+'As of '+full(asOf));
  if(r.age){
    const {years,months,days}=r.age;
    write('months',amount(years*12+months,'full month'));
    write('weeks',amount(Math.floor(r.alive/7),'week')+' and '+amount(r.alive%7,'day'));
    if(!example&&r.until)write('count',amount(r.until,'day')+' until your birthday');
    write('alive',amount(r.alive,'day')+' old');
    write('exact',[amount(years,'year'),amount(months,'month'),amount(days,'day')].join(', '));
    write('milestone',amount(r.milestone,'day')+' old');
    const remaining=r.milestone-r.alive;
    write('when',full(r.milestoneDate)+' · '+(remaining?amount(remaining,'day')+' away':'On this date'));
    write('ten','10,000 days old on '+full(r.tenThousand)+'.');
  }
  if(example){
    write('count',amount(r.alive,'day')+' old');
    write('date',weekday(asOf)+', '+full(asOf));
    write('from','Example · Born '+full('2000-01-01'));
  }
  drawCard(el('picture'),{weekday:weekday(r.next),full:full(r.next)});
  el('picture').setAttribute('aria-label','My birthday, '+weekday(r.next)+', '+full(r.next));
}
function resetPhoto(){
  readId++;
  el('file').value='';
  write('ref-note',photoHelp);
}
function reference(on){
  resetPhoto();
  custom=on;
  if(!on)el('asof').value=today=deviceDate();
  example=false;
  render();
}
function clear(removeHash=true){
  ageTimer.clear();
  for(const id of ['month','day','year'])el(id).value='';
  el('rule').value='feb';
  reference(false);
  if(removeHash&&['#photo','#10000-days','#billion'].includes(location.hash))history.replaceState(history.state,'',location.pathname+location.search);
}
function save(blob,name){
  if(!blob){write('message','Couldn’t make this file. Please try again.');return}
  const link=document.createElement('a');
  link.href=URL.createObjectURL(blob);
  link.download=name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),60000);
}
function calendar(milestone){
  if(!result)return;
  const date=milestone?result.milestoneDate:result.next;
  const label=milestone?result.milestone+' days old':'Birthday';
  const key=milestone?'milestone-'+result.milestone:'birthday';
  const file=allDayFile(date,key+'-'+date,label,'Saved from SoftwareJoe.com',new Date());
  save(new Blob([file],{type:'text/calendar;charset=utf-8'}),milestone?'milestone.ics':'birthday.ics');
  track(milestone?'milestone_save':'calendar_save');
}
for(const id of ['month','day','year','rule','asof']){
  el(id).oninput=()=>{
    if(id==='asof')resetPhoto();
    example=false;
    render();
  };
  el(id).onchange=()=>{if(result)track('used')};
}
el('custom').onclick=()=>{
  if(custom&&location.hash==='#photo')history.replaceState(history.state,'',location.pathname+location.search);
  reference(!custom);
};
el('photo').onclick=()=>el('file').click();
el('file').onchange=async()=>{
  const file=el('file').files[0];
  if(!file)return;
  resetPhoto();
  const id=readId;
  example=false;
  el('asof').value='';
  render();
  show('error',false);
  write('ref-note','Checking for a camera date…');
  let date;
  try{date=await photoDate(file)}catch{/* A file may become unavailable after selection. */}
  if(id!==readId)return;
  if(!date){
    write('ref-note','Couldn’t read a capture date. Enter it above or choose a different JPEG.');
    return;
  }
  el('asof').value=date;
  render();
  write('ref-note','Check the camera date above.');
  track('photo_date');
  if(result?.age)track('used');
};
el('save').onclick=()=>calendar(false);
el('milestone-save').onclick=()=>calendar(true);
el('clear').onclick=()=>{clear();el('month').focus()};
el('download').onclick=()=>el('picture').toBlob(blob=>{
  save(blob,'birthday-card.png');
  if(blob)track('card_save');
});
function tryExample(){
  resetPhoto();
  el('rule').value='feb';
  el('month').value='1';el('day').value='1';el('year').value='2000';
  el('asof').value='2027-05-19';
  custom=example=true;
  render();
  el('answer').focus({preventScroll:true});
  el('answer').scrollIntoView({block:'center'});
}
el('example').onclick=()=>{
  if(location.hash==='#photo')history.replaceState(history.state,'',location.pathname+location.search);
  tryExample();
  track('example');
};
el('try').onclick=()=>{
  clear();
  el('month').focus();
  track('try_own');
};
function refresh(){
  if(!custom&&today!==deviceDate())reference(false);
}
document.addEventListener('visibilitychange',refresh);
window.addEventListener('pageshow',refresh);
setInterval(refresh,30000);
const initialHash=location.hash;
clear(false);
drawCard(el('welcome'));
document.fonts.ready.then(()=>{drawCard(el('welcome'));if(result)render()});
document.getElementById('birthday').hidden=false;
show('example',true);
const switchMode=setupGap({track,save});
function openSection(hash){
  switchMode(hash);
  ageTimer.refresh();
  if(hash==='#billion'){
    const demo=example||!['month','day','year'].some(id=>value(id));
    if(demo){
      ageTimer.clear();
      el('month').value='1';el('day').value='1';el('year').value='2000';
      reference(false);
    }
    if(result?.age)ageTimer.show(demo);
    else el('year').focus();
  }
  if(hash==='#10000-days')tryExample();
  if(hash==='#photo'){
    if(example)for(const id of ['month','day','year'])el(id).value='';
    if(!custom||example){
      el('asof').value='';
      reference(true);
    }
    el('photo').focus({preventScroll:true});
    document.getElementById('birthday').scrollIntoView({block:'start'});
  }
}
window.addEventListener('hashchange',()=>openSection(location.hash));
openSection(initialHash);
