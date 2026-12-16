import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { annual,calendar,remainingRange } from '../src/lib/calendar.mjs';
import { price, discountCheck, costLimits, supplierLimits } from '../src/lib/pricing.mjs';

const records=readFileSync(new URL('../public/weekday-counts.csv',import.meta.url),'utf8').trim().split(/\r?\n/).slice(1);
const counts=[0,0,0];
assert.equal(records.length,400);
for(const [i,row] of records.entries()){
  const y=2000+i, jan=new Date(Date.UTC(y,0,1)).getUTCDay();
  const extra=y%4===0&&(y%100!==0||y%400===0)?2:1;
  const days=260+Number(jan>=1&&jan<=5)+Number(extra===2&&jan<=4);
  assert.deepEqual(row.split(',').map(Number),[y,364+extra,days,days*8]);
  counts[days-260]++;
}
assert.deepEqual(counts,[99,247,54]);
for(const [year,days,closed] of [[2026,250,11],[2027,249,12],[2028,250,10]]){
  const a=annual(year);
  assert.deepEqual([a.total,a.excluded,a.hours],[days,closed,days*8]);
  assert.equal(a.months.reduce((n,r)=>n+r.days,0),days);
}
const dec={start:'2027-12-23',end:'2027-12-27',federal:true};
assert.equal(calendar({...dec,closures:['2027-12-24','2027-12-25','2027-12-24']}).excluded,1);
assert.equal(calendar({...dec,include:false,hours:'7.25'}).hours,7.25);
assert.equal(calendar({...dec,offset:1}).finish,'2027-12-27');
assert.equal(calendar({...dec,start:'2027-12-27',offset:-1}).finish,dec.start);
assert.equal(calendar({...dec,start:'2027-12-30',offset:1}).finish,'2028-01-03');
assert.equal(calendar({start:'2027-03-12',end:'2027-03-15',week:[0,1,5]}).total,3);
assert.equal(calendar({...dec,end:dec.start,include:false}).total,0);
for(const change of [{week:[]},{closures:['2027-02-29']},{offset:0},{start:'2025-12-25'},{start:'2100-02-29',federal:false},{hours:'25'},{end:'2027-01-01'}])assert(calendar({...dec,...change}).error);
for(const period of ['month','year']){
  for(let y=2026;y<=2028;y++)for(let m=0;m<12;m++){
    const now=new Date(y,m,14,23,30);
    const {start,end}=remainingRange(period,now);
    assert.equal(start,new Date(Date.UTC(y,m,14)).toISOString().slice(0,10));
    const month=period==='month'?m:11;
    assert.equal(end,new Date(Date.UTC(y,month+1,0)).toISOString().slice(0,10));
    for(const include of [true,false])for(const includeEnd of [true,false]){
      const plan=calendar({start,end,include,includeEnd,federal:true});
      const reference=annual(y).rows.filter(r=>(include?r.date>=start:r.date>start)&&(includeEnd?r.date<=end:r.date<end));
      assert.deepEqual(plan.rows,reference);
      assert.equal(plan.total,reference.filter(r=>r.hours).length);
    }
  }
}
assert.equal(calendar({...dec,end:dec.start,includeEnd:false}).rows.length,0);
assert.equal(calendar({...dec,includeEnd:false,offset:1}).finish,'2027-12-27');
const test=(mode,value,cost='80')=>price({cost,mode,value});
assert.equal(test('markup',25).price,100);
assert.equal(test('markup',25).margin,20);
assert.equal(test('margin',25).price,106.67);
assert.equal(test('markup',50,'.01').price,.02);
assert.equal(test('sale',40).margin,-100);
assert.equal(test('markup',10,'1,200').price,1320);
assert.equal(price({mode:'margin',value:25,job:{hours:3,rate:40,materials:120,other:0}}).price,320);
for(const tuple of [['markup',-1],['sale',0],['margin',100],['markup',10,'1,2'],['markup',1,0],['margin',25,'']])assert(test(...tuple).error);
for(const cost of [1,10,231,1056,84031])for(let n=0;n<10000;n++){
  const cents=Math.round(test('margin',n/100,cost/100).price*100);
  assert(cents*(10000-n)>=cost*10000);
  assert((cents-1)*(10000-n)<cost*10000);
}
console.log('400 calendar years, observed dates, custom schedules, quote examples and 50,000 target price checks passed.');

const cut=(cost,sale,off=10,minimum=15)=>discountCheck(test('sale',sale,cost),off,minimum);
assert.deepEqual(cut(36,45),{price:40.5,profit:4.5,margin:11.11,minimum:42.36,meets:false,room:2.64,units:200});
assert.equal(cut(36,42.35,0).meets,false);
assert.equal(cut(360,423.52,0).margin,15);
assert.equal(cut(360,423.52,0).meets,false);
assert.equal(cut(360,423.53,0).meets,true);
assert.equal(cut(36,42.36,0).meets,true);
assert.equal(cut(80,100,20).units,null);
assert.equal(cut(80,100,21).profit,-1);
assert.equal(cut(80,90,0).room,-4.12);
assert.equal(cut(0.01,0.03,50,0).price,.02);
assert.equal(cut(1,2,1,0).units,103);
for(const args of [[1,2,100],[1,2,0,100],[1,2,''],[1,2,-1],[.01,.01,51],[1,2,4,'x']])assert(cut(...args).error);
for(const [cost,sale] of [[1,3],[223,480],[8000,10000],[339999999,622222222]])for(let d=0;d<10000;d++){
  const check=cut(cost/100,sale/100,d/100);
  const rounded=Math.floor((sale*(10000-d)+5000)/10000);
  if(!rounded){assert(check.error);continue}
  assert.equal(Math.round(check.price*100),rounded);
  assert.equal(check.meets,rounded*85>=100*cost);
  const gain=rounded-cost;
  if(gain<=0)assert.equal(check.units,null);
  else {
    assert(check.units*gain>=100*(sale-cost));
    assert((check.units-1)*gain<100*(sale-cost));
  }
}
console.log('Discounts, gross profit, minimum margin and sales volume verified for 40,000 inputs.');

// Check both sides of each exact cutoff with integer cross multiplication.
assert.deepEqual(costLimits('3,200','25'),{target:25,margin:{cost:2400,profit:800},markup:{cost:2560,profit:640},gap:160});
assert.equal(costLimits('99.99',30).margin.cost,69.99);
assert.equal(costLimits('99.99',30).markup.cost,76.91);
assert.equal(costLimits('2.02',10000).markup.cost,.02);
assert.equal(costLimits('99,999,999.99',0).margin.cost,99999999.99);
for(const pair of [['',25],[0,25],['1,00',20],[5,-1],[3,10001],[5,''],[5,2.001],[.01,1]])assert(costLimits(...pair).error);
let cutoffs=0;
for(const sale of [1,2,37,125,9999,320000,9999999999]){
  for(let rate=0;rate<=10100;rate++){
    const caps=costLimits(sale/100,rate/100);
    for(const type of ['markup','margin']){
      const satisfies=cost=>(sale-cost)*10000>=(type==='margin'?sale:cost)*rate;
      if(!caps[type])assert(!satisfies(1));
      else{
        const cents=Math.round(caps[type].cost*100);
        assert(cents>0&&satisfies(cents)&&!satisfies(cents+1));
        assert.equal(Math.round(caps[type].profit*100)+cents,sale);
      }
      cutoffs++;
    }
  }
}
console.log(cutoffs+' fixed quote cost limits checked to the cent.');

const budget=costLimits(340,25);
assert.deepEqual(supplierLimits(budget,80,3,'58.34'),{
  margin:{available:175,each:58.33,difference:-0.02},
  markup:{available:192,each:64,difference:16.98}
});
assert.equal(supplierLimits(budget,80,3,'58.33').margin.difference,0.01);
assert.equal(supplierLimits(budget,80,3,'64').markup.difference,0);
assert.equal(supplierLimits(budget,80,3).margin.difference,null);
assert.equal(supplierLimits(budget,256,3).margin.available,-1);
assert.equal(supplierLimits(costLimits(100,100),0,1).margin,null);
for(const args of [['',1],[0,0],[0,'0.01'],[0,'5.1'],[0,'1000000'],[1,1,'0'],[1,1,'1.123'],[1,5,'99,999,999.99']])
  assert(supplierLimits(budget,...args).error);
let prices=0;
for(const sale of [1,99,199,10000,34000,9999999999]){
  for(const rate of [0,1,1234,2500,3333,9999,10000,13333]){
    const limits=costLimits(sale/100,rate/100);
    if(limits.error)continue;
    for(const fixed of [0,1,2,80,8000,9999999]){
      for(const quantity of [1,2,3,7,97,999999]){
        const caps=supplierLimits(limits,fixed/100,quantity);
        for(const kind of ['margin','markup']){
          const each=Math.round((caps[kind]?.each??0)*100);
          const ok=unit=>{
            const cost=fixed+unit*quantity;
            return (sale-cost)*10000>=rate*(kind==='margin'?sale:cost);
          };
          if(each)assert(ok(each));
          assert(!ok(each+1));
          prices++;
        }
      }
    }
  }
}
console.log(prices+' supplier limits verified at the cent and one above.');
