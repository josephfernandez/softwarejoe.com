import {count,puzzle} from './spot-scenes.mjs';

// A calendar date has one round even on 23- and 25-hour days. Step 31 is
// coprime with 378 and rotates through all three scenes in order.
export function dailyRound(date=new Date()){
 const day=Date.UTC(date.getFullYear(),date.getMonth(),date.getDate())/86400000;
 const id=1+((day*31%count)+count)%count;
 return {day,id,label:date.toLocaleDateString('en-US',{month:'short',day:'numeric'})};
}
export function resume(text,round){
 const empty={found:[],assisted:false};
 try{
  const row=JSON.parse(text);
  if(row?.day!==round.day||row.id!==round.id||typeof row.assisted!=='boolean'||!Array.isArray(row.found))return empty;
  const {mask}=puzzle(round.id);
  if(new Set(row.found).size!==row.found.length||row.found.some(i=>!Number.isInteger(i)||i<0||i>=9||!(mask&(1<<i))))return empty;
  return {found:row.found,assisted:row.assisted};
 }catch{return empty}
}
export function resultText(game,assisted,round){
 if(game.short)return 'Bill’s harbor challenge\nI found 2 of 2 '+(assisted?'with help':'without hints')+'. Can you find both?';
 const name=round?'Bill’s daily puzzle · '+round.label:'Bill’s puzzle #'+game.id;
 return name+' · '+game.name+'\nI found 5 of 5 '+(assisted?'with help':'without hints')+'. Can you find them?';
}
