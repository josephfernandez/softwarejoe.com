import {traceReply} from './reply.mjs';

const root=document.querySelector('#chat-reply');
const get=selector=>root.querySelector(selector);
const samples=[...root.querySelectorAll('[data-copies]')];
const training=samples.flatMap(line=>Array(Number(line.dataset.copies)).fill(line.querySelector('span').textContent));
const paths=new Map([2,5].map(depth=>[depth,traceReply(training.join('\n'),depth)]));
const actions=new Set();
function track(action){
  if(actions.has(action))return;
  actions.add(action);
  window.gtag?.('event','reply_'+action);
}

let step=0;
let depth=2;
const next=get('#reply-next');
const back=get('#reply-back');
const toggle=get('#reply-depth');

function show(){
  const done=step===4;
  const item=paths.get(depth)[Math.max(0,step-1)];
  const sentence=get('#reply-words');
  const clue=document.createElement('mark');
  clue.textContent=item.context;
  sentence.replaceChildren(item.before ? item.before+' ' : '',clue);
  if(step){
    const prediction=document.createElement('strong');
    prediction.textContent=item.word+(done?'.':'');
    sentence.append(' ',prediction);
  }else sentence.append(' …');
  get('#reply-key').hidden=step===0;
  get('#reply-step').textContent=step ? 'Word '+step+' of 4' : 'Starting words';
  const reason=step===0
    ? 'The model looks at the last '+depth+' words available. Yellow shows the words it uses.'
    : 'After “'+item.context+'” it found “'+item.word+'” in '+item.count+' of '+item.total+' matches.';
  get('#reply-reason').textContent=reason;
  get('#reply-outcome').textContent=!done?'':item.seen
    ? 'Monday appears in two old cabinet messages. We still haven’t checked this order.'
    : 'Every Friday came from a tile delivery. The model just made a new promise.';
  next.textContent=done?'Start over':'Next word';
  back.disabled=!step;
  toggle.textContent='Use '+(depth===2?5:2)+' words';
  get('#reply-memory').textContent='Looking back up to '+depth+' words';
  const matching=new Set(item.lines);
  let offset=0;
  for(const sample of samples){
    const active=step>0 && matching.has(offset);
    sample.classList.toggle('matched',active);
    const count=sample.querySelector('b');
    count.textContent=(active?'✓ ':'')+sample.dataset.copies+'×';
    offset+=Number(sample.dataset.copies);
  }
}

next.addEventListener('click',()=>{
  step=(step+1)%5;
  show();
  if(step===1)track('started');
  if(step===4)track('finished');
});
back.addEventListener('click',()=>{step=Math.max(0,step-1);show()});
toggle.addEventListener('click',()=>{
  depth=depth===2?5:2;
  show();
  if(step===4)track('compared');
});
show();
get('#reply-demo').hidden=false;
