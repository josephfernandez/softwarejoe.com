import assert from 'node:assert/strict';
import { invoice, example, limit } from '../src/lib/invoice.mjs';
const rows = example.map(([,qty, price, kind]) => [kind, qty, price]);
const sample = invoice(rows, '', '500');
assert.deepEqual(sample.totals, {charge:320000, addition:36000, credit:6000, pending:9000});
assert.equal(sample.due,300000);
assert.equal(invoice([...rows,['pending','1','']], '', '500').due,300000);
assert.equal(invoice([...rows.slice(0,-1),['addition','1','90']], '20', '500').due,311000);
assert.equal(invoice([['charge','0.5','0.01'], ['charge','.5','.01']]).due,2);
assert.equal(invoice([['charge','1','0']]).due,0);
for(const invalid of ['', '-100', '1e5', '0.001', '1,2', '1000000', 'NaN']) {
  assert.equal(invoice([['charge','1',invalid]]).due,undefined);
}
for(const input of [[rows,'-1'], [rows,'','3500.01'], [rows,'','3.999'], [[rows.at(-1)]], [[rows.at(-2)]], [[['charge','0','80']]]]){
  assert.equal(invoice(...input).due, undefined);
}
assert.throws(()=>invoice([['draft','1','1']]));
assert.throws(()=>invoice(Array(limit+1).fill(rows[0])));
assert.equal(invoice(Array(limit).fill(['charge','9999.99','999999.99'])).due,39999959600000);
console.log('Invoice calculations passed.');
