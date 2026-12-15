const root=document.getElementById('state-map');
const embedded=root.dataset.mode==='embed';
const get=id=>root.querySelector('#'+id);
const questions=[...root.querySelectorAll('.questions button')];
const tiles=[...root.querySelectorAll('.tiles button')];
const select=get('map-place');
const params=new URLSearchParams(location.search);
const article='/blog/ai-usage-statistics/';
const share=get('share-state');
const codes=new Set(tiles.map(t=>t.dataset.code));
if(codes.has(params.get('state')))select.value=params.get('state');
const modes=['business','staff','unsure'];
const outcomes=['used AI in a business function','reported that employees used generative AI for work','answered “do not know” when asked whether employees used generative AI for work'];
const contexts=['reporting business AI use','reporting staff used generative AI for work','unsure whether staff used generative AI for work'];
let measure=Math.max(0,modes.indexOf(params.get('measure')));
const sent=new Set();
function track(action){
  if(embedded||sent.has(action))return;
  sent.add(action);
  window.gtag?.('event','usage_map_'+action);
}
function render(){
  const code=select.value;
  questions.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===measure)));
  const unsure=measure===2;
  const bands=unsure?[10,15,20]:[20,25,30];
  get('map-context').textContent='Share of employers '+contexts[measure]+'.';
  root.querySelectorAll('li span').forEach((label,i)=>{
    label.textContent=['Below '+bands[0]+'%',bands[0]+'–'+(bands[1]-.1)+'%',bands[1]+'–'+(bands[2]-.1)+'%',bands[2]+'% or more','Withheld'][i];
  });
  let quote='';
  for(const tile of tiles){
    const id=tile.dataset.code;
    const [pct,se]=unsure?JSON.parse(tile.dataset.unsure):JSON.parse(tile.dataset.pair)[measure];
    const withheld=pct==='S';
    const name=select.querySelector('option[value="'+id+'"]').textContent;
    const result=withheld?'Withheld':pct+'%';
    tile.dataset.band=withheld?'4':String(bands.filter(n=>Number(pct)>=n).length);
    tile.title=name+' · '+result+(withheld?'':' · SE '+se);
    tile.setAttribute('aria-label',id+' · '+tile.title);
    tile.setAttribute('aria-pressed',String(code===id));
    if(code===id){
      quote=withheld
        ? name+' · Census withheld the estimate for the share of employers who '+outcomes[measure]+' for November 2–15, 2026.'
        : 'For November 2–15, 2026, an estimated '+result+' of employers in '+name+' '+outcomes[measure]+'. The standard error was '+se+' percentage points.';
      const reading=root.querySelector('strong');
      const error=document.createElement('span');
      error.textContent=withheld?'':' · SE '+se;
      reading.replaceChildren(result,error);
      reading.setAttribute('aria-label',name+' · '+questions[measure].textContent+' · '+result+error.textContent);
    }
  }
  get('state-series').href=unsure?(embedded?article:'')+'#unsure-'+code:article+'?group=state-'+code+'&period=202624#usage-history';
  if(embedded)return;
  const query='?state='+code+'&measure='+modes[measure];
  get('map-link').value='https://softwarejoe.com'+article+query+'#state-map';
  get('map-quote').value=quote+'\nUS Census Bureau, Business Trends and Outlook Survey. Analysis by Joe Fernandez, Software Joe.\n'+get('map-link').value;
  get('quote-status').textContent='';
  get('map-html').value='<iframe src="https://softwarejoe.com/embed/ai-use-by-state/'+query.replace('&','&amp;')+'" title="AI use by state, November 2026" width="100%" height="790" style="border:0" loading="lazy" referrerpolicy="no-referrer"></iframe>';
  get('map-status').textContent='';
}
function change(){render();track('changed')}
select.onchange=change;
questions.forEach((button,i)=>button.onclick=()=>{measure=i;change()});
for(const tile of tiles)tile.onclick=()=>{select.value=tile.dataset.code;change()};
if(share){
  const history=get('unsure-history');
  function openTable(){
    if(location.hash==='#unsure-history'||/^#unsure-[A-Z]{2}$/.test(location.hash)){
      history.open=true;
      get(location.hash.slice(1))?.scrollIntoView({block:'center'});
    }
  }
  window.addEventListener('hashchange',openTable);
  get('state-series').addEventListener('click',()=>{if(measure===2)history.open=true});
  openTable();
  share.hidden=false;
  share.ontoggle=()=>{if(share.open)track('share')};
  for(const field of share.querySelectorAll('input,textarea'))field.onclick=()=>field.select();
  for(const [button,target,status,message,action] of [
    ['copy-map','map-html','map-status','Embed code copied.','copied'],
    ['copy-quote','map-quote','quote-status','Citation copied.','citation']
  ])get(button).onclick=async()=>{
    const field=get(target);
    const value=field.value;
    try{
      await navigator.clipboard.writeText(value);
      if(field.value===value)get(status).textContent=message;
      track(action);
    }catch{
      if(field.value!==value)return;
      field.select();
      get(status).textContent='Select Copy to use the highlighted text.';
    }
  };
}
render();
get('map-controls').hidden=false;
window.addEventListener('pageshow',render);
