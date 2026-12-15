import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {indexFor,readRecord,record} from './sitemap-index.mjs';

export function checkIndex(index,child){
  const name='sitemap-0.xml';
  const loc=n=>'<loc>https://softwarejoe.com/'+n+'</loc>';
  const bytes=Buffer.from(child);
  const entry=readRecord()[name];
  const digest=createHash('sha256').update(bytes).digest('hex');
  assert(index.includes(loc(name)));
  if(entry?.sha256===digest){
    assert.equal(new Date(entry.modified).toISOString(),entry.modified);
    assert(Date.parse(entry.modified)<=Date.now());
    assert(index.includes(loc(name)+'<lastmod>'+entry.modified+'</lastmod>'));
    assert.equal(index.match(/<lastmod>/g)?.length,1);
  }else{
    assert(!index.includes('<lastmod>'),'Unrecorded changes must omit the file date');
    console.log('Sitemap file changed. Run npm run sitemap:prepare for the next release.');
  }

  const time=new Date('2026-01-12T02:03:04.123Z'),later=new Date('2026-01-14T02:03:04.456Z');
  const original=record(bytes,time,null,+later);
  const newer=Buffer.concat([bytes,Buffer.from('\n')]);
  const first=record(bytes,later,original,+later);
  assert.equal(first.modified,time.toISOString());
  assert.equal(record(newer,later,first,+later).modified,later.toISOString());
  assert.throws(()=>record(newer,later,first,+time));
  const second='sitemap-1.xml';
  const clean='<sitemap>'+loc(name)+'</sitemap><sitemap>'+loc(second)+'</sitemap>';
  const astro=clean.replaceAll('</loc>','</loc><lastmod>2024-03-01</lastmod>');
  const files=new Map([[name,bytes],[second,newer]]);
  const data={[name]:first,[second]:first};
  const expected=clean.replace(loc(name),loc(name)+'<lastmod>'+time.toISOString()+'</lastmod>');
  assert.equal(indexFor(astro,files,data,+later),expected);
  assert.equal(indexFor(expected,files,data,+later),expected);
  assert.equal(indexFor(astro,files,{},+later),clean);
  assert.equal(indexFor(astro,files,data,+time-1),clean);
  assert.equal(indexFor(astro,files,{[name]:{...first,modified:'bad'}},+later),clean);
  assert.equal(indexFor(astro,new Map([[name,newer]]),data,+later),clean);
  console.log('Sitemap dates verified for unchanged, changed, missing, future and split files.');
}
