import assert from 'node:assert/strict';
import {gameRounds,boards,dayKey,items,options,sizes} from '../src/lib/memory.mjs';
import {icon} from '../src/lib/memory-art.mjs';
import {cupRounds,cupSeed,motion,pairs} from '../src/lib/cup-shuffle.mjs';
import {readFileSync} from 'node:fs';
const redirects=JSON.parse(readFileSync('vercel.json','utf8')).redirects;
for(const end of ['', '/']){
  const rule=redirects.find(r=>r.source==='/:six(6|[sS][iI][xX])'+end);
  assert.equal(rule.destination,'/visual-memory-test/?utm_source=youtube&utm_medium=short&utm_campaign=six_spoken');
  assert.equal(rule.permanent,false);
}
const leap=new Date(2028,1,29,23,59);
assert.equal(dayKey(leap),20280229);
for(const bad of ['','#play-0','#play-18-free!','#play--123','#play-4294967296','#play-12-not-free']){
  assert.deepEqual(options(bad,leap),{seed:20280229,free:false,shared:false});
}
assert.deepEqual(options('#play-4294967295-free'),{seed:4294967295,free:true,shared:true});
const donut=options('#five-seconds',leap);
assert.equal(donut.free,false);
assert.equal(options('#five-seconds-free',leap).free,true);
assert.deepEqual(gameRounds(donut),[{cells:[1,5,8,2,7,0,6,3,4],answer:5,target:0}]);
assert.deepEqual(gameRounds(options('#five-seconds-free')),gameRounds(donut));
assert.deepEqual(gameRounds(options('#play-12')),boards(12));
assert.deepEqual(gameRounds(options('#five-seconds-free!',leap)),boards(20280229));
for(const bad of [-1,0,null,1.5,4294967296])assert.throws(()=>boards(bad),RangeError);
for(const round of boards(6))assert.notDeepEqual(round.cells,boards(12)[4].cells);
const html=readFileSync('dist/visual-memory-test/index.html','utf8');
items.forEach((name,i)=>{
  assert(html.includes('id="piece-'+i+'"')&&icon(i).length>100,name);
});
const combinations=new Set();
for(let seed=1;seed<=4096;seed++){
  const game=boards(seed);
  assert.deepEqual(game,boards(options('#play-'+seed).seed));
  assert.equal(game.length,5);
  assert.equal(new Set(game.map(s=>s.target)).size,5);
  assert.equal(new Set(game.map(s=>s.answer)).size,5);
  for(const [n,{cells,answer,target}] of game.entries()){
    const used=cells.filter(id=>id!==null);
    assert.equal(used.length,sizes[n]);
    assert.equal(new Set(used).size,used.length);
    assert.equal(cells.length,9);
    assert(used.every(id=>items[id]));
    assert.equal(cells[answer],target);
  }
  combinations.add(JSON.stringify(game));
}
assert.equal(combinations.size,4096);
console.log('4,096 five-round games, matching links, invalid seeds, distinct objects and all nine icons passed.');

assert.equal(cupSeed('#cups'),0);
for(const hash of ['#cups-0','#cups-01','#cups-4294967296','#cups-8-free','#play-6','#cups-4?score=5','#five-seconds']){
  assert.equal(cupSeed(hash),null);
}
for(const bad of [0,-1,0.5,4294967296])assert.throws(()=>cupRounds(bad),RangeError);
const answers=Array.from({length:5},()=>[0,0,0]);
for(let seed=1;seed<=4096;seed++){
  const rounds=cupRounds(seed);
  assert.deepEqual(rounds,cupRounds(cupSeed('#cups-'+seed)));
  for(const [i,r] of rounds.entries()){
    let position=r.start;
    assert.equal(r.swaps.length,3+i);
    assert.equal(r.ms,850-100*i);
    for(const [step,change] of r.swaps.entries()){
      assert.notEqual(change,r.swaps[step-1]);
      const [left,right]=pairs[change];
      position=position===left?right:position===right?left:position;
      assert.equal(r.positions[step+1][position],r.start);
      if(seed<=20){
        for(let k=0;k<=50;k++){
          const frame=motion(r,step+k/50);
          for(const [n,cup] of frame.entries()){
            assert(cup.x>=60&&cup.x<=360&&cup.y>=125&&cup.y<=245);
            for(const other of frame.slice(n+1)){
              assert(other.z>=cup.z);
              assert(Math.hypot(cup.x-other.x,cup.z-other.z)>116);
            }
          }
        }
        assert.equal(motion(r,step+1).find(c=>c.id===r.start).x,70+140*position);
      }
    }
    assert.equal(position,r.answer);
    answers[i][position]++;
  }
}
for(const distribution of answers)assert(distribution.every(count=>count>1100&&count<1600));
console.log('20,480 cup rounds, replay, distance between cups and shared layouts passed.');
