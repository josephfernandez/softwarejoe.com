import {scenes,harborShort} from './spot-scenes.mjs';

// Stable IDs keep a friend's link playable. Leave the Short's answers in its replay.
const masks=[];
for(let a=0;a<8;a++)for(let b=a+1;b<9;b++)masks.push((1<<a)|(1<<b));
const rounds=scenes.flatMap((scene,index)=>masks.filter(mask=>index||mask!==harborShort().mask)
 .map(mask=>({index,mask,...scene})));
export const quickCount=rounds.length;
export const quickGame=id=>Number.isInteger(id)&&id>0&&id<=quickCount?rounds[id-1]:null;
export function quickId(hash){
 const match=/^#five-seconds(?:-([1-9]\d{0,2}))?$/.exec(hash);
 if(!match)return null;
 const id=Number(match[1]||0);
 return id<=quickCount?id:null;
}
// Pick a different scene when possible, without repeating a pair until all have played.
export function quickDeck(){
 const ids=rounds.map((_,i)=>i+1);
 let left=[],previous;
 return function pick(requested){
  if(!left.length)left=ids.slice();
  const fresh=left.filter(i=>quickGame(i).index!==previous?.index);
  const pool=fresh.length?fresh:left;
  const id=requested||pool[Math.floor(Math.random()*pool.length)];
  left=left.filter(i=>i!==id);
  previous=quickGame(id);
  return id;
 };
}
