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
  if(node.tagName==='a'||node.tagName==='img')yield Object.fromEntries(node.attrs.map(a=>[a.name,a.value]));
  for(const child of node.childNodes||[])yield* elements(child);
}
const site='https://softwarejoe.com';
const xml=readFileSync('dist/sitemap-0.xml','utf8');
assert(xml.includes('xmlns:image="http://www.google.com/schemas/sitemap-image/1.1"'));
const found=new Set();
for(const [,url,block] of xml.matchAll(/<url><loc>([^<]+)<\/loc>(.*?)<\/url>/gs)){
  const path=new URL(url).pathname;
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
assert.equal(found.size,43);
assert.equal(xml.match(/<image:loc>/g).length,found.size);
console.log(found.size+' unique chart, form and puzzle images verified across '+sitemapImages.size+' pages.');
