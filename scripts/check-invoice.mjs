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

import {invoiceDate,invoiceEvent,fromDateLink,terms} from '../src/lib/invoice-dates.mjs';

let dateCases=0;
for(const year of [1900,2000,2026,2027,2028,2100]){
  const day=new Date(Date.UTC(year,0,1));
  while(day.getUTCFullYear()===year){
    const issued=day.toISOString().slice(0,10);
    for(const n of terms){
      const expected=new Date(day);
      expected.setUTCDate(expected.getUTCDate()+n);
      assert.equal(invoiceDate(issued,String(n)),expected.toISOString().slice(0,10));
      assert.deepEqual(fromDateLink('#net='+issued+','+n),{issued,term:String(n)});
      dateCases++;
    }
    day.setUTCDate(day.getUTCDate()+1);
  }
}
assert.equal(invoiceDate('2027-01-31',30),'2027-03-02');
assert.equal(invoiceDate('2026-12-14',30),'2027-01-13');
for(const bad of ['#net=2027-02-29,30','#net=2026-12-14,030','#net=2027-01-22,-30','#net=2026-12-14,31','#net=2200-12-31,30','#net=2026-12-14,30&name=joe',''])assert.equal(fromDateLink(bad),null);
for(const date of ['9999-12-31','2026-02-29','2026-12-14\r\nSUMMARY:other','','2026-12-32'])assert.equal(invoiceEvent(date),null);
const event=invoiceEvent('2028-02-29',new Date('2026-12-14T23:42:12Z'));
assert(event.includes('DTSTAMP:20261214T234212Z\r\nDTSTART;VALUE=DATE:20280229\r\nDTEND;VALUE=DATE:20280301\r\nSUMMARY:Invoice due'));
assert(event.split('\r\n').every(row=>Buffer.byteLength(row)<=75));
assert.notEqual(event,invoiceEvent('2028-02-29',new Date('2026-12-14T23:42:12Z')));
console.log(dateCases+' invoice payment dates checked, including leap days, malformed links and private calendar exports.');
