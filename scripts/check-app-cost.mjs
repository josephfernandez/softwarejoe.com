import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {budget,defaults,exportBudget,usd} from '../src/lib/app-cost.mjs';

const example=budget(defaults);
assert.deepEqual(example.rows.map(r=>r.year),[850000,979900,972500,1222400]);
assert.deepEqual(example.rows.map(r=>r.three),[1030000,1179700,1152500,1422200]);
assert.equal(example.delta,242500);
assert.equal(usd(12345),'$123.45');
const photo=budget({...defaults,photos:true});
assert.deepEqual(photo.rows.map((r,i)=>r.year-example.rows[i].year),[160000,160000,160000,200000]);
for(const key of Object.keys(defaults).filter(k=>k!=='photos')){
  for(const bad of ['',-1,'=A1','1,000','1e4','100000','0.001',null]){
    assert.equal(budget({...defaults,[key]:bad}).field,key);
  }
}
for(const key of ['web','core','ios','android'])assert.equal(budget({...defaults,[key]:'1.5'}).field,key);
for(let i=0;i<1000;i++){
  const price=(i*9999)%10000000, fee=i%4, photos=i%3===1;
  const b=budget({...defaults,rate:(price/100).toFixed(2),core:String(i),monthly:'2.55',apple:fee&1?'99':'0',play:fee&2?'25':'0',photos});
  const csv=exportBudget(b).split('\r\n');
  for(const [j,r] of b.rows.entries()){
    const h=i+[12,24,24,48][j]+(photos?(j===3?20:16):0);
    const annual=(j===1||j===3)&&(fee&1)?9900:0;
    const once=j>=2&&(fee&2)?2500:0;
    assert.equal(r.year,h*price+annual+once+3060);
    assert.equal(r.three,h*price+annual*3+once+9180);
    assert.equal(csv[j+1].split(',')[6],(r.three/100).toFixed(2));
  }
}
const path='/blog/how-much-does-it-cost-to-make-an-app/';
const read=f=>readFileSync('dist/'+f,'utf8');
for(const src of ['tools/index.html','blog/index.html','blog/how-much-does-custom-software-cost/index.html','blog/custom-software-for-startups/index.html','sitemap-0.xml','rss.xml','tools.xml','find.json'])assert(read(src).includes(path),src);
const html=read(path.slice(1)+'index.html');
for(const r of example.rows)assert(html.includes(usd(r.year))&&html.includes(usd(r.three)));
console.log('App costs passed 4,000 platform scenarios, 3-year CSV checks, example fees and discovery checks.');
