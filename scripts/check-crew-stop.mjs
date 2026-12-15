import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {updateStop,canLeave,current,original,initial,cue} from '../src/lib/crew-stop.mjs';

const queue=[initial],seen=new Set();
while(queue.length){
  const before=queue.shift();
  const key=JSON.stringify(before);
  if(seen.has(key))continue;
  seen.add(key);
  assert(cue[before.step]);
  assert.equal(canLeave(before),before.online&&before.phone.revision===2&&before.seen===2);
  assert.equal(before.phone,before.online?current:original);
  for(const action of ['start','sync','confirm','late','reset']){
    const after=updateStop(before,action);
    if(action==='reset')assert.equal(after,initial);
    else if(action==='late'){
      assert.equal(after.phone,before.phone);
      assert.equal(canLeave(after),canLeave(before));
    }else if(action==='confirm')assert.equal(canLeave(after),before.online);
    else if(!canLeave(before))assert(!canLeave(after));
    queue.push(after);
  }
}
assert(!canLeave({online:true,phone:current,seen:1}));
assert(!canLeave({online:true,phone:original,seen:1}));
assert.equal(updateStop(initial,'start').step,'blocked');
assert.equal(updateStop(initial,'sync').step,'review');
const ready=updateStop(updateStop(initial,'sync'),'confirm');
assert.equal(ready.step,'ready');
assert.equal(updateStop(ready,'late').step,'ignored');
const html=readFileSync('dist/software-developer-ventura-county/index.html','utf8');
assert(html.includes('Ventura · 10 AM')&&html.includes('Oxnard · 3 PM'));
const sheet=readFileSync('dist/crew-dispatch-test.pdf','latin1');
assert(html.includes('href="/crew-dispatch-test.pdf"')&&html.includes('data-cta="local_crew_pdf"'));
assert(sheet.startsWith('%PDF-')&&sheet.includes('/AcroForm'));
assert.equal(sheet.match(/\/Subtype\s*\/Widget\b/g)?.length,10);
for(const field of ['office','crew','day','hold','sync','confirm','late','mismatch','next','owner']){
  assert(sheet.includes('/T ('+field+')'),field);
}
assert(!/\/(?:SubmitForm|JavaScript|Launch)\b/.test(sheet));
assert(sheet.includes('https://softwarejoe.com/software-developer-ventura-county/#shop-example'));
console.log('Crew dispatch, offline checks, confirmations and delayed updates passed in '+seen.size+' states.');
