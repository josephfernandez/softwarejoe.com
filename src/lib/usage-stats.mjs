const root=document.getElementById('usage');
const get=id=>root.querySelector('#usage-'+id);
const rows=JSON.parse(get('data').textContent);
const group=get('group'),period=get('period');
const seen=new Set();
function track(event){
  if(seen.has(event))return;
  seen.add(event);
  window.gtag?.('event','ai_usage_'+event);
}
const params=new URLSearchParams(location.search);
for(const control of [group,period]){
  const value=params.get(control===group?'group':'period');
  if([...control.options].some(o=>o.value===value))control.value=value;
  control.onchange=()=>{render();track('changed');};
}
let copy;
function render(){
  const caption=[group,period].map(el=>el.selectedOptions[0].textContent).join(' · ');
  get('caption').textContent=caption;
  get('manual').hidden=true;
  get('feedback').textContent='';
  const notes=[caption];
  const values=[];
  root.querySelectorAll('.reading').forEach((card,i)=>{
    const [pct,se]=rows[group.value+'-'+period.value+'-'+(7+i)];
    const missing=pct==='S';
    values.push(missing?null:Number(pct));
    card.querySelector('strong').textContent=missing?'Withheld':pct+'%';
    card.querySelector('.rail').hidden=missing;
    card.querySelector('i').style.width=missing?'0%':pct+'%';
    card.querySelector('small').textContent=missing?'Census suppressed this estimate.':'Standard error · '+se+' percentage points';
    notes.push(card.querySelector('span').textContent+' · '+(missing?'Withheld':pct+'% of employers (standard error '+se+' points)'));
  });
  const [a,b]=values;
  const gap=Math.abs(b-a).toFixed(1);
  get('diff').textContent=values.includes(null)?'A comparison needs both estimates.':a===b?
    'Both estimates round to the same percentage.':
    'The employee question came in '+gap+' percentage point'+(gap==='1.0'?'':'s')+(a<b?' higher.':' lower.');
  const url=new URL(location.pathname,location.origin);
  url.searchParams.set('group',group.value);
  url.searchParams.set('period',period.value);
  url.hash='usage';
  copy=notes.concat(['US Census Bureau, Business Trends and Outlook Survey. Comparison by Joe Fernandez, Software Joe.',url.href]).join('\n');
}
get('copy').onclick=async()=>{
  const value=copy;
  try{
    await navigator.clipboard.writeText(value);
    if(copy===value)get('feedback').textContent='Figures and source copied.';
    track('copied');
  }catch{
    if(copy!==value)return;
    const box=get('manual');
    box.value=value;
    box.hidden=false;
    box.select();
  }
};
window.addEventListener('pageshow',render);
render();
root.querySelector('.pick').hidden=false;
get('copy').hidden=false;
