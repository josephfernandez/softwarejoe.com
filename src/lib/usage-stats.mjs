const root=document.getElementById('usage');
const get=id=>root.querySelector('#usage-'+id);
const rows=JSON.parse(get('data').textContent);
const joint=JSON.parse(get('joint').textContent);
const group=get('group'),period=get('period'),subgroup=get('subgroup');
function narrowBy(){
  if(/^sector-\d+$/.test(group.value))return 'size';
  if(group.value.startsWith('size-'))return 'sector';
  return '';
}
function narrow(selected=''){
  const dimension=narrowBy();
  get('narrow').hidden=!dimension;
  subgroup.replaceChildren();
  if(!dimension)return;
  const size=dimension==='size';
  get('narrow').querySelector('span').textContent=size?'Company size':'Industry';
  subgroup.add(new Option(size?'All employer sizes':'All industries',''));
  for(const o of group.options){
    if(o.value.startsWith(dimension+'-')&&o.value!=='sector-XX'){
      const code=o.value.split('-')[1];
      subgroup.add(new Option(o.text,code,false,code===selected));
    }
  }
}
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
  control.onchange=()=>{
    if(control===group)narrow();
    render();track('changed');
  };
}
narrow(params.get(narrowBy())||'');
subgroup.onchange=()=>{render();track('changed');if(subgroup.value)track('narrowed');};
let copy;
function render(){
  const selected=narrowBy()&&subgroup.value;
  const base=group.value.split('-')[1];
  const sector=narrowBy()==='size'?base:subgroup.value;
  const size=narrowBy()==='size'?subgroup.value:base;
  const pair=selected?joint[[sector,size,period.value].join('-')]:null;
  const link=get('download');
  link.href=pair?'/ai-industry-size.csv':'/ai-usage-2026.csv';
  link.textContent=pair?'Industry and size data (CSV)':'Download data (CSV)';
  const controls=pair?(narrowBy()==='size'?[group,subgroup,period]:[subgroup,group,period]):[group,period];
  const caption=controls.map(el=>el.selectedOptions[0].textContent).join(' · ');
  get('caption').textContent=caption;
  get('manual').hidden=true;
  get('feedback').textContent='';
  const notes=[caption];
  const values=[];
  root.querySelectorAll('.reading').forEach((card,i)=>{
    const [pct,se]=pair?pair.slice(i*2,i*2+2):rows[group.value+'-'+period.value+'-'+(7+i)];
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
  url.searchParams.set('group',pair?'sector-'+sector:group.value);
  if(pair)url.searchParams.set('size',size);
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
window.addEventListener('pageshow',()=>{
  narrow(subgroup.value);
  render();
});
render();
root.querySelector('.pick').hidden=false;
get('copy').hidden=false;
