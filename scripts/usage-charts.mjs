// Offline generation with the project's DM Sans and Playwright Chrome.
// Run node scripts/usage-charts.mjs --render after a data or template update.
import {readFileSync,writeFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';

const source='https://www.census.gov/hfp/btos/data_downloads';
const study='https://softwarejoe.com/blog/ai-usage-statistics/';
const font=readFileSync('public/fonts/dm-sans.woff2').toString('base64');
const hash=data=>createHash('sha256').update(data).digest('hex');
const data=new Map();
for(const line of readFileSync('public/ai-usage-2026.csv','utf8').trim().split(/\r?\n/).slice(1)){
  const [scope,code,period,start,end,published,q,rate,se]=line.split(',');
  if(period==='202624')assert.deepEqual([start,end,published],['2026-11-02','2026-11-15','2026-12-03']);
  data.set([scope,code,period,q].join('/'),{rate,se});
}
function pair(scope,code,label,period='202624'){
  const [a,b]=[7,8].map(id=>data.get([scope,code,period,id].join('/')));
  const valid=[a,b].every(p=>Number.isFinite(+p.rate)&&Number.isFinite(+p.se));
  return {code,label,a,b,valid,difference:valid?Math.round(10*(b.rate-a.rate))/10:null};
}
const national=pair('national','US','All employers in scope');
assert.deepEqual([national.a.rate,national.b.rate],['24.6','27.9']);
const sizes=['1 to 4','5 to 9','10 to 19','20 to 49','50 to 99','100 to 249','250 or more']
  .map((label,i)=>pair('size','ABCDEFG'[i],label));
const industries={
  11:'Agriculture (partial)',21:'Mining, oil and gas',22:'Utilities',23:'Construction',31:'Manufacturing',
  42:'Wholesale trade',44:'Retail trade',48:'Transportation and warehousing',51:'Information',
  52:'Finance and insurance',53:'Real estate and rental',54:'Professional and technical services',
  55:'Management of companies',56:'Administrative and waste services',61:'Educational services',
  62:'Health care and social assistance',71:'Arts and recreation',72:'Accommodation and food services',81:'Other services'
};
const sectors=Object.entries(industries).map(([id,label])=>pair('sector',id,label));
assert.deepEqual(sectors.filter(r=>!r.valid).map(r=>r.code),['11','55']);
const reported=sectors.filter(r=>r.valid).sort((a,b)=>b.b.rate-a.b.rate);
assert.equal(reported.length,17);
assert.deepEqual(reported.filter(r=>r.difference<=0).map(r=>r.code),['72']);
const periods=[['202622','Oct 5–18'],['202623','Oct 19 – Nov 1'],['202624','Nov 2–15']];
const comparisons=periods.map(([p])=>sizes.map(r=>pair('size',r.code,r.label,p)));
assert(comparisons.flat().every(r=>r.difference>0));
const plus=gap=>(gap>0?'+':'')+gap.toFixed(1);
const css=`
@font-face{font-family:DM;src:url(data:font/woff2;base64,${font})}
*{box-sizing:border-box;margin:0}
body{font:500 23px/1.28 DM,sans-serif;color:#113e35;font-variant-numeric:tabular-nums}
article{width:1200px;height:1552px;background:#fffaf0;padding:54px 60px 44px;display:flex;flex-direction:column}
header,.signature,.legend,.line,.mini{display:flex;align-items:center;justify-content:space-between}
header{font-weight:750;color:#23644f;font-size:22px;letter-spacing:2px;text-transform:uppercase}
h1{font-size:62px;line-height:1.15;letter-spacing:-2.8px;margin:21px 0 12px}
.lead{font-size:27px;line-height:1.33;max-width:1070px}
.legend{font-size:23px;margin:28px 0 16px;font-weight:750;justify-content:start;gap:40px}
.legend span{display:flex;align-items:center;gap:12px}
.symbol{height:18px;width:18px;border-radius:50%;background:#066657;display:inline-block}
.symbol.second{background:#af470d;border-radius:2px;transform:rotate(45deg);width:16px;height:16px}
.line{border-bottom:1.5px solid #c7d5ca;height:44px;font-size:22px}
.line>b{flex:1;min-width:0;font-weight:650;letter-spacing:-.5px;white-space:nowrap}
.line>span{width:122px;text-align:right;font-weight:750}
.line .a{color:#066657}
.line .b{color:#993e12}
.line .gap{width:97px}
.plot{width:312px;margin:0 12px;position:relative;height:100%;display:flex;align-items:center;justify-content:space-between}
.plot em{height:100%;width:1.5px;background:#c1d2c6}
.plot u{position:absolute;height:5px;background:#71998b}
.plot .symbol{position:absolute;margin-left:-9px}
.plot .second{margin-left:-8px}
.head{font-size:20px;color:#486759;height:37px;border-bottom:2px solid #4b7765}
.head .plot i{font-style:normal;position:absolute;transform:translateX(-50%)}
.size .line{font-size:28px;height:76px}
.size .head{font-size:21px;height:40px}
.size .line .plot{width:445px}
.size .line>b{max-width:280px}
.insight{margin-top:29px;background:#103e34;border-radius:22px;padding:24px 32px;color:white;font-size:24px}
.insight strong{display:block;color:#ffdc82;font-size:29px;margin-bottom:8px;letter-spacing:-.5px}
.mini{border-top:1px solid #57786e;margin-top:12px;padding-top:11px;font-size:23px}
.mini span{flex:1;text-align:right}
.mini span:first-child{text-align:left}
footer{margin-top:auto;font-size:21px;color:#304f44}
footer p{margin-bottom:12px}
.signature{padding-top:15px;border-top:2px solid #98afa1;font-size:22px}
.signature b{font-size:26px;letter-spacing:-.7px}
a{color:inherit;text-decoration:none}
@page{size:Letter;margin:0}
@media print{body{zoom:.68;print-color-adjust:exact;-webkit-print-color-adjust:exact}article+article{break-before:page}}
`;
function plot(r){
  assert([r.a,r.b].every(m=>+m.rate>=0&&+m.rate<=60));
  const left=p=>p.rate/60*100;
  return `<div class="line"><b>${r.label}</b>
    <div class="plot"><em></em><em></em><em></em><em></em>
      <u style="left:${Math.min(left(r.a),left(r.b))}%;width:${Math.abs(left(r.a)-left(r.b))}%"></u>
      <i class="symbol" style="left:${left(r.a)}%"></i><i class="symbol second" style="left:${left(r.b)}%"></i>
    </div>
    <span class="a">${r.a.rate}%</span><span class="b">${r.b.rate}%</span><span class="gap">${plus(r.difference)}</span>
  </div>`;
}
function page(size){
  const items=size?sizes:reported;
  const topic=size?'company size':'industry';
  const mini=row=>'<div class="mini">'+row.map(t=>'<span>'+t+'</span>').join('')+'</div>';
  return `<article class="${size?'size':'industry'}">
    <header>Software Joe &nbsp; / &nbsp; Research<span>November 2–15, 2026</span></header>
    <h1>US business AI use by ${topic}</h1>
    <p class="lead">Nationally, 24.6% of employers reported using AI in a business function. A separate question found 27.9% reported staff using generative AI for work.</p>
    <div class="legend"><span><i class="symbol"></i>Business used AI</span><span><i class="symbol second"></i>Staff used generative AI</span></div>
    <div class="line head"><b>${size?'Employees':'Industry'}</b>
      <div class="plot">${[0,20,40,60].map(n=>'<i style="left:'+n/60*100+'%">'+n+'%</i>').join('')}</div>
      <span class="a">Business</span><span class="b">Staff</span><span class="gap">Gap¹</span></div>
    ${items.map(plot).join('')}
    ${size?`<div class="insight"><strong>The same pattern in all 21 comparisons</strong>
      The staff estimate was higher across seven sizes in three periods. Here’s how the gap changed for the smallest and largest employers.
      ${mini(['Employees',...periods.map(p=>p[1])])}
      ${[0,6].map(i=>mini([sizes[i].label,...comparisons.map(c=>plus(c[i].difference)+' pts')])).join('')}
    </div>`:`<div class="insight"><strong>16 of 17 industries had a higher staff estimate</strong>Accommodation and food services was the exception. Census withheld figures for agriculture and company management. Multi-sector firms are separate.</div>`}
    <footer>
      <p>¹ Gap in percentage points = staff minus business. Both figures are shares of employers. They don’t measure how many workers use AI. ${size?'The gaps cannot identify unauthorized use.':'Sector labels are shortened.'}</p>
      <p>Differences may reflect sampling variation. <a href="${study}">See standard errors and methods online.</a><br>
      Source · <a href="${source}">US Census Bureau, Business Trends and Outlook Survey</a>, Dec 3 release, workbook IDs 7 and 8.</p>
      <div class="signature"><b>Joe Fernandez · Software Joe</b><a href="${study}">softwarejoe.com/blog/ai-usage-statistics/</a></div>
    </footer>
  </article>`;
}
const pages=[page(true),page(false)];
const html='<!doctype html><html lang="en"><meta charset="utf-8"><title>US business AI use by size and industry | Software Joe</title><style>'+css+'</style><body>'+pages.join('')+'</body></html>';
const files=['ai-use-by-company-size.png','ai-use-by-industry.png','ai-use-brief.pdf'];
const render=process.argv.includes('--render');
if(render){
  const browser=await createRequire(import.meta.url)('playwright-core').chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage({viewport:{width:1200,height:1552},deviceScaleFactor:1.5});
    await p.setContent(html);
    await p.evaluate(()=>document.fonts.ready);
    const metrics=await p.evaluate(()=>[...document.querySelectorAll('article')].map(a=>({
      gap:a.querySelector('footer').getBoundingClientRect().top-a.querySelector('.insight').getBoundingClientRect().bottom,
      overflow:[...a.querySelectorAll('h1,.line,.line b,article')].filter(e=>e.scrollWidth>e.clientWidth+1).map(e=>e.textContent.trim())
    })));
    console.log(metrics);
    for(const m of metrics)assert(m.gap>=15&&!m.overflow.length);
    for(const [i,file] of files.slice(0,2).entries())await p.locator('article').nth(i).screenshot({path:'public/'+file});
    await p.pdf({path:'public/'+files[2],printBackground:true,preferCSSPageSize:true,tagged:true});
  }finally{await browser.close();}
}
const manifest={template:hash(html),files:Object.fromEntries(files.map(file=>[file,hash(readFileSync('public/'+file))]))};
const path='src/usage-charts.json';
if(render)writeFileSync(path,JSON.stringify(manifest,null,2)+'\n');
else assert.deepEqual(manifest,JSON.parse(readFileSync(path,'utf8')),'Run node scripts/usage-charts.mjs --render');
console.log('Seven size groups, 17 industries, three periods, chart and brief hashes verified.');
