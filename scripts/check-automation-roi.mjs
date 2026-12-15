import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {unzipSync,strFromU8} from 'fflate';
import {estimate,pilot} from '../src/lib/automation-roi.mjs';
import {sheet} from '../src/lib/roi-sheet.mjs';
const bytes=readFileSync('public/automation-roi.xlsx');
const base=estimate(pilot);
assert.equal(base.value,1000);
assert.equal(base.payback,9);
assert.equal(base.limit,7);
let cases=0;
for(const volume of [1,5,20,25,100])for(const minutes of [1,8,10,13,100]){
 for(const rate of [0,25,40,47.5])for(const cost of [0,132,3000,5200]){
   const q=estimate([volume,rate,12,4,cost,0,0,minutes]);
   const covers=Array.from({length:volume+1},(_,i)=>i).filter(n=>(volume*8-n*minutes)*rate*52>=cost*60);
   assert.equal(q.limit,rate?covers.at(-1)??-1:null);
   cases++;
 }
}
assert(estimate([5,1,3,2,0,0,6,2]).error);
assert(estimate([5,1,3,2,0,0,1.5,2]).error);
for(const f of [0,5,7,8,25]){
 const r=estimate([25,40,12,4,3000,100,f,10]);
 const book=unzipSync(sheet(bytes,r,'USD'));
 const xml=strFromU8(book['xl/worksheets/sheet1.xml']);
 assert(xml.includes('<v>'+r.value+'</v>'));
 assert.equal((xml.match(/<f>/g)||[]).length,7);
 assert.match(xml,/B11\*B12/);
 assert.equal(r.value>=0,f<=7);
}
console.log('Checked '+cases+' correction limits and five editable Excel exports.');
