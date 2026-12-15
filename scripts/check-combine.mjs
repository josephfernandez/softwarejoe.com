import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {layout,differences,validFormat,maxPixels} from '../src/lib/combine-images.mjs';

const img=(width,height)=>({width,height});
const sample=layout(img(1200,800),img(600,400));
assert.deepEqual(sample.boxes,[{x:0,y:0,w:600,h:400},{x:600,y:0,w:600,h:400}]);
assert.equal(sample.width,1200);
const sizes=[img(1,1),img(600,400),img(640,640),img(4000,6000),img(400,3000),img(8000,3000),img(60000,100),img(9999,9)];
for(const a of sizes)for(const b of sizes)for(const stack of [true,false])for(const gap of [true,false])for(const labels of [true,false]){
  let result;
  try{result=layout(a,b,stack,labels,gap)}
  catch(e){assert(labels&&e.message.includes('labels'));continue}
  const {width,height,boxes:[first,second],strip}=result;
  assert(width<=4096&&height<=4096&&width*height<=maxPixels);
  assert.equal(strip>0,labels);
  assert(first.w>0&&second.w>0&&first.h>0&&second.h>0);
  if(stack){
    assert(first.w===second.w&&first.w===width);
    assert.equal(second.y+second.h,height);
    assert.equal(first.y+first.h+strip<second.y,gap);
  }else{
    assert(first.h===second.h&&first.h+strip===height);
    assert.equal(second.x+second.w,width);
    assert.equal(first.x+first.w<second.x,gap);
  }
}
for(let channel=0;channel<4;channel++)for(let delta=0;delta<=255;delta++){
  const dst=new Uint8ClampedArray(8);
  dst[channel]=delta;
  for(const threshold of [0,Math.max(delta-1,0),delta,255]){
    const src=new Uint8ClampedArray(8);
    assert.equal(differences(src,dst,threshold),Number(delta>threshold));
    assert.deepEqual([...src.slice(4)],[20,47,43,255]);
  }
}
assert.throws(()=>differences([1,2,3],[1,2,3]),RangeError);
assert(!validFormat(new TextEncoder().encode('<svg></svg>')));
assert(validFormat(readFileSync('public/desk/first.png')));
for(const p of ['tools/index.html','explore/index.html','spot-the-difference/index.html','sitemap-0.xml','find.json'])
  assert(readFileSync('dist/'+p,'utf8').includes('/combine-images/'),p);
console.log('Image combiner passed layout, comparison thresholds and discovery checks.');
