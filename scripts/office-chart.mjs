// Regenerate with node scripts/office-chart.mjs --render and local playwright-core + Chrome.
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {locations,city} from '../src/lib/office-year.mjs';
import {comparisons} from '../src/lib/office-comparison.mjs';

const order=['Honolulu','Los Angeles','Phoenix','Denver','Chicago','Toronto','New York','São Paulo','London','Berlin','Kolkata','Kathmandu','Singapore','Tokyo','Sydney','Auckland'];
const zones=order.map(name=>locations.find(zone=>city(zone)===name));
assert.deepEqual(new Set(zones),new Set(locations));
const chart=zones.map(comparisons);
const raw=readFileSync('public/office-overlap-2027.csv','utf8').trim().split(/\r?\n/).slice(1);
const observed=new Map(raw.map(line=>{
  const [a,b,,total,,,,,early,late]=line.split(',');
  return [a+'|'+b,{total:+total,early,late}];
}));
assert.equal(observed.size,240);
const colors=['#f0ede6','#dcefeb','#afe5d3','#6cd2b2','#187561','#0d443d'];
const levels=['None','1–399','400–799','800–1,199','1,200–1,599','1,600+'];
const level=hours=>hours===0?0:1+Math.min(4,Math.floor(hours/400));
const font=readFileSync('public/fonts/dm-sans.woff2').toString('base64');
const legend=levels.map((name,i)=>`<span><i style="background:${colors[i]}"></i>${name}</span>`).join('');
function cell(i,j){
  if(i===j)return '<td class="self">—</td>';
  const r=chart[i].find(r=>r.to===zones[j]);
  const {total,early,late}=observed.get(r.from+'|'+r.to);
  assert.equal(total,r.total);
  assert.equal(r.start,early?(early===late?early:early+'–'+late):total?'Varies':'None');
  const n=Math.round(total/60),k=level(n);
  return `<td style="background:${colors[k]};color:${k>3?'white':'#113c36'}"><a href="${r.href}" aria-label="${order[i]} to ${order[j]}, ${r.hours} hours">${n}</a></td>`;
}
const html=`<!doctype html><html lang="en"><meta charset="utf-8"><title>2027 shared working hours across 16 cities | Software Joe</title>
<style>
@font-face{font-family:DM;src:url(data:font/woff2;base64,${font});font-weight:100 1000}
@page{size:1440px 1120px;margin:0}
*{box-sizing:border-box;margin:0;-webkit-print-color-adjust:exact}
body{width:1440px;height:1120px;background:#fffcf5;color:#123c35;font:550 21px/1.3 DM}
header{padding:32px 48px 28px;background:#123d35;color:#fffcf5}
b{font-weight:850}
header div{display:flex;justify-content:space-between;align-items:center;letter-spacing:.12em;font-size:18px;font-weight:750;color:#ace4d3}
em{font:italic bold 31px Georgia;color:#ffce62;letter-spacing:-.04em}
h1{font-size:57px;letter-spacing:-.052em;line-height:1.1;margin:9px 0}
header p{color:#e7f5ed;font-size:22px}
main{padding:0 44px}
aside{display:flex;gap:29px;justify-content:center;align-items:center;font-size:19px;height:65px}
aside span{display:flex;gap:9px;align-items:center}
i{width:26px;height:22px;display:block;border-radius:4px;border:1px solid #143d361c}
table{table-layout:fixed;border-spacing:4px 3px;width:100%;font-variant-numeric:tabular-nums}
th{font-weight:750;text-align:left;white-space:nowrap;font-size:20px}
thead th{height:90px;vertical-align:bottom;position:relative}
thead th span{position:absolute;left:28px;bottom:4px;transform-origin:0 50%;transform:rotate(-46deg);font-size:18px}
th:first-child{width:151px}
thead th:first-child{font-size:16px;letter-spacing:.09em;color:#537168;vertical-align:bottom;padding-bottom:7px}
td{border-radius:5px;text-align:center;font-size:19px;font-weight:780;padding:0}
a{color:inherit;text-decoration:none}
td a{display:block;line-height:34px}
.self{background:#fff;color:#819e92;border:1px dashed #b4cec0}
footer{display:flex;margin:20px 5px 0;padding-top:17px;border-top:2px solid #cedbd1;gap:28px;line-height:1.38}
footer p{flex:1}
footer div{width:430px;font-size:19px;text-align:right}
footer a{font-weight:800;text-decoration:underline;text-underline-offset:3px}
</style>
<header><div>SOFTWARE JOE &nbsp; / &nbsp; 2027 WORK CALENDAR <em>16 cities</em></div>
<h1>How many work hours do we share?</h1>
<p>Read across from your city. Each office works 9 AM to 5 PM, Monday to Friday, including holidays.</p></header>
<main><aside><b>Hours in 2027</b>${legend}</aside>
<table><thead><tr><th scope="col">YOUR CITY</th>${order.map(name=>'<th scope="col"><span>'+name+'</span></th>').join('')}</tr></thead>
<tbody>${order.map((name,i)=>'<tr><th scope="row">'+name+'</th>'+order.map((_,j)=>cell(i,j)).join('')+'</tr>').join('')}</tbody></table>
<footer><p><b>Why totals can differ.</b> Auckland shares 809 hours with Los Angeles. Count from LA and it’s 804. Auckland’s first five shared hours fall on December 31, 2026 in LA.</p>
<div>Rounded to the nearest hour · IANA 2026f<br>Joe Fernandez · Software Joe<br><a href="https://softwarejoe.com/time-zone-converter/#office-chart">softwarejoe.com/time-zone-converter</a></div></footer>
</main></html>`;
const pdfNote='Read across from your city. Select a number to see the dates. Both offices work 9–5, Monday to Friday, including holidays.';
const file='public/working-hours-overlap-2027';
if(process.argv.includes('--render')){
  const browser=await createRequire(import.meta.url)('playwright-core').chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage({viewport:{width:1440,height:1120},deviceScaleFactor:2});
    await page.setContent(html);
    await page.evaluate(()=>document.fonts.ready);
    const layout=await page.evaluate(()=>[document.body.scrollWidth,document.querySelector('footer').getBoundingClientRect().bottom]);
    console.log('Chart extents',layout);
    assert(layout[0]<=1440&&layout[1]<=1100);
    await page.screenshot({path:file+'.png'});
    await page.evaluate(note=>document.querySelector('header p').textContent=note,pdfNote);
    await page.pdf({path:file+'.pdf',preferCSSPageSize:true,printBackground:true,tagged:true});
  }finally{await browser.close()}
}
const png=readFileSync(file+'.png'),pdf=readFileSync(file+'.pdf');
assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g)?.length,1);
assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[2880,2240]);
const hash=data=>createHash('sha256').update(data).digest('hex');
const proof={html:hash(html+pdfNote),png:hash(png),pdf:hash(pdf)};
const manifest='src/office-chart.json';
if(process.argv.includes('--render'))writeFileSync(manifest,JSON.stringify(proof,null,2)+'\n');
else assert.deepEqual(proof,JSON.parse(readFileSync(manifest,'utf8')));
console.log('240 office comparisons, call windows and chart files match.');
