import {sections,draft,markdown,pickup} from './prd.mjs';
import {outcome} from './acceptance.mjs';
import {docx} from './prd-word.mjs';
const el=id=>document.getElementById('prd-'+id);
const sent=new Set();
function track(action){
  if(sent.has(action))return;
  sent.add(action);
  window.gtag?.('event','prd_'+action);
}
const drafts={blank:draft(false),example:draft(true)};
let version='blank',trigger;
function count(){
  const n=sections.filter(s=>drafts[version][s.key].trim()).length;
  el('count').textContent=n+' of '+sections.length+' fields filled';
}
function fit(field){
  field.style.height='auto';
  field.style.height=Math.min(field.scrollHeight+4,440)+'px';
}
function fitAll(){
  if(!el('editor').hidden)for(const s of sections)fit(el(s.key));
}
window.addEventListener('resize',fitAll);
document.fonts.ready.then(fitAll);
function show(key){
  version=key;
  el('version').value=key;
  for(const s of sections)el(s.key).value=drafts[key][s.key];
  el('status').textContent='';
  count();
  fitAll();
}
for(const s of sections)el(s.key).oninput=()=>{
  drafts[version][s.key]=el(s.key).value;
  fit(el(s.key));
  el('status').textContent='';
  count();
  track('edited');
};
for(const [name,key] of [['start','blank'],['edit','example']]){
  const button=el(name);
  button.hidden=false;
  button.onclick=()=>{
    trigger=button;
    el('editor').hidden=false;
    show(key);
    el('feature').focus({preventScroll:true});
    el('editor').scrollIntoView({block:'start'});
  };
}
el('version').onchange=()=>show(el('version').value);
el('close').onclick=()=>{
  el('editor').hidden=true;
  trigger.focus();
};
function download(word){
  const data=drafts[version];
  const file='product-requirements.'+(word?'docx':'md');
  try{
    const blob=new Blob([word?docx(data):markdown(data)],{type:word?
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document':'text/markdown;charset=utf-8'});
    const a=document.createElement('a');
    a.href=URL.createObjectURL(blob);
    a.download=file;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(a.href),10000);
    el('status').textContent='Requested '+file+'. Check your downloads before leaving.';
    track(word?'draft_word':'draft_md');
  }catch{
    el('status').textContent='The file could not be created. Your draft is still here. Copy your text before leaving.';
  }
}
el('word').onclick=()=>download(true);
el('md').onclick=()=>download(false);
for(const link of document.querySelectorAll('[data-prd]'))link.addEventListener('click',()=>track(link.dataset.prd));

let scans=[];
function render(){
  const first=outcome('pickup',{required:['North','South'],scans},false);
  const current=pickup(scans);
  el('old').textContent=first;
  el('new').textContent=current.status;
  el('log').textContent=scans.length?'Scans · '+scans.slice(-5).join(' → ')+(scans.length>5?' (last five)':''):'No scans yet';
  el('note').textContent=current.queued?'One notice queued. Any further scan leaves that count at one.':
    first!==current.status?'The first rule would send someone out too soon. The revised rule has queued zero notices.':
    'No notice queued. Each counter needs to report once.';
}
for(const button of document.querySelectorAll('[data-scan]')){
  button.onclick=()=>{scans.push(button.dataset.scan);render();track('scan')};
}
el('reset').onclick=()=>{scans=[];render()};
el('demo').hidden=false;
render();
