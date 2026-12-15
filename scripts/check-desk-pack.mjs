import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import sharp from 'sharp';
import {frames} from '../src/lib/desk-frames.mjs';

const dir='public/desk/';
const sources=['first','second','third'].map(name=>dir+name+'.png');
const file=dir+'frames.webp';
if(process.argv.includes('--write')){
  const layers=await Promise.all(frames.map(async ({left,top,width,height,x,y},i)=>({
    input:await sharp(sources[i]).extract({left,top,width,height}).png().toBuffer(),left:x,top:y
  })));
  const height=Math.max(...frames.map(f=>f.y+f.height));
  await sharp({create:{width:640,height,channels:3,background:'#ffffff'}})
    .composite(layers).webp({lossless:true,effort:6}).toFile(file);
}
const pixels=Buffer.alloc(640*640*4);
for(const [i,{left,top,width,height,x,y}] of frames.entries()){
  const strip=await sharp(file).extract({left:x,top:y,width,height}).ensureAlpha().raw().toBuffer();
  for(let row=0;row<height;row++)
    strip.copy(pixels,((top+row)*640+left)*4,row*width*4,(row+1)*width*4);
  const expected=await sharp(sources[i]).ensureAlpha().raw().toBuffer();
  assert(pixels.equals(expected),'Frame '+i+' changed. Check the affected rectangles before regenerating.');
}
const bytes=readFileSync(file).length;
assert(bytes<sources.reduce((n,s)=>n+readFileSync(s).length,0)/3);
console.log('Three desk frames match every original RGBA byte in '+bytes+' bytes.');
