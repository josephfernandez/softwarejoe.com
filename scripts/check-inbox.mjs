import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {training,cases,evaluateBatch,classify} from '../src/lib/pizza-inbox.mjs';
import {findPages} from '../src/lib/find.mjs';
if(process.argv.includes('--render')){
  const font=readFileSync('public/fonts/dm-sans.woff2').toString('base64');
  const browser=await createRequire(import.meta.url)('playwright-core').chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage({viewport:{width:1200,height:630}});
    const slice=readFileSync('src/components/PizzaInbox.astro','utf8').match(/<svg .*?<\/svg>/s)[0];
    await page.setContent(`<!doctype html><meta charset="utf-8"><style>
      @font-face{font-family:DM;src:url(data:font/woff2;base64,${font})}
      body{display:flex;align-items:center;justify-content:space-between;margin:0;padding:0 78px;height:630px;background:#123b32;color:#fffaf1;font:700 33px DM,sans-serif}
      b{color:#a3eccf}h1{font-size:82px;line-height:1.02;letter-spacing:-4px;margin:44px 0 32px}
      span{color:#ffdc87}article{border-radius:20px;background:#fffaf1;box-shadow:8px 14px #0c2e27;color:#173c33;width:340px;text-align:center;transform:rotate(5deg);padding:30px 38px}
      svg{width:124px;height:124px;display:block;margin:20px auto}
      div{border-block:3px dashed #c2bba7;font-size:46px;padding:24px 0;line-height:1.15;margin:22px 0}
      small{color:#a7391d}
    </style><section>Software <b>Joe</b><h1>Can AI sort<br>the pizza<br>shop inbox?</h1><span>AI automation · 20 messages</span></section>
    <article>Joe’s Pizza${slice}<div>“Why was I<br>charged twice?”</div><small>Sent to Delivery?!</small></article>`);
    await page.evaluate(()=>document.fonts.ready);
    await page.screenshot({path:'public/og/ai-automation.png'});
  }finally{await browser.close()}
  process.exit(0);
}
// Independent comparison using exact products instead of logarithms.
const tokens=t=>t.toLowerCase().match(/[a-z]+/g)||[];
const groups=Object.values(training).map(lines=>lines.flatMap(tokens));
assert.deepEqual(groups.map(x=>x.length),[42,42]);
assert.equal(new Set(groups.flat()).size,46);
assert.equal(new Set([...Object.values(training).flat(),...cases.map(c=>c[0])]).size,36);
const configs=[[false,false,13,7,0],[false,true,14,5,1],[true,false,9,3,8],[true,true,11,3,6]];
for(const [hold,skip,right,wrong,review] of configs){
  const batch=evaluateBatch(hold,skip);
  assert.deepEqual([batch.correct,batch.wrong,batch.review],[right,wrong,review]);
  for(const {text,action} of batch.results){
    let sides=new Set(),a=1n,b=1n;
    for(const w of tokens(text)){
      if(skip&&w==='the')continue;
      const [x,y]=groups.map(g=>BigInt(1+g.filter(v=>v===w).length));
      a*=x;b*=y;
      if(x!==y)sides.add(x>y);
    }
    if(text===cases[0][0]&&!skip)assert.equal(Number(a)/Number(b),1.6875);
    assert.equal(action,a===b||hold&&sides.size===2?'Review':a>b?'Delivery':'Billing',text);
  }
}
assert.equal(classify(cases[0][0].replace('The ','')).pick,'Billing');
assert.equal(classify('unknown').pick,'Review');
const read=f=>readFileSync('dist/'+f,'utf8');
const path='/blog/ai-automation/';
for(const f of ['blog/index.html','blog/workflow-automation/index.html','sitemap-0.xml','rss.xml'])assert(read(f).includes(path),f);
const html=read('blog/ai-automation/index.html');
assert(html.includes('/og/ai-automation.png')&&html.includes('href="/pizza-inbox.csv"'));
assert.equal(read('pizza-inbox.csv').trim().split('\n').length,37);
assert.equal(findPages(JSON.parse(read('find.json')),'pizza inbox')[0]?.[0],path+'#inbox');
for(const q of ['ai automation','what is ai automation'])assert.equal(findPages(JSON.parse(read('find.json')),q)[0]?.[0],path,q);
console.log('Verified all 80 pizza inbox decisions against independent integer products, training data, CSV, discovery and search.');
