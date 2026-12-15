export const sizes = [3, 4, 5, 7, 9];
export const items = ['donut','headphones','plant','mug','pencil','phone','camera','key','notebook'];

// A shared game uses one seed and a fixed shuffle, independent of language or time zone.
export function dayKey(now=new Date()){
  return now.getFullYear()*10000+(now.getMonth()+1)*100+now.getDate();
}
export function options(hash, now=new Date()){
  if(hash==='#five-seconds'||hash==='#five-seconds-free')
    return {seed:12,free:hash.endsWith('-free'),shared:false,donut:true};
  const match=/^#play-([1-9]\d{0,9})(-free)?$/.exec(hash);
  if(match && +match[1]<=0xffffffff) return {seed:+match[1],free:!!match[2],shared:true};
  return {seed:dayKey(now),free:false,shared:false};
}
export function gameRounds(config){
  const game=boards(config.seed);
  // The Short shows the last board of game 12. Keep the original five-round link valid.
  return config.donut ? game.slice(-1) : game;
}
export function boards(seed){
  if(!Number.isInteger(seed)||seed<1||seed>0xffffffff)throw new RangeError('Invalid game number');
  let state=seed;
  function pick(n){
    state^=state<<13;
    state^=state>>>17;
    state^=state<<5;
    return Math.floor((state>>>0)/4294967296*n);
  }
  function shuffle(){
    const list=items.map((_,i)=>i);
    for(let i=list.length-1;i>0;i--){
      const j=pick(i+1);
      [list[j],list[i]]=[list[i],list[j]];
    }
    return list;
  }
  // Mix nearby calendar dates before the first shuffle.
  for(let i=0;i<8;i++)pick(9);
  const targets=shuffle(),positions=shuffle();
  return sizes.map((n,i)=>{
    const target=targets[i],answer=positions[i];
    const cells=Array(9).fill(null);
    cells[answer]=target;
    const objects=shuffle().filter(v=>v!==target);
    const places=shuffle().filter(v=>v!==answer);
    for(let j=0;j<n-1;j++)cells[places[j]]=objects[j];
    return {cells,answer,target};
  });
}
