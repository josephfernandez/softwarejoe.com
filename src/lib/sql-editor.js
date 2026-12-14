import {problems,datasets,columns} from './sql-problems.mjs';
import {expected} from './sql-check.mjs';

const el=id=>document.getElementById(id);
const text=(id,s)=>el(id).textContent=s;
const embedded=el('editor').dataset.embedded==='true';
const box=el('sql-input');
const setButtons=[...document.querySelectorAll('#editor [data-set]')];
const storage='softwarejoe.sql.v1';
const drafts=new Map();
const seen=new Set();
const solved=new Set();
let task,index=0,results,worker,timer;
function track(event){
  if(embedded||seen.has(event))return;
  seen.add(event);
  window.gtag?.('event','sql_practice_'+event);
}
if(!embedded)try{
  const prior=JSON.parse(localStorage.getItem(storage)||'[]');
  for(const p of problems)if(prior.includes(p.id))solved.add(p.id);
}catch{}
function progress(save=false){
  if(embedded)return;
  const meter=el('editor').querySelector('progress');
  meter.value=solved.size;
  text('progress-count',solved.size+' of '+problems.length+' passed');
  if(save)try{localStorage.setItem(storage,JSON.stringify([...solved]));}
  catch{text('sql-info','Progress is available for this visit only.');}
  for(const [i,p] of problems.entries())el('problem').options[i].textContent=(solved.has(p.id)?'✓ ':'')+p.n+'. '+p.title;
}
function populate(body,rows,width,bad){
  body.replaceChildren();
  if(!rows.length){
    const cell=body.insertRow().insertCell();
    cell.textContent='No rows';
    cell.colSpan=width;
    return;
  }
  rows.forEach((row,i)=>{
    const tr=body.insertRow();
    if(i===bad)tr.className='changed';
    for(const v of row){
      const cell=tr.insertCell();
      cell.textContent=v===null?'NULL':typeof v==='string'&&(!v||!isNaN(Number(v))||v==='NULL')?JSON.stringify(v):v;
      if(v===null)cell.className='empty';
    }
  });
}
function output(id,rows,bad){
  const table=document.createElement('table');
  table.setAttribute('aria-label',id==='sql-wanted'?'Expected rows':'Query results');
  populate(table.createTBody(),rows,1,bad);
  el(id).replaceChildren(table);
}
function display(i){
  index=i;
  const data=datasets[i],result=results?.[i];
  for(const key of Object.keys(columns))populate(el('rows-'+key),data[key],columns[key].length);
  setButtons.forEach((b,j)=>{
    b.setAttribute('aria-pressed',String(j===i));
    b.textContent=(results?(results[j].mismatch?'✕ ':'✓ '):'')+datasets[j].name;
  });
  text('expected-label','Expected · '+data.name);
  output('sql-wanted',expected(task.id,data),result?.mismatch?.i);
  el('submitted').hidden=!result;
  const passed=results?.filter(x=>!x.mismatch).length;
  const complete=passed===datasets.length;
  const status=el('sql-status');
  status.dataset.pass=String(complete);
  el('sql-next').hidden=!complete||task.n===problems.length||embedded;
  if(!result){status.textContent='';return;}
  output('sql-actual',result.rows,result.mismatch?.i);
  status.textContent=complete?'All four samples passed. '+task.why:
    passed+' of 4 passed. '+data.name+' · '+(result.mismatch?result.mismatch.message+'. Compare your rows with the expected result.':'This sample passed. Try a marked sample.');
}
function stop(){
  clearTimeout(timer);
  worker?.terminate();
  worker=null;
  el('sql-run').disabled=false;
  el('sql-stop').hidden=true;
}
function clear(){
  stop();
  results=null;
  display(index);
}
function choose(id,move=false){
  task=problems.find(p=>p.id===id)||problems[0];
  index=0;
  el('problem').value=task.id;
  text('sql-title',task.n+'. '+task.title);
  text('sql-task',task.task);
  el('sql-tip').open=el('solution').open=false;
  el('sql-tip').querySelector('p').textContent=task.hint;
  text('solution-code',task.answer);
  text('solution-why',task.why);
  box.value=drafts.get(task.id)??task.starter;
  box.rows=Math.max(6,task.starter.split('\n').length+1);
  if(embedded)el('course').href=link('sql_embed');
  else{
    text('sql-info','');
    el('sql-manual').hidden=true;
    if(move){
      const url=new URL(location.href);
      url.searchParams.set('problem',task.id);
      url.hash='editor';
      history.replaceState(null,'',url);
    }
  }
  clear();
  if(move){
    el('sql-title').focus({preventScroll:true});
    el('editor').scrollIntoView({block:'start'});
  }
}
function link(source){
  return 'https://softwarejoe.com/sql-practice/?problem='+task.id+'&utm_source='+source+'&utm_medium=referral&utm_campaign=sql_practice#editor';
}
function announce(message){
  text('sql-status',message);
  if(el('sql-status').getBoundingClientRect().bottom>innerHeight)el('sql-status').scrollIntoView({block:'center'});
}
function run(){
  if(worker)return;
  clear();
  track('run');
  text('sql-status','Starting SQLite…');
  el('sql-run').disabled=true;
  el('sql-stop').hidden=false;
  const fail=msg=>{stop();announce(msg);};
  try{
    const instance=worker=new Worker(new URL('./practice.worker.js',import.meta.url),{type:'module'});
    timer=setTimeout(()=>fail('SQLite took too long to load. Check your connection and run again.'),15000);
    instance.onerror=e=>{e.preventDefault();if(worker===instance)fail('SQLite could not start. Reload or download the practice file.');};
    instance.onmessage=({data})=>{
      if(worker!==instance)return;
      if(data.running){
        clearTimeout(timer);
        timer=setTimeout(()=>fail('Stopped after three seconds. Try a simpler query.'),3000);
        text('sql-status','Checking four samples…');
        return;
      }
      stop();
      if(data.error){announce('SQLite · '+data.error);return;}
      results=data.results;
      const wrong=results.findIndex(r=>r.mismatch);
      if(wrong===-1){
        solved.add(task.id);
        progress(true);
        track('pass');
        if(solved.size===problems.length)track('complete');
      }else if(wrong>0)track('counterexample');
      display(wrong<0?index:wrong);
      el('sql-status').scrollIntoView({block:'center'});
    };
    instance.postMessage({id:task.id,source:box.value});
  }catch{fail('SQLite could not load. Download the SQL file to practice offline.');}
}
el('sql-stop').onclick=()=>{stop();announce('Query stopped.');};
el('sql-run').onclick=run;
el('sql-next').onclick=()=>choose(problems[task.n].id,true);
el('problem').onchange=e=>choose(e.target.value,true);
for(const [i,b] of setButtons.entries())b.onclick=()=>{if(!worker)display(i);};
box.oninput=()=>{drafts.set(task.id,box.value);if(results||worker||el('sql-status').textContent)clear();};
box.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();run();}};
el('sql-reset').onclick=()=>{drafts.delete(task.id);box.value=task.starter;clear();box.focus();};
el('sql-load').onclick=()=>{box.value=task.answer;drafts.set(task.id,box.value);clear();box.focus();track('solution');};
el('sql-tip').ontoggle=()=>{if(el('sql-tip').open)track('hint');};
if(!embedded){
  el('clear-solved').onclick=()=>{solved.clear();progress(true);};
  el('worksheet').onclick=()=>track('file');
  async function copy(embed){
    const snippet='<iframe title="SQL practice · '+task.title+'" src="https://softwarejoe.com/embed/sql-practice/?problem='+task.id+'" width="100%" height="950" loading="lazy" referrerpolicy="no-referrer"></iframe>';
    const value=embed?snippet:link('sql_class');
    el('sql-manual').hidden=true;
    try{
      await navigator.clipboard.writeText(value);
      text('sql-info',embed?'Embed code copied.':'Problem link copied.');
      track(embed?'embed':'share');
    }catch{
      text('sql-info','Select and copy the text below.');
      const manual=el('sql-manual');
      manual.hidden=false;manual.value=value;manual.select();
    }
  }
  el('copy-task').onclick=()=>copy(false);
  el('embed-task').onclick=()=>copy(true);
}
choose(new URLSearchParams(location.search).get('problem'));
progress();
el('editor').hidden=false;
