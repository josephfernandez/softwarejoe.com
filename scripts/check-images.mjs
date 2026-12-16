import sharp from 'sharp';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {sitemapImages} from './sitemap-images.mjs';
import {parse} from 'parse5';
import {unzipSync,strFromU8} from 'fflate';

const sha256=data=>createHash('sha256').update(data).digest('hex');
const previews=JSON.parse(readFileSync('src/form-previews.json','utf8'));
for(const [base,item] of Object.entries(previews)){
  const png=readFileSync('dist/form-previews/'+base+'.png');
  assert.equal(png.readUInt32BE(16),item.width);
  assert.equal(png.readUInt32BE(20),item.height);
  assert.equal(sha256(png),item.png);
  assert.equal(sha256(readFileSync('dist/'+base+'.pdf')),item.pdf,'Refresh previews using scripts/render-form-previews.py');
}
// Check each PowerPoint chart against the same Census extract as the guide.
const deck=unzipSync(readFileSync('dist/small-business-ai-tasks.pptx'));
const estimates=readFileSync('dist/ai-tasks-by-team-size.csv','utf8').trim().split(/\r?\n/).slice(1).map(line=>line.split(','));
assert.equal(estimates.length,55);
for(const [index,group] of [...'ABCDE'].entries()){
  const rows=estimates.filter(row=>row[2]===group);
  const xml=strFromU8(deck['ppt/charts/chart'+(index+1)+'.xml']);
  const values=xml.split('<c:val>')[1].split('</c:val>')[0];
  const percentages=Array.from(values.matchAll(/<c:v>(.+?)<\/c:v>/g),m=>(100*Number(m[1])).toFixed(1));
  const order=[10,7,4,9,8,5,1,3,6,2];
  assert.deepEqual(percentages,order.map(id=>rows.find(row=>row[3]==='10'&&Number(row[4])===id)[7]));
  const slide=strFromU8(deck['ppt/slides/slide'+(index+2)+'.xml']);
  assert(slide.includes('>'+rows.find(row=>row[3]==='9')[7]+'%<'));
}
function* elements(node){
  if(node.tagName==='a'||node.tagName==='img'||node.tagName==='source')yield Object.fromEntries(node.attrs.map(a=>[a.name,a.value]));
  for(const child of node.childNodes||[])yield* elements(child);
}
const site='https://softwarejoe.com';
// Shared activity links should preview the activity on either platform.
const cards=new Set();
for(const [slug,cue] of [['explore','donut'],['merge-excel-files','$300']]){
  const doc=parse(readFileSync('dist/'+slug+'/index.html','utf8'));
  const head=doc.childNodes.find(n=>n.tagName==='html').childNodes.find(n=>n.tagName==='head');
  const meta=new Map(head.childNodes.filter(n=>n.tagName==='meta').map(n=>{
    const attrs=Object.fromEntries(n.attrs.map(a=>[a.name,a.value]));
    return [attrs.property||attrs.name,attrs.content];
  }));
  const file='/og/'+slug+'.png';
  for(const key of ['og:image','twitter:image']){
    assert.equal(meta.get(key),site+file);
    assert(meta.get(key+':alt')?.includes(cue),slug+' preview text');
  }
  assert.equal(meta.get('og:image:alt'),meta.get('twitter:image:alt'));
  const bytes=readFileSync('dist'+file);
  const {width,height,format}=await sharp(bytes).metadata();
  assert.deepEqual([width,height,format],[1200,630,'png']);
  cards.add(sha256(bytes));
}
assert.equal(cards.size,2);
const xml=readFileSync('dist/sitemap-0.xml','utf8');
assert(xml.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'));
const charts=JSON.parse(readFileSync('src/reference-charts.json','utf8'));
const verified=new Set();
const found=new Set();
for(const [,url,block] of xml.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/gs)){
  const path=new URL(url).pathname;
  const thumbnail=block.match(/<video:thumbnail_loc>(.*?)<\/video:thumbnail_loc>/)?.[1];
  if(thumbnail){
    const original=new URL(thumbnail).pathname;
    const poster=original.replace(/\.jpg$/,'.webp');
    const page=readFileSync('dist'+path+'index.html','utf8');
    assert.equal(page.match(/<video\b[^>]*\bposter="([^"]+)"/)?.[1],poster,path);
    assert.match(page,/<video\b[^>]*preload="none"[^>]*src="\/video\/[^"]+\.mp4"/,path);
    assert(page.includes('rel="preload" href="'+poster+'" as="image" fetchpriority="high"'),path);
    assert(page.includes('property="og:image" content="'+thumbnail+'"'),path);
    const preview=readFileSync('dist'+poster);
    const {width,height,format}=await sharp(preview).metadata();
    assert.deepEqual([width,height,format],[1280,720,'webp'],poster);
    assert(preview.length<readFileSync('dist'+original).length/2,'Check poster size '+poster);
  }
  const expected=sitemapImages.get(path)??[];
  const images=[...block.matchAll(/<image:image><image:loc>([^<]+)<\/image:loc><\/image:image>/g)].map(m=>m[1]);
  assert.deepEqual(images,expected.map(p=>site+p),path);
  if(!expected.length)continue;
  const links=Array.from(elements(parse(readFileSync('dist'+path+'index.html','utf8'))));
  for(const asset of expected){
    assert(!found.has(asset));
    found.add(asset);
    const bytes=readFileSync('dist'+asset);
    assert.equal(bytes.subarray(1,4).toString(),'PNG');
    const chart=asset.slice(1,-4);
    if(Object.hasOwn(charts,chart)){
      const preview='/chart-previews/'+chart+'-'+sha256(bytes).slice(0,12)+'.webp';
      assert(links.some(a=>a.type==='image/webp'&&a.srcset===preview),preview);
      const data=readFileSync('dist'+preview);
      assert(data.length<bytes.length/2,'Chart compression regression '+preview);
      const {width,height,format}=await sharp(data).metadata();
      assert.deepEqual([width,height,format],[charts[chart].width,charts[chart].height,'webp']);
      const rgba=source=>sharp(source).ensureAlpha().raw().toBuffer();
      assert((await rgba(data)).equals(await rgba(bytes)),'Changed chart pixels '+chart);
      assert(links.some(a=>a.href===asset&&'download' in a),'Missing original PNG '+asset);
      verified.add(chart);
    }
    const img=links.find(a=>a.src===asset);
    if(!img){
      assert(asset.startsWith('/ai-charts/')&&links.some(a=>a.href===asset&&a['aria-label']?.includes('Open chart')),asset);
    }else{
      assert(img.alt?.length>10&&img.loading==='lazy',asset);
      assert.equal(+img.width,bytes.readUInt32BE(16));
      assert.equal(+img.height,bytes.readUInt32BE(20));
    }
  }
}
assert.deepEqual(verified,new Set(Object.keys(charts)));
console.log(verified.size+' lossless chart previews match their full-size PNGs.');
assert.equal(found.size,46);
assert.equal(xml.match(/<image:loc>/g).length,found.size);
console.log(found.size+' unique chart, form and puzzle images verified across '+sitemapImages.size+' pages.');
