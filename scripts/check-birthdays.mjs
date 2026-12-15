import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import './check-photo-date.mjs';
import {ageDifference,birthday} from '../src/lib/birthday.mjs';

const pair=ageDifference('1980-01-01','2001-01-01');
assert.deepEqual(pair,{older:1,age:{years:21,months:0,days:0},days:7671,twice:'2022-01-02'});
assert.deepEqual(ageDifference('2001-01-01','1980-01-01'),{...pair,older:2});
assert.deepEqual(ageDifference('2000-02-29','2000-02-29'),{older:0,age:{years:0,months:0,days:0},days:0,twice:null});
assert.deepEqual(ageDifference('2000-02-29','2001-02-28').age,{years:1,months:0,days:0});
assert.deepEqual(ageDifference('2024-01-31','2024-02-29').age,{years:0,months:1,days:0});
for(const d of ['2100-02-29','0000-01-01','1997-04-31','1900-02-29','1900-1-02','',null]){
  assert.equal(ageDifference(d,'2025-01-01'),null);
  assert.equal(ageDifference('2025-01-01',d),null);
}
for(let t=Date.UTC(1900,0,1);t<=Date.UTC(2200,11,31);t+=11*86400000){
  const date=new Date(t).toISOString().slice(0,10);
  const r=ageDifference('1900-01-01',date);
  assert.equal(r.days,(t-Date.UTC(1900,0,1))/86400000);
  if(r.days)assert.equal(Date.parse(r.twice)-t,t-Date.UTC(1900,0,1));
}
const calc=(year,month,date,asOf,march=false)=>birthday({year,month,date,asOf,march});
assert.deepEqual(calc('',1,1,'2026-12-31'),{next:'2027-01-01',until:1});
assert.deepEqual(calc('',2,29,'2027-02-28'),{next:'2027-02-28',until:0});
assert.deepEqual(calc('',2,29,'2027-02-28',true),{next:'2027-03-01',until:1});
assert.equal(calc(2000,2,29,'2027-02-28',true).age.years,26);
assert.equal(calc(2000,2,29,'2027-02-28').age.years,27);
assert.deepEqual(calc(2024,1,31,'2024-02-29').age,{years:0,months:1,days:0});
assert.deepEqual(calc(2024,1,31,'2024-03-30').age,{years:0,months:1,days:30});
assert.deepEqual(calc(2000,1,1,'2027-05-19'),{next:'2028-01-01',until:227,alive:10000,age:{years:27,months:4,days:18},milestone:10000,milestoneDate:'2027-05-19',tenThousand:'2027-05-19'});
assert.equal(calc(2000,1,1,'2027-05-20').milestone,11000);
assert.equal(calc(2024,3,10,'2024-03-10').alive,0);
for(const [y,m,d] of [[1900,2,29],[2100,2,29],[2027,4,31],[2030,5,1],['2e03',2,1],['0000',1,1]])assert.ok(calc(y,m,d,'2028-01-01').error);
assert.ok(calc('',1,1,'2028-02-30').error);
const iso=d=>d.toISOString().slice(0,10);
let count=0;
for(const [year,month,date] of [[1996,2,29],[1995,12,31],[1994,1,31],[1999,6,3]]){
 const ref=new Date(Date.UTC(year,month-1,date));
 for(let i=0;i<14610;i++,ref.setUTCDate(ref.getUTCDate()+1)){
  const r=calc(year,month,date,iso(ref));
  assert.equal(r.alive,i);
  assert.ok(r.until>=0&&r.until<=365&&r.age.months<=11&&r.age.days>=0&&r.age.days<=30);
  assert.ok(r.milestone>=i && r.milestone-i<=1000);
  assert.equal((Date.parse(r.milestoneDate)-ref.getTime())/86400000,r.milestone-i);
  count++;
 }
}
assert.deepEqual(calc(1990,6,12,'2018-06-10').age,{years:27,months:11,days:29});
const page=readFileSync('dist/birthday-calculator/index.html','utf8');
assert(page.includes('May 19, 2027')&&page.includes('10,000 days old'));
assert(readFileSync('dist/days-from-today/index.html','utf8').includes('href="/birthday-calculator/"'));
console.log('Birthday age, countdown and milestone checks passed across '+count+' dates.');

import {ageClock,timeChoices,billionEvent} from '../src/lib/age-clock.mjs';
const at=(day,time,zone='UTC')=>timeChoices(day,time,zone).options[0].instant;
const start=at('2000-01-01','00:00');
const billion=ageClock(start,start+1e9);
assert.deepEqual(billion,{seconds:1000000000,minutes:16666666,hours:277777,first:1946684800,step:1,milestone:1946684800});
assert.equal(ageClock(start,start+1e9+1).milestone,start+2e9);
assert.equal(ageClock(start,start-1),null);
assert.equal(ageClock(start,start).seconds,0);
assert.match(billionEvent(billion,0,'test'),/DTSTART:20310909T014640Z\r\nDTEND:20310909T020140Z/);
assert.equal(at('1900-01-01','00:00'),-2208988800);
assert.equal(at('2200-12-31','23:59:59'),Date.UTC(2200,11,31,23,59,59)/1000);
assert.equal(at('2026-01-01','05:45','Asia/Kathmandu'),at('2026-01-01','00:00'));
for(const time of ['25:00','00:61','00:00:60','','12'])assert(timeChoices('2026-01-01',time,'UTC').error);
for(const day of ['1899-12-31','2100-02-29','2201-01-01'])assert(timeChoices(day,'00:00','UTC').error);
const la='America/Los_Angeles';
assert(timeChoices('2025-03-09','02:15',la).error);
assert.equal(ageClock(at('2025-03-09','00:00',la),at('2025-03-10','00:00',la)).hours,23);
const fold=timeChoices('2025-11-02','01:30',la).options;
assert.equal(fold[1].instant-fold[0].instant,3600);
for(let year=1900;year<=2200;year++){
  const midnight=at(year+'-01-01','00:00');
  const mark=ageClock(midnight,midnight+100);
  assert.equal(new Date(mark.milestone*1000).valueOf()-Date.UTC(year,0,1),1e12);
}
console.log('Age clock checked across 301 birth years, leap dates, clock changes and billion-second exports.');
