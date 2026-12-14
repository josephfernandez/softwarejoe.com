import assert from 'node:assert/strict';
import {displayTime, timeValue, compare, plan} from '../src/lib/clock-out.mjs';
import {clock, shift} from '../src/lib/time.mjs';

const example={start:'09:00',goal:'40',rest:'30',already:'34:45'};
const week=plan(example);
assert.equal(displayTime(week.end),'2:45 PM');
assert.equal(compare(week,'14:30').difference,-15);
assert.equal(compare(week,'14:30').total,2385);
assert.equal(plan({...example,already:'34.75'}).end,week.end);
assert.equal(plan({...example,already:'40'}).needed,0);
assert.equal(plan({...example,already:'41'}).needed,-60);
assert.equal(plan({...example,already:'0'}).end,undefined);
assert.equal(plan({...example,already:'0'}).needed,2400);
assert.equal(compare(plan({...example,already:'0'}),'17:30').difference,-1920);
assert.equal(displayTime(1440),'12:00 AM');
assert.equal(displayTime(720),'12:00 PM');
for(const [field,values] of Object.entries({start:['','07:60','24:00'],goal:['','7:5','0','169','7:60','-7'],rest:['','-1','3.5','1439'],already:['','168:01','35:2','1e3']})){
  for(const value of values)assert.ok(plan({...example,[field]:value}).error,field+' '+value);
}
const daily={start:'22:00',goal:'7.30',rest:'30'};
assert.equal(displayTime(plan(daily).end),'5:48 AM');
assert.equal(plan({...daily,goal:'7:30'}).end,1800);
assert.ok(plan({...daily,goal:'24'}).error);
assert.equal(plan({...daily,goal:'23:30'}).end,undefined);
assert.ok(compare(plan(daily),'22:30').error);
assert.ok(compare(plan(daily),'22:00').error);

// Invert every possible one-minute pair against the existing time card.
// Vary unpaid time while keeping at least one minute of work.
const times=Array.from({length:1440},(_,i)=>timeValue(i));
for(let i=0;i<1440;i++){
  const start=times[i];
  for(let duration=1;duration<1440;duration++){
    const rest=String((i+duration)%Math.min(121,duration));
    const end=times[(i+duration)%1440];
    const worked=shift(start,end,rest);
    assert.equal(worked.minutes,duration-Number(rest));
    const result=plan({start,goal:clock(worked.minutes),rest});
    assert.equal(result.end,i+duration);
    assert.equal(result.end>=1440,worked.overnight);
    assert.equal(timeValue(result.end),end);
  }
}
console.log('Clock-out planning passed 2,072,160 time card round trips, weekly goals and edge cases.');
