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
