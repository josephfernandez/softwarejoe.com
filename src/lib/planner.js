import { weighted, points, goalFor, percent, projection } from './grades.mjs';

const root=document.querySelector('#grades');
const byId=id=>root.querySelector('#'+id);
const display=(id,val)=>{byId(id).textContent=val};
const buttons=Array.from(root.querySelectorAll('[data-mode]'));
const seen=new Set();
function event(name){
  if(!root.classList.contains('embedded')&&!seen.has(name)){
    seen.add(name);
    window.gtag?.('event',name);
  }
}
const create=(tag,text)=>{
  const el=document.createElement(tag);
  el.textContent=text;
  return el;
};
function number(id,label,max=100,min=0,whole=false){
  const el=byId(id);
  const raw=el.value.trim();
  const valid=(whole?/^\d+$/:/^(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/).test(raw);
  if(!valid||Number(raw)<min||Number(raw)>max){
    el.setAttribute('aria-invalid','true');
    throw new RangeError(label+' needs '+(whole?'a whole number':'a number')+' from '+min+' to '+max+(whole?'.':' with up to two decimal places.'));
  }
  return whole?Number(raw):Math.round(Number(raw)*100);
}

let mode='current',active=null;
const rows={current:[],weighted:[]};
function syncRows(){
  for(const list of Object.values(rows)){
    for(const row of list){
      if(row.inputs)row.values=row.inputs.map(f=>f.value);
    }
  }
}
function rowUI(){
  const container=byId('items');
  container.replaceChildren();
  if(mode==='points')return;
  const list=rows[mode];
  list.forEach((row,i)=>{
    const box=create('div','');
    box.className='entry-row';
    const name=(mode==='current'?'Pending ':'Item ')+(i+1);
    row.inputs=['Score (%)','Weight (%)'].map((label,j)=>{
      const lab=create('label',label);
      const f=document.createElement('input');
      f.inputMode='decimal'; f.id='g'+i+'-'+j;f.defaultValue=row.values[j];
      f.setAttribute('aria-label',name+' '+label);
      lab.append(f);box.append(lab);
      return f;
    });
    const del=create('button','×');
    del.type='button';del.setAttribute('aria-label','Remove '+name);
    del.disabled=mode==='weighted'&&list.length===1;
    del.onclick=()=>{
      syncRows();list.splice(i,1);rowUI();update(true);
      byId('add-grade').focus();
    };
    box.append(del);container.append(box);
  });
  const add=byId('add-grade');
  add.textContent=mode==='current'?'+ Add a pending grade':'+ Add a weighted item';
  add.disabled=list.length>=8;
}
function select(modeName){
  syncRows();
  mode=modeName;
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===mode)));
  byId('current-label').hidden=mode!=='current';
  for(const id of ['extras','weight-label','size-label'])byId(id).hidden=mode==='points';
  root.querySelectorAll('[data-points]').forEach(el=>el.hidden=mode!=='points');
  rowUI();
  update();
}
function build(){
  const goal=number('target','Target grade');
  if(mode==='points'){
    const earned=number('earned','Points earned',100000);
    const possible=number('possible','Possible points',100000,0,true);
    const exam=number('exam','Exam points',100000,1,true);
    if(earned>possible*100)throw new RangeError('Points earned cannot exceed possible points in this model.');
    const model=points(earned,possible,exam);
    return {model,goal,units:exam,description:earned/100+' of '+possible+' points so far. Final worth '+exam+' points.',
      work:'('+percent(goal)+' × '+(possible+exam)+' − '+earned/100+') ÷ '+exam};
  }
  const weight=number('weight','Final weight',100,.01);
  const units=byId('size').value.trim()===''?0:number('size','Number of questions',100000,1,true);
  const items=rows[mode].map((_,i)=>({
    grade:number('g'+i+'-0','Score '+(i+1)),weight:number('g'+i+'-1','Weight '+(i+1),100,.01)
  }));
  const total=items.reduce((a,r)=>a+r.weight,weight);
  if(mode==='current'){
    if(total>10000)throw new RangeError('The final and pending work add up to '+percent(total)+'. Reduce the weights to 100% or less.');
    const remaining=10000-total;
    byId('current').disabled=!remaining;
    const grade=remaining?number('current','Current grade'):0;
    if(remaining)items.unshift({grade,weight:remaining});
    display('assumption',remaining?'Completed work counts for '+percent(remaining)+'. Use the average before any ungraded work.':'No completed work counts toward this plan.');
  }else if(total!==10000){
    throw new RangeError('Weights including the final add up to '+percent(total)+'. '+(total>10000?'Remove ':'Add ')+percent(Math.abs(total-10000))+' to reach 100%.');
  }
  const terms=items.map(r=>percent(r.grade)+' × '+percent(r.weight));
  const model=weighted(items,weight);
  return {goal,model,units,description:(terms.length?terms.join(' + ')+'. ':'')+'Final worth '+percent(weight)+'.',
    work:'('+percent(goal)+' − ('+(terms.join(' + ')||'0%')+')) ÷ '+percent(weight)};
}
function trial(){
  if(!active)return;
  const exam=Number(byId('trial').value)*100;
  display('score',percent(exam));
  byId('partial').hidden=(exam*active.units)%10000===0;
  const projected=projection(active.model,exam,active.goal);
  display('outcome',percent(projected.value)+' overall'+(projected.roundedUpToGoal?' when rounded. Just below target before rounding.':projected.meets?' · Target met':' · Below target'));
}
function update(track=false){
  const note=byId('warning');
  active=null;
  note.hidden=true;
  byId('current').disabled=false;
  root.querySelectorAll('[aria-invalid]').forEach(el=>el.removeAttribute('aria-invalid'));
  display('pin-status','');
  display('assumption',mode==='weighted'?'Use each category average or your best estimate. Weights including the final must total 100%.':
    mode==='points'?'Use all possible points before the final. Enter a whole number of possible points and exam points.':
    'Use your current average before ungraded work.');
  try{
    active=build();
  }catch(e){
    if(!(e instanceof RangeError))throw e;
    note.hidden=false; note.textContent=e.message;
  }
  for(const id of ['answer','try','math'])byId(id).hidden=!active;
  byId('pin').disabled=!active;
  if(byId('print-grade'))byId('print-grade').disabled=!active;
  if(!active)return;
  const {model,goal,units,work}=active;
  const {need,correct,miss,impossible,secured}=goalFor(model,goal,units);
  const top=projection(model,10000,goal);
  const min=projection(model,0,goal);
  const main=impossible?'Above 100%':percent(need);
  display('result-title',impossible?'Outside this grading scale':secured?'Target already covered':'Minimum on the final');
  display('needed',main);
  const amount=impossible?'You would need '+percent(need)+' on the final.':
    secured?'Even a zero reaches the target. Check whether the exam is required.':
    correct===null?'Minimum percentage for a '+percent(goal)+' course grade.':
    mode==='points'?correct+' of '+units+' whole points':correct+' of '+units+' correct · You can miss '+miss;
  display('amount',amount);
  byId('bar').style.width=Math.min(need/100,100)+'%';
  const explain=correct!==null&&correct>0;
  byId('threshold').hidden=!explain;
  if(explain){
    const describe=count=>{
      const p=projection(model,count,goal,units);
      return count+'/'+units+' gives '+percent(p.value)+' overall'+(p.roundedUpToGoal?' when rounded, just below target':'');
    };
    display('threshold',describe(correct-1)+'. '+describe(correct)+'.');
  }
  byId('summary').hidden=explain;
  display('summary','With a 100% final, your course grade is '+percent(top.value)+(top.roundedUpToGoal?' when rounded, just short of the target.':'.'));
  display('work',work+' = '+(secured?'zero or less. A zero gives you '+percent(min.value)+' overall.':percent(need)+' (minimum at two decimal places).'));
  active.result=main+' · '+amount;
  trial();
  if(track)event('grade_calculator_used');
}
function reset(){
  byId('entry').querySelectorAll('input').forEach(f=>f.value=f.defaultValue);
  byId('trial').value='90';
  rows.current=[];
  rows.weighted=[{values:['90','40']},{values:['83','30']}];
  select('current');
}
buttons.forEach(b=>b.onclick=()=>{select(b.dataset.mode);event('grade_method_changed')});
byId('entry').oninput=()=>update(true);
byId('add-grade').onclick=()=>{
  syncRows();
  rows[mode].push({values:mode==='current'?['90','10']:['','']});
  rowUI();update(true);
  rows[mode].at(-1).inputs[0].focus();
};
byId('trial').oninput=()=>{trial();event('grade_scenario_used')};
byId('reset-grade').onclick=reset;
byId('pin').onclick=()=>{
  if(!active)return;
  const card=create('article','');
  const {model,goal,description,result}=active;
  const mark=Number(byId('trial').value)*100;
  const guess=projection(model,mark,goal);
  card.append(create('b','Goal '+percent(goal)),create('p',description),create('strong',result),
    create('p','A '+percent(mark)+' final gives '+percent(guess.value)+' overall.'+(guess.roundedUpToGoal?' Below target before rounding.':'')+(byId('partial').hidden?'':' Requires partial credit.')));
  const remove=create('button','Remove plan');
  remove.type='button';
  remove.onclick=()=>{card.remove();byId('compare').hidden=!byId('plans').children.length;display('pin-status','Plan removed.');byId('pin').focus()};
  card.append(remove);
  byId('plans').append(card);
  byId('compare').hidden=false;
  display('pin-status','Plan added below. Change a score to compare another.');
  event('grade_plan_compared');
};
byId('clear-plans').onclick=()=>{
  byId('plans').replaceChildren();
  byId('compare').hidden=true;
  display('pin-status','Comparison cleared.');
  byId('pin').focus();
};
byId('print-grade')?.addEventListener('click',()=>{event('grade_print');window.print()});
reset();
byId('planner').hidden=false;
window.addEventListener('pageshow',()=>update());
