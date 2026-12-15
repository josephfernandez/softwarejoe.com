import {seriesFor,quotation,drawSlide} from './usage-slide.mjs';
import {chartHTML,chartDocument} from './usage-embed.mjs';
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
    render(true);track('changed');
  };
}
narrow(params.get(narrowBy())||'');
subgroup.onchange=()=>{render(true);track('changed');if(subgroup.value)track('narrowed');};
let copy;
let series,reference;
const seriesPanel=get('history');
const embedPanel=get('embed'),code=get('code'),status=get('status');
const preview=get('preview').attachShadow({mode:'open'});
function updateEmbed(url){
  const sample=series.samples.find(s=>s.period===period.value);
  const html=chartHTML(series.heading,sample,url.searchParams);
  code.value=html;
  preview.innerHTML=html;
  get('export').hidden=!html;
  status.textContent=html?'':'Census withheld both estimates. Choose a different group or period.';
}
embedPanel.addEventListener('toggle',()=>{if(embedPanel.open)track('embed_open')});
get('copy-html').onclick=async()=>{
  const html=code.value;
  if(!html)return;
  try{
    await navigator.clipboard.writeText(html);
    if(code.value===html)status.textContent='Chart HTML copied.';
    track('embed_copy');
  }catch{
    if(code.value!==html)return;
    code.focus();
    code.select();
    status.textContent='Copy the selected HTML to use the chart.';
  }
};
get('save-html').onclick=()=>{
  if(!code.value)return;
  const file=URL.createObjectURL(new Blob([chartDocument(code.value)],{type:'text/html;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=file;
  link.download=series.file.replace('2026.png',period.value+'.html');
  link.click();
  setTimeout(()=>URL.revokeObjectURL(file),30000);
  track('embed_save');
};
function updateSeries(key,size,heading,url){
  series=seriesFor(rows,joint,key,size,heading);
  updateEmbed(url);
  url.hash='usage-history';
  reference=quotation(series,url.href);
  get('subject').textContent=heading;
  get('sample').replaceChildren(...series.samples.map(({date,pair})=>{
    const line=document.createElement('div');
    const time=document.createElement('b');
    line.setAttribute('role','row');
    time.setAttribute('role','rowheader');
    time.textContent=date;
    line.append(time);
    for(const m of pair){
      const cell=document.createElement('span');
      cell.setAttribute('role','cell');
      cell.textContent=m?m.value+'%':'Withheld';
      if(m){
        const note=document.createElement('small');
        note.textContent='SE '+m.error;
        cell.append(note);
      }
      line.append(cell);
    }
    return line;
  }));
  get('save').hidden=!series.available;
  get('quote').hidden=!series.available;
  get('notice').textContent=series.available?'':'Census withheld all six estimates for this group. Try a broader group.';
  get('fallback').hidden=true;
}

seriesPanel.addEventListener('toggle',()=>{if(seriesPanel.open)track('series_open')});
get('quote').onclick=async()=>{
  const value=reference;
  try{
    await navigator.clipboard.writeText(value);
    if(value===reference)get('notice').textContent='Figures, source and link copied.';
    track('series_copied');
  }catch{
    if(value!==reference)return;
    const box=get('fallback');
    box.value=value;
    box.hidden=false;
    box.select();
  }
};
get('save').onclick=async()=>{
  const chosen=series;
  if(!chosen.available)return;
  const button=get('save');
  button.disabled=true;
  try{
    await document.fonts.ready;
    const canvas=document.createElement('canvas');
    drawSlide(canvas,chosen);
    const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));
    if(!blob)throw Error('Image unavailable');
    if(chosen!==series)return;
    const file=URL.createObjectURL(blob);
    const a=document.createElement('a');
    a.download=chosen.file;
    a.href=file;
    a.click();
    setTimeout(()=>URL.revokeObjectURL(file),30000);
    get('notice').textContent='Chart prepared for download.';
    track('series_png');
  }catch{
    if(chosen===series)get('notice').textContent='Couldn’t create a chart here. Try copying the figures instead.';
  }finally{button.disabled=false;}
};
function render(sync=false){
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
  if(sync){
    // Keep shared links and the current selection consistent, even if a reader
    // returns to the original link in this tab. Avoid adding a history entry per edit.
    const current=new URL(location.href);
    for(const key of ['group','size','sector','period']) current.searchParams.delete(key);
    for(const [key,value] of url.searchParams) current.searchParams.set(key,value);
    current.hash=embedPanel.open?'usage-embed':seriesPanel.open?'usage-history':'usage';
    try{window.history.replaceState(window.history.state,'',current);}catch{ /* The copy link still works in restricted frames. */ }
  }
  copy=notes.concat(['US Census Bureau, Business Trends and Outlook Survey. Comparison by Joe Fernandez, Software Joe.',url.href]).join('\n');
  const label=controls.slice(0,-1).map(el=>el.selectedOptions[0].textContent).join(' · ');
  updateSeries(pair?'sector-'+sector:group.value,pair?size:'',label,url);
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
seriesPanel.hidden=false;
embedPanel.hidden=false;
function followHistory(){
  if(location.hash==='#usage-embed'){
    embedPanel.open=true;
    embedPanel.scrollIntoView({block:'start',behavior:'instant'});
  }
  if(location.hash==='#usage-history'){
    seriesPanel.open=true;
    seriesPanel.scrollIntoView({block:'start',behavior:'instant'});
  }
}
followHistory();
window.addEventListener('hashchange',followHistory);
