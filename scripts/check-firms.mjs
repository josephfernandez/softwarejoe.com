import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

const read=p=>readFileSync(p,'utf8');
const {areas,sectors,records}=JSON.parse(read('src/lib/employer-counts.json'));
assert.equal(areas.length,52);
assert.equal(sectors.length,20);
const cells=Object.keys(records);
assert.equal(cells.length,1039);
let sum=[0,0];
for(const [area] of areas)for(const [sector] of sectors){
  const rows=records[area+'-'+sector];
  if(area==='11'&&sector==='21'){assert.equal(rows,undefined);continue}
  const [small,micro,larger,total]=rows;
  for(const [f,s] of rows)assert(Number.isInteger(f)&&Number.isInteger(s)&&f<=s&&f>=0);
  for(let i=0;i<2;i++){
    assert.equal(micro[i]+larger[i],small[i]);
    assert(small[i]<=total[i]);
    if(area!=='00'&&sector==='--')sum[i]+=small[i];
  }
}
assert.deepEqual(sum,[6460914,6912462]);
assert.deepEqual(records['00---'],[[6374594,6912462],[5720093,5777467],[654501,1134995],[6395635,8298562]]);
assert.equal(sum[0]-records['00---'][0][0],86320);
assert.deepEqual(records['06-23'][2],[7478,7973]);
assert.deepEqual(records['00-44-45'][0],[643115,718945]);
const page=read('dist/blog/small-business-statistics/index.html');
assert(page.includes('6,374,594')&&page.includes('86,320'));
assert.equal((page.match(/<th scope="row"/g)||[]).length,51);
assert.equal(read('dist/employer-counts-2022.csv').trim().split('\n').length,4157);
for(const href of ['employer-counts-2022.csv','employer-counts.py.txt'])assert(page.includes('href="/'+href+'"'));
console.log('Verified 1,039 sets of employer counts, missing DC sector, 51 fixed rows and state vs national totals.');
