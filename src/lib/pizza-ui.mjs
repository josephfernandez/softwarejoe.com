import {classify,evaluateBatch,cases} from './pizza-inbox.mjs';
const get=id=>document.getElementById(id);
const skip=get('skip-the'),hold=get('hold-mixed');
const audit=get('audit');
const seen=new Set();
const picker=get('ticket-select');
const requested=new URLSearchParams(location.search).get('message');
let index=/^([1-9]|1[0-9]|20)$/.test(requested||'')?Number(requested)-1:0;
function count(action){
  if(seen.has(action))return;
  seen.add(action);
  window.gtag?.('event','pizza_inbox_'+action);
}
function render(){
  const {results,correct,wrong,review}=evaluateBatch(hold.checked,skip.checked);
  const {text,target,why,action,pick}=results[index];
  const {clues}=classify(text,skip.checked);
  get('message').textContent='“'+text+'”';
  picker.value=String(index+1);
  get('ticket').textContent=(index+1)+' of '+cases.length;
  const held=action==='Review';
  get('route-label').textContent=held?'Hold for':action===target?'Right team':'Wrong team';
  get('sent').textContent=held?'Review':action;
  get('sent').dataset.match=held?'hold':String(action===target);
  const note=held?(pick==='Review'?'The scores tied. ':'The model picked '+pick+', but both teams had clues. '):'';
  get('reason').textContent=note+why;
  for(const [id,team] of [['d-words','Delivery'],['b-words','Billing']]){
    get(id).textContent=clues.filter(c=>c.side===team).map(c=>c.word).join(', ')||'No clues';
  }
  get('good').textContent=correct;
  get('bad').textContent=wrong;
  get('held').textContent=review;
  audit.querySelectorAll('li b').forEach((b,i)=>b.textContent=results[i].action);
}
picker.onchange=()=>{index=Number(picker.value)-1;render();count('browse')};
function move(n){
  index=(index+cases.length+n)%cases.length;
  render();
  count('browse');
}
get('previous-ticket').onclick=()=>move(-1);
get('next-ticket').onclick=()=>move(1);
skip.onchange=()=>{render();count('word')};
hold.onchange=()=>{render();count('review')};
audit.ontoggle=()=>{if(audit.open)count('audit')};
render();
get('ticket').hidden=true;
picker.hidden=false;
get('options').hidden=false;
get('inbox').querySelector('.switches').hidden=false;
window.addEventListener('pageshow',render);
