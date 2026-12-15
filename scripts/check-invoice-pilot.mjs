import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {pilotTime} from '../src/lib/invoice-pilot.mjs';

const read=path=>readFileSync('dist/'+path,'utf8');
const html=read('ai-consulting-for-small-business/index.html');
for(const id of ['assessment','pilot-example','process','scope-title','book','receptionist','website-chat','team-setup','staff-answers']){
  assert.equal(html.split(' id="'+id+'"').length,2,id);
}
assert(html.includes('href="/ai-consulting-sample.pdf"')&&read('ai-consulting-sample.pdf').startsWith('%PDF-'));
assert(html.includes('10 minutes saved per batch')&&html.includes('80 min with scanning at 20 sec'));
assert(html.includes('data-total="60"')&&html.includes('data-review="40"')&&html.includes('data-seconds="90"'));
const data=read('invoice-review.csv').trim().split(/\r?\n/).slice(1);
assert.equal(data.length,60);
const decisions=data.map(row=>row.split(',').slice(12,15));
assert(html.includes('id="show-pilot" href="#pilot-example"'));
for(const [id,delta] of [[3,1245],[4,3050],[2,0]]){
  const record=data.map(row=>row.split(',')).find(r=>Number(r[0])===id && r[1]==='Print');
  const [,,,ordered,received,cents,ref,units,bill,readRef,readUnits,readBill]=record;
  assert.deepEqual([readRef,readUnits,readBill],[ref,units,bill]);
  const due=Number(received)*Number(cents);
  assert.equal(Math.round(Number(bill)*100)-due,delta);
  const example=html.split('id="scan-'+id+'"')[1].split('class="outcome')[0].replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
  for(const token of ['Ordered '+ordered,'Billed '+units,'Arrived '+received,ref,'$'+bill,'$'+(due/100).toFixed(2)])assert(example.includes(token),token);
  assert(html.includes(delta?'Billed $'+(delta/100).toFixed(2)+' too much':'The amount matches'));
}
assert(decisions.filter(d=>d[0]==='Wrong pass').every(d=>d[2]==='Needed review'));
assert(html.includes('20 fictional invoices three ways'));

for(const [i,correct,wrong,review] of [[0,20,24,16],[1,10,12,38],[2,20,0,40]]){
  const count=choice=>decisions.filter(d=>d[i]===choice).length;
  assert.deepEqual([count('Correct pass'),count('Wrong pass'),count('Needed review')+count('Extra review')],[correct,wrong,review]);
}
for(let prep=0;prep<=90;prep++){
  const t=pilotTime(60,40,90,prep);
  assert.equal(t.limit,30);
  assert.equal(t.manual,5400);
  assert.equal(t.saved,(30-prep)*60);
  assert.equal(t.assisted,decisions.reduce((n,d)=>n+prep+(d[2]==='Correct pass'?0:90),0));
}
for(const args of [[0,0,1,1],[5,6,1,0],[5,3,-1,1],[5,3,1,NaN],[5,3,1,-1],[5,3,0,2]]){
  assert.throws(()=>pilotTime(...args),RangeError);
}
console.log('Invoice pilot passed all 91 settings, three test policies, 60 records, PDF and project links.');
