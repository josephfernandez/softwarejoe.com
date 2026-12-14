import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const read=file=>readFileSync('dist/'+file,'utf8');
const page='blog/ai-usage-statistics/';
const html=read(page+'index.html');
const pairs=JSON.parse(html.split('id="usage-data" type="application/json"')[1].split('>').slice(1).join('>').split('</script>')[0]);
const csv=read('ai-usage-2026.csv').trim().split(/\r?\n/).slice(1);
assert.equal(csv.length,486);
assert.equal(Object.keys(pairs).length,csv.length);
const all=new Set();
for(const row of csv){
  const [group,code,period,start,end,published,id,...fields]=row.split(',');
  const k=[group,code,period,id].join('-');
  assert(!all.has(k)&&start<end&&end<published);
  all.add(k);
  assert.deepEqual(pairs[k],fields);
  assert.equal(fields.length,6);
  for(let i=0;i<6;i+=2)assert((fields[i]==='S'&&fields[i+1]==='S')||
    [fields[i],fields[i+1]].every(x=>/^\d+\.\d+$/.test(x)&&Number(x)<=100));
}
assert.deepEqual(pairs['national-US-202624-7'],['24.6','0.32','61.5','0.48','14.0','0.38']);
assert.deepEqual(pairs['national-US-202624-8'],['27.9','0.35','57.7','0.35','14.4','0.29']);
const figures=html.split('<tbody>')[1].split('</tbody>')[0].match(/[0-9.]+%/g);
let i=0;
for (const code of 'ABCDEFG'){
  for(const period of ['202624','202623','202622']){
    const a=pairs['size-'+code+'-'+period+'-7'][0],b=pairs['size-'+code+'-'+period+'-8'][0];
    assert(Number(a)<Number(b));
    if(period==='202624')assert.deepEqual(figures.slice(i,i+=2),[a+'%',b+'%']);
  }
}
const sectors=Object.keys(pairs).filter(k=>/^sector-\d\d-202624-7$/.test(k))
  .map(k=>[Number(pairs[k][0]),Number(pairs[k.slice(0,-1)+'8'][0])]).filter(r=>r.every(Number.isFinite));
assert.equal(sectors.length,17);
assert.deepEqual(sectors.filter(([a,b])=>b<=a),[[13.7,11.6]]);
for(const file of ['find.json','research/index.html','rss.xml','blog/index.html','blog/ai-adoption-business-tasks/index.html','blog/how-to-use-ai-in-your-business/index.html'])assert(read(file).includes('/'+page),file);
assert(html.includes('ai-usage-2026.csv')&&html.includes('ai-usage-2026.py.txt'));
const cross=JSON.parse(html.split('id="usage-joint" type="application/json"')[1].split('>').slice(1).join('>').split('</script>')[0]);
const cuts=read('ai-industry-size.csv').trim().split(/\r?\n/).slice(1);
const groups=new Map(),unique=new Set();
assert.equal(cuts.length,399);
assert.equal(Object.keys(cross).length,399);
let missing=0;
for(const line of cuts){
  const [industry,,size,,period,start,end,released,a,sa,b,sb,diff]=line.split(',');
  const group=industry+'-'+size,key=group+'-'+period;
  assert(!unique.has(key)&&start<end&&end<released);
  assert(pairs['sector-'+industry+'-'+period+'-7']&&pairs['size-'+size+'-'+period+'-8']);
  unique.add(key);
  assert.deepEqual(cross[key],[a,sa,b,sb]);
  for(const [value,error] of [[a,sa],[b,sb]]){
    if(value==='S')assert.equal(error,'S');
    else assert([value,error].every(x=>Number(x)>=0&&Number(x)<=100));
  }
  if(!groups.has(group))groups.set(group,[]);
  if(a==='S'||b==='S'){
    missing++;
    assert.equal(diff,'S');
  }else{
    assert.equal(diff,(Number(b)-Number(a)).toFixed(1));
    groups.get(group).push(Number(diff));
  }
}
assert.equal(missing,98);
assert.equal(groups.size,133);
const complete=[...groups].filter(([,g])=>g.length===3);
assert.equal(complete.length,92);
assert.equal(complete.filter(([,g])=>g.every(x=>x>0)).length,59);
assert.deepEqual(complete.filter(([,g])=>g.every(x=>x<0)).map(([key])=>key),['72-B','72-C','72-D']);
assert.deepEqual(cross['72-C-202624'],['14.5','1.49','12.9','2.01']);
assert(html.includes('id="by-industry-and-size"')&&html.includes('ai-industry-size.py.txt')&&read('research/index.html').includes('ai-industry-size.csv'));
console.log('AI use across 399 industry and size rows, 98 withheld pairs and 92 complete groups passed.');
console.log('AI use comparison, all 486 source rows, 21 employer size pairs and sector exception passed.');
