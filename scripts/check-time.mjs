import { convertColumn, decimalHours, elapsed, repeatedTime } from '../src/lib/decimal-hours.mjs';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { shift, clock, decimal, timesheet, compareWeeks, parseDuration, decimalToMinutes } from '../src/lib/time.mjs';

import {oneShift} from '../src/lib/one-shift.mjs';
import {planPaste} from '../src/lib/paste-shifts.mjs';

const night=oneShift('21:00','05:00',[['02:30','02:45'],['23:45','00:15']]);
assert.deepEqual([night.gross,night.minutes,night.unpaid,night.overnight],[480,435,45,true]);
assert.equal(night.row,'21:00, 05:00, 45');
assert.equal(planPaste(night.row,Array.from({length:7},()=>['','',''])).minutes,435);
assert.equal(oneShift('07:00','10:00',[]).minutes,180);
assert.equal(oneShift('07:00','10:00',[['07:00','08:00'],['08:00','08:45']]).minutes,75);
assert.match(oneShift('21:00','05:00',[['23:45','00:15'],['23:55','00:05']]).error,/overlap by 10 min/);
for(const breaks of [[['','']],[['00:10','']],[['19:00','21:15']],[['23:15','23:15']],[['05:00','04:00']],[['21:00','23:45'],['23:45','05:00']]]){
  assert(oneShift('21:00','05:00',breaks).error);
}
for(let start=0;start<1440;start++){
  const at=m=>clock((start+m)%1440).padStart(5,'0');
  const r=oneShift(at(0),at(500),[[at(480),at(500)],[at(105),at(145)]]);
  assert.equal(r.minutes,440);
  assert.equal(r.overnight,start+500>=1440);
}
const widget=readFileSync('dist/embed/work-hours/index.html','utf8');
assert.match(widget,/content="noindex"/);
assert(!/<(?:link|script[^>]* src=)|gtag\(|localStorage|fetch\(/i.test(widget));
assert(!readFileSync('dist/sitemap-0.xml','utf8').includes('/embed/work-hours/'));
assert.match(readFileSync('dist/time-card-calculator/index.html','utf8'),/id="one-shift"/);

// Compare every second of one day with independent integer-rational rounding.
for (const places of [2,3,4,6]) {
  const scale = 10n ** BigInt(places);
  for (let s=0;s<86400;s++) {
    const rounded=(BigInt(s)*scale+1800n)/3600n;
    const expected=(rounded/scale)+'.'+String(rounded%scale).padStart(places,'0');
    assert.equal(decimalHours(s,places),expected);
  }
  for (const seconds of [0,1,18,59,60,1200,2700,3600,28860,99999*3600+999999*61]){
    for (const count of [1,2,5,249,500,9999]){
      const actual=repeatedTime(seconds,count,places);
      const rounded=n=>(n*scale+1800n)/3600n;
      const toUnits=str=>BigInt(str.replace('.',''));
      assert.equal(toUnits(actual.total),rounded(BigInt(seconds*count)));
      assert.equal(toUnits(actual.separate),rounded(BigInt(seconds))*BigInt(count));
      assert.equal(toUnits(actual.single),rounded(BigInt(seconds)));
      if(count<=500 && seconds<360000000) {
        const column=convertColumn((elapsed(seconds)+'\n').repeat(count),'duration',places);
        assert.equal(actual.total,column.total);
        assert.equal(actual.separate,column.separate);
      }
    }
  }
  const full=convertColumn('99999:59:59\n'.repeat(500),'duration',places);
  const units=(179999999500n*scale+1800n)/3600n;
  assert.equal(full.total,(units/scale)+'.'+String(units%scale).padStart(places,'0'));
  assert.equal(full.count,500);
}
assert.deepEqual(repeatedTime(1200,249,2),{total:'83.00',single:'0.33',elapsed:'83:00',separate:'82.17'});
for(const bad of [0,-1,1.25,10000,NaN,Infinity])assert.throws(()=>repeatedTime(60,bad,2));
assert.throws(()=>repeatedTime(-1,1,2));
assert.throws(()=>repeatedTime(1,1,5));
assert.equal(elapsed(86405),'24:00:05');
assert.equal(convertColumn('15\r\n20\r\n45\r\n','minutes',2).column,'0.25\n0.33\n0.75');
assert.deepEqual(convertColumn('\n8:01\n\n8:01\n8:01\n8:01\n8:01\n','duration',2),
  {column:'\n8.02\n\n8.02\n8.02\n8.02\n8.02',elapsed:'40:05',count:5,total:'40.08',separate:'40.10'});
assert.equal(convertColumn('8:20:30','duration',4).total,'8.3417');
assert.equal(convertColumn('0:00:18','duration',2).total,'0.01');
assert.equal(convertColumn('0\n\n\n','minutes',3).column,'0.000\n\n');
for(const input of ['','0:01\n0:60','7:15:60','1:3','-5','+3','2.1','2:00\t','1:01\t2:03','7:15\n'.repeat(501),'100000:00','=2+5','7:15 pm']){
  const result=convertColumn(input,'duration',2);
  assert(result.error && !result.column && !result.total);
}
for(const input of ['1.5','1:02','1000000','-1','0x5','+2','3e2','5\t2']){
  assert(convertColumn(input,'minutes',2).error);
}
const audit=convertColumn('7:30\t7.30\r\n\t\r\n8:15\t8.25\r\n0:00:18\t.005\r\n','check',2);
assert.deepEqual(audit.differences,[{row:1,time:'7:30',entered:'7.30',expected:'7.50'}]);
assert.equal(audit.column,'7.50\n\n8.25\n0.01');
assert.equal(audit.total,'15.76');
assert.deepEqual(convertColumn('.01\n.01\n\n.01','decimal',2),
  {column:'0:01\n0:01\n\n0:01',count:3,total:'0:02',separate:'0:03'});
assert.equal(convertColumn('99999.999999\n'.repeat(500),'decimal',2).total,'50000000:00');
assert.equal(convertColumn('7.30\n.025\n0','decimal',6).column,'7:18\n0:02\n0:00');
assert.equal(convertColumn('8:20\t8.33','check',2).differences.length,0);
assert.equal(convertColumn('8:20\t8.33','check',4).differences[0].expected,'8.3333');
assert.equal(convertColumn('1:30\t1.5\n\n7:10\t7.10','check',2).differences[0].row,3);
for(const value of ['-1','8:00','=1+1','7,5','2.0000001','1e2','1\t1','100000','']){
  assert(convertColumn(value,'decimal',2).error);
  assert(convertColumn('7:00\t'+value,'check',2).error);
}
for(const value of ['\t5','1:00','7:78\t7.78','7:00\t7.00\t','1:00\t1\n'.repeat(501)]){
  assert(convertColumn(value,'check',2).error);
}
for(const places of [2,3,4,6]){
  for(let start=0;start<1440;start+=360){
    const times=Array.from({length:360},(_,i)=>clock(start+i));
    const entries=convertColumn(times.join('\n'),'duration',places).column.split('\n');
    assert.equal(convertColumn(entries.join('\n'),'decimal',places).column,times.join('\n'));
    assert.deepEqual(convertColumn(times.map((time,i)=>time+'\t'+entries[i]).join('\n'),'check',places).differences,[]);
  }
}
assert.throws(()=>convertColumn('7:00','duration',5));
assert.throws(()=>convertColumn('0','hours',2));
console.log('345,600 second and precision cases, column alignment, limits and invalid rows verified.');

const time = n => clock(n).padStart(5, '0');
const emptyShift=()=>['','',''];
const weeks=rows=>compareWeeks(timesheet(rows,'','40','1.5'));
const pair=Array.from({length:14},emptyShift);
pair[0]=['22:00','06:30','30'];
assert.equal(weeks(pair),null);
assert.equal(weeks(pair.slice(0,7)),null);
pair[7]=['07:00','15:00','','12:00','12:30'];
assert.deepEqual(weeks(pair),{change:-30,shifts:[1,1]});
pair[8]=['09:00','09:30',''];
assert.deepEqual(weeks(pair),{change:0,shifts:[1,2]});
pair[9]=['09:00','',''];
assert.equal(weeks(pair),null);
pair[9]=emptyShift();
for(let n=1;n<1440;n++){
  pair[0]=['00:00',time(n),''];
  assert.deepEqual(weeks(pair),{change:480-n,shifts:[1,2]});
}
console.log('Two-week comparison passed 1,439 differences, overnight, lunch, equal totals, empty and invalid weeks.');
for(let start=0;start<1440;start+=7){
  for(let duration=1;duration<1440;duration++){
    const rest=Math.min(15,duration-1);
    const result=shift(time(start),time((start+duration)%1440),String(rest));
    assert.equal(result.minutes,duration-rest);
    assert.equal(result.overnight,start+duration>=1440);
  }
}
for(const input of [['18:00','18:00',''],['08:00','',''],['','09:00','0'],['','','10'],['10:00','11:00','60'],['10:00','11:00','-3'],['17:00','17:02','0.1']]){
  assert(shift(...input).error);
}
const blank=['','',''];
const five=Array.from({length:5},()=>['08:00','16:01','0']);
const shifts=[...five,blank,blank,...five.slice(0,4),blank,blank,blank];
const result=timesheet(shifts,'20','40','1.5');
assert.equal(result.minutes,4329);
assert.equal(result.extra,5);
assert.equal(result.cents,144383);
assert.equal(result.weeks[0].minutes,2405);
assert.equal(timesheet(shifts,'','','1').cents,null);
assert.equal(timesheet(shifts,'0','','1').cents,0);
assert.equal(timesheet(shifts,'20','','1.5').extra,0);
assert.equal(timesheet([['10:00','10:01','0']],'.30','40','1.5').cents,1);
assert(timesheet([['22:00','06:30','0'],['05:30','18:00','0']],'0','','1').error);
assert(!timesheet([['22:00','06:30','0'],['06:30','18:00','0']],'0','','1').error);
for(const [r,t] of [['-5','40'],['123456','40'],['20.001','40'],['100','169'],['2','0']])assert(timesheet(five,r,t,'1.5').error);
for(let n=0;n<=20160;n++){
  assert.equal(parseDuration(clock(n)),n);
  assert.equal(decimalToMinutes(decimal(n)),n);
}
assert.equal(decimalToMinutes('7.30'),438);
assert.equal(decimalToMinutes('1.999999'),120);
assert.equal(decimalToMinutes('7.75'),465);
assert.equal(parseDuration('1:60'),null);
assert.equal(parseDuration('1.25'),null);

// Each minute residue mod 3 adds -1, 0 or 1 third of a hundredth.
// Independently count the combinations using three residues instead of a time card.
const csv=readFileSync('public/time-rounding.csv','utf8').trim().split(/\r?\n/).slice(1);
const expected=[];
for(let n=1;n<=5;n++){
  const bins={};
  for(let seq=0;seq<3**n;seq++){
    let total=0;
    for(let i=0;i<n;i++)total+=Math.floor(seq/3**i)%3-1;
    const gap=Math.round(total/3);
    bins[gap]=(bins[gap]||0)+20**n;
  }
  for(const k of Object.keys(bins).sort((a,b)=>a-b))expected.push([n,k,bins[k],60**n].join(','));
}
assert.deepEqual(csv,expected);
console.log('Shift arithmetic, validation, overtime, decimal conversions and all 15 research rows passed.');
