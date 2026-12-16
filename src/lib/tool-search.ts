import {searchDirectory,restoreDayResult} from './find.mjs';

// Build the local list from the same links visitors see without JavaScript.
const node=(id:string)=>document.getElementById(id)!;
const input=node('task-input') as HTMLInputElement;
const topics=node('topic-filter') as HTMLSelectElement;
const sections=Array.from(document.querySelectorAll<HTMLElement>('[data-topic]'));
const list=node('task-list');
const play=node('joe-and-bill');
const index:string[][]=[];
const originals=new Map<string,{link?:HTMLAnchorElement,note:string}>();
for(const a of document.querySelectorAll<HTMLAnchorElement>('.catalog a, #sheets .file, #sheets .cta-button, #startup-kit a')){
  const href=a.getAttribute('href')!;
  const row=a.closest('.item');
  const title=row?row.querySelector('h4')!.textContent!.replace('→','').trim()+' (CSV)':
    (a.querySelector('strong')||a).textContent!.replace(/[↓→]/g,'').trim();
  const note=row?row.querySelector('p')!.textContent!:
    a.querySelector('span')?.textContent||a.closest('p')?.textContent?.slice(a.textContent!.length).trim()||
    'Get the Excel workbook with all eight small business templates.';
  index.push([href,'Tool',title,note+' '+(a.dataset.hint||'')+(row?' spreadsheet worksheet template':'')]);
  originals.set(href,{link:a,note});
}
for(const panel of document.querySelectorAll<HTMLDetailsElement>('#widgets details')){
  const href='#'+panel.id;
  const title=panel.querySelector('summary')!.textContent!;
  const note=panel.querySelector('p')!.textContent!;
  index.push([href,'Tool',title,note+' '+panel.dataset.hint+' free website embed HTML preview code offline widgets calculator']);
  originals.set(href,{note});
}
const logged=new Set<string>();
function log(action:string){
  if(logged.has(action))return;
  logged.add(action);
  (window as Window & {gtag?:(...args:string[])=>void}).gtag?.('event','tools_search_'+action);
}
// Keep only catalog destinations on this history entry. Never store typed text.
const byUrl=new Map(index.map(row=>[row[0],row]));
function forget(){
  if(!history.state?.sjTools)return;
  const state={...history.state};
  delete state.sjTools;
  history.replaceState(state,'');
}
function restore(){
  const saved=history.state?.sjTools;
  if(!saved||location.hash||!Array.isArray(saved.links)||saved.links.length>byUrl.size)return;
  const urls:string[]=saved.links;
  if(!urls.includes(saved.selected)||new Set(urls).size!==urls.length)return;
  const pages:string[][]=[];
  for(const url of urls){
    const row=byUrl.get(url)??restoreDayResult(byUrl,url);
    if(!row||row[0]!==url)return;
    pages.push(row);
  }
  reset();
  topics.value='';
  sections.forEach(group=>group.hidden=true);
  play.hidden=true;
  node('tool-results').hidden=false;
  paint(pages,urls.length===1?'Previous result':urls.length+' previous results');
  const link=list.children[urls.indexOf(saved.selected)] as HTMLAnchorElement;
  log('return');
  link.dataset.returned='';
  requestAnimationFrame(()=>{
    if(!link.isConnected)return;
    const rect=link.getBoundingClientRect();
    if(rect.top<70||rect.bottom>innerHeight)link.scrollIntoView({block:'center',behavior:'instant'});
    link.focus({preventScroll:true});
  });
}
window.addEventListener('pageshow',event=>{
  const navigation=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined;
  if(event.persisted||navigation?.type==='back_forward')queueMicrotask(restore);
  else forget();
});
window.addEventListener('popstate',()=>{if(!location.hash)queueMicrotask(restore)});
topics.addEventListener('change',forget);
function reset(){
  play.hidden=false;
  input.value='';
  node('tool-results').hidden=true;
  list.replaceChildren();
}
function browse(){
  forget();
  reset();
  topics.value='';
  sections.forEach(group=>group.hidden=false);
  input.focus();
}
function show(){
  forget();
  const query=input.value.trim();
  topics.value='';
  if(location.hash)history.replaceState(history.state,'',location.pathname+location.search);
  sections.forEach(group=>group.hidden=!!query);
  play.hidden=!!query;
  node('tool-results').hidden=!query;
  list.replaceChildren();
  if(!query)return;
  log('used');
  const {pages,related}=searchDirectory(index,query);
  paint(pages,related?'Closest matches':pages.length===0?'No tools found':pages.length===1?'1 result':pages.length+' results');
}
function paint(pages:string[][],headingText:string){
  node('task-count').textContent=headingText;
  node('task-empty').hidden=!!pages.length;
  for(const [url,,title,hint] of pages){
    const {link:original,note}=originals.get(url)??{link:undefined,note:hint};
    const link=document.createElement('a');
    link.href=url;
    if(original?.hasAttribute('download'))link.download=original.download;
    const heading=document.createElement('strong');
    heading.textContent=title;
    const description=document.createElement('span');
    description.textContent=note;
    link.append(heading,description);
    link.onclick=event=>{
      if(list.querySelector('[data-returned]')&&!link.hasAttribute('data-returned'))log('another');
      if(!link.hasAttribute('download')&&!event.ctrlKey&&!event.metaKey&&!event.shiftKey&&!event.altKey){
        const sjTools={links:pages.map(row=>row[0]),selected:url};
        history.replaceState({...history.state,sjTools},'');
      }
      log(link.hasAttribute('download')?'download':'open');
      if(original?.closest('.more-tools'))log('section');
    };
    list.append(link);
  }
}
for(const panel of document.querySelectorAll<HTMLDetailsElement>('.more-tools')){
  panel.addEventListener('click',event=>{
    if((event.target as Element).closest('a'))log('browse');
  });
}
// The directory dispatches topicreset immediately before applying a filter.
topics.addEventListener('topicreset',()=>{
  reset();
  queueMicrotask(()=>{play.hidden=!!topics.value||!node('tool-results').hidden});
});
if(play.hasAttribute('data-channel')){
  const record=(name:string)=>(window as Window & {gtag?:(...args:string[])=>void}).gtag?.('event',name);
  record('channel_tools_arrival');
  const select=(event:MouseEvent)=>{
    const name=(event.target as Element).closest<HTMLAnchorElement>('a[data-cta]')?.dataset.cta;
    if(!name)return;
    record('channel_'+name);
    play.removeEventListener('click',select);
  };
  play.addEventListener('click',select);
}
window.addEventListener('hashchange',()=>{
  if(location.hash==='#joe-and-bill'){
    reset();
    topics.value='';
    sections.forEach(group=>group.hidden=false);
    play.scrollIntoView({block:'start'});
  }
});
node('reset-tools').onclick=browse;
input.addEventListener('input',show);
input.addEventListener('keydown',event=>{
  if(event.isComposing||(!input.value.trim()&&node('tool-results').hidden))return;
  const first=list.querySelector('a');
  const expand=node('search-all');
  if(event.key==='ArrowDown'&&!first&&!expand.hidden&&!node('task-empty').hidden){
    event.preventDefault();
    expand.focus();
  }
  if(event.key==='Escape'){event.preventDefault();browse()}
  if(event.key==='ArrowDown'&&first){event.preventDefault();first.focus()}
  if(event.key==='Enter'){
    event.preventDefault();
    if(first)first.click();
    else log('empty');
  }
});
node('search-all').addEventListener('keydown',event=>{
  if(event.key==='ArrowUp'){event.preventDefault();input.focus()}
  if(event.key==='Escape')browse();
});
list.addEventListener('keydown',event=>{
  if(event.key==='Escape')browse();
  if(event.key==='ArrowUp'||event.key==='ArrowDown'){
    event.preventDefault();
    const current=event.target as HTMLElement;
    const next=event.key==='ArrowUp'?current.previousElementSibling:current.nextElementSibling;
    ((next as HTMLElement|null)||input).focus();
  }
});
node('task-search').hidden=false;
