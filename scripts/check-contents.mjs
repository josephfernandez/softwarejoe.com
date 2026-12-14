import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {guideContents} from '../src/lib/guide-contents.mjs';

const fixture = '<div hidden><h2 id="hidden">Hidden</h2></div><details><h2 id="inside">Private</h2></details>' +
  '<section id="casebook"></section><h2 id="intro">A &amp; <em>B</em></h2><h2>Unnamed</h2>';
assert.deepEqual(guideContents(fixture),[
  {id:'casebook',text:'Try six acceptance tests'},{id:'intro',text:'A & B'}
]);
let total=0;
for(const folder of readdirSync('dist/blog',{withFileTypes:true}).filter(f=>f.isDirectory())){
  const html=readFileSync('dist/blog/'+folder.name+'/index.html','utf8');
  const menu=html.match(/<details id="guide-contents"[^>]*>(.*?)<\/details>/s)?.[1];
  const article=html.split('class="article-body"')[1].split('<aside class="related-reading"')[0].split('</article>')[0];
  const outline=guideContents(article);
  if(outline.length<3){assert(!menu);continue;}
  assert(menu,folder.name);
  const ids=[...menu.matchAll(/<a href="#([^"]+)" tabindex="0"/g)].map(m=>m[1]);
  assert.deepEqual(ids,outline.map(({id})=>id),folder.name);
  for(const id of ids)assert.equal(html.split(' id="'+id+'"').length,2,folder.name+' / '+id);
  total+=ids.length;
}
console.log('Guide navigation verified across '+total+' section links.');
