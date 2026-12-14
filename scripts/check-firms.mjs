import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';

import {employerChart} from '../src/lib/employer-shares.mjs';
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
const data={areas,sectors,records};
let views=0;
for(const [a] of areas)for(const [s] of sectors)for(let b=0;b<4;b++){
  const chart=employerChart(data,a,s,b);
  if(a==='11'&&s==='21'){assert.equal(chart,null);continue}
  assert.equal(chart.groups.length,b===3?3:a==='00'?1:2);
  assert(chart.citation.includes(chart.url)&&chart.url.endsWith('#business-chart'));
  for(const kind of ['firms','sites']){
    for(const row of chart.groups)assert(row[kind].value>=0&&row[kind].value<=100);
    if(b===3)assert(Math.abs(chart.groups.reduce((n,row)=>n+row[kind].value,0)-100)<1e-7);
  }
  views++;
}
assert.equal(views,4156);
const retail=employerChart(data,'00','44-45',3).groups[2];
assert.equal(retail.sites.counts,'326,945 of 1,045,890');
assert.equal(retail.firms.counts,'2,289 of 645,404');
assert.equal(retail.sites.pct,'31.3%');
assert.equal(employerChart(data,'06','44-45',0).groups[1].sites.pct,'68.7%');
const page=read('dist/blog/small-business-statistics/index.html');
assert(page.includes('retail-firms-and-locations-2022.png')&&page.includes('business-chart'));
assert(page.includes('6,374,594')&&page.includes('86,320'));
assert.equal((page.match(/<th scope="row"/g)||[]).length,51);
assert.equal(read('dist/employer-counts-2022.csv').trim().split('\n').length,4157);
for(const href of ['employer-counts-2022.csv','employer-counts.py.txt'])assert(page.includes('href="/'+href+'"'));
console.log('Verified 1,039 sets of employer counts, missing DC sector, 51 fixed rows and state vs national totals.');
