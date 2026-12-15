import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {strFromU8,unzipSync} from 'fflate';
import {projects} from '../src/lib/project-costs.mjs';
import {projectBrief,sampleValues} from '../src/lib/project-brief.mjs';
const text=bytes=>strFromU8(unzipSync(bytes)['word/document.xml']);
const totals={internal:['$10,500','$9,000'],mvp:['$27,400','$23,400'],portal:['$54,800','$47,300']};
const build=process.argv.includes('--write');
const page=build?'':readFileSync('dist/custom-software-development/index.html','utf8');
for(const p of projects)for(const sync of [true,false]){
  const name='brief-'+p.id+(sync?'':'-manual')+'.docx';
  const bytes=projectBrief(p.id,sampleValues(p,sync));
  const body=text(bytes);
  assert.ok(body.includes(totals[p.id][sync?0:1]+' in year one.'),name);
  assert.ok(body.includes(p.test)&&body.includes(sync?p.sync:p.manual));
  assert.ok(body.includes('What must work before launch?'));
  if(build)writeFileSync('public/'+name,bytes);
  else{
    assert.ok(page.includes('href="/'+name+'"'));
    const dist=readFileSync('dist/'+name);
    assert.equal(text(dist),body);
  }
}
const custom=text(projectBrief('portal',[0,0,0,0,32900.12,359.89],true));
assert.ok(custom.includes('$37,218.80 in year one.')&&custom.includes('Confirm what connects'));
assert.ok(text(projectBrief('mvp',[140,0,28,125,0,200],true)).includes('Confirm what connects'));
assert.ok(text(projectBrief('mvp',[100000,100000,100000,100000,10000000,1000000],true)).includes('$30,022,000,000'));
for(const v of [NaN,Infinity,100001,-1,1.2])assert.throws(()=>projectBrief('internal',[v,0,0,0,0,0]));
assert.throws(()=>projectBrief('mvp',[1,0,0,0,10.001,0]));
console.log('All six project briefs and edited estimates passed.');
