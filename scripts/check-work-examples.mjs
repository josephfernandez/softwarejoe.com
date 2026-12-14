import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {sampleFor,visit} from '../src/lib/visit.mjs';
import {compare} from '../src/lib/token-count.mjs';
const read=p=>readFileSync('dist/'+p+'index.html','utf8');
const tokens='blog/what-is-a-token-in-ai/',card='time-card-calculator/';
for(const src of ['','hi/','custom-software-development/','ai-consulting-for-small-business/']){
  const page=read(src);
  if(!src.includes('custom-software'))assert(page.includes('href="/'+tokens+'#manual"'));
  if(!src.includes('ai-consulting'))assert(page.includes('href="/'+card+'#visit"'));
}
const html=read(tokens);
const json=html.match(/data-choices="([^"]+)" data-limit="25"/);
assert(json);
const policies=JSON.parse(json[1].replaceAll('&quot;','"').replaceAll('&#34;','"'));
assert.equal(policies[2].text,policies[0].text+'\n'+policies[1].text);
assert.deepEqual(policies.map(p=>p.n),[16,22,38]);
for(const row of policies)assert.equal(compare(row.text)[0].ids.length,row.n);
assert(read(card).includes('id="visit"'));
assert.match(read(card),/<a [^>]*id="visit-link"[^>]*target="_blank"[^>]*rel="noopener"/);
for(let n=0;n<1440;n++){
  if(n>=180&&n<=360&&n%15===0){
    const v=visit(n);
    const cost=120+n*40/60;
    assert.equal(v.cost,cost);
    assert.equal(v.profit,360-cost);
    assert.equal(v.margin,Number(((360-cost)*100/360).toFixed(2)));
    assert.equal(v.finish,(n<240?'12':String(Math.floor(n/60)-3))+':'+String(n%60).padStart(2,'0')+' PM');
    assert.equal(v.margin>=25,n<=225);
    assert.deepEqual(sampleFor(v.hash),v);
  }else{
    assert.throws(()=>visit(n),RangeError);
    assert.equal(sampleFor('#visit-'+n),undefined);
  }
}
for(const junk of ['#visit--210','#visit-210.0','#visit-0210','#visit-210?rate=10','#visit-225&x=1','#shelves-extra','#visit-180'])assert.equal(sampleFor(junk),undefined);
console.log('Visit pricing, time labels, 1,440 minute values, policy context counts and six service links passed.');
