import {searchDirectory} from './find.mjs';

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
function reset(){
  play.hidden=false;
  input.value='';
  node('tool-results').hidden=true;
  list.replaceChildren();
}
function browse(){
  reset();
  topics.value='';
  sections.forEach(group=>group.hidden=false);
  input.focus();
}
function show(){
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
  node('task-count').textContent=related?'Closest matches':pages.length===0?'No tools found':pages.length===1?'1 result':pages.length+' results';
  node('task-empty').hidden=!!pages.length;
  for(const [url,,title] of pages){
    const {link:original,note}=originals.get(url)!;
    const link=document.createElement('a');
    link.href=url;
    if(original?.hasAttribute('download'))link.download=original.download;
    const heading=document.createElement('strong');
    heading.textContent=title;
    const description=document.createElement('span');
    description.textContent=note;
    link.append(heading,description);
    link.onclick=()=>{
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
  queueMicrotask(()=>{play.hidden=!!topics.value});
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
  if(event.isComposing||!input.value.trim())return;
  const first=list.querySelector('a');
  if(event.key==='Escape'){event.preventDefault();browse()}
  if(event.key==='ArrowDown'&&first){event.preventDefault();first.focus()}
  if(event.key==='Enter'){
    event.preventDefault();
    if(first)first.click();
    else log('empty');
  }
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
