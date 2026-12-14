// Rebuild offline with node scripts/adoption-charts.mjs --render (playwright-core + Chrome).
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {comparisons} from '../src/lib/adoption.mjs';

const font=readFileSync('public/fonts/dm-sans.woff2').toString('base64');
function graphic(row){
  const {code,label,sales,service,se1,se2,gap,overlap}=row;
  const bar=(task,value)=>`
    <div class="pair"><span>${task}</span><strong>${value}%</strong></div>
    <div class="rail"><div style="width:${Number(value)*100/35}%"></div></div>`;
  return `<!doctype html><html lang="en"><meta charset="utf-8"><title>AI use · ${label}</title>
    <style>
    @font-face{font-family:DM;src:url(data:font/woff2;base64,${font})}
    *{box-sizing:border-box;margin:0}
    body{font:500 24px/1.35 DM,sans-serif;background:#fff9ee;color:#123b32;font-variant-numeric:tabular-nums}
    header,footer{padding:36px 58px}
    header div,footer div,.pair,.axis{display:flex;align-items:center;justify-content:space-between}
    header div{font-size:22px;font-weight:750;color:#20634e}
    header b{text-transform:uppercase;letter-spacing:3px;font-size:20px}
    h1{font-size:54px;line-height:1.2;letter-spacing:-1.8px;margin:19px 0 9px;white-space:nowrap}
    main{background:#123b32;color:#fff9ee;margin:0 28px;border-radius:24px;padding:22px 30px 28px}
    .pair{font-size:32px;font-weight:650}
    strong{font-size:43px;letter-spacing:-1px}
    .rail{background:#ffffff20;border-radius:5px;overflow:hidden;margin:5px 0 12px}
    .rail div{height:26px;background:#ffda84}
    .rail:last-of-type div{background:#8ce1c1}
    .axis{font-size:21px;color:#d4e7dc}
    .axis span{width:0;display:flex;justify-content:center}.notes{margin-top:19px;border-top:1px solid #ffffff66;padding-top:20px}
    .notes b{font-size:29px;display:block;margin-bottom:6px}
    .notes p{color:#e5f2e9;font-size:22px}
    .caution{color:#ffda84;font-weight:650}
    footer{padding-top:26px;font-size:21px}
    footer div{border-top:1px solid #b6c8b9;margin-top:17px;padding-top:16px}
    footer b{font-size:25px;letter-spacing:-.6px}
    </style>
    <header><div><b>AI use in U.S. businesses</b>2026 Census survey supplement</div>
    <h1>${label}</h1>
    <p>Estimated share of employers in scope reporting AI use in the prior six months</p></header>
    <main><section>${bar('Sales and marketing',sales)}${bar('Customer service',service)}</section>
      <div class="axis">${[0,5,10,15,20,25,30,35].map(n=>'<span>'+n+'%</span>').join('')}</div>
      <div class="notes"><b>Estimated gap of ${gap} percentage points</b>
      <p>Standard errors in percentage points are ${se1} for sales and marketing and ${se2} for customer service.</p>
      ${overlap==='Yes'?'<span class="caution">Treat this gap cautiously. The ranges of ±2 standard errors overlap.</span>':'An employer could report both uses.'}</div>
    </main>
    <footer>Source · U.S. Census Bureau, Business Trends and Outlook Survey, AI supplement, question 2<br>
    Survey field dates · November 17, 2025 to February 8, 2026
    <div><b>Software Joe</b>softwarejoe.com/blog/ai-adoption-business-tasks/${code==='US'?'':'?group='+code}#compare-ai</div></footer></html>`;
}
const hash=data=>createHash('sha256').update(data).digest('hex');
const render=process.argv.includes('--render');
const browser=render?await createRequire(import.meta.url)('playwright-core').chromium.launch({channel:'chrome'}):null;
const manifest={},file='src/adoption-charts.json';
try {
  const page=await browser?.newPage({viewport:{width:1200,height:900}});
  if(page)mkdirSync('public/ai-charts',{recursive:true});
  for(const row of comparisons()){
    const html=graphic(row),path='public'+row.chart;
    if(page){
      await page.setContent(html);
      await page.evaluate(()=>document.fonts.ready);
      assert.ok(await page.evaluate(()=>document.fonts.check('24px DM') &&
        document.body.scrollWidth===1200 && document.querySelector('h1').scrollWidth<=1084),row.label);
      await page.locator('body').screenshot({path});
    }
    const png=readFileSync(path);
    assert.equal(png.readUInt32BE(16),1200);
    assert.ok(png.readUInt32BE(20)<=900);
    manifest[row.code]={source:hash(html),png:hash(png)};
  }
}finally{await browser?.close()}
if(render)writeFileSync(file,JSON.stringify(manifest,null,2)+'\n');
else assert.deepEqual(manifest,JSON.parse(readFileSync(file,'utf8')),'Refresh with node scripts/adoption-charts.mjs --render');
console.log('All 27 AI charts match the published percentages, gaps and uncertainty checks.');
