import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {formatTable} from '../src/lib/token-formats.mjs';
import {compare} from '../src/lib/token-count.mjs';
import {samples,visible,count} from '../src/lib/token-labels.mjs';

// Reference token IDs from tiktoken 0.14.0 encode_ordinary, o200k_base then cl100k_base.
for(const [s,a,b] of [
  ['🍕',[102415,243],[9468,235,243]],
  ['I love pizza 🍕',[40,3047,27941,197348,243],[40,3021,23317,11410,235,243]],
  ['blueberry',[18789,19772],[12481,15717]],
  ['お誕生日おめでとう',[8930,9697,243,128225,8930,17693,4344,48669],[33334,45918,243,21990,9080,33334,62004,16556,78699]],
  ['2 + 2 = 4',[17,659,220,17,314,220,19],[17,489,220,17,284,220,19]],
  ['2+2=4',[17,10,17,28,19],[17,10,17,28,19]]
]){
  assert.deepEqual(compare(s).map(r=>r.ids),[a,b]);
}
assert.deepEqual(compare('🍕').map(r=>r.groups.length),[1,1]);
assert.deepEqual(compare('I love pizza 🍕').map(r=>r.groups.at(-1).text),[' 🍕',' 🍕']);
for(const s of ['',...samples.map(s=>s[1]),' hello','<|endoftext|>','A\u0301','  \n\t','🙃пять','\ufefftest','عربي','你好吗？','👩🏻‍💻','☃️','😀'.repeat(10000),' '.repeat(20000)]){
  for(const {ids,groups,shown} of compare(s)){
    assert.deepEqual(groups.flatMap(g=>g.ids),ids.slice(0,shown));
    const text=groups.map(g=>g.text).join('');
    assert(shown===ids.length?text===s:shown>=48&&s.startsWith(text));
    assert(!text.includes('\uFFFD'));
  }
}
assert.throws(()=>compare(' '.repeat(20001)),RangeError);
assert.equal(count(1),'1 token');
assert.equal(visible(' \n\t'),'·↵⇥');
const path='/blog/what-is-a-token-in-ai/';
for(const f of ['explore/index.html','blog/index.html','tools/index.html','blog/how-does-ai-work/index.html','blog/ai-chatbot-for-small-business/index.html','find.json','sitemap-0.xml']){
  assert(readFileSync('dist/'+f,'utf8').includes(path),f);
}
const html=readFileSync('dist'+path+'index.html','utf8');
assert(html.includes('5 tokens')&&html.includes('6 tokens')&&html.includes('197348, 243'));
const workers=readdirSync('dist/_astro').filter(f=>/^token-worker-.*\.js$/.test(f));
assert.equal(workers.length,1);
const eager=[...html.matchAll(/<(?:script|link)\b[^>]*(?:src|href)="([^"]+)"/gi)];
assert(!eager.some(([,url])=>url.includes(workers[0])),'Keep the vocabulary download on demand');

// Check all published measurements with the independent browser tokenizer.
const inputs=JSON.parse(readFileSync('src/lib/token-format-data.json','utf8'));
const measured=readFileSync('public/token-formats.csv','utf8').trim().split(/\r?\n/).slice(1);
const names=['csv','arrays','objects','indented'];
const seen=new Set();
for(const line of measured){
  const [key,n,kind,bytes,first,second]=line.split(',');
  assert(Object.hasOwn(inputs,key)&&Number(n)>=1&&Number(n)<=10&&Number.isInteger(+n)&&names.includes(kind));
  const id=[key,+n,kind].join('/');
  assert(!seen.has(id));
  seen.add(id);
  const raw=formatTable(inputs[key],Number(n),kind);
  assert.equal(Buffer.byteLength(raw),Number(bytes),id);
  assert.deepEqual(compare(raw).map(r=>r.ids.length),[Number(first),Number(second)],id);
}
assert.equal(seen.size,120);
assert.equal(Object.keys(inputs).length,3);
assert(html.includes('id="format-study"')&&html.includes('/token-formats.csv'));
assert(readFileSync('dist/research/index.html','utf8').includes(path+'#format-study'));
assert.deepEqual(measured.filter(r=>/^(weekday-counts|ai-email-trial),10,(csv|objects|arrays),/.test(r))
  .map(r=>Number(r.split(',')[4])),[115,128,263,345,375,491]);
console.log('240 published counts match the browser tokenizer for three tables, ten prefix sizes and four formats.');
console.log('AI token IDs, Unicode groups, input limits, discovery and on-demand worker passed.');

import {tasks} from '../src/lib/business-prompts.mjs';
import {callsFor,tokenCost,money} from '../src/lib/token-cost.mjs';
const business=readFileSync('dist/blog/how-to-use-ai-in-your-business/index.html','utf8');
const costs=JSON.parse(html.match(/data-cases="(\[\{&#34;id&#34;:[^"]+)"/)[1].replaceAll('&#34;','"'));
assert.equal(costs.length,5);
for(const t of tasks){
  assert(html.includes('id="cost-'+t.id+'"'));
  assert(business.includes('href="'+path+'#cost-'+t.id+'"'));
  const parts=[t.prompt,t.first,t.update,t.revised].map(text=>compare(text));
  for(const i of [0,1]){
    const counts=parts.map(pair=>pair[i].ids.length);
    assert.deepEqual(costs.find(c=>c.id===t.id).counts[i],counts);
    const [a,b,c,d]=counts;
    for(const both of [true,false]){
      const calls=callsFor(counts,both);
      assert.deepEqual(calls,both?[[a,b],[a+b+c,d]]:[[a,b]]);
      for(const n of [1,7,1000,10000000]){
        for(const [x,y] of [[0,0],[1,4],[0.000001,0.012345],[1.25,25],[999999.999999,100]]){
          const cost=tokenCost(calls,n,x.toFixed(6),y.toFixed(6));
          const priced=(input,output)=>BigInt(input)*BigInt(Math.round(x*1e6))+BigInt(output)*BigInt(Math.round(y*1e6));
          assert.equal(cost.monthly,(priced(a,b)+(both?priced(a+b+c,d):0n))*BigInt(n));
        }
      }
    }
  }
}
const loaf=callsFor(costs[0].counts[0]);
assert.deepEqual(loaf,[[41,28],[95,28]]);
const bakery=tokenCost(loaf,1000,'1','4');
assert.equal(money(bakery.monthly),'$0.36');
assert.equal(money(bakery.cost),'$0.00036');
assert.equal(money(0n),'$0.00');
assert.equal(money(1n),'under $0.000001');
assert.equal(money(500000n),'$0.000001');
assert.equal(money(tokenCost([[10000000,10000000]],10000000,'999999.999999','999999.999999').monthly),'$199,999,999,999,800.00');
for(const n of [NaN,-1,0,1.5,10000001])assert.equal(tokenCost(loaf,n,'1','4'),null);
for(const rate of ['','1e2','0,25','1.2.3','-1','.','1000000','1.0000001'])assert.equal(tokenCost(loaf,12,rate,'0'),null);
for(const pair of [[0,NaN],[-1,4],[0,1.2],[0,10000001]])assert.equal(tokenCost([pair],1,'1','4'),null);
console.log('400 API cost comparisons across five conversations, two encodings and both request counts passed.');
