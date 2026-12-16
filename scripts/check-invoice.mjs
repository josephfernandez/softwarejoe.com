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

import {draftFormat,readInvoice,nextInvoice} from '../src/lib/invoice-file.mjs';
const draft={
  format:draftFormat,number:'INV-12',sender:'J & Co.\nUnit 5',customer:'<Studio> 🌷',
  issued:'2028-02-01',due:'2028-03-02',term:'30',reference:'Q-1',
  notes:'Check pending hours\nDo not charge.',tax:'4',paid:'500',rows:example
};
const open=changes=>readInvoice(JSON.stringify({...draft,...changes}));
assert.deepEqual(open({}),draft);
assert.equal(invoice(open({}).rows.map(([,q,p,k])=>[k,q,p]),draft.tax,draft.paid).due,300400);
const partial={...draft,number:'',issued:'',due:'',rows:[['','1','','charge'],['work','2','','pending']]};
assert.deepEqual(open(partial),partial);
const blank=nextInvoice(draft,'2028-02-29');
assert.deepEqual(blank,{format:draftFormat,number:'',sender:draft.sender,customer:draft.customer,
  issued:'2028-02-29',due:'2028-03-30',term:'30',reference:'',notes:'',tax:'',paid:'',rows:[['','1','','charge']]});
assert.equal(nextInvoice({...draft,term:''},'2028-02-29').due,'');
for(const n of terms){
  const term=String(n);
  for(const issued of ['2026-12-31','2027-01-31','2028-02-29','2030-03-10']){
    const next=nextInvoice({...draft,term},issued);
    assert.deepEqual(open(next),next);
    assert.equal(next.due,invoiceDate(issued,term));
  }
}
const logo={width:432,height:160,pixels:Buffer.alloc(432*160*4,255).toString('base64')};
assert.deepEqual(nextInvoice(open({logo}),'2028-02-29').logo,logo);
for(const bad of [null,{},'url',{...logo,width:433},{...logo,height:161},
  {...logo,height:1.5},{...logo,pixels:'data:image/png;base64,'+logo.pixels},
  {...logo,pixels:'?'.repeat(logo.pixels.length)},{width:1,height:1,pixels:'AAAAAAAA'}]){
  assert.throws(()=>open({logo:bad}));
}
const max=Array.from({length:limit},()=>['棚'.repeat(180),'1','12.50','charge']);
assert.deepEqual(open({rows:max}).rows,max);
assert.deepEqual(open({rows:max,logo}).logo,logo);
for(const change of [{format:'softwarejoe-estimate-1'},{total:0},{number:'a\nb'},{sender:[]},{notes:'a\u202eb'},
  {reference:'0'.repeat(41)},{customer:null},{term:30},{term:'31'},{issued:'2026-02-29'},
  {due:'2028-03-03'},{rows:[]},{rows:[...max,max[0]]},{rows:[['abc','1','4','unknown']]},
  {rows:[['a','1',0,'charge']]},{rows:[['x','2','','charge','extra']]},{tax:1},{paid:false}]){
  assert.throws(()=>open(change));
}
assert.throws(()=>readInvoice(' '.repeat(64000)+JSON.stringify(draft)));
assert.throws(()=>readInvoice('invalid'));
console.log('Draft fields, incomplete items, 32 payment dates, 40 lines and customer reuse passed.');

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
