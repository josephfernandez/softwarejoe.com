import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cards} from '../src/lib/spot-cards.mjs';
import {scenes,puzzle,count} from '../src/lib/spot-scenes.mjs';
assert.equal(scenes.length,3);
const vanity=JSON.parse(readFileSync('vercel.json','utf8')).redirects.find(r=>r.source==='/:bill([bB][iI][lL][lL])');
assert.equal(vanity.destination,'/spot-the-difference/?p=3&utm_source=youtube&utm_medium=video&utm_campaign=bill_spoken');
assert.equal(vanity.permanent,false);
assert(JSON.parse(readFileSync('vercel.json','utf8')).redirects.some(r=>r.source===vanity.source+'/'&&r.destination===vanity.destination&&r.permanent===false));
assert.equal(puzzle(3).name,'The donut shop');
assert.equal(count,378);
const seen=new Set();
for(let id=1;id<=count;id++){
 const {index,spots,mask}=puzzle(id);
 assert.equal(spots.length,9);
 assert.equal(spots.filter((_,i)=>mask&(1<<i)).length,5);
 assert.equal((id-1)%3,index);
 seen.add(index+'/'+mask);
 for(const [i,[x,y,r,name,description]] of spots.entries()){
  assert(x>=r&&x+r<=720&&y>=r&&y+r<=480&&name&&description);
  for(const [u,v] of spots.slice(i+1))assert(Math.hypot(u-x,v-y)>114);
 }
}
assert.equal(seen.size,count);
for(const bad of [0,-1,2.4,379,NaN,Infinity])assert.equal(puzzle(bad).id,1);
const html=readFileSync('dist/spot-the-difference/index.html','utf8');
assert.equal(cards.length,scenes.length);
for(const [i,{src}] of cards.entries()){
 assert.equal(puzzle(i+1).index,i);
 assert(html.includes('href="'+src+'" download'));
}
assert(html.includes('href="/spot/spot-the-difference.pdf" download'));
assert.equal(readFileSync('dist/spot/spot-the-difference.pdf').subarray(0,5).toString(),'%PDF-');
assert.match(readFileSync('dist/sitemap-0.xml','utf8'),/\/spot-the-difference\/<\/loc><lastmod>/);
for(const [i,s] of puzzle(1).spots.entries()){
 assert.equal(html.includes('>'+s[4]+'</li>'),!!(puzzle(1).mask&(1<<i)));
}
assert.match(readFileSync('dist/explore/index.html','utf8'),/href="\/spot-the-difference\/"/);
console.log('All 378 picture combinations, their hit areas and the no-script answer key passed.');
