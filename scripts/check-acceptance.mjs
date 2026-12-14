import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {execFileSync} from 'node:child_process';
import {examples,compare,feature,outcome} from '../src/lib/acceptance.mjs';
const read=path=>readFileSync('dist/'+path,'utf8');
assert.equal(new Set(examples.map(e=>e.id)).size,6);
for(const e of examples)assert.deepEqual(compare(e).map(r=>r.pass),[false,true],e.title);

function revised(id,overrides){
  const e=examples.find(t=>t.id===id);
  return outcome(id,{...e.input,...overrides},true);
}
for(const scans of [[],['North'],['South'],['North','North'],['South','North'],['North','South','South']]){
  assert.equal(revised('pickup',{scans})==='Ready for pickup',new Set(scans).size===2);
}
assert.equal(revised('quote',{clicked:3}),'Quote approved');
assert.equal(revised('quote',{current:4,clicked:3}),'Review revision 4');
for(let stock=0;stock<8;stock++)for(let quantity=1;quantity<=9;quantity++){
  assert.equal(revised('stock',{stock,quantity})==='Order accepted',stock>=quantity);
}
for(const subtotal of [4999,5000,5001]){
  assert.equal(revised('shipping',{subtotal}),subtotal===4999?'$6 shipping':'$0 shipping');
}
for(let start=480;start<=660;start++){
  const busy=Array.from({length:60},(_,i)=>start+i).some(m=>m>=540&&m<600);
  assert.equal(revised('booking',{requestStart:start,requestEnd:start+60}),busy?'Time taken':'Time available');
}
for(const scheduled of [false,true])for(const canceled of [false,true]){
  assert.equal(revised('reminder',{scheduled,canceled}),scheduled&&!canceled?'Reminder sent':'No reminder');
}
assert.equal(read('shop-examples.feature'),feature());
assert.equal(feature().split('Scenario: ').length,7);
const tests=read('shop-tests.mjs.txt');
assert(tests.startsWith(readFileSync('src/lib/acceptance.mjs','utf8')));
execFileSync(process.execPath,['--input-type=module'],{input:tests});
const path='/blog/given-when-then-examples/';
for(const file of ['tools.xml','rss.xml','find.json'])assert(read(file).includes(path));
console.log('Six runnable scenarios, adjacent cases, downloadable test suite, feature file and discovery passed.');
