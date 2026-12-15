import assert from 'node:assert/strict';
import sharp from 'sharp';
import {photoDate} from '../src/lib/photo-date.mjs';

const read=bytes=>photoDate(new Blob([bytes]));
const camera=sharp({create:{width:8,height:8,channels:3,background:'#124734'}});
const original=await camera.clone().withExif({
  IFD0:{DateTime:'2026:10:01 18:22:31'},
  IFD2:{DateTimeOriginal:'2018:06:10 00:12:35',DateTimeDigitized:'2023:01:02 03:04:05'}
}).jpeg().toBuffer();
assert.equal(await read(original),'2018-06-10');
assert.equal(await read(await camera.clone().jpeg().toBuffer()),null);
assert.equal(await read(await camera.clone().withExif({IFD0:{DateTime:'2026:03:10 00:11:22'}}).jpeg().toBuffer()),null);
assert.equal(await read(await camera.clone().png().toBuffer()),null);

// A tiny APP1 segment in either byte order, preceded by an unrelated APP1.
function header(date,little){
  const b=Buffer.alloc(64);
  const put=(pos,v,size=2)=>little?b.writeUIntLE(v,pos,size):b.writeUIntBE(v,pos,size);
  b.write(little?'II':'MM');put(2,42);put(4,8,4);
  put(8,1);put(10,0x8769);put(12,4);put(14,1,4);put(18,26,4);
  put(26,1);put(28,0x9003);put(30,2);put(32,20,4);put(36,44,4);
  b.write(date+' 23:59:59',44);
  return Buffer.concat([Buffer.from([255,216,255,225,0,4,22,33,255,255,225,0,72]),Buffer.from('Exif\0\0'),b]);
}
for(const order of [true,false]){
  const h=header('2024:02:29',order);
  assert.equal(await read(h),'2024-02-29');
  for(let i=0;i<h.length;i++)assert.equal(await read(h.subarray(0,i)),null);
  for(const date of ['1900:02:29','2015:04:31','9999:12:30','0000:00:00','2024/02/29'])
    assert.equal(await read(header(date,order)),null);
  for(const offset of [4,18,36]){
    const bad=Buffer.from(h);
    bad.fill(0xff,19+offset,19+offset+4);
    assert.equal(await read(bad),null);
  }
  const sizeLimit={slice(start,end){assert.equal(start,0);assert.equal(end,262144);return new Blob([h])}};
  assert.equal(await photoDate(sizeLimit),'2024-02-29');
}
console.log('JPEG capture dates verified with Sharp, both byte orders, missing dates, truncations and invalid offsets.');
