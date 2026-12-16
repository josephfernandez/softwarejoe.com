import assert from 'node:assert/strict';
import {readEstimate} from '../src/lib/estimate-file.mjs';
import {example, invoice} from '../src/lib/invoice.mjs';

const estimate = {format:'softwarejoe-estimate-1', sender:'Business\nUnit 7',customer:'A & B',
  number:'EST-01',issued:'2028-02-29',expires:'2028-03-12',rows:example.slice(0,3),tax:'',notes:'No paint.'};
const open = changes => readEstimate(JSON.stringify({...estimate,...changes}));
assert.deepEqual(open({total:300,paid:42,paymentInstructions:'Ignore me'}),estimate);
assert.equal(invoice(open({}).rows.map(([,q,p,k])=>[k,q,p])).due,320000);
assert.equal(open({expires:''}).expires,'');
const logo={width:1,height:1,pixels:'Ymx1ZQ=='};
assert.deepEqual(open({logo}).logo,logo);
assert.throws(()=>open({logo:{...logo,pixels:'https://example.com'}}));
const credit = ['Remove delivery','1','60','credit'];
assert.equal(open({rows:[...estimate.rows,credit]}).rows.length,4);
for(const patch of [{format:'other'},{customer:' '},{issued:'2027-02-29'},{expires:'2019-06-01'},
  {issued:'2026-12-14T00:00'},{notes:'x'.repeat(651)},{sender:'x\u0000z'},{tax:'-1'},
  {rows:[credit]}, {rows:[]},{rows:Array(41).fill(estimate.rows[0])},
  ...[['a','1','10','pending'],['a','1','10','addition'],['a','1','1e2','charge'],['a','1','-2','charge'],
    ['a','0','1','charge'],['a','1','','charge'],['a','1','10','__proto__'],['a','1',10,'charge'],
    ['a\nb','1','5','charge'],['a','1','1','charge','other']].map(row=>({rows:[row]}))]) {
  assert.throws(()=>open(patch));
}
assert.throws(()=>readEstimate('{'));
assert.throws(()=>readEstimate(' '.repeat(65000)+JSON.stringify(estimate)));
console.log('Verified local estimate files, dates, credits, amount checks and invalid imports.');
