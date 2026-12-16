import assert from 'node:assert/strict';
import {convert,weekly,chart,clock} from '../src/lib/zone-converter.mjs';

import {overlaps} from '../src/lib/zone-overlap.mjs';
import {meetingHash,readMeeting} from '../src/lib/zone-link.mjs';

const east='America/New_York',west='America/Los_Angeles',london='Europe/London';
import {places,zoneFor,locationIndex,searchPlaces} from '../src/lib/zone-places.mjs';
const india=zoneFor('city:mumbai');
assert.equal(india,'Asia/Kolkata');
import {hourlyRows,hourlyCSV,callRows,callCSV} from '../src/lib/zone-chart.mjs';
{
  const guests=[london,'Australia/Sydney','Asia/Kathmandu',west,'UTC'];
  const source=convert('2027-03-08','09:00',east,london).source;
  const rows=callRows(source,guests);
  assert.equal(rows.length,12);
  for(const [i,{times}] of rows.entries()){
    assert.equal(times[0].hour,9);
    assert(times.every(t=>t.epochMilliseconds===Date.UTC(2027,2,8+i*7,i?13:14)));
    assert.equal(times[1].hour,i===1||i===2?13:14);
    assert.equal(times[2].dayOfWeek,i<4?2:1);
    assert.equal(times[2].hour,i===0?1:i<4?0:23);
    assert.equal(times[3].minute,45);
  }
  const csv=callCSV(source,[east,...guests],rows).trim().split('\r\n');
  assert.equal(csv.length,13);
  assert(csv.every(line=>line.split(',').length===13));
  assert(csv[2].includes('"2027-03-16 00:00","UTC+11:00"'));
  for(const [day,time,issue] of [['2027-03-07','02:30','Skipped'],['2027-10-31','01:30','Repeated']]){
    const host=convert(day,time,east,london).source;
    const weeks=callRows(host,[london]);
    assert.equal(weeks[1].issue,issue);
    assert.equal(weeks[1].times,undefined);
    assert.equal(weeks[2].times.length,2);
    assert(callCSV(host,[east,london],weeks).split('\r\n')[2].endsWith('"'+issue+'","",""'));
  }
  for(const choice of ['0','1']){
    const host=convert('2027-11-07','01:30',east,london,choice).source;
    assert.equal(callRows(host,[london])[0].times[1].hour,5+Number(choice));
  }
  assert.equal(callRows(convert('2099-12-31','09:00',east,london).source,[london]).length,1);
  const hash=meetingHash(new Date(source.epochMilliseconds),east,london,true,guests.slice(1),true);
  assert.equal(readMeeting(hash).weeks,true);
  assert.equal(readMeeting(hash+'&weeks=12').invalid,true);
  assert.equal(readMeeting(hash.replace('weeks=12','weeks=13')).invalid,true);
  console.log('Weekly share links and spreadsheets checked for six cities, a skipped hour, both repeated hours and the final supported date.');
}
{
  const ids=[west,east,india,london,'Asia/Kathmandu','Pacific/Auckland'];
  const csv=date=>hourlyCSV(date,ids,hourlyRows(date,ids)).trim().split('\r\n');
  const spring=csv('2026-03-08'),fall=csv('2026-11-01');
  assert.equal(spring.length,25);
  assert.equal(fall.length,26);
  assert.equal(spring.filter(line=>line.startsWith('"Skipped"')).length,1);
  assert.match(spring[3],/^"Skipped","2026-03-08 02:00","Skipped"/);
  assert.match(fall[2],/^"2026-11-01T08:00:00Z","2026-11-01 01:00","UTC-07:00","2026-11-01 03:00"/);
  assert.match(fall[3],/^"2026-11-01T09:00:00Z","2026-11-01 01:00","UTC-08:00","2026-11-01 04:00"/);
  for(const row of [...spring,...fall])assert.equal(row.split(',').length,13);
  assert(csv('2027-01-12')[12].includes('"2027-01-13 00:30","UTC+05:30"'));
  assert(csv('2027-07-12')[12].includes('"2027-07-12 23:30","UTC+05:30"'));
  assert(csv('2027-12-31').at(-1).includes('2028-01-01'));
  for(const minute of [0,15,30,45]){
    const rows=hourlyRows('2026-11-01',ids,minute);
    assert.equal(rows.length,25);
    for(const [index,hour] of [[1,8],[2,9]]){
      const epoch=Date.UTC(2026,10,1,hour,minute);
      assert(rows[index].every(t=>t.epochMilliseconds===epoch));
      assert.equal(rows[index][0].hour,1);
      assert.equal(rows[index][0].minute,minute);
      assert.equal(rows[index][1].hour,hour-5);
    }
    const missing=hourlyRows('2026-03-08',ids,minute);
    assert.equal(missing[2][1],null);
    assert.equal(missing[2][0].minute,minute);
    assert(hourlyCSV('2026-03-08',ids,missing).includes('2026-03-08 02:'+String(minute).padStart(2,'0')));
  }
  const lordHowe=['Australia/Lord_Howe','UTC'];
  assert.equal(hourlyRows('2026-04-05',lordHowe,15).length,24);
  assert.equal(hourlyRows('2026-04-05',lordHowe,30).length,25);
  assert.equal(hourlyRows('2026-10-04',lordHowe,15)[2][1],null);
  assert.equal(hourlyRows('2026-10-04',lordHowe,30)[2][0].minute,30);
  assert.throws(()=>hourlyRows('2026-03-08',ids,60),RangeError);
  assert.equal(hourlyRows('2027-07-01',['-08:00','-05:00'])[9][1].hour,12);
}
const entries=locationIndex([...places].map(([value,p])=>({value,text:p.name+' · '+p.region})));
assert.equal(searchPlaces(entries,'Bangalore')[0].value,'city:bengaluru');
assert.equal(searchPlaces(entries,'sAn_fRaN')[0].value,'city:san-francisco');
assert.deepEqual(searchPlaces(entries,'unknown city'),[]);
const acronyms=locationIndex([{text:'Istanbul',value:'Europe/Istanbul'},{text:'Kolkata · India (IST)',value:india}]);
assert.equal(searchPlaces(acronyms,'IST')[0].value,india);
for(const [key,place] of places){
  assert.equal(zoneFor(key),place.zone);
  assert.equal(readMeeting(meetingHash(new Date('2027-01-12T03:30:00Z'),key,east)).from,key);
}
for(const [month,ny,sf] of [['01',22,19],['07',23,20]]){
  for(const [zone,h] of [[east,ny],[zoneFor('city:san-francisco'),sf]]){
    const morning=convert('2027-'+month+'-12','09:00',india,zone);
    assert.equal(morning.target.day,11);
    assert.equal(clock(morning.target,true),h+':30');
    const evening=convert('2027-'+month+'-12','19:30',india,zone);
    assert.equal(evening.target.day,12);
    assert.equal(evening.target.hour,h-13);
    assert.equal(evening.target.minute,0);
  }
}
for(const [from,to,time,expect] of [[east,india,'09:00',['19:30','18:30']],[india,east,'19:30',['09:00','10:00']]]){
  const {source}=convert('2027-03-08',time,from,to);
  assert.deepEqual(weekly(source,to).map(g=>clock(g.target,true)),expect);
}
const march=convert('2027-03-08','09:00',east,london);
assert.equal(clock(march.target),'2:00 PM');
assert.deepEqual(weekly(march.source,london).map(g=>[String(g.start),String(g.end),clock(g.target,true)]),[
  ['2027-03-08','2027-03-08','14:00'],
  ['2027-03-15','2027-03-22','13:00'],
  ['2027-03-29','2027-05-24','14:00']
]);
assert.ok(convert('2026-03-08','02:30',west,east).error);
assert.equal(weekly(convert('2026-03-01','02:30',west,east).source,east)[1].issue,'Source time skipped');
assert.equal(weekly(convert('2026-10-25','01:30',west,east).source,east)[1].issue,'Source time repeats');
assert.equal(convert('2026-11-01','01:30',west,'UTC').options.length,2);
assert.equal(clock(convert('2026-11-01','01:30',west,'UTC','1').target),'9:30 AM');
assert.equal(chart('2026-11-01',west,east).length,25);
assert.equal(chart('2026-03-08',west,east).filter(r=>r.target).length,23);
assert.equal(convert('2026-12-31','22:00',west,east).target.year,2027);
assert.equal(convert('2026-12-31','00:00','UTC','Asia/Kathmandu').difference,20700);
assert.equal(clock(convert('2026-12-31','00:00','UTC','Asia/Kolkata').target),'5:30 AM');
assert.equal(clock(convert('2026-12-31','12:00','UTC','UTC').target),'12:00 PM');
assert.equal(weekly(convert('2099-12-31','12:00',east,west).source,west).length,1);
for(const [date,time] of [['2027-02-29','12:30'],['2026-10-30','24:00'],['2026-10-30','']]){
  assert.ok(convert(date,time,west,east).error);
}
// Round-trip both occurrences, every minute of the About demo and year boundaries.
for(let i=0;i<=60;i++){
  const instant=new Date(Date.UTC(2026,10,1,8,30+i));
  const request=readMeeting(meetingHash(instant,west,east,true));
  assert.deepEqual(request,{seconds:instant.valueOf()/1000,from:west,to:east,military:true});
}
for(const hash of ['#at=garbage','#at='+'a'.repeat(301),'#at=2026-02-31T01:00:00.000Z&from=UTC&to=UTC',
  '#at=2027-10-01T00:00:00.000Z&from=UTC&to=UTC&from=UTC'])assert.ok(readMeeting(hash).invalid);
assert.equal(readMeeting('#pacific'),null);
for(let month=1;month<=12;month++){
  const date='2027-'+String(month).padStart(2,'0')+'-01';
  for(let hour=0;hour<24;hour++){
    const time=String(hour).padStart(2,'0')+':30';
    const forward=convert(date,time,'-08:00','-05:00');
    assert.equal(forward.target.hour,(hour+3)%24);
    assert.equal(forward.target.day,hour>=21?2:1);
    const reverse=convert(date,time,'-05:00','-08:00');
    assert.equal(reverse.target.hour,(hour+21)%24);
    assert.equal(reverse.target.day===1,hour>=3);
  }
}
assert.equal(clock(convert('2027-07-12','09:00','-08:00',west).target),'10:00 AM');
assert.equal(clock(convert('2026-11-01','01:30',west,east,'0').target),'3:30 AM');
assert.equal(clock(convert('2026-11-01','01:30',west,east,'1').target),'4:30 AM');
const office=[540,1020];
const find=(a,b,minutes=30)=>overlaps('2027-03-08',a,b,office,office,minutes,12).slots;
const coasts=find(west,east);
assert.equal(coasts.length,19);
assert.equal(coasts.at(-1).minute,810);
assert.equal(find('-05:00','-08:00')[0].minute,720);
assert.equal(find(east,west,60).at(-1).minute,960);
const londonCalls=find(east,london);
assert.deepEqual(londonCalls[0].targets.slice(0,4).map(x=>x.minute),[840,780,780,840]);
assert.equal(londonCalls.length,11);
assert.equal(overlaps('2027-03-15',east,london,[720,1020],office,30,1).slots.length,3);
assert.equal(overlaps('2027-03-15',east,london,[720,1020],office,30,12).slots.length,0);
assert.equal(overlaps('2027-03-15','Asia/Tokyo',west,office,[540,1140],30,1).slots[0].targets[0].day,-1);
assert.equal(overlaps('2026-11-01',west,east,[60,120],[0,1440],15,1).slots.length,0);
assert.equal(overlaps('2026-03-08',west,east,[120,180],[0,1440],15,1).slots.length,0);
assert.equal(overlaps('2011-12-23','Pacific/Apia',east,office,[0,1440],15,12).slots.length,0);
assert(overlaps('2099-12-31',east,west,office,office,30,12).error);
assert(overlaps('2027-03-01',east,west,[540,510],office,30,12).error);
console.log('Meeting windows, duration limits, date line and daylight saving checks passed.');
console.log('Time converter, weekly changes, skipped and repeated local hours and fractional offsets passed.');

import {readFileSync} from 'node:fs';
import {worldIndex,registerCities} from '../src/lib/world-index.mjs';
{
  const [regions,rows]=JSON.parse(readFileSync('src/lib/world-places.json','utf8'));
  const data={regions,rows};
  const index=worldIndex(data,entries);
  assert(rows.length>=31000);
  assert.equal(new Set(rows.map(row=>row[0])).size,rows.length);
  for(const [input,expected] of [
    ['India',/India$/],['London, Canada',/Ontario, Canada/],['Portland ME',/Maine/],
    ['Dallas',/Texas/],['St Louis',/Missouri/],['Sao Paulo',/Brazil/],['Beijing',/China/],
    ['Bangalore',/Bengaluru/],['San Fran',/California/]
  ])assert.match(searchPlaces(index,input)[0].text,expected,input);
  registerCities(data,rows.map(([id])=>'geo:'+id));
  const labels=new Map();
  for(const [num,name,i] of rows){
    const id='geo:'+num;
    const place=places.get(id);
    assert(place&&place.zone===regions[i][0],name);
    assert(!labels.has(place.name)||labels.get(place.name)===place.zone,place.name);
    labels.set(place.name,place.zone);
  }
  console.log('Verified '+rows.length+' city IDs, time zone assignments and labels.');
}

// Compare every supported offset to independent UTC arithmetic, including day changes.
import {offsetSearch,isOffset} from '../src/lib/zone-offset.mjs';
{
  for(const [input,id] of [['UTC','UTC'],['GMT','UTC'],['UTC−0','UTC'],['GMT + 8','+08:00'],
    ['+545','+05:45'],['UTC-03:30','-03:30'],['gmt+5.75','+05:45'],['UTC+5.5','+05:30'],
    ['UTC−04:00','-04:00'],['-3.25','-03:15'],['+0000','UTC']]){
    assert.deepEqual(offsetSearch(input),{id});
  }
  for(const bad of ['UTC+5.30','-12:01','GMT+14:01','+1460','+02:60','+3:7','UTC+',
    'GMT+4:00 PST','UTC+05:30:50','+00000','-24','+15','+05:00Z']){
    assert(offsetSearch(bad)?.error,bad);
    assert(!isOffset(bad));
  }
  for(const place of ['Kolkata','America/New_York','GMT Street','Etc/GMT+7','PST',''])assert.equal(offsetSearch(place),null);
  for(const id of ['+00:00','-00:00',null,'+5:30','UTC','toString','GMT-08:00'])assert(!isOffset(id));
  for(let minutes=-720;minutes<=840;minutes++){
    const n=Math.abs(minutes);
    const raw=(minutes<0?'-':'+')+String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');
    const id=minutes?raw:'UTC';
    assert.deepEqual(offsetSearch('UTC'+raw),{id});
    assert.deepEqual(offsetSearch(raw.replace(':','')),{id});
    assert.equal(isOffset(raw),minutes!==0);
    const result=convert('2027-03-08','09:00',id,'UTC');
    assert.equal(result.source.epochMilliseconds,Date.UTC(2027,2,8,9,-minutes),raw);
    assert.equal(result.difference,-minutes*60||0);
  }
  const first=convert('2027-03-08','09:00','+05:45',east);
  const dates=weekly(first.source,east);
  assert.deepEqual(dates.map(g=>clock(g.target)),['10:15 PM','11:15 PM']);
  assert.deepEqual(dates.map(g=>g.target.toPlainDate().toString()),['2027-03-07','2027-03-14']);
  console.log('All 1,561 fixed offsets, invalid entries and two Sunday dates passed.');
}
