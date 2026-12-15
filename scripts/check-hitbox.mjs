import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hitboxVideo as film} from '../src/lib/hitbox-video.mjs';
import {puzzle,count} from '../src/lib/spot-scenes.mjs';

const read=path=>readFileSync('dist'+path,'utf8');
const page=read(film.path+'index.html');
const schema=[...page.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
  .map(m=>JSON.parse(m[1])).find(s=>s['@type']==='VideoObject');
const base='https://softwarejoe.com';
assert.equal(schema.url,base+film.path);
assert.equal(schema.thumbnailUrl,base+film.poster);
assert.equal(schema.contentUrl,base+film.file);
assert.equal(schema.duration,'PT74S');
assert.equal(schema.uploadDate,film.published);
assert.deepEqual(schema.hasPart.map(c=>[c.startOffset,c.endOffset]),[[0,6],[6,31],[31,48],[48,74]]);
for(const clip of schema.hasPart){
  assert.equal(clip.url,schema.url+'?t='+clip.startOffset);
  assert(page.includes('data-second="'+clip.startOffset+'"'));
}
const movie=readFileSync('dist'+film.file);
const index=movie.indexOf('mvhd');
assert(index>0&&movie.indexOf('moov')<movie.indexOf('mdat')&&movie.includes('soun')&&movie.includes('avc1'));
const seconds=movie.readUInt32BE(index+20)/movie.readUInt32BE(index+16);
assert.equal(Math.round(seconds),film.duration);
assert(movie.length<6000000);
assert.match(page,/<video [^>]*controls[^>]*>/);
assert.doesNotMatch(page,/<video [^>]*autoplay/);
assert(page.includes('src="'+film.captions+'"'));
const captions=read(film.captions).replaceAll('\r\n','\n');
const lines=[...captions.matchAll(/^(\S+) --> (\S+)\n([^\n]+)/gm)];
assert(captions.startsWith('WEBVTT\n\n'));
assert.equal(lines.length,40);
const at=t=>t.split(':').reduce((n,v)=>n*60+Number(v),0);
let last=0;
for(const [,from,to,line] of lines){
  assert(at(from)>=last&&at(to)>at(from)&&line.trim());
  last=at(to);
}
assert(last<=seconds);
const entry=read('/sitemap-0.xml').split('<url>').find(s=>s.includes('<loc>'+schema.url+'</loc>'));
for(const item of [schema.name,schema.contentUrl,schema.thumbnailUrl,schema.uploadDate])assert(entry.includes(item));
for(const path of ['spot-the-difference','how-image-comparison-works'])assert(read('/'+path+'/index.html').includes('href="'+film.path+'"'));
const scene=puzzle(2);
const [x,y,r]=scene.spots[0];
const dist=Math.hypot(47.5-x,97.5-y);
assert.equal(count,378);
assert.equal(scene.mask&1,1);
assert.equal(dist.toFixed(2),'54.08');
assert(53<dist&&dist<=r&&r===57);
console.log('Hitbox video, chapters, 40 captions, links and ring coordinates verified.');
