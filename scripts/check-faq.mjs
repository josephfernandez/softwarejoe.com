import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {parse} from 'parse5';
import {section,downloadPage,samples,validate,recover} from '../src/lib/faq.mjs';
function tags(node,tag){
  return Number(node.tagName===tag)+(node.childNodes||[]).reduce((n,child)=>n+tags(child,tag),0);
}
for(const sample of [...samples,{title:'José & Lynn <Studio>',pairs:[['A &amp; B?', 'Line 1\nLine "2" 🍞 <early>']],contact:''}]){
  for(const list of [true,false]){
    const {title,contact,pairs}=sample;
    const model={title,contact,pairs,list};
    const html=downloadPage(model);
    assert.deepEqual(recover(html),model);
    assert.equal(recover(html+' extra'),null);
    const tree=parse(html);
    for(const name of ['script','link','iframe','img','form','a'])assert.equal(tags(tree,name),0);
    assert.equal(tags(tree,list?'h3':'details'),pairs.length);
    assert.equal(tags(tree,'h1'),1);
    assert.equal(tags(parse(section(model)),'h2'),1);
  }
}
const first=samples[0];
assert(validate({...first,pairs:[]}));
assert(validate({...first,pairs:[['What time?','Friday'],['what   TIME?','Monday']]}));
assert(validate({...first,pairs:[['Why?','  ']]}));
assert.equal(recover(''),null);
const full={...first,pairs:Array.from({length:20},(_,i)=>['Item '+i,'"'.repeat(900)])};
assert.equal(recover(downloadPage(full)).pairs.length,20);
assert(validate({...full,pairs:[...full.pairs,['More','No']]}));
for(const file of ['tools/index.html','find.json','blog/ai-chatbot-for-small-business/index.html','chatbot-builder/index.html','sitemap-0.xml']){
  assert(readFileSync('dist/'+file,'utf8').includes('/faq-page/'),file);
}
console.log('FAQ page templates, both layouts, import, question limits and discovery passed.');
