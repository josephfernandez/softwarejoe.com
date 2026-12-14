import assert from 'node:assert/strict';
import {meetingOptions,meetingCalendar} from '../src/lib/team-meeting.mjs';
import {readMeeting,meetingHash} from '../src/lib/zone-link.mjs';

const ny='America/New_York',london='Europe/London',berlin='Europe/Berlin';
const tokyo='Asia/Tokyo',sydney='Australia/Sydney',west='America/Los_Angeles';
const office=(zone,range=[540,1020])=>({zone,range});
const team=[ny,london,berlin].map(z=>office(z));
const march=meetingOptions('2027-03-08',team,30,12);
assert.deepEqual(march.slots.map(s=>s.minute),[540,555,570,585,600,615,630]);
const last=march.slots.at(-1);
const utc=second=>new Date(second*1000).toISOString();
assert.deepEqual(last.instants.slice(0,4).map(utc),['2027-03-08T15:30:00.000Z','2027-03-15T14:30:00.000Z','2027-03-22T14:30:00.000Z','2027-03-29T14:30:00.000Z']);
assert.deepEqual(meetingOptions('2027-03-08',[...team,office(tokyo)],30,12),{slots:[],blocked:[3]});
assert.deepEqual(meetingOptions('2027-03-08',[office(ny),office(london),office(west)],30,12),{slots:[],blocked:[]});
assert(meetingOptions('2027-03-08',[...team,office(tokyo,[1200,900])],30,12).error);
assert(meetingOptions('2099-11-01',team,30,12).error);
const fold=meetingOptions('2026-11-01',[office('UTC',[0,1440]),office(london,[0,1440]),office(ny,[60,120])],15,1);
assert.equal(fold.slots.length,0);
const extra=[berlin,tokyo,'city:mumbai','-08:00'];
const hash=meetingHash(new Date(last.instants[0]*1000),ny,london,true,extra);
assert.deepEqual(readMeeting(hash),{from:ny,to:london,seconds:last.instants[0],military:true,others:extra});
for(const bad of [hash+'&also=UTC',hash+',UTC',hash.split('&also')[0]+'&also=',hash.split('&also')[0]+'&also=UTC,UTC',hash.split('&also')[0]+'&also='+ny]){
  assert(readMeeting(bad).invalid);
}

// Independent reference for quarterly weekly schedules. Enumerate on the
// UTC clock and test every office with Intl, then intersect local starts.
let tested=0;
function timeParts(zone){
  const f=new Intl.DateTimeFormat('en-GB',{timeZone:zone,hourCycle:'h23',hour:'2-digit',minute:'2-digit',day:'2-digit',month:'2-digit',year:'numeric'});
  return ms=>{
    const [d,m,y,h,min]=f.format(ms).match(/\d+/g);
    return [y+'-'+m+'-'+d,Number(h)*60+Number(min)];
  };
}
for(const offices of [
  team,[office(tokyo),office(west,[540,1140]),office(sydney),office('Pacific/Auckland',[480,1250])],
  [office(ny),office('America/Chicago'),office('Asia/Kathmandu',[1050,1410]),office(london),office(berlin,[510,1170]),office('America/Toronto')]]) {
  const clocks=offices.map(o=>timeParts(o.zone));
  for(const duration of [15,30,45,60,90])for(const date of ['2027-03-08','2027-10-04']){
    const hits=new Map();
    for(let i=0;i<12;i++){
      const midnight=Date.parse(date)+i*7*86400000;
      for(let ms=midnight-14*3600000;ms<midnight+36*3600000;ms+=900000){
        const [day,m]=clocks[0](ms);
        if(day!==new Date(midnight).toISOString().slice(0,10))continue;
        tested++;
        if(!offices.every(({range:[a,b]},j)=>{
          const n=clocks[j](ms)[1];
          return n>=a&&n+duration<=b;
        }))continue;
        if(!hits.has(m))hits.set(m,[]);
        hits.get(m).push(ms/1000);
      }
    }
    const expected=[...hits].filter(([,dates])=>dates.length===12);
    assert.deepEqual(meetingOptions(date,offices,duration,12).slots.map(s=>[s.minute,s.instants]),expected);
  }
}
const names=['New York','São Paulo','Long title with repeated words '.repeat(3),'Kathmandu, Nepal','Test;entry\r\nNew line'];
for(const n of [1,12]){
  const ics=meetingCalendar(last.instants.slice(0,n),30,names,Date.UTC(2026,11,14),'example');
  assert(ics.endsWith('END:VCALENDAR\r\n'));
  for(const line of ics.split('\r\n'))assert(Buffer.byteLength(line)<=75);
  const lines=ics.replaceAll('\r\n ','').split('\r\n');
  assert.equal(new Set(lines.filter(s=>s.startsWith('UID:'))).size,n);
  assert(lines.includes('DTSTART:20270308T153000Z'));
  assert(lines.includes('DTEND:20270308T160000Z'));
  assert.equal(lines.filter(s=>s.startsWith('DTSTART:')).length,n);
  assert(lines.some(s=>s.startsWith('SUMMARY:')&&s.includes('São Paulo')&&s.includes('Test\\;entry\\nNew line')));
}
console.log(tested+' local quarter-hours checked for up to six offices. Links and calendar files passed.');
