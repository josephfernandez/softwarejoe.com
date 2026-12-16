import {draw,count} from './spot-scenes.mjs';
import codeURL from '../assets/spot-codes.bin?url';

let codes;
async function codeFor(id){
 if(!codes){
  const file=await fetch(codeURL);
  if(!file.ok)throw new Error('Codes unavailable');
  const bytes=new Uint8Array(await file.arrayBuffer());
  if(bytes.length!==(count+1)*172)throw new Error('Incomplete codes');
  codes=bytes;
 }
 return codes.subarray(id*172,(id+1)*172);
}
function canvas(width,height){
 const c=document.createElement('canvas');
 c.width=width;c.height=height;
 return c;
}

// Only render the puzzle definition, without live progress, hints or answers.
export async function challenge(game){
 const code=await codeFor(game.short?0:game.id);
 // Render the printable card on the CPU to avoid GPU rounding differences
 // between otherwise identical clean exports of the same picture.
 const raster={willReadFrequently:true};
 const card=canvas(1080,1800),c=card.getContext('2d',raster);
 const ink='#123b32',paper='#fffaf0',yellow='#ffda77';
 function fill(color,x,y,w,h){c.fillStyle=color;c.fillRect(x,y,w,h)}
 function text(s,x,y,size,color=ink,align='left',weight=750){
  c.fillStyle=color;c.textAlign=align;
  c.font=weight+' '+size+'px "DM Sans",Arial,sans-serif';
  c.fillText(s,x,y);
 }
 fill(paper,0,0,1080,1800);
 text('Spot '+(game.short?2:5)+' differences',36,86,69);
 fill(yellow,803,25,241,73);
 text(game.short?'BONUS':'#'+game.id,923,77,44,ink,'center');
 for(const [i,mask] of [0,game.mask].entries()){
  const panel=canvas(1008,672);
  draw(panel.getContext('2d',raster),game.index,mask);
  c.drawImage(panel,36,124+i*684);
 }
 fill(ink,0,1510,1080,290);
 text('Software Joe',36,1585,51,yellow);
 text('Scan to play with hints',36,1665,49,paper);
 text('softwarejoe.com/spot-the-difference/'+(game.short?'#harbor-short':'?p='+game.id),36,1740,game.short?26:30,paper,'left',500);
 // Version 5, six pixels per module with four quiet modules on all sides.
 fill('#fff',774,1520,270,270);
 for(let n=0;n<37*37;n++){
  if(code[n>>3]&(128>>(n&7)))fill('#000',798+n%37*6,1544+Math.floor(n/37)*6,6,6);
 }
 return new Promise((resolve,reject)=>card.toBlob(file=>file?resolve(file):reject(new Error('No PNG')),'image/png'));
}
