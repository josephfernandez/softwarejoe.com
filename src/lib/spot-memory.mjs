import {puzzle,count} from './spot-scenes.mjs';

export function memoryId(hash){
 if(hash==='#hard')return 3;
 const match=/^#hard-([1-9]\d{0,2})$/.exec(hash);
 return match&&Number(match[1])<=count?Number(match[1]):null;
}
export function memoryRound(id){
 const game=puzzle(id);
 const found=new Set();
 let stage='study',peeks=0,misses=0;
 return {
  game,found,
  get stage(){return stage},
  get peeks(){return peeks},
  get misses(){return misses},
  turn(){
   if(stage==='done')return;
   if(stage==='find'){peeks++;stage='peek'}
   else stage='find';
  },
  pick(i){
   if(stage!=='find')return '';
   if(found.has(i))return 'Already found.';
   if(!Number.isInteger(i)||i<0||i>=game.spots.length||!(game.mask&(1<<i))){
    misses++;
    return 'That part matches.';
   }
   found.add(i);
   if(found.size===5)stage='done';
   return game.spots[i][4];
  },
  score(){
   return peeks+(peeks===1?' peek':' peeks')+' · '+misses+(misses===1?' miss':' misses');
  },
  invitation(){
   const result=stage==='done'?'I found all five! '+this.score()+'. ':'';
   return result+'Can you spot Bill’s five changes from memory?';
  }
 };
}
