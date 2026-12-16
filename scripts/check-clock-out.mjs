import assert from 'node:assert/strict';
import {displayTime, timeValue, compare, plan} from '../src/lib/clock-out.mjs';
import {clock, shift} from '../src/lib/time.mjs';

const night={start:'21:00',goal:'8',lunchOut:'23:45',lunchIn:'00:15',extraBreaks:[['02:30','02:45']]};
const full=plan(night);
assert.equal(displayTime(full.end),'5:45 AM');
assert.equal(compare(full,'02:35').minutes,300);
assert.equal(compare(full,'02:35').unpaid,35);
assert.equal(plan({...night,goal:'40',already:'35'}).end,1590);
assert.equal(plan({...night,goal:'40',already:'35:01'}).end,1589);
assert.equal(plan({...night,goal:'40',already:'34:59'}).end,1606);
for(const extraBreaks of [[['00:14','00:20']],[['11:00','10:00']],[['','00:30']],[['01:00','21:00']],['bad']]){
  assert(plan({...night,extraBreaks}).error);
}
// Independent minute walk. Check every departure including mid-break and
// compare the first minute the target is reached across midnight.
let multiple=0;
for(let at=0;at<1440;at+=13){
  const intervals=[[34,44],[180,217],[217,230],[525,565],[1015,1050]];
  const pairs=intervals.map(pair=>pair.map(n=>timeValue(at+n)));
  const fields={start:timeValue(at),lunchOut:pairs[0][0],lunchIn:pairs[0][1],extraBreaks:pairs.slice(1)};
  const planned=plan({...fields,goal:'8'});
  let worked=0;
  for(let n=1;n<1440;n++){
    const actual=compare(planned,timeValue(at+n));
    if(!intervals.some(([a,b])=>a<n&&n<=b)){
      worked++;
      assert.equal(plan({...fields,goal:clock(worked)}).end,at+n);
    }
    assert.equal(actual.minutes,worked);
    assert.equal(actual.unpaid,n-worked);
    multiple++;
  }
}
console.log(multiple,'multi-break departures verified minute by minute.');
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

// Match each planned departure against the completed time card, including
// lunch across midnight and a goal reached before the break starts.
const midday={start:'08:00',goal:'8',lunchOut:'12:10',lunchIn:'12:52'};
assert.equal(displayTime(plan(midday).end),'4:42 PM');
assert.equal(compare(plan(midday),'16:30').minutes,468);
assert.equal(compare(plan(midday),'12:20').unpaid,10);
assert.equal(compare(plan(midday),'11:00').minutes,180);
assert.equal(plan({...midday,goal:'40',already:'36:00'}).end,720);
assert.equal(plan({...midday,goal:'40',already:'40:00',lunchOut:''}).needed,0);
assert.equal(plan({...midday,goal:'23:30'}).end,undefined);
const nextDayReturn=plan({...midday,lunchOut:'12:00',lunchIn:'07:00'});
assert.equal(nextDayReturn.end,undefined);
assert.equal(nextDayReturn.rest,1140);
for(const [out,back] of [['','12:00'],['12:00',''],['12:10','12:10'],['12:30','12:15'],['08:00','08:45'],['12:00','08:00']]){
  assert(plan({...midday,lunchOut:out,lunchIn:back}).error);
}
let checks=0;
for(let at=0;at<1440;at++){
  const start=times[at];
  for(const out of [1,110,240,479,480,550]){
    const back=out+1+at%90;
    const lunchOut=timeValue(at+out),lunchIn=timeValue(at+back);
    const p=plan({start,goal:'8',lunchOut,lunchIn,rest:'ignored'});
    const expected=at+480+(out<480?back-out:0);
    assert.equal(p.end,expected);
    const punches=out<480?[lunchOut,lunchIn]:[];
    assert.equal(shift(start,timeValue(p.end),'0',...punches).minutes,480);
    for(const elapsed of [1,out,out+1,back-1,back,back+1,expected-at,1439]){
      const q=compare(p,timeValue(at+elapsed));
      const worked=Math.min(elapsed,out)+Math.max(0,elapsed-back);
      assert.equal(q.minutes,worked);
      assert.equal(q.unpaid,elapsed-worked);
      assert.equal(q.difference,worked-480);
      checks++;
    }
  }
}
console.log(checks,'timed lunch comparisons across every clock-in minute passed.');
