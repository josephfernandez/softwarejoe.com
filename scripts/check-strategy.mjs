import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {strFromU8,unzipSync} from 'fflate';
import {wordDocument} from '../src/lib/word-document.mjs';
import {compare,mins,samples,strategyPlan,reviewLabel,timeLimit} from '../src/lib/strategy.mjs';

const shop=compare(samples);
assert.equal(shop.pilots[0].task,'Job notes');
assert.equal(shop.fixes[0].task,'Visit reminders');
assert.equal(shop.rows[2].reason,'Needs a reviewer');
assert.equal(shop.rows[2].gain,1400);
assert.equal(mins(900),'90 minutes');
assert.deepEqual(shop.rows.map(reviewLabel),['Try the simpler change','Could save 90 minutes a week','140 minutes a week if reviewed']);
assert.match(timeLimit(shop.rows[1]),/under 6 minutes per case/);
assert.equal(reviewLabel({...shop.rows[1],count:0}),'No cases this week');
assert.match(timeLimit({...shop.rows[1],alternative:0}),/zero minutes/);
assert.match(timeLimit({...shop.rows[1],current:10}),/under 1 minute per case/);
const example=wordDocument(strategyPlan(shop));
const name='ai-strategy-template.docx';
if(process.argv.includes('--write'))writeFileSync('public/'+name,example);
else {
  assert.deepEqual(readFileSync('dist/'+name),Buffer.from(example));
  const page=readFileSync('dist/ai-consulting-for-small-business/index.html','utf8');
  assert(page.includes('href="/'+name+'"'));
  assert(page.includes('id="ai-strategy"')&&page.includes('href="#ai-strategy"'));
  assert(readFileSync('dist/blog/how-to-use-ai-in-your-business/index.html','utf8').includes('href="/ai-consulting-for-small-business/#ai-strategy"'));
}
function revise(set){return samples.map((row,i)=>({...row,...set[i]}))}
const quote=compare(revise([{}, {}, {review:true}]));
assert.equal(quote.pilots[0].task,'Quote changes');
assert.equal(quote.pilots[0].gain,1400);
const tie=compare(revise([{}, {}, {review:true,volume:10,ai:1}]));
assert.equal(tie.pilots.length,2);
assert.equal(compare(revise([{}, {review:false}, {}])).pilots.length,0);
const xml=strFromU8(unzipSync(wordDocument(strategyPlan(compare(revise([{name:'<Example> & Son'}])))))['word/document.xml']);
assert(xml.includes('&lt;Example&gt; &amp; Son'));
for(const value of ['','1.11','-3','NaN','1450','1e2','1,2']){
  for(const field of ['ai','now','simple'])assert.throws(()=>compare(revise([{[field]:value}])));
}
for(const row of [{name:''},{name:' Job  NOTES '},{name:'a'.repeat(36)},{volume:'11.1'},{volume:10001}])
  assert.throws(()=>compare(revise([row])));
let cases=0;
for(const volume of [0,1,7,10000])
for(const now of [0,0.1,0.3,3,17,1440])
for(const simple of [0,0.1,0.2,3,8,1440])
for(const ai of [0,0.1,0.3,3,4,1440])
for(const review of [false,true]){
  const plan=compare(revise([{volume,now,simple,ai,review},{volume:0},{volume:0}]));
  const manual=Math.round(volume*now*10);
  const other=Math.round(volume*simple*10);
  const checked=Math.round(volume*ai*10);
  const first=plan.rows[0];
  assert.equal(first.simpleGain,Math.max(0,manual-other));
  assert.equal(first.gain,Math.min(manual,other)-checked);
  assert.equal(plan.pilots.length,Number(review && checked<manual && checked<other));
  assert.equal(plan.fixes.length,Number(other<manual));
  cases++;
}
console.log(cases+' AI strategy comparisons, ties, reviewer checks and Word plan passed.');
