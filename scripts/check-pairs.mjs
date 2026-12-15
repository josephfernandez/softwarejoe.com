import {deal,flip,challenge,billMove} from '../src/lib/pairs.mjs';
import assert from 'node:assert/strict';

for(const bad of [-1,0,1.1,NaN,0x100000000,'7'])assert.throws(()=>deal(bad));
assert.throws(()=>deal(1,'other'));
for(const hash of ['#deal-0-bill','#deal-4294967296-duo','#deal-8-solo-x','#deal-8-no']){
  assert.deepEqual(challenge(hash,new Date(2026,11,15)),{seed:20261215,mode:'bill',shared:false});
}
for(const mode of ['duo','solo','bill'])assert.deepEqual(challenge('#deal-4294967295-'+mode),{seed:4294967295,mode,shared:true});
const g=deal(53);
g.deck=Array.from({length:16},(_,i)=>i%8);
for(const idx of [0,1,2,3,4])assert(flip(g,idx));
assert.deepEqual(g.memory.map(c=>c.slot),[1,2,3,4]);
assert(!flip(g,4));
assert(flip(g,10));
assert.equal(billMove(g),2);
assert(flip(g,2));
assert.equal(billMove(g),10);
assert(flip(g,10));
assert.deepEqual(g.memory.map(c=>c.slot),[3,4]);
assert(!flip(g,10));
assert(!flip(g,2));
assert(!flip(g,-1));
assert(!flip(g,16));
let state=62483;
const random=()=>((state=(Math.imul(state,1664525)+1013904223)>>>0)/4294967296);
for(let seed=1;seed<=2400;seed++){
  const mode=['bill','solo','duo'][seed%3];
  const game=deal(seed,mode);
  assert.deepEqual(game.deck,deal(seed).deck);
  assert.equal(new Set(game.deck).size,8);
  for(let id=0;id<8;id++)assert.equal(game.deck.filter(c=>c===id).length,2);
  const scores=[0,0];
  for(let attempt=0;game.claimed.size<16;attempt++){
    assert(attempt<120);
    const who=game.player;
    const pick=()=>billMove({memory:game.memory,claimed:game.claimed,open:game.open},random);
    const first=pick();
    assert(flip(game,first));
    assert(!flip(game,first));
    const second=pick();
    assert(flip(game,second));
    const success=game.deck[first]===game.deck[second];
    if(success)scores[who]++;
    assert.deepEqual(game.score,scores);
    assert.equal(game.player,mode==='solo'||success?who:1-who);
    assert.equal(game.attempts,attempt+1);
    assert.equal(game.claimed.size,2*(scores[0]+scores[1]));
    assert(game.memory.length<=4);
    assert.equal(new Set(game.memory.map(c=>c.slot)).size,game.memory.length);
    for(const {slot,face} of game.memory){
      assert(!game.claimed.has(slot));
      assert.equal(game.deck[slot],face);
    }
  }
  assert.equal(billMove(game),null);
}
console.log('2,400 complete games checked for the four-card limit, public information, matching, turns, replay and scores.');
