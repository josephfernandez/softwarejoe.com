import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {strFromU8,unzipSync} from 'fflate';
import {matchLine} from '../src/lib/invoice-match.mjs';
import {invoiceSheet} from '../src/lib/invoice-sheet.mjs';

import {billRounds,billSet,roundHash} from '../src/lib/bill-quiz.mjs';

const html=readFileSync('dist/invoice-automation/index.html','utf8');
assert(html.includes('id="bill-quiz"'));
for(const source of ['/216','/216/']){
  const rule=JSON.parse(readFileSync('vercel.json','utf8')).redirects.find(r=>r.source===source);
  assert.equal(rule.destination,'/invoice-automation/?utm_source=youtube&utm_medium=short&utm_campaign=bins_spoken');
  assert.equal(rule.permanent,false);
}
assert.equal(billRounds.length,3);
assert.equal(billRounds[0][0].total,216);
for(const [index,rounds] of billRounds.entries()){
  assert.equal(billSet(roundHash(index)),index);
  assert.equal(rounds.length,3);
  for(const {bills,checks,answer,total} of rounds){
    assert.equal(checks[1-answer].status,'Line matches');
    assert.equal(checks[answer].status,'Check quantity and price');
    assert.equal(checks[answer].excessCost,-checks[answer].difference);
    assert.deepEqual(bills.map(([n,price])=>n*price),[total,total]);
  }
}
for(const hash of ['','#same-total','#bill-quiz-1','#bill-quiz-4','#bill-quiz-2?'])assert.equal(billSet(hash),null);
assert.equal(html.split('id="three-way-match"').length,2);
assert(html.includes('href="#three-way-match"')&&html.includes('href="/three-way-match.xlsx"'));
assert(!readFileSync('dist/api-integration-services/index.html','utf8').includes('id="match-editor"'));
const template=readFileSync('dist/three-way-match.xlsx');
const xml=archive=>strFromU8(unzipSync(archive)['xl/worksheets/sheet1.xml']);
const formulas=sheet=>sheet.match(/<f>[^<]+<\/f>/g);
assert.equal(formulas(xml(template)).length,24);
for(const [args,expected] of [
  [[14,14,2,14,18,18],[12,12,2,3600,0,'Check quantity']],
  [[14,14,2,16,18,13.50],[12,12,4,5400,-5400,'Check quantity and price']],
  [[14,12,2,8,18,18],[10,8,0,0,0,'Line matches']],
  [[14,12,2,10,18,18.01],[10,10,0,0,10,'Check price']],
  [[14,0,0,3,12,0],[0,0,3,0,0,'Check quantity']],
  [[14,12,12,3,15,0.29],[0,0,3,87,0,'Check quantity']],
  [[99999,99999,0,99999,0,99999.99],[99999,99999,0,0,999989900001,'Check price']]
]){
  const r=matchLine(args);
  assert.deepEqual([r.available,r.matched,r.extra,r.excessCost,r.difference,r.status],expected);
  const sheet=xml(invoiceSheet(template,r));
  assert.deepEqual(formulas(sheet),formulas(xml(template)));
  const cached=Array.from(sheet.matchAll(/<c r="B([5-9]|1[0-6])"[^>]*>(?:<f>[^<]*<\/f>)?<v>([^<]*)<\/v>/g),m=>m[2]);
  assert.deepEqual(cached,[...args,r.available,r.matched,r.extra,r.excessCost/100,r.difference/100,r.status].map(String));
}
for(const [i,bad] of [[0,0],[0,100000],[1,15],[2,13],[3,0],[3,-1],[3,1.1],[4,100000],[4,'$18'],[5,'.'],[5,'1.001'],[5,'1e2'],[5,'+1'],[5,'18,50'],[2,' ']]){
  const args=[14,12,2,10,18,18];
  args[i]=bad;
  assert.throws(()=>matchLine(args),err=>err instanceof RangeError&&err.field===i);
}
console.log('Three-way invoice match passed quantity, price, offsetting errors, invalid entries and editable Excel checks.');
