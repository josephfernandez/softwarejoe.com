import {ageDifference,validBirthDate} from './birthday.mjs';
import {allDayFile} from './date-offset.mjs';

export function setupGap({track,save}){
  const get=id=>document.getElementById('gap-'+id);
  const field=(part,n)=>get(part+'-'+n);
  const parts=['month','day','year'];
  const count=(n,unit='day')=>n.toLocaleString('en-US')+' '+unit+(n===1?'':'s');
  const date=n=>[field('year',n).value.trim(),...['month','day'].map(part=>field(part,n).value.padStart(2,'0'))].join('-');
  let result=null;
  function fill(n,m,d,y){
    for(const [i,v] of [m,d,y].entries())field(parts[i],n).value=v;
  }
  function render(){
    const error=get('error');
    result=null;
    get('answer').hidden=get('save').hidden=error.hidden=true;
    for(const id of ['who','age','total','date','check','error'])get(id).textContent='';
    let missing=false;
    for(const n of [1,2]){
      const year=field('year',n).value.trim();
      if(!field('day',n).value||!field('month',n).value||!year){missing=true;continue}
      if(!validBirthDate(date(n))){
        error.textContent='Check Person '+n+'’s date. Use a real calendar day and a four-digit year from 1900 to 2200.';
        error.hidden=false;
        return;
      }
    }
    if(missing)return;
    result=ageDifference(date(1),date(2));
    const {older,age,days,twice}=result;
    get('who').textContent=older?'Person '+older+' is older by':'Same birth date';
    get('age').textContent=days?[count(age.years,'year'),count(age.months,'month'),count(age.days)].join(', '):'0 days apart';
    get('total').textContent=days?count(days)+' apart · '+count(Math.floor(days/7),'week')+' and '+count(days%7):'Neither person is older in calendar days.';
    get('proof').hidden=!twice;
    if(twice){
      get('date').textContent=new Date(twice+'T00:00:00Z').toLocaleDateString('en-US',{dateStyle:'full',timeZone:'UTC'});
      get('check').textContent='On that date, Person '+older+' is '+count(days*2)+' old and Person '+(3-older)+' is '+count(days)+' old.';
      get('save').hidden=false;
    }
    get('answer').hidden=false;
  }
  for(const n of [1,2])for(const part of parts){
    const input=field(part,n);
    input.oninput=()=>{
      if(location.hash==='#twice')history.replaceState(history.state,'','#difference');
      render();
    };
    input.onchange=()=>{render();if(result)track('gap_used')};
  }
  function clear(){
    fill(1,'','','');fill(2,'','','');render();
  }
  function example(){
    fill(1,1,1,1980);fill(2,1,1,2001);render();
    track('gap_example');
  }
  get('reset').onclick=()=>{
    clear();field('month',1).focus();
    if(location.hash==='#twice')history.replaceState(history.state,'','#difference');
  };
  get('example').onclick=example;
  get('save').onclick=()=>{
    if(!result?.twice)return;
    const date=result.twice;
    const calendar=allDayFile(date,'twice-'+date,'Twice as old in days','Saved from SoftwareJoe.com',new Date());
    save(new Blob([calendar],{type:'text/calendar;charset=utf-8'}),'twice-as-old.ics');
    track('gap_save');
  };
  clear();
  const modes=document.getElementById('age-modes');
  modes.hidden=false;
  return hash=>{
    const compare=hash==='#difference'||hash==='#twice';
    document.getElementById('difference').hidden=!compare;
    document.getElementById('birthday').hidden=compare;
    for(const link of modes.querySelectorAll('a')){
      if((link.hash==='#difference')===compare)link.setAttribute('aria-current','true');
      else link.removeAttribute('aria-current');
    }
    if(hash==='#twice')example();
    if(compare||hash==='#birthday')modes.scrollIntoView({block:'start',behavior:'instant'});
  };
}
