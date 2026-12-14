// Exercise the shipped browser script with the controls from the built page.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const html=readFileSync('dist/blog/workflow-automation/index.html','utf8');
const home=readFileSync('dist/index.html','utf8');
assert.match(home,/<a href="\/blog\/workflow-automation\/" data-cta="home_workflow_demo"/);
assert.match(home,/<a href="\/quote-automation\/#quote-example" data-cta="home_example_quotes"/);
const events=[],controls={},listeners={};
for(const [,key] of html.matchAll(/id="job-([\w-]+)"/g))controls[key]={focus(){}};
const on=(type,fn)=>{listeners[type]=fn};
const boxes=['change','approve','copy','call'].map(key=>controls[key]);
const root={
  classList:{toggle(){}},
  querySelector:selector=>selector==='fieldset'?{addEventListener:on,querySelectorAll:()=>boxes}
    :selector==='button'?{addEventListener:on}:controls[selector.slice(5)]
};
controls.work.value='waiting';
runInNewContext(readFileSync('dist/workflow-example.js','utf8'),{
  document:{getElementById:id=>id==='job-example'?root:null},
  window:{gtag:(type,name)=>events.push(name),addEventListener:on}
});
const set=(key,value)=>{
  const target=controls[key];
  target[key==='work'?'value':'checked']=value;
  listeners.change({target});
};
let cases=0;
for(const revision of ['original','pending','approved']){
  for(const copy of [false,true])for(const booked of [false,true]){
    listeners.click();
    set('change',revision!=='original');
    if(revision==='approved')set('approve',true);
    set('copy',copy);
    set('call',booked);
    const allowed=revision!=='pending'&&booked;
    const price=revision==='original'?360:500;
    assert.equal(controls.report.hidden,!allowed);
    assert.equal(controls.price.textContent,'$'+price);
    assert.equal(controls.follow.textContent.startsWith('Stop'),booked);
    assert.equal(controls.order.textContent.includes('Duplicate filed'),copy&&revision!=='pending');
    assert.equal(controls.order.textContent.includes('old signature'),copy&&revision==='pending');
    assert.equal(controls.invoice.textContent.startsWith('Blocked'),revision==='pending');
    assert.equal(controls.work.value,'waiting');
    cases++;
    if(!allowed)continue;
    set('work','match');
    assert.ok(controls.invoice.textContent.startsWith('One $'+price+' draft'));
    set('work','extra');
    assert.ok(controls.invoice.textContent.startsWith('Hold for review.'));
    assert.ok(controls.install.textContent.includes('$'+(price+80)));
    assert.ok(controls.invoice.textContent.includes('$'+price));
    set('copy',!copy);
    assert.equal(controls.work.value,'extra');
    set('change',revision==='original');
    assert.equal(controls.work.value,'waiting');
    cases+=2;
  }
}
assert.deepEqual(events,['workflow_example_used','workflow_invoice_draft','workflow_invoice_hold']);
assert.equal(cases,20);
console.log('Verified 20 workflow outcomes, revision changes, duplicate approvals and once-per-page events.');
