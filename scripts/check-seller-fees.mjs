import assert from 'node:assert/strict';
import {categories,sale,schedule,minimum,compare,read,max} from '../src/lib/seller-fees.mjs';
const basic={...schedule('regular','standard'),cost:0,other:0,ad:0,tax:0};
const card={...basic,...schedule('regular','cards'),tax:600};
for(const bad of ['','-.4','1e4','$12','NaN','4.005','100000'])assert.equal(read(bad),null);
assert.equal(read('99999.99'),max);
assert.throws(()=>schedule('store','vehicles'));
assert.throws(()=>minimum(0,0,basic,10000));
// Independent worked examples in eBay US help 4822, reviewed December 14, 2026.
assert.equal(sale(40000,0,0,{...basic,tax:600}).fee,5806);
assert.equal(sale(950000,0,0,card).fee,105455);
assert.equal(sale(1000,0,0,basic).profit,834);
assert.equal(sale(1001,0,0,basic).profit,825);
assert.equal(sale(930,0,0,{...basic,tax:800}).order,40);
assert.equal(minimum(0,0,{...basic,cost:834},0),1000);
assert.equal(minimum(0,0,{...basic,cost:max},0),null);
assert.equal(minimum(0,0,{...basic,ad:9900},9000),null);
assert.equal(sale(10000,1000,200,{...basic,ad:500,tax:1000}).promotion,605);
const example=compare([[5000,0,600],[4600,500,800],[4900,200,600]],{...basic,cost:2000,tax:800},3000);
assert.deepEqual(example.map(r=>r.profit),[1626,1511,1711]);
assert.deepEqual(example.map(r=>r.met),[true,false,true]);
assert.equal(example[0].goal,4773);
assert.equal(example[0].even,3095);
let tested=0;
for(const plan of ['store','regular'])for(const [id] of categories){
  const rule={...basic,...schedule(plan,id)};
  const threshold=plan==='store'?250000:750000;
  assert.equal(rule.tier,threshold);
  assert.equal(sale(threshold+10000,0,0,rule).variable-sale(threshold,0,0,rule).variable,235);
  for(let i=0;i<125;i++){
    const rules={...rule,cost:(i*178)%2000,other:i,tax:(i*127)%1800,ad:(i*23)%1200};
    const target=(i*109)%4500,shipping=(i*131)%470,postage=(i*137)%300;
    let first=1;
    for(;first<30000;first++){
      const s=first+shipping;
      const total=s+Math.floor((s*rules.tax+5000)/10000);
      const fees=(total<=1000?30:40)+Math.round(total*rules.ad/10000)+Math.round(total*rules.rate/10000);
      if((s-fees-rules.cost-rules.other-postage)*10000>=s*target)break;
    }
    assert(first<30000);
    assert.equal(minimum(shipping,postage,rules,target),first);
    tested++;
  }
}
console.log('US seller fees passed two published eBay examples, all thresholds and '+tested+' exhaustive target price comparisons.');
