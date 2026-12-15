import {dayKey} from './memory.mjs';
export const modes=['bill','solo','duo'];
export function challenge(hash,now){
  const parts=/^#deal-([1-9]\d{0,9})-(bill|solo|duo)$/.exec(hash);
  return parts && +parts[1]<=0xffffffff
    ? {seed:+parts[1],mode:parts[2],shared:true}
    : {seed:dayKey(now),mode:'bill',shared:false};
}
export function deal(seed,mode='bill'){
  if(!modes.includes(mode)||!Number.isInteger(seed)||seed<1||seed>0xffffffff)throw new RangeError('Invalid deal');
  let state=seed;
  function pick(max){
    state^=state<<13;state^=state>>>17;state^=state<<5;
    return Math.floor((state>>>0)/4294967296*max);
  }
  for(let i=0;i<8;i++)pick(8);
  const deck=Array.from({length:16},(_,i)=>i%8);
  for(let i=15;i>0;i--){
    const j=pick(i+1);
    [deck[i],deck[j]]=[deck[j],deck[i]];
  }
  return {seed,mode,deck,player:0,attempts:0,score:[0,0],claimed:new Set(),memory:[],open:[]};
}
export function flip(game,index){
  const {open,deck,claimed}=game;
  if(!Number.isInteger(index)||index<0||index>=deck.length||claimed.has(index)||open.length===1&&open[0]===index)return false;
  if(open.length===2)open.length=0;
  open.push(index);
  if(open.length===2){
    game.attempts++;
    if(deck[open[0]]===deck[index]){
      game.score[game.player]++;
      for(const slot of open)claimed.add(slot);
      game.memory=game.memory.filter(card=>!claimed.has(card.slot));
      return true;
    }
    if(game.mode!=='solo')game.player=1-game.player;
  }
  game.memory=[...game.memory.filter(card=>card.slot!==index),{slot:index,face:deck[index]}].slice(-4);
  return true;
}

// Only observed cards and public positions go into the decision. No deck or deal number.
export function billMove({memory,claimed,open},random=Math.random){
  const first=open.length===1?open[0]:null;
  const available=Array.from({length:16},(_,i)=>i).filter(i=>!claimed.has(i)&&i!==first);
  if(!available.length)return null;
  const known=memory.find(card=>card.slot!==first&&memory.some(other=>
    other.slot!==card.slot&&card.face===other.face&&(first===null||other.slot===first)));
  if(known)return known.slot;
  const unknown=available.filter(i=>!memory.some(card=>card.slot===i));
  const choices=unknown.length?unknown:available;
  return choices[Math.floor(random()*choices.length)];
}
