import assert from 'node:assert/strict';
import {team,compare,matchEdition,editions,scheduleCSV,initialSeason,seasonalTeam} from '../src/lib/workspace-cost.mjs';

const [starter]=editions;
let cases=0;
for(let n=1;n<=300;n++){
  const users=team(n).fill(300,0,3);
  for(const gb of [30*n,30*n+1,2000*n,2000*n+1,5000*n,5000*n+1]){
    for(const [people,record] of [[100,false],[101,false],[150,true],[151,false],[500,true],[501,true],[0,true]]){
      const expected=people>500||gb>5000*n?-1:people>150||gb>2000*n?2:people>100||record||gb>30*n?1:0;
      const answer=matchEdition(users,gb,people,record);
      assert.equal(answer.index,expected);
      if(expected>=0){
        const licenses=300*3+9*n;
        const annual=300*12*[700,1400,2200][expected];
        const flexible=licenses*[840,1680,2640][expected];
        assert.equal(answer.budget.annual,annual);
        assert.equal(answer.budget.flexible,flexible);
        assert.equal(answer.delta,Math.min(annual,flexible)-Math.min(300*12*700,licenses*840));
      }else assert.equal(answer.budget,null);
      cases++;
    }
  }
}
for(const v of [-1,0.1,Infinity,NaN,10000000,'0']){
  assert.throws(()=>matchEdition(team(1),v,0,false));
  assert.throws(()=>matchEdition(team(1),1,v,false));
}
assert.throws(()=>matchEdition(team(5),1,1,'no'));
assert.throws(()=>matchEdition(team(5).slice(1),1,1,true));
console.log('Verified '+cases+' Workspace plans across storage and call boundaries.');
const fromSearch=s=>initialSeason(new URLSearchParams(s));
for(const id of ['workspace_billing','chairs_short']){
  const q='utm_medium=video&utm_source=youtube&utm_campaign='+id;
  assert.equal(fromSearch(q),1);
  assert.equal(fromSearch(q+'&season=late'),10);
  assert.equal(fromSearch(q+'&season=7'),7);
  assert.equal(fromSearch(q+'&season=no'),0);
}
for(const q of ['','utm_campaign=chairs_short','utm_source=youtube&utm_medium=video&utm_campaign=other','season=0','season=11','season=1e1','season=0.5'])assert.equal(fromSearch(q),0);
for(const bad of [NaN,0,11,5.5,'1'])assert.throws(()=>seasonalTeam(bad));
assert.equal(fromSearch('season=early'),1);
assert.equal(fromSearch('season=late'),10);
for(let start=1;start<=10;start++){
  assert.equal(fromSearch('season='+start),start);
  const people=seasonalTeam(start);
  assert.deepEqual(people,Array.from({length:12},(_,i)=>i+1>=start&&i+1<start+3?10:5));
  for(const e of editions){
    const b=compare(people,e);
    assert.equal(b.flexible,75*e.flexible);
    assert.equal(b.unused,5*(10-start));
    assert.equal(b.annual,(60+5*(13-start))*e.annual);
    assert.equal(Math.sign(b.annual-b.flexible),Math.sign(7-start));
  }
}
const totals=users=>{
  const b=compare(users,starter);
  return [b.annual,b.flexible,b.unused,b.summary];
};
assert.deepEqual(totals(team(5)),[42000,50400,0,'Annual saves $84']);
assert.deepEqual(totals(team(5).fill(10,0,3)),[84000,63000,45,'Flexible saves $210']);
assert.deepEqual(totals(team(5).fill(10,9)),[52500,63000,0,'Annual saves $105']);
assert.deepEqual(totals([6,4,...team(5).slice(2)]),[50400,50400,12,'Both plans cost the same']);
for(const n of [0,301,2.5,NaN,'',null,-1,Infinity]){
  assert.throws(()=>team(n),RangeError);
  assert.throws(()=>compare(team(1).fill(n,6,7),starter),/Month 7/);
}
for(const series of [team(1).slice(1),[...team(5),1],Array(12),null])assert.throws(()=>compare(series,starter),RangeError);
assert.throws(()=>compare(team(4),{}),RangeError);
assert.deepEqual(editions.map(e=>[e.annual,e.flexible]),[[700,840],[1400,1680],[2200,2640]]);
for(const e of editions){
  for(let n=1;n<=300;n++){
    const steady=compare(team(n),e);
    assert.equal(steady.annual,12*n*e.annual);
    assert.equal(steady.flexible,12*n*e.flexible);
    const users=team(n).map((v,i)=>(v-1+37*i)%300+1);
    const b=compare(users,e);
    // Charge each new license for its remaining term, including the month added.
    let annual=0,flexible=0;
    for(const [i,u] of users.entries()){
      annual+=Math.max(0,u-Math.max(0,...users.slice(0,i)))*(12-i)*e.annual;
      flexible+=u*e.flexible;
      assert.equal(b.rows[i].licenses,u+b.rows[i].unused);
    }
    assert.equal(b.annual,annual);
    assert.equal(b.flexible,flexible);
    const csv=scheduleCSV(b,e).trim().split('\r\n').map(r=>r.split(','));
    assert.equal(csv.length,14);
    assert.ok(csv.every(r=>r.length===9));
    assert.deepEqual(csv.at(-1),['Year total',e.name,String(b.needed),String(b.needed+b.unused),String(b.unused),'','',(annual/100).toFixed(2),(flexible/100).toFixed(2)]);
    for(const col of [7,8])assert.equal(csv.slice(1,-1).reduce((s,r)=>s+Math.round(100*Number(r[col])),0),col===7?annual:flexible);
  }
}
console.log('Workspace pricing passed for three editions, 1,800 team schedules, seasonal examples, ties, input errors and CSVs.');
