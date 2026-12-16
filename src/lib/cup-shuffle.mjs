// Slots are fixed from left to right. The donut stays under its original cup.
export const pairs=[[0,1],[1,2],[0,2]];
export function cupSeed(hash){
  if(hash==='#cups')return 0;
  const match=/^#cups-([1-9]\d{0,9})$/.exec(hash);
  return match&&Number(match[1])<=0xffffffff?Number(match[1]):null;
}
export function cupRounds(seed){
  if(!Number.isInteger(seed)||seed<1||seed>0xffffffff)throw new RangeError('Invalid shuffle');
  let state=seed;
  function pick(n){
    state^=state<<13;state^=state>>>17;state^=state<<5;
    return Math.floor((state>>>0)/4294967296*n);
  }
  for(let i=0;i<8;i++)pick(3);
  return [3,4,5,6,7].map((count,level)=>{
    const start=pick(3),swaps=[],positions=[[0,1,2]];
    for(let i=0;i<count;i++){
      // No immediate undo. Each adjacent swap has a visible front and back lane.
      const pair=i?(swaps[i-1]+1+pick(2))%3:pick(3);
      swaps.push(pair);
      const [a,b]=pairs[pair],next=positions[i].slice();
      [next[a],next[b]]=[next[b],next[a]];
      positions.push(next);
    }
    return {start,swaps,positions,answer:positions[count].indexOf(start),ms:850-level*100};
  });
}

// Per-cup transforms in the same 420-unit scene for playback and frame rendering.
// Moving cups go around one another on the tabletop. Use deeper lanes to
// clear the stationary middle cup on long swaps. Paint the near cup last.
export function motion(round,progress){
  const step=Math.min(round.swaps.length,Math.max(0,progress));
  const i=Math.floor(step),slots=round.positions[i],change=pairs[round.swaps[i]];
  const angle=(step-i)*Math.PI;
  return slots.map((id,slot)=>{
    let x=70+140*slot,z=0;
    if(change&&change.includes(slot)){
      const [a,b]=change,side=slot===a?1:-1;
      x+=side*(b-a)*70*(1-Math.cos(angle));
      z=side*(b-a===1?70:125)*Math.sin(angle);
    }
    return {id,x,z,y:187+z*.44,scale:1+z*.00072};
  }).sort((a,b)=>a.z-b.z||a.id-b.id);
}
