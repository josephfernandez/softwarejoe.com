import {strict as assert} from 'node:assert';
import {planPaste} from '../src/lib/paste-shifts.mjs';
import {cardText,clockMinutes,formats,convertSchedule,convertLine,plainText} from '../src/lib/clock-format.mjs';
import {readFileSync} from 'node:fs';
import {chartRows} from '../src/lib/clock-chart.mjs';
import {createHash} from 'node:crypto';
for(const invalid of [-1,60,2.5,'0',NaN,Infinity])assert.throws(()=>chartRows(invalid),RangeError);
for(let minute=0;minute<60;minute++){
  const rows=chartRows(minute);
  assert.equal(rows.length,12);
  for(const [hour,row] of rows.entries()){
    const suffix=String(minute).padStart(2,'0');
    assert.equal(row.clock,(hour||12)+':'+suffix);
    assert.equal(row.am,String(hour).padStart(2,'0')+suffix);
    assert.equal(row.pm,String(hour+12)+suffix);
    assert(Math.abs(row.short*360-(30*hour+minute/2))<1e-10);
    assert(Math.abs(row.long*360-6*minute)<1e-10);
  }
}
assert.equal(createHash('sha256').update(readFileSync('dist/military-time-chart.png')).digest('hex'),
  '1d7042efd67d2f19e3e3f161ec58693262bc431f500510b6cd472417d0a22d17');
console.log('Checked 720 dial positions, 1,440 chart labels and the reviewed hourly image.');
for(let m=0;m<1440;m++){
  const ref=new Date(Date.UTC(2026,0,1,0,m));
  const fmt=formats(m);
  assert.equal(fmt.clock,ref.toISOString().slice(11,16));
  assert.equal(fmt.military,fmt.clock.replace(':',''));
  assert.equal(fmt.regular,ref.toLocaleTimeString('en-US',{timeZone:'UTC',hour:'numeric',minute:'2-digit'}));
  for(const s of Object.values(fmt))assert.equal(clockMinutes(s),m,s);
  for(const span of [0,1,29,59,60,75,510,720,1439]){
    const end=formats((m+span)%1440);
    const item=convertLine(fmt.regular+'–'+end.military);
    assert(item.note.endsWith(Math.floor(span/60)+' hr '+span%60+' min'));
    assert.equal(item.note.startsWith('Ends next day'),m+span>=1440);
  }
}
for(const s of ['24:01','0001 AM','12:60','1300 PM','12:0','24','2','25:10','noon x','8-5','1730-','-0900','8 am to 9 pm to 11 pm','<img>','2400–0800','999999','0000pm']){
  assert(convertLine(s).error,s);
}
for(const [s,t] of [['2400','12:00 AM'],['0000','12:00 AM'],['noon','12:00 PM'],['midnight','12:00 AM'],['815','8:15 AM'],['1205 p.m.','12:05 PM'],['5pm','5:00 PM']])assert.equal(convertLine(s).regular,t);
assert.equal(convertLine('0000-2400').note,'Ends next day · 24 hr 0 min');
assert.equal(convertLine('0000-0000').note,'0 hr 0 min');
assert.equal(convertLine('1730-2400').note,convertLine('1730-0000').note);
const result=convertSchedule('1730\t0200\r\n\n7 am to 12:30 PM');
assert.equal(result.rows[1].line,3);
assert.equal(plainText(result.rows),'1730 – 0200\t17:30 – 02:00\t5:30 PM – 2:00 AM\tEnds next day · 8 hr 30 min\n0700 – 1230\t07:00 – 12:30\t7:00 AM – 12:30 PM\t5 hr 30 min');
assert.equal(convertSchedule('1730\n'.repeat(100)).rows.length,100);
assert(convertSchedule('1730\n'.repeat(101)).error);
assert(convertSchedule(' '.repeat(8001)).error);
const blank=Array.from({length:14},()=>['','','']);
const copyForCard=s=>cardText(convertSchedule(s).rows);
const work='9 am to 5:30 pm\n\n1730–2400\n2200\t0600';
const card=copyForCard(work);
assert.equal(card,'0900\t1730\noff\n1730\t2400\n2200\t0600');
assert.deepEqual(planPaste(card,blank).additions.map(a=>a.i),[0,2,3]);
assert.equal(planPaste(card,blank).minutes,1380);
assert.equal(planPaste(card,blank).missing.length,3);
for(const s of ['', '2400','1230-1230','0000–2400','0730-2530','3 pm\n4 pm to 8 pm','\n'.repeat(14)+'1100-1300'])assert.equal(copyForCard(s),'');
for(let i=0;i<1440;i++){
  const end=(i+511)%1440;
  const input=formats(i).regular+' to '+formats(end).regular;
  assert.equal(planPaste(copyForCard(input),blank).minutes,511,input);
}
const html=readFileSync('dist/military-time-converter/index.html','utf8');
assert.equal((html.match(/data-hour="/g)||[]).length,48);
assert(html.includes('>1700</td>')&&html.includes('>5:00 PM</td>'));
console.log('1,440 clock readings, 12,960 shifts, boundary cases, pasted columns and static chart passed.');
