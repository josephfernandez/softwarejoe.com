import {samples,section,downloadPage,recover,validate,limits} from './faq.mjs';

const el=id=>document.getElementById(id);
const bench=el('workbench'),rows=el('rows'),editor=el('editor');
const views=el('examples'),bar=bench.querySelector('.bar'),choices=bench.querySelector('.choices');
const drafts=new Map(samples.map(s=>[s.id,structuredClone(s)]));
const sent=new Set();
let active='bakery',removed,revision=0,read=0;
const current=()=>drafts.get(active);
function track(name){
  if(sent.has(name))return;
  sent.add(name);
  window.gtag?.('event','faq_'+name);
}
function resetMessages(){
  revision++;
  el('field-error')?.remove();
  el('problem').textContent='';
  el('feedback').textContent='';
  el('load-note').textContent='';
  el('fallback').hidden=true;
  el('fallback').querySelector('textarea').value='';
  editor.querySelectorAll('[aria-invalid]').forEach(e=>{e.removeAttribute('aria-invalid');e.removeAttribute('aria-describedby')});
}
function draw(){
  views.innerHTML=section(current());
}
function editing(on){
  editor.hidden=!on;
  views.hidden=on;
  el('change').setAttribute('aria-expanded',String(on));
  el('change').textContent=on?'Preview FAQ':'Edit this FAQ';
}
function ready(){
  const problem=validate(current());
  if(!problem)return true;
  const [key,message]=problem;
  const field=el(key==='title'?'name':key);
  field.setAttribute('aria-invalid','true');
  const note=document.createElement('p');
  note.className=note.id='field-error';note.textContent=message;
  field.setAttribute('aria-describedby',note.id);
  field.closest('label').after(note);
  el('problem').textContent=message;
  field.focus();
  return false;
}
function field(text,tag,id,value,max){
  const label=document.createElement('label');
  label.textContent=text;
  const input=document.createElement(tag);
  input.id=id;
  input.maxLength=max;
  input.value=value;
  input.required=true;
  if(tag==='textarea')input.rows=3;
  label.append(input);
  return label;
}
function paintRows(){
  rows.replaceChildren();
  const {pairs}=current();
  pairs.forEach(([q,a],i)=>{
    const group=document.createElement('fieldset');
    const legend=document.createElement('legend');
    legend.textContent='Question '+(i+1);
    const actions=document.createElement('div');
    actions.className='row-actions';
    for(const [key,label,disabled] of [['up','Move up',i===0],['down','Move down',i===pairs.length-1],['remove','Remove',pairs.length===1]]){
      const b=document.createElement('button');
      b.type='button';b.disabled=disabled;b.textContent=label;
      b.dataset.index=String(i);b.dataset.action=key;
      b.setAttribute('aria-label',label+' · question '+(i+1));
      actions.append(b);
    }
    group.append(legend,field('Customer question','input','q'+i,q,limits.question),field('Answer','textarea','a'+i,a,limits.answer),actions);
    rows.append(group);
  });
  el('add').disabled=pairs.length>=limits.rows;
  el('undo').hidden=!removed||el('add').disabled;
}
function choose(key){
  resetMessages();
  active=key;removed=null;
  for(const b of choices.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.sample===active));
  const m=current();
  el('layout').value=m.list?'list':'accordion';
  el('name').value=m.title;
  el('contact').value=m.contact;
  paintRows();
  editing(!!validate(m));
  if(editor.hidden)draw();
}
function switchView(){
  resetMessages();
  if(editor.hidden){
    editing(true);
    el('name').focus();
    track('open');
  }else if(ready()){
    draw();editing(false);
    el('change').focus({preventScroll:true});
    bar.scrollIntoView({block:'start'});
  }
}
el('change').onclick=switchView;
editor.noValidate=true;
editor.onsubmit=e=>{e.preventDefault();switchView()};
editor.oninput=e=>{
  resetMessages();
  const {id,value}=e.target;
  const m=current();
  if(id==='name')m.title=value;
  else if(id==='contact')m.contact=value;
  else m.pairs[Number(id.slice(1))][id[0]==='q'?0:1]=value;
  track('edited');
};
rows.onclick=e=>{
  const target=e.target.closest('button');
  if(!target)return;
  const i=Number(target.dataset.index),action=target.dataset.action;
  const {pairs}=current();
  resetMessages();
  const [entry]=pairs.splice(i,1);
  let to;
  if(action==='remove'){
    removed={entry,i};
    to=Math.min(i,pairs.length-1);
  }else{
    to=i+(action==='up'?-1:1);
    pairs.splice(to,0,entry);
  }
  paintRows();
  el('q'+to).focus();
  track('edited');
};
el('add').onclick=()=>{
  const {pairs}=current();
  if(pairs.length>=limits.rows)return;
  resetMessages();
  pairs.push(['','']);
  paintRows();
  el('q'+(pairs.length-1)).focus();
  track('edited');
};
el('undo').onclick=()=>{
  const {pairs}=current();
  if(!removed||pairs.length>=limits.rows)return;
  resetMessages();
  const {i,entry}=removed;
  pairs.splice(i,0,entry);removed=null;
  paintRows();el('q'+i).focus();
};
el('layout').onchange=()=>{
  resetMessages();
  current().list=el('layout').value==='list';
  if(editor.hidden)draw();
  track('layout');
};
choices.onclick=e=>{
  const key=e.target.closest('button')?.dataset.sample;
  if(!key||active===key)return;
  choose(key);
  track('sample');
};
el('save').onclick=()=>{
  resetMessages();
  if(!ready())return;
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([downloadPage(current())],{type:'text/html;charset=utf-8'}));
  link.download='faq.html';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  el('feedback').textContent='Open faq.html to check your page. Keep it to edit again here.';
  track('download');
};
el('copy').onclick=async()=>{
  resetMessages();
  if(!ready())return;
  const code=section(current()),id=revision;
  try{
    await navigator.clipboard.writeText(code);
    if(id!==revision)return;
    el('feedback').textContent='Copied. Paste into an HTML block on your website.';
    track('copied');
  }catch{
    if(id!==revision)return;
    el('fallback').hidden=false;
    const text=el('fallback').querySelector('textarea');
    text.value=code;text.focus();text.select();
    el('feedback').textContent='Use your device’s copy command.';
  }
};
el('restore').onchange=async e=>{
  const file=e.target.files[0];
  if(!file)return;
  e.target.value='';
  const ticket=++read;
  resetMessages();
  const rev=revision;
  let draft;
  try{if(file.size<=512*1024)draft=recover(await file.text())}catch{/* unreadable file */}
  if(ticket!==read||rev!==revision)return;
  if(!draft){
    el('load-note').textContent='Choose an unchanged FAQ file from this editor or the chatbot builder. Your work is still here.';
    return;
  }
  const n=1+drafts.size-samples.length;
  const key='saved'+n;
  const button=document.createElement('button');
  button.dataset.sample=key;
  button.textContent='Saved '+n;
  button.type='button';
  choices.append(button);
  drafts.set(key,draft);choose(key);button.focus();
  el('load-note').textContent='Opened as Saved '+n+'. Choose Edit this FAQ to make changes.';
  track('reopened');
};
const key=new URLSearchParams(location.search).get('example');
choose(drafts.has(key)?key:active);
for(const element of [bench.querySelector('.controls'),bar,bench.querySelector('.actions'),el('tip')])element.hidden=false;
