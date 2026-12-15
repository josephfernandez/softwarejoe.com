import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

import {seriesFor,quotation,drawSlide} from '../src/lib/usage-slide.mjs';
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
const mapData=Object.entries(pairs).filter(([k])=>/^state-(?!XX)[A-Z]{2}-202624-7$/.test(k));
assert.equal(mapData.length,52);
const states=mapData.filter(([k])=>!/^state-(DC|PR)-/.test(k))
  .map(([k,row])=>[Number(row[0]),Number(pairs[k.slice(0,-1)+'8'][0])]).filter(p=>p.every(Number.isFinite));
assert.equal(states.length,46);
assert.equal(states.filter(([a,b])=>b>a).length,40);
assert(html.includes('40 of 46 states'));
const uncertainty=mapData.filter(([k])=>!/^state-(DC|PR)-/.test(k)).map(([k])=>
  ['202622','202623','202624'].map(period=>Number(pairs[k.slice(0,-8)+period+'-8'][4])));
assert.equal(uncertainty.length,50);
const completeStates=uncertainty.filter(r=>r.every(Number.isFinite));
assert.equal(completeStates.length,36);
assert.equal(completeStates.filter(row=>row.every(n=>n>=10)).length,25);
assert(html.includes('25 of 36 states'));
assert.deepEqual([pairs['state-NY-202624-8'][0],pairs['state-NY-202624-8'][4]],['19.6','19.5']);
const embed=read('embed/ai-use-by-state/index.html');
assert(embed.includes('content="noindex"')&&!/tracking\.js|gtag\(|googletagmanager|data-cta/.test(embed));
assert(!read('sitemap-0.xml').includes('/embed/ai-use-by-state/'));
for(const doc of [html,embed]){
  const cells=[...doc.matchAll(/style="grid-area:([^"]+)"[^>]*?data-code="([A-Z]{2})"/g)];
  assert.equal(cells.length,52);
  assert.equal(new Set(cells.map(m=>m[1])).size,52);
  assert.equal(new Set(cells.map(m=>m[2])).size,52);
  for(const [key,first] of mapData){
    const code=key.split('-')[1];
    const attr=doc.split('data-code="'+code+'"')[1].split('>')[0];
    const pair=JSON.parse(attr.split('data-pair="')[1].split('"')[0].replace(/&(?:#34|quot);/g,'"'));
    assert.deepEqual(pair,[first.slice(0,2),pairs[key.slice(0,-1)+'8'].slice(0,2)]);
    const unsure=JSON.parse(attr.split('data-unsure="')[1].split('"')[0].replace(/&(?:#34|quot);/g,'"'));
    assert.deepEqual(unsure,pairs[key.slice(0,-1)+'8'].slice(4));
  }
}
assert.equal(html.split(/<tbody\b[^>]*>/)[1].split('</tbody>')[0].match(/<tr[ >]/g).length,52);
for(const f of ['research/index.html','blog/small-business-statistics/index.html'])assert(read(f).includes('/'+page+'#state-map'));
const figures=html.split('id="ai-adoption-by-company-size"')[1].split('<tbody>')[1].split('</tbody>')[0].match(/[0-9.]+%/g);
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
import {chartHTML,chartDocument} from '../src/lib/usage-embed.mjs';
assert(html.includes('id="usage-embed"'));
const counts=[0,0,0];
const seen=new Set();
const buckets={all:0,some:0,none:0};
const bySize={A:[],B:[]};
for(const key of [...Object.keys(pairs).filter(k=>k.endsWith('202624-7')).map(k=>[k.split('-').slice(0,2).join('-'),'']),
                    ...[...groups.keys()].map(k=>['sector-'+k.split('-')[0],k.split('-')[1]])]){
  const [group,size]=key;
  const model=seriesFor(pairs,cross,group,size,'Group');
  assert(!seen.has(model.file));
  seen.add(model.file);
  const values=model.samples.flatMap(row=>row.pair);
  const count=values.filter(Boolean).length;
  assert.equal(model.available,count>0);
  buckets[count===6?'all':count?'some':'none']++;
  assert.deepEqual(model.samples.map(r=>r.period),['202622','202623','202624']);
  for (const sample of model.samples){
    const {period,pair}=sample;
    const fields=new URLSearchParams({group,utm_source:'discard'});
    if(size)fields.set('size',size);
    const chart=chartHTML('A & <B>',sample,fields);
    const withheld=pair.filter(p=>!p).length;
    counts[withheld]++;
    assert.equal(Boolean(chart),withheld!==2);
    if(chart){
      const standalone=chartDocument(chart);
      assert(standalone.includes('A &amp; &lt;B&gt;') && standalone.includes(sample.date+', 2026'));
      assert(!/utm_|discard|<script|<iframe|<img|url\(|src=/i.test(standalone));
      assert(chart.includes('?group='+group+(size?'&amp;size='+size:'')+'&amp;period='+period+'#usage'));
      assert.equal((chart.match(/Withheld by Census/g)||[]).length,withheld);
      assert.equal((chart.match(/aria-hidden/g)||[]).length,2-withheld);
      for(const p of pair.filter(Boolean)){
        assert(chart.includes('width:'+p.value+'%;'));
        assert(chart.includes(p.value+'%</strong> · SE '+p.error+'<'));
      }
    }
    const expected=size?cross[[group.slice(7),size,period].join('-')]:
      [7,8].flatMap(q=>pairs[[group,period,q].join('-')].slice(0,2));
    assert.deepEqual(pair.flatMap(c=>c?[c.value,c.error]:['S','S']),expected);
  }
  if(size in bySize && count===6)bySize[size].push(model.samples.every(({pair:[a,b]})=>Number(b.value)>Number(a.value)));
  assert.equal((quotation(model,'url').match(/Withheld/g)||[]).length,6-count);
  if(!count)assert.throws(()=>drawSlide({},model),/No estimates/);
}
assert.deepEqual(counts,[530,25,87]);
console.log('Chart export selections by number of suppressed values',counts);
assert.equal(seen.size,214);
assert.equal(buckets.none,22);
assert.deepEqual(Object.values(bySize).map(g=>[g.length,g.filter(Boolean).length]),[[15,13],[15,7]]);
assert(html.includes('13 of 15 industries')&&html.includes('7 of 15')&&html.includes('id="usage-history"'));
const service=read('ai-consulting-for-small-business/index.html');
assert.deepEqual(cross['23-C-202624'],['18.2','2.71','24.8','2.39']);
assert(service.includes('18.2%')&&service.includes('24.8%')&&service.includes('data-cta="consult_usage"'));
console.log('Three-period chart groups checked',buckets);
