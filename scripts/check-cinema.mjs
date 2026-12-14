import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {rows,findPair,start} from '../src/lib/cinema.mjs';
import {cases as examples,settingsFor} from '../src/lib/ticket-cases.mjs';
import {findPages} from '../src/lib/find.mjs';

const slug='what-are-ai-agents';
const path='/blog/'+slug+'/';
if(process.argv.includes('--render')){
  const font=readFileSync('public/fonts/dm-sans.woff2').toString('base64');
  const browser=await createRequire(import.meta.url)('playwright-core').chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage({viewport:{width:1200,height:630}});
    const seats=rows.map(row=>Array.from({length:6},(_,i)=>{
      const n=i+1,chosen=row.id==='B'&&(n===3||n===4);
      return '<div class="'+(chosen?'pair':row.free.includes(n)?'available':'')+'">'+(chosen?row.id+n:row.free.includes(n)?n:'×')+'</div>';
    }).join('')).join('');
    await p.setContent(`<!doctype html><meta charset="utf-8"><style>
      @font-face{font-family:DM;src:url(data:font/woff2;base64,${font})}
      body{display:flex;align-items:center;justify-content:space-between;margin:0;padding:0 74px;height:630px;background:#113a32;color:#fffaf1;font:650 32px DM,sans-serif}
      b{color:#9fe7bf}h1{font-size:85px;line-height:1;letter-spacing:-4px;margin:46px 0 36px}
      span{display:block;color:#ffdc87;font-size:34px;line-height:1.23}
      article{display:grid;grid-template-columns:repeat(6,68px);gap:17px 12px}
      div{background:#31564f;border-radius:17px 17px 11px 11px;height:62px;display:grid;place-items:center;color:#a1bfb5;box-shadow:inset 0 -7px #092b25;font-size:27px}
      .available{background:#113a32;outline:2px solid #9fe7bf;color:white}
      .pair{color:#113a32;background:#ffdc87}
      header{border-top:6px solid #c4ddce;border-radius:50%;height:60px;background:linear-gradient(#9fe7bf26,transparent);margin-bottom:15px}
      </style><main><b>Software Joe</b><h1>What are<br>AI agents?</h1><span>Try the movie ticket<br>experiment.</span></main>
      <section><header></header><article>${seats}</article></section>`);
    await p.evaluate(()=>document.fonts.ready);
    await p.screenshot({path:'public/og/'+slug+'.png'});
  }finally{await browser.close()}
  process.exit(0);
}
for(let bits=0;bits<64;bits++){
  const free=Array.from({length:6},(_,i)=>i+1).filter(n=>bits&(1<<(n-1)));
  for(const limit of [23,24,30]){
    const candidate=findPair([{id:'A',price:12,free}],limit);
    const choices=[3,2,4,1,5].filter(n=>free.includes(n)&&free.includes(n+1));
    if(limit<24||choices.length===0)assert.equal(candidate,null);
    else assert.deepEqual(candidate.seats,['A'+choices[0],'A'+(choices[0]+1)]);
  }
}
let cases=0;
for(const limit of [20,24,30])for(const race of [false,true])for(const lost of [false,true]){
  const demo=start({limit,race,lost});
  const initial=demo.view();
  assert.deepEqual(initial,demo.step('check'));
  if(limit>=24){
    assert.equal(initial.stage,'approve');
    assert.deepEqual(initial.pair.seats,['B3','B4']);
    const result=demo.step('approve');
    if(race&&limit===30){
      assert.equal(result.stage,'approve');
      assert.deepEqual(result.pair.seats,['C2','C3']);
      assert.equal(result.pair.total,30);
      assert(!result.map[1].free.includes(3));
      demo.step('approve');
    }
  }
  if(limit===20||(race&&limit===24)){
    assert.equal(demo.view().stage,'stop');
    assert.equal(demo.view().pair,null);
  }else{
    if(lost){
      assert.equal(demo.view().stage,'check');
      const pending=demo.view();
      assert.deepEqual(demo.step('approve'),pending);
      assert.equal(demo.view().stage,'check');
      demo.step('check');
    }
    const {stage,log,pair,map}=demo.view();
    assert.equal(stage,'done');
    assert.equal(log.filter(l=>l.startsWith('Receipt')).length,1);
    assert.equal(log.filter(l=>l.startsWith('Look up')).length,lost?1:0);
    assert.equal(pair.total,race?30:24);
    for(const seat of pair.seats)assert(!map.find(r=>r.id===seat[0]).free.includes(+seat[1]));
  }
  const end=demo.view();
  for(const action of ['check','approve','approve'])assert.deepEqual(demo.step(action),end);
  cases++;
}
assert.equal(cases,12);
assert.throws(()=>start({limit:31}),RangeError);
const read=name=>readFileSync('dist/'+name,'utf8');
assert.throws(()=>start({desk:'maybe'}),RangeError);
const snapshot=[];
for(const outcome of ['confirmed','failed','pending']){
  const demo=start(settingsFor(outcome));
  snapshot.push(demo.step('approve'));
  assert.equal(demo.view().stage,'check');
  assert.deepEqual(demo.step('decline'),snapshot.at(-1));
}
assert.deepEqual(snapshot[0],snapshot[1]);
assert.deepEqual(snapshot[1],snapshot[2]);
assert.deepEqual(settingsFor('invalid'),settingsFor(''));
const sheet=read('ai-agent-tests.csv').trim().split('\r\n');
assert.equal(sheet.length,9);
assert.equal(new Set(examples.map(x=>x.id)).size,8);
for(const [i,c] of examples.entries()){
  const columns=sheet[i+1].slice(1,-1).split('","');
  assert.equal(columns.length,8);
  assert.equal(columns[5],c.check);
  const url=new URL(columns[7]);
  assert.equal(url.origin+url.pathname,'https://softwarejoe.com'+path);
  assert.equal(url.hash,'#cinema');
  assert.equal(url.searchParams.get('case'),c.id);
  const run=start(settingsFor(c.id));
  for(const action of c.actions){
    assert.equal(run.view().stage,action==='check'?'check':'approve');
    run.step(action);
  }
  const state=run.view();
  assert.equal(state.stage,c.expected);
  assert.equal(state.log.filter(x=>x.startsWith('Receipt')).length,c.expected==='done'?1:0);
  for(const action of ['approve','decline','check'])assert.deepEqual(run.step(action),state);
}
for(const [f,key] of [['ai-consulting-for-small-business/','switch'],['blog/how-to-use-ai-in-your-business/','pending']]){
  assert(read(f+'index.html').includes(path+'?case='+key+'#cinema'));
}
assert(read('blog/'+slug+'/index.html').includes('href="/ai-agent-tests.csv"'));
for(const f of ['blog/index.html','explore/index.html','blog/how-does-ai-work/index.html','blog/ai-chatbot-for-small-business/index.html','sitemap-0.xml','rss.xml']){
  assert(read(f).includes(path),f);
}
for(const q of ['what are ai agents','how do ai agents work','ai agent simulator','agent vs chatbot']){
  assert.equal(findPages(JSON.parse(read('find.json')),q)[0]?.[0],path,q);
}
console.log('Verified 8 worksheet replays, 3 identical pending views, 12 original booking scenarios, 192 availability checks, search and discovery.');
