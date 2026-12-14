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
let measure=Number(params.get('measure')==='staff');
const sent=new Set();
function track(action){
  if(embedded||sent.has(action))return;
  sent.add(action);
  window.gtag?.('event','usage_map_'+action);
}
function render(){
  const code=select.value;
  questions.forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===measure)));
  for(const tile of tiles){
    const id=tile.dataset.code;
    const [pct,se]=JSON.parse(tile.dataset.pair)[measure];
    const withheld=pct==='S';
    const name=select.querySelector('option[value="'+id+'"]').textContent;
    const result=withheld?'Withheld':pct+'%';
    tile.dataset.band=withheld?'4':String([20,25,30].filter(n=>Number(pct)>=n).length);
    tile.title=name+' · '+result+(withheld?'':' · SE '+se);
    tile.setAttribute('aria-label',tile.title);
    tile.setAttribute('aria-pressed',String(code===id));
    if(code===id){
      const reading=root.querySelector('strong');
      const error=document.createElement('span');
      error.textContent=withheld?'':' · SE '+se;
      reading.replaceChildren(result,error);
      reading.setAttribute('aria-label',name+' · '+questions[measure].textContent+' · '+result+error.textContent);
    }
  }
  get('state-series').href=article+'?group=state-'+code+'&period=202624#usage-history';
  if(embedded)return;
  const query='?state='+code+'&measure='+(measure?'staff':'business');
  get('map-link').value='https://softwarejoe.com'+article+query+'#state-map';
  get('map-html').value='<iframe src="https://softwarejoe.com/embed/ai-use-by-state/'+query.replace('&','&amp;')+'" title="AI use by state, November 2026" width="100%" height="790" style="border:0" loading="lazy" referrerpolicy="no-referrer"></iframe>';
  get('map-status').textContent='';
}
function change(){render();track('changed')}
select.onchange=change;
questions.forEach((button,i)=>button.onclick=()=>{measure=i;change()});
for(const tile of tiles)tile.onclick=()=>{select.value=tile.dataset.code;change()};
if(share){
  share.hidden=false;
  share.ontoggle=()=>{if(share.open)track('share')};
  for(const field of share.querySelectorAll('input,textarea'))field.onclick=()=>field.select();
  get('copy-map').onclick=async()=>{
    const field=get('map-html');
    const value=field.value;
    try{
      await navigator.clipboard.writeText(value);
      if(field.value===value)get('map-status').textContent='Embed code copied.';
      track('copied');
    }catch{
      field.select();
      get('map-status').textContent='Select Copy to use the highlighted code.';
    }
  };
}
render();
get('map-controls').hidden=false;
window.addEventListener('pageshow',render);
