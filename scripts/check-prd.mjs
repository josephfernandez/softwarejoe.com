import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {unzipSync,strFromU8} from 'fflate';
import {sections,draft,markdown,pickup} from '../src/lib/prd.mjs';
import {docx} from '../src/lib/prd-word.mjs';
const write=process.argv.includes('--write');
for(const example of [false,true]){
  const base='prd-'+(example?'example':'template'),values=draft(example);
  for(const [ext,bytes] of [['docx',docx(values)],['md',markdown(values)]]){
    const file=base+'.'+ext;
    if(write)writeFileSync('public/'+file,bytes);
    else{
      const shipped=readFileSync('dist/'+file);
      if(ext==='md')assert.equal(shipped.toString().replaceAll('\r',''),bytes);
      else assert.deepEqual(unzipSync(shipped),unzipSync(bytes));
    }
  }
  const parts=unzipSync(docx(values));
  assert.equal(Object.keys(parts).length,5);
  const data=strFromU8(parts['word/document.xml']);
  for(const s of sections)assert(data.includes(example?s.sample:s.prompt));
}
const input={...draft(false),problem:'A & B\n<draft> “Café” 運送 😀\u0001'};
const xml=strFromU8(unzipSync(docx(input))['word/document.xml']);
assert(xml.includes('A &amp; B')&&xml.includes('&lt;draft&gt; “Café” 運送 😀')&&xml.includes('<w:br/>')&&!xml.includes('\u0001'));
assert(!markdown(input).includes('<draft>'));
for(let length=1;length<=9;length++){
  for(let mask=0;mask<2**length;mask++){
    const scans=Array.from({length},(_,i)=>(mask>>i)&1?'North':'South');
    const complete=scans.includes('North')&&scans.includes('South');
    const result=pickup(scans);
    assert.equal(result.queued,Number(complete));
    assert.equal(result.status,complete?'Ready for pickup':'Waiting for '+(scans[0]==='North'?'South':'North'));
  }
}
if(!write){
  for(const f of ['tools.xml','rss.xml','find.json','blog/index.html','tools/index.html','blog/custom-software-for-startups/index.html','blog/given-when-then-examples/index.html','custom-software-development/index.html']){
    assert(readFileSync('dist/'+f,'utf8').includes('/blog/prd-template/'),f);
  }
}
console.log('PRD files, 1,022 scan sequences, document escaping and links passed.');
