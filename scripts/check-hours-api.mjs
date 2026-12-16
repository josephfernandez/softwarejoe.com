import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {key,describe,endpoint} from '../src/lib/hours-api.mjs';
import {examples} from '../src/lib/office-examples.mjs';
const seen = new Set();
assert.throws(()=>examples('london','london'));
assert.throws(()=>examples('london','invalid city'));
for(const row of readFileSync('public/office-overlap-2027.csv','utf8').trim().split(/\r?\n/).slice(1)){
  const [from,to,days,minutes,zero,,,,a,b]=row.split(',');
  const file=endpoint(key(from),key(to));
  const snippets=examples(key(from),key(to));
  assert.deepEqual(Object.keys(snippets),['JavaScript','Python','curl']);
  for(const text of Object.values(snippets))assert(text.includes('"https://softwarejoe.com'+file+'"'));
  const body=JSON.parse(readFileSync('dist'+file,'utf8'));
  assert.deepEqual(body,{year:2027,from,to,weekdays:+days,shared_minutes:+minutes,days_without_overlap:+zero,
    first_30_min_start:a||null,last_30_min_start:b||null});
  assert.equal(describe(body,from,to).hours,(+minutes/60).toLocaleString('en-US',{maximumFractionDigits:2}));
  assert.throws(()=>describe(body,to,from));
  for(const bad of [null,false,undefined,'0',-1,125281,0.6]){
    assert.throws(()=>describe({...body,shared_minutes:bad},from,to));
  }
  seen.add(file);
}
assert.equal(seen.size,240);
const sample=JSON.parse(readFileSync('dist/hours/2027/new-york/london.json','utf8'));
for(const change of [{year:2026},{weekdays:260},{shared_minutes:0},{days_without_overlap:5},
  {first_30_min_start:'17:00'},{last_30_min_start:null},{last_30_min_start:'08:30'}]){
  assert.throws(()=>describe({...sample,...change},sample.from,sample.to));
}
const {reconcile}=await import('../src/lib/sync-example.mjs');
for(const base of [1,2,3])for(const estimate of [1,2,3])for(const job of [1,2,3]){
  const r=reconcile(base,estimate,job);
  const hold=new Set([base,estimate,job]).size===3;
  assert.deepEqual(r.once,[estimate,job]);
  assert.deepEqual(r.oneWay,[estimate,estimate]);
  assert.equal(r.conflict,hold);
  const final=estimate===base?job:estimate;
  assert.deepEqual(r.twoWay,hold?[estimate,job]:[final,final]);
  if (!hold) assert.deepEqual(reconcile(final,...r.twoWay).twoWay,[final,final]);
}
console.log('Checked 27 combinations of original, estimate and dispatch bays under three update rules.');
const page=readFileSync('dist/blog/what-is-an-api/index.html','utf8');
assert(page.includes('id="sync-example"') && page.includes('/blog/how-much-does-custom-software-cost/#integration-cost'));
assert(readFileSync('dist/blog/how-much-does-custom-software-cost/index.html','utf8').includes('/blog/what-is-an-api/#sync-example'));
assert(page.includes('id="api-demo"') && page.includes('application programming interface'));
assert(page.includes('id="snippet"') && page.includes('id="calls"'));
assert(!readFileSync('dist/sitemap-0.xml','utf8').includes('/hours/2027/'));
console.log('Verified 240 published office hours responses against the original CSV, plus invalid data checks.');
