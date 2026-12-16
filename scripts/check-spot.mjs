import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {cards} from '../src/lib/spot-cards.mjs';
import {scenes,puzzle,count,harborShort} from '../src/lib/spot-scenes.mjs';
assert.equal(scenes.length,3);
const vanity=JSON.parse(readFileSync('vercel.json','utf8')).redirects.find(r=>r.source==='/:bill([bB][iI][lL][lL])');
assert.equal(vanity.destination,'/spot-the-difference/?p=3&utm_source=youtube&utm_medium=video&utm_campaign=bill_spoken');
assert.equal(vanity.permanent,false);
assert(JSON.parse(readFileSync('vercel.json','utf8')).redirects.some(r=>r.source===vanity.source+'/'&&r.destination===vanity.destination&&r.permanent===false));
assert.equal(puzzle(3).name,'The donut shop');
assert.equal(count,378);
import {lineup,describe,portrait} from '../src/lib/bill-lineup.mjs';
for(let seed=1;seed<=5000;seed++){
 const rounds=lineup(seed);
 assert.deepEqual(lineup(seed),rounds);
 assert.deepEqual(rounds.map(r=>r.count),[3,4,6,6,9]);
 const traits=new Set();
 for(const {answer,count,normal,odd} of rounds){
  assert(Number.isInteger(answer)&&answer>=0&&answer<count);
  const bit=normal^odd;
  assert(bit>0&&(bit&(bit-1))===0);
  traits.add(bit);
  assert.notEqual(describe(normal),describe(odd));
 }
 assert.equal(traits.size,5);
}
assert.equal(new Set(Array.from({length:256},(_,i)=>portrait(i))).size,256);
console.log('Checked 25,000 robot rounds with one change each and 256 portraits.');
import {memoryId,memoryRound} from '../src/lib/spot-memory.mjs';
assert.equal(memoryId('#hard'),3);
for(const hash of ['#hard-0','#hard-379','#hard-1.1','#hard-09','#daily','#hard-1?answer=1'])assert.equal(memoryId(hash),null);
for(let n=1;n<=count;n++){
 const round=memoryRound(memoryId('#hard-'+n));
 assert.equal(round.game.id,n);
 const picks=round.game.spots.map((_,i)=>i);
 const answers=picks.filter(i=>round.game.mask&(1<<i));
 assert.equal(round.stage,'study');
 round.pick(answers[0]);
 assert.equal(round.found.size,0);
 round.turn();
 round.pick(picks.find(i=>!answers.includes(i)));
 round.pick(answers[0]);
 round.pick(answers[0]);
 round.turn();
 assert.equal(round.stage,'peek');
 round.pick(answers[1]);
 assert.equal(round.found.size,1);
 round.turn();
 answers.slice(1).forEach(i=>round.pick(i));
 assert.equal(round.stage,'done');
 round.turn();
 round.pick(-1);
 assert.equal(round.score(),'1 peek · 1 miss');
 assert.equal(round.found.size,5);
 const clean=memoryRound(n);
 assert.equal(clean.found.size,0);
 clean.turn();
 answers.forEach(i=>clean.pick(i));
 assert.equal(clean.score(),'0 peeks · 0 misses');
 assert.equal(clean.stage,'done');
 for(const i of answers)assert(!clean.invitation().includes(clean.game.spots[i][4]));
}
console.log('All 378 hard rounds passed memory, scoring and shared replay checks.');
const codes=readFileSync('src/assets/spot-codes.bin');
assert.equal(codes.length,172*(count+1));
assert.equal(createHash('sha256').update(codes).digest('hex'),'060edbaaccc15993a72265ad016d8f56bf174faf607750de65dfa0ae7e33083e');
import {dailyRound,resume,resultText} from '../src/lib/spot-daily.mjs';
const short=harborShort();
assert.deepEqual(short.spots.filter((_,i)=>short.mask&(1<<i)).map(s=>s[3]),['Sailboat flag','Crab']);
assert.match(resultText(short,false,null),/2 of 2 without hints/);
assert(!/crab|flag|mustache/i.test(resultText(short,true,null)));
import {widgetRound,widgetSource,fullGame} from '../src/lib/spot-widget.mjs';
const frame=readFileSync('dist/embed/spot-the-difference/index.html','utf8');
assert(frame.includes('name="robots" content="noindex"'));
assert(!/src=|localStorage|sessionStorage|document\.cookie|fetch\(|gtag|tracking\.js|<iframe|<link /.test(frame));
assert(!readFileSync('dist/sitemap-0.xml','utf8').includes('/embed/spot-the-difference/'));
for(const hash of ['','#p=-1','#p=379','#p=0','#p=5x','#p=99999','#p=<script>']){
 const date=new Date(2026,11,15);
 assert.equal(widgetRound(hash,date).game.id,dailyRound(date).id);
}
for(const game of [short,...Array.from({length:count},(_,i)=>puzzle(i+1))]){
 const url=new URL(widgetSource(game));
 assert.deepEqual(widgetRound(url.hash).game,game);
 const before=new URL(fullGame(game,false)),after=new URL(fullGame(game,true));
 assert.equal(after.searchParams.get('p'),String(game.short?3:game.id%count+1));
 assert.equal(before.searchParams.get('via'),'widget');
 if(game.short)assert.equal(before.hash,'#harbor-short');
 else assert.equal(before.searchParams.get('p'),String(game.id));
}
const rounds=new Set();
for(let day=1;day<=count;day++){
 const first=dailyRound(new Date(2027,0,day,0,1)),last=dailyRound(new Date(2027,0,day,23,59));
 assert.deepEqual(first,last);
 assert(!rounds.has(first.id));rounds.add(first.id);
 const game=puzzle(first.id);
 const hits=game.spots.flatMap((_,i)=>game.mask&(1<<i)?[i]:[]);
 const record={day:first.day,id:first.id,found:hits,assisted:true};
 assert.deepEqual(resume(JSON.stringify(record),first),{found:hits,assisted:true});
 const clear={found:[],assisted:false};
 for(const bad of [null,'invalid','{}',JSON.stringify({...record,day:first.day-1}),JSON.stringify({...record,found:[hits[0],hits[0]]}),JSON.stringify({...record,found:[game.spots.findIndex((_,i)=>!(game.mask&(1<<i)))]})])assert.deepEqual(resume(bad,first),clear);
 assert(resultText(game,false,first).includes('without hints'));
 assert(resultText(game,true,null).includes('with help'));
}
assert.equal(rounds.size,count);
const seen=new Set();
for(let id=1;id<=count;id++){
 const {index,spots,mask}=puzzle(id);
 assert.equal(spots.length,9);
 assert.equal(spots.filter((_,i)=>mask&(1<<i)).length,5);
 assert.equal((id-1)%3,index);
 seen.add(index+'/'+mask);
 for(const [i,[x,y,r,name,description]] of spots.entries()){
  assert(x>=r&&x+r<=720&&y>=r&&y+r<=480&&name&&description);
  for(const [u,v] of spots.slice(i+1))assert(Math.hypot(u-x,v-y)>114);
 }
}
assert.equal(seen.size,count);
for(const bad of [0,-1,2.4,379,NaN,Infinity])assert.equal(puzzle(bad).id,1);
const {quickCount,quickGame,quickDeck,quickId}=await import('../src/lib/spot-quick.mjs');
assert.equal(quickCount,107);
const deck=quickDeck();
const seenQuick=new Set();
for(let i=0;i<quickCount;i++){
 const id=deck();
 assert.equal(quickId('#five-seconds-'+id),id);
 const game=quickGame(id);
 assert.equal(game.mask.toString(2).split('1').length,3);
 assert(!(game.index===0&&game.mask===((1<<3)|(1<<8))));
 seenQuick.add(game.index+':'+game.mask);
}
assert.equal(seenQuick.size,quickCount);
assert.equal(quickId('#five-seconds'),0);
for(const s of ['-108','-05','-1x','-0','2'])assert.equal(quickId('#five-seconds'+s),null);
const html=readFileSync('dist/spot-the-difference/index.html','utf8');
assert(html.includes('id="five-seconds"'));
assert.equal(cards.length,scenes.length);
for(const [i,{src}] of cards.entries()){
 assert.equal(puzzle(i+1).index,i);
 assert(html.includes('href="'+src+'" download'));
}
assert(html.includes('href="/spot/spot-the-difference.pdf" download'));
assert.equal(readFileSync('dist/spot/spot-the-difference.pdf').subarray(0,5).toString(),'%PDF-');
assert.match(readFileSync('dist/sitemap-0.xml','utf8'),/\/spot-the-difference\/<\/loc><lastmod>/);
for(const [i,s] of puzzle(1).spots.entries()){
 assert.equal(html.includes('>'+s[4]+'</li>'),!!(puzzle(1).mask&(1<<i)));
}
assert.match(readFileSync('dist/explore/index.html','utf8'),/href="\/spot-the-difference\/"/);
console.log('All 378 picture combinations, their hit areas and the no-script answer key passed.');
