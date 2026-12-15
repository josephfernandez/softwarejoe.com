import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {deskVideo as film} from '../src/lib/desk-video.mjs';

const root='https://softwarejoe.com';
const read=path=>readFileSync('dist'+path,'utf8');
const page=read(film.path+'index.html');
const schema=[...page.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
  .map(m=>JSON.parse(m[1])).find(o=>o['@type']==='VideoObject');
for(const path of [film.path,'/google-workspace-annual-vs-flexible/']){
  const html=read(path+'index.html');
  assert(html.includes('property="og:image:width" content="1280"'));
  assert(html.includes('property="og:image:height" content="720"'));
}
const movie=readFileSync('dist'+film.file);
const mvhd=movie.indexOf('mvhd');
assert(mvhd>0&&movie.indexOf('moov')<movie.indexOf('mdat'));
const seconds=movie.readUInt32BE(mvhd+20)/movie.readUInt32BE(mvhd+16);
assert.equal(Math.round(seconds),film.duration);
assert(movie.includes('soun')&&movie.includes('avc1'));
assert(movie.length<6_000_000);
assert.equal(schema.url,root+film.path);
assert.equal(schema.duration,'PT92S');
assert.equal(schema.thumbnailUrl,root+film.poster);
assert.equal(schema.contentUrl,root+film.file);
assert.equal(schema.uploadDate,film.published);
assert.deepEqual(schema.hasPart.map(c=>[c.startOffset,c.endOffset]),[[0,16],[16,60],[60,68],[68,92]]);
for(const c of schema.hasPart){
  assert.equal(c.url,schema.url+'?t='+c.startOffset);
  assert(page.includes('data-second="'+c.startOffset+'"'));
}
assert.match(page,/<video [^>]*controls[^>]*>/);
assert.doesNotMatch(page,/<video [^>]*autoplay/);
assert(page.includes('src="'+film.captions+'"'));
const vtt=read(film.captions).replaceAll('\r\n','\n');
const cues=[...vtt.matchAll(/^(\S+) --> (\S+)\n([^\n]+)/gm)];
assert(vtt.startsWith('WEBVTT\n\n'));
assert.equal(cues.length,65);
const toSeconds=t=>t.split(':').reduce((s,n)=>s*60+Number(n),0);
let last=0;
for(const [,a,b,words] of cues){
  assert(toSeconds(a)>=last&&toSeconds(b)>toSeconds(a)&&words.trim());
  last=toSeconds(b);
}
assert(last<=seconds);
const sitemap=read('/sitemap-0.xml');
const entry=sitemap.split('<url>').find(item=>item.includes('<loc>'+schema.url+'</loc>'));
for(const item of [schema.contentUrl,schema.thumbnailUrl,schema.uploadDate,schema.name])assert(entry.includes(item));
assert(!sitemap.includes('desk-lab.html'));
const lab=read('/desk-lab.html');
assert(page.includes('href="/desk-lab.html"'));
assert(lab.includes('content="noindex"'));
assert(!lab.includes('fetch(')&&!lab.includes('gtag'));
const pictures=[...lab.matchAll(/data:image\/png;base64,([A-Za-z0-9+/=]+)/g)];
assert.equal(pictures.length,2);
for(const [i,name] of ['first','second'].entries()){
  assert(Buffer.from(pictures[i][1],'base64').equals(readFileSync('dist/desk/'+name+'.png')));
}
for(const section of ['explore','combine-images'])assert(read('/'+section+'/index.html').includes('href="'+film.path+'"'));
console.log('Desk episode, 65 captions, chapters, original lab images and discovery links verified.');
