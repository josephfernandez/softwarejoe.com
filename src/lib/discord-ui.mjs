import {stamp,parseStamp,preview,localOptions} from './discord-time.mjs';
import {inZone} from './zone-converter.mjs';

const el=id=>document.getElementById(id);
const date=el('stamp-date'),time=el('stamp-time'),zone=el('stamp-zone'),guest=el('guest-zone');
const style=el('stamp-style'),which=el('occurrence'),output=el('answer'),saved=el('stamp-saved');
const manual=el('stamp-manual'),decoded=el('decode-error'),code=el('stamp-code');
const local=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const london='Europe/London',tokyo='Asia/Tokyo';
const city=z=>z.split('/').at(-1).replaceAll('_',' ');
const popular=[local,'UTC','America/New_York','America/Chicago','America/Denver','America/Los_Angeles',
  london,'Europe/Berlin','Asia/Kolkata','Asia/Kathmandu',tokyo,'Australia/Sydney'];
const zones=new Set([...popular,...(Intl.supportedValuesOf?.('timeZone')||[]).sort((a,b)=>city(a).localeCompare(city(b)))]);
for(const field of [zone,guest]){
  for(const z of zones)field.add(new Option(city(z)+(z===local?' · Device':popular.includes(z)?'':' · '+z.split('/')[0]),z));
}
guest.value=local===london?tokyo:london;
let current,version=0;
const track=name=>window.gtag?.('event','discord_'+name);
function paint(){
  if(current==null)return;
  const now=Math.floor(Date.now()/1000);
  el('first-zone').textContent=city(zone.value)+' preview';
  el('first-preview').textContent=preview(current,style.value,zone.value,now);
  el('guest-preview').textContent=preview(current,style.value,guest.value,now);
}
function render(keep=false,instant=null){
  version++;
  current=null;
  code.textContent=saved.textContent=manual.value=decoded.textContent='';
  manual.hidden=output.hidden=el('repeated').hidden=true;
  const message=el('stamp-error');
  message.textContent='';
  const result=localOptions(date.value,time.value,zone.value);
  if(result.error){message.textContent=result.error;return}
  const items=result.options;
  if(items.length>1){
    const previous=which.value;
    which.replaceChildren(new Option('Choose a start',''));
    items.forEach(({instant,offset},i)=>which.add(new Option((i?'Second':'First')+' · UTC'+offset,String(instant))));
    which.value=instant!==null?String(instant):keep?previous:'';
    el('repeated').hidden=false;
    if(!which.value)return;
  }
  const item=items.length===1?items[0]:items.find(row=>String(row.instant)===which.value);
  try{code.textContent=stamp(item.instant,style.value)}
  catch{message.textContent='Choose a moment from 1970 through 2099 UTC.';return}
  current=item.instant;
  el('universal').textContent=item.utc+' · Unix '+current;
  paint();
  output.hidden=false;
}
function load(seconds,format,source=zone.value){
  let t=inZone(seconds,source);
  if(t.year<1970||t.year>2099){source='UTC';t=inZone(seconds,source)}
  zone.value=source;
  date.value=t.toPlainDate().toString();
  time.value=t.toPlainTime().toString({smallestUnit:'second'});
  style.value=format;
  render(false,seconds);
}
for(const input of [date,time,zone])input.addEventListener('input',()=>render());
for(const field of [which,style])field.onchange=()=>render(true);
guest.onchange=()=>{paint();track('preview')};
el('stamp-copy').onclick=async()=>{
  if(current==null)return;
  const generation=version;
  try{
    await navigator.clipboard.writeText(code.textContent);
    if(generation!==version)return;
    manual.hidden=true;
    saved.textContent='Copied. Paste as plain text in Discord.';
    track('copy');
  }catch{
    if(generation!==version)return;
    manual.hidden=false;
    manual.value=code.textContent;
    manual.focus();manual.select();
    saved.textContent='Select the code below and copy it.';
  }
};
function show(){
  el('maker').scrollIntoView();
  el('stamp-copy').focus({preventScroll:true});
}
el('decode').onclick=()=>{
  const item=parseStamp(el('tag').value);
  if(!item){decoded.textContent='Paste one Discord tag or Unix seconds from 1970 through 2099. Leave out milliseconds. The time above is unchanged.';return}
  load(item.seconds,item.style);
  track('decode');
  show();
};
el('tag').oninput=()=>decoded.textContent='';
el('tag').onkeydown=e=>{if(e.key==='Enter')el('decode').click()};
function example(){
  guest.value=tokyo;
  load(1804980600,'F',london);
  show();
}
el('try-stream').onclick=e=>{
  if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
  e.preventDefault();example();track('example');
};
function repeated(minutes){
  guest.value='America/New_York';
  load(Date.UTC(2026,10,1,8,30+minutes)/1000,'F','America/Los_Angeles');
  el('maker').scrollIntoView();
  which.focus({preventScroll:true});
}
el('try-repeat').onclick=e=>{
  if(e.ctrlKey||e.shiftKey||e.metaKey||e.altKey)return;
  e.preventDefault();repeated(0);track('repeat');
};
function start(){
  if(location.hash==='#livestream'){example();return}
  const match=/^#repeat(?:=(0|[1-9]|[1-5]\d|60))?$/.exec(location.hash);
  if(match){repeated(Number(match[1]||0));return}
  if(/^#(unix=|repeat=)/.test(location.hash)){
    const item=location.hash.startsWith('#unix=')&&parseStamp(location.hash.slice(6));
    if(item){load(item.seconds,'both');return}
    current=null;
    version++;
    el('stamp-error').textContent='Check the timestamp in this link or enter a time above.';
    output.hidden=true;
    return;
  }
  load((Math.floor(Date.now()/3600000)+1)*3600,'both');
}
el('maker').hidden=false;
start();
window.addEventListener('hashchange',()=>{if(/^#(unix=|livestream$|repeat(?:=|$))/.test(location.hash))start()});
setInterval(()=>{if(!document.hidden&&['both','R'].includes(style.value))paint()},10000);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)paint()});
