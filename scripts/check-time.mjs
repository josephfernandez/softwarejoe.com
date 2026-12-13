import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { shift, clock, decimal, timesheet, parseDuration, decimalToMinutes } from '../src/lib/time.mjs';

const time = n => clock(n).padStart(5, '0');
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
