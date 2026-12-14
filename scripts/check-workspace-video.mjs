import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {billingVideo as film} from '../src/lib/workspace-video.mjs';
import {editions,compare,team} from '../src/lib/workspace-cost.mjs';

const base='https://softwarejoe.com';
const page=readFileSync('dist'+film.path+'index.html','utf8');
const schema=[...page.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
  .map(m=>JSON.parse(m[1])).find(x=>x['@type']==='VideoObject');
assert.equal(schema.url,base+film.path);
assert.equal(schema.duration,'PT40S');
assert.equal(schema.contentUrl,base+film.file);
assert.equal(schema.thumbnailUrl,base+film.poster);
assert.deepEqual(schema.hasPart.map(c=>[c.startOffset,c.endOffset]),[[0,9],[9,24],[24,40]]);
for(const c of schema.hasPart){
  assert.equal(c.url,schema.url+'?t='+c.startOffset);
  assert.ok(page.includes('data-second="'+c.startOffset+'"'));
}
assert.match(page,/<video [^>]*controls[^>]*>/);
assert.doesNotMatch(page,/<video [^>]*autoplay/);
const map=readFileSync('dist/sitemap-0.xml','utf8').split('<url>').find(s=>s.includes('<loc>'+schema.url+'</loc>'));
for(const value of [schema.contentUrl,schema.thumbnailUrl,schema.uploadDate,schema.name])assert.ok(map.includes(value));
const mp4=readFileSync('dist'+film.file);
assert.equal(mp4.toString('ascii',4,8),'ftyp');
assert.ok(mp4.indexOf('moov')>0&&mp4.indexOf('moov')<mp4.indexOf('mdat'));
const offset=mp4.indexOf('mvhd');
assert.ok(offset>0);
assert.equal(mp4.readUInt32BE(offset+20)/mp4.readUInt32BE(offset+16),film.duration);
assert.ok(mp4.length<5_000_000);
for(const [season,first] of [['early',0],['late',9]]){
  const result=compare(team(5).fill(10,first,first+3),editions[0]);
  assert.ok(page.includes(result.summary));
  assert.ok(page.includes('/google-workspace-pricing/?season='+season+'#calculator'));
}
console.log('Verified video metadata, duration, streaming layout, three chapter URLs and both seasonal examples.');
