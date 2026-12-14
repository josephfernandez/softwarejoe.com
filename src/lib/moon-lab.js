import {train,draw,starter,examples} from './tiny-language-model.mjs';
const $=id=>document.getElementById(id);
const depths=[...document.querySelectorAll('#moon-lab [data-depth]')];
let depth=4;
const tracked=new Set();
function track(action){
  if(tracked.has(action))return;
  tracked.add(action);
  window.gtag?.('event','moon_'+action);
}
function render(sample=false){
  const source=$('training').value;
  const prompt=$('prompt').value.trim();
  const model=train(source,prompt,depth);
  const {matches,choices,context}=model;
  const total=matches.length;
  const winner=choices[0];
  const tie=winner&&winner.n===choices[1]?.n;
  const word=sample?draw(model,Math.random()):winner?.word;
  const root=$('chances');
  root.replaceChildren();
  for(const item of choices){
    const row=document.createElement('div');
    const label=document.createElement('b');
    label.textContent=item.word;
    const meter=document.createElement('meter');
    meter.max=total;meter.value=item.n;meter.setAttribute('aria-label',item.word);
    const n=document.createElement('span');
    n.textContent=item.n+'/'+total+' · '+(item.p<.005?'<1':Math.round(item.p*100))+'%';
    row.append(label,meter,n);
    root.append(row);
  }
  const mark=document.createElement('mark');
  mark.id='guess';
  mark.textContent=word??'?';
  $('phrase').replaceChildren(prompt+' ',mark);
  $('moon-lab').style.setProperty('--moon',word==='cheese'?'#ffca52':word==='ice'?'#9edcfb':'#fff1cd');
  const key='“'+context.join(' ')+'”';
  const message=!context.length?'Enter a phrase in the editor.':!total?
    'No word follows '+key+' in these examples. Try a shorter context or add a line.':
    (sample?'Drew “'+word+'” at random. ':tie?'Tie. Showing “'+word+'” because it appeared first. ':'Favorite · “'+word+'”. ')+
    key+' has '+total+(total===1?' match':' matches')+' with a next word. '+
    (sample?'Each match has an equal chance.':depth===2&&prompt===starter?'The model can’t see the word “Moon.”':'');
  $('explain').textContent=message;
  $('draw').disabled=!total;
  $('cheese').disabled=source.length+2*(examples[2].length+1)>2000;
  for(const b of depths)b.setAttribute('aria-pressed',String(Number(b.dataset.depth)===depth));
}
function reset(){
  $('training').value=examples.join('\n');$('prompt').value=starter;
  depth=4;
  $('copy-note').textContent='';
  render();
}
$('cheese').onclick=()=>{
  $('training').value+='\n'+examples[2]+'\n'+examples[2];
  render();track('teach');
};
$('draw').onclick=()=>{render(true);track('draw')};
$('restart').onclick=reset;
for(const b of depths)b.onclick=()=>{depth=Number(b.dataset.depth);render();track('context')};
$('apply-model').onclick=()=>{
  render();track('remix');
  $('moon-lab').scrollIntoView({block:'start'});
};
for(const id of ['training','prompt'])$(id).oninput=()=>render();
$('share-moon').onclick=async()=>{
  const url='https://softwarejoe.com/blog/how-does-ai-work/?utm_source=moon_lab&utm_medium=referral&utm_campaign=explore#moon-lab';
  try{
    await navigator.clipboard.writeText(url);
    $('copy-note').textContent='Link copied. It opens the original eight examples.';
    track('share');
  }catch{
    const input=document.createElement('input');
    input.value=url;input.readOnly=true;input.setAttribute('aria-label','Experiment link');
    $('copy-note').replaceChildren(input);input.select();
  }
};
render();
$('lab-controls').hidden=false;
