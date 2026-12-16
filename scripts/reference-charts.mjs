// Render with Node, playwright-core and Chrome. No network access is needed.
// node scripts/reference-charts.mjs --render   to regenerate the static assets
import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {orders,pickups,joins,joinModel} from '../src/lib/joins.mjs';
import {fromMargin,fromMarkup} from '../src/lib/margin-chart.mjs';
import {pacificIndia} from '../src/lib/pacific-india.mjs';
import {budgetValues,budgetExamples} from '../src/lib/software-budget.mjs';
import {firms,report} from '../src/lib/microbusiness.mjs';
import {decimal} from '../src/lib/time.mjs';

const font = readFileSync('public/fonts/dm-sans.woff2').toString('base64');
const styles = `
@font-face{font-family:DM;font-weight:100 1000;src:url(data:font/woff2;base64,${font})}
*{box-sizing:border-box;margin:0}
body{width:540px;font:500 17px/1.2 DM;color:#103830;background:#fffaf1}
header{padding:20px 24px 17px;background:#103830;color:#fffaf1}
h1{font-size:38px;font-weight:800;letter-spacing:-.05em;line-height:1.1}
h1 span{color:#ffda75}
header p{color:#ebfbf3;margin-top:7px}
footer{padding:15px 24px;font-weight:800;display:flex;align-items:center;justify-content:space-between}
footer a{color:inherit;text-underline-offset:4px}
footer b{background:#ffda75;padding:3px 8px;border-radius:4px;letter-spacing:-.04em}
.times{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;padding:0 19px}
.line{display:grid;grid-template-columns:1fr 1.15fr;text-align:center;font-size:21px;line-height:30px;background:white;font-variant-numeric:tabular-nums}
.line:nth-child(even){background:#e5f2ea}
.line.top{border-radius:9px 9px 0 0;background:#145a47;color:white;font-size:17px;font-weight:800;line-height:34px}
.line.q{background:#ffdc7a}
.line b{font-weight:800}
.rule{display:flex;align-items:center;justify-content:space-between;padding:15px 19px;font-size:17px;font-weight:750}
.rule>div{display:flex;gap:6px;align-items:center}
.examples{line-height:1.35;padding:12px 20px;font-size:17px;background:#dcefe8;border-bottom:1px solid #bfd6cc}
.examples div{display:flex;justify-content:space-between}
.examples b{width:77px}
.examples span{text-align:left;width:104px;font-variant-numeric:tabular-nums;white-space:nowrap}
.examples p{margin-top:7px}
.joins{display:grid;grid-template-columns:1fr 236px;gap:4px;align-items:center;padding:8px 22px;background:white;border-bottom:1px solid #c9ddd1}
.joins:nth-child(even){background:#fafaf2}
.joins h2{font-size:23px;letter-spacing:-.035em;display:flex;align-items:center;gap:9px}
.joins small{border-radius:6px;background:#dcefe8;color:#11553e;padding:4px 6px;font-size:16px;letter-spacing:0}
.joins p{max-width:230px;margin-top:5px;line-height:1.25;font-size:17px}
.grid{display:grid;grid-template-columns:44px repeat(4,34px) 48px;gap:2px;align-items:center;text-align:center;font-weight:750;font-size:15px}
.grid span{display:grid;place-items:center;height:19px;border-radius:3px}
.empty{background:#e6eee9}
.hit{background:#09684e;color:white;font-size:18px}
.extra{background:#ffda75;color:#103830;font-size:18px}
@page{size:540px 872px;margin:0}
`;
function foot(url){
  return '<footer><b>Software Joe</b><a href="https://softwarejoe.com/'+url+'/">softwarejoe.com/'+url+'/</a></footer>';
}
function timeChart(){
  const clocks = [15,30,45].map(m=>`<div><svg width="35" height="35" viewBox="0 0 36 36">
    <circle cx="18" cy="18" r="16" fill="white" stroke="#103830" stroke-width="2"/>
    <circle cx="18" cy="18" r="7" stroke-width="14" fill="none" stroke="#ed713b" pathLength="60" stroke-dasharray="${m} 60" transform="rotate(-90 18 18)"/>
    </svg>${m} min = ${decimal(m)} h</div>`).join('');
  const groups = [0,20,40].map(start=>`<div><div class="line top"><span>Min</span><span>Hours</span></div>`+
    Array.from({length:20},(_,i)=>{
      const m=start+i+1, value=decimal(m);
      assert.equal(value,(Math.round(m*100/60)/100).toFixed(2));
      return `<div class="line${m%15?'':' q'}"><span>${m}</span><b>${value}</b></div>`;
    }).join('')+'</div>').join('');
  return `<header><h1>Minutes to <span>decimal hours</span></h1><p>Divide by 60. Add whole hours. Round the total last.</p></header>
    <div class="rule">${clocks}</div>
    <div class="times">${groups}</div>
    <div style="padding:14px 20px 0">Two decimals. <b>7 h 30 min = 7.50 h</b> &nbsp; · &nbsp; 7.30 h = 7 h 18 min</div>`+foot('time-to-decimal');
}
function joinChart(){
  const source = (title,rows,prefix)=>'<div><b>'+title+'</b>'+rows.map(([i,shop,job])=>`<span>${prefix}${i} ${shop} ${job}</span>`).join('')+(rows.length===3?'<span></span>':'')+'</div>';
  const copy=[
    'Keep matching pairs. O1 appears twice because two pickups match.',
    'Keep every order. O3 has no pickup, so its pickup ID is NULL.',
    'Keep every pickup. P4 has no order, so its order ID is NULL.',
    'Keep matches and both unmatched records, O3 and P4.',
    'Pair each order with every pickup. No matching rule is applied.'
  ];
  const sections=joins.map((kind,i)=>{
    const rows=joinModel(kind).result;
    const ids=[...pickups.map(p=>p[0]),null];
    let grid='<span></span>'+ids.map(p=>'<span>'+(p?'P'+p:'NULL')+'</span>').join('');
    for(const a of [...orders.map(o=>o[0]),null]){
      grid+='<span>'+(a?'O'+a:'NULL')+'</span>';
      for(const b of ids){
        const hit=rows.some(([o,p])=>a===o&&b===p);
        const extra=hit&&(!a||!b);
        grid+='<span class="'+(hit?(extra?'extra':'hit'):'empty')+'">'+(hit?(extra?'+':'●'):'')+'</span>';
      }
    }
    assert.equal((grid.match(/class="(extra|hit)"/g)??[]).length,rows.length);
    return `<div class="joins"><div><h2>${kind} JOIN<small>${rows.length} rows</small></h2><p>${copy[i]}</p></div><div class="grid">${grid}</div></div>`;
  }).join('');
  return `<header><h1>SQL joins <span>cheat sheet</span></h1>
    <p>Match shop and job number, except in CROSS JOIN.</p></header>
    <div class="examples">${source('Orders',orders,'O')}${source('Pickups',pickups,'P')}
    <p><b>●</b> One pair &nbsp; &nbsp; <b>+</b> One unmatched row with a NULL</p></div>`+sections+foot('sql-join-visualizer');
}
function marginChart(){
  const column=(from,to,rows)=>`<section><div class="line top"><b>${from}</b><span>${to}</span></div>
    ${rows.map(r=>`<div class="line${r.value===25?' q':''}"><b>${r.value}%</b><span>${r.equivalent}%</span></div>`).join('')}</section>`;
  return `<style>
    .pairs{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:0 18px}
    .pairs .line{line-height:31px}
    .compare{display:grid;grid-template-columns:1fr 1fr;gap:16px;padding:12px 18px 0;text-align:center}
    .compare b{display:block;font-size:22px}
    .fine{font-size:15px;text-align:center;padding-top:9px}
    </style>
    <header><h1>Margin <span>vs.</span> markup</h1><p>Margin is profit ÷ price. Markup is profit ÷ cost.</p></header>
    <div class="rule"><span>Start with margin →</span><span>Start with markup →</span></div>
    <div class="pairs">${column('Margin','Markup',fromMargin)}${column('Markup','Margin',fromMarkup)}</div>
    <div class="compare"><div>25% margin on $100 cost<b>Charge $133.34</b></div><div>25% markup on $100 cost<b>Charge $125.00</b></div></div>
    <p class="fine">Ratios rounded to 2 decimals. Round target prices up to the cent.</p>`+foot('markup-calculator');
}
function zoneChart(){
  const rows=pacificIndia.map((row,h)=>{
    for(const [month,offset,col] of [[0,8,2],[6,7,3]]){
      const instant=new Date(Date.UTC(2027,month,12,h+offset));
      for(const [index,timeZone] of [[0,'America/Los_Angeles'],[1,'America/New_York'],[col,'Asia/Kolkata']]){
        const format=opts=>new Intl.DateTimeFormat('en-US',{timeZone,...opts}).format(instant);
        assert.equal(row[index].time,format({hour:'numeric',minute:'2-digit',hour12:true}).replace(':00','').replace(/\s/g,' '));
        assert.equal(row[index].next,format({day:'numeric'})==='13');
      }
    }
    return '<tr'+(h===9?' class="highlight"':'')+'>'+row.map(cell=>'<td>'+cell.time+(cell.next?' <b>+1</b>':'')+'</td>').join('')+'</tr>';
  }).join('');
  return `<style>
    header{padding:17px 20px}h1{font-size:35px}
    table{margin:12px 16px 0;border-collapse:collapse;width:508px;text-align:center;font-size:17px;font-variant-numeric:tabular-nums}
    th{font-size:17px;line-height:20px;background:#105240;color:white;padding:6px 0}
    th small{display:block;font-size:14px;font-weight:500;color:#d7f5e5}
    td{height:24px;line-height:24px;padding:0;width:27%;background:white}
    td:first-child{width:19%;font-weight:800}
    td b{font-size:14px;color:#944209}
    td:nth-child(3){border-left:2px solid #89b6a7}
    tr:nth-child(even) td{background:#e5f2ea}
    tr.highlight td{background:#ffda75;font-weight:800}
    aside{margin:12px 18px 0;font-size:16px;line-height:21px}
    footer{padding:12px 18px}
  </style>
  <header><h1>Pacific, Eastern <span>&amp; India</span></h1>
  <p>Read across from Los Angeles. <b>+1</b> means the next day.</p></header>
  <table><thead><tr><th>Pacific<small>Los Angeles</small></th><th>Eastern<small>New York</small></th><th>India · IST<small>US standard</small></th><th>India · IST<small>US daylight</small></th></tr></thead><tbody>${rows}</tbody></table>
  <aside><b>PST and EST</b> use the first India column, <b>PDT and EDT</b> the second. On US clock change dates, use the city converter.</aside>`+foot('time-zone-converter');
}
// Use the workbook calculation for both versions of each first-year budget.
function softwareChart(){
  const url='https://softwarejoe.com/blog/how-much-does-custom-software-cost/';
  const projects=budgetExamples;
  const money=n=>'$'+n.toLocaleString('en-US');
  const maximum=Math.max(...projects.map(p=>budgetValues(p[3]).B18));
  const rows=projects.map(([id,name,task,inputs])=>{
    const [core,sync,test,rate,setup,monthly]=inputs;
    assert.equal(rate,125);
    assert.equal(setup,0);
    const {B13,B14,B15,B17,B18}=budgetValues(inputs);
    const manual=budgetValues([core,0,test,rate,setup,monthly]).B18;
    const costs=[B13+B15,B14,B17];
    assert.equal(B18-manual,B14);
    const link=suffix=>url+'?project='+id+suffix+'#software-estimate';
    return `<section>
      <div class="row"><h2>${name}</h2><a class="price" href="${link('')}">${money(B18)}</a></div>
      <div class="bar" aria-hidden="true">${costs.map(n=>'<i style="width:'+100*n/maximum+'%"></i>').join('')}</div>
      <div class="breakdown"><span>${core+test} h · ${money(costs[0])}</span><span>${sync} h · ${money(B14)}</span><span>${money(monthly)}/mo · ${money(B17)}</span></div>
      <div class="row change"><b>${task} by hand</b><a href="${link('-manual')}">${money(manual)} in year one</a></div>
    </section>`;
  }).join('');
  return `<style>
    @page{size:540px 699px;margin:0}
    body{font-variant-numeric:tabular-nums;background:white}
    header{padding:20px 22px 18px}
    header h1{font-size:38px}
    header p{font-size:18px}
    .row,footer{display:flex;align-items:center;justify-content:space-between}
    .key,.breakdown{display:grid;grid-template-columns:32% 31% 37%;font-size:16px}
    .key{padding:15px 22px;background:#eff5ef;font-weight:750}
    .key span{display:flex;align-items:center;gap:6px}
    .key i{border-radius:4px;width:14px;height:14px}
    .key span:nth-child(1) i,.bar i:nth-child(1){background:#13725d}
    .key span:nth-child(2) i,.bar i:nth-child(2){background:#dc6035}
    .key span:nth-child(3) i,.bar i:nth-child(3){background:#ffce55}
    section{margin:0 22px;padding:10px 0;border-bottom:1px solid #b8d1c6}
    .bar{display:flex;border-radius:5px;background:#edf1ee;height:17px;margin:6px 0 8px;overflow:hidden}
    .bar i{display:block}
    h2,.price{font-size:25px;line-height:31px;font-weight:800;letter-spacing:-.035em}
    a{color:#095946;text-underline-offset:3px;text-decoration-thickness:1px}
    @media screen{a{text-decoration:none}}
    .change{margin-top:7px;font-size:16px;line-height:24px}
    .change a{font-weight:700}
    aside{display:block;background:#fff5d6;padding:12px 22px;font-size:16px;line-height:21px}
    footer{font-size:15px;padding:12px 22px}
  </style>
  <header><h1>Custom software <span>costs</span></h1>
    <p>First-year examples at $125 per hour · USD</p></header>
  <div class="key"><span><i></i>Build &amp; test</span><span><i></i>Integration</span><span><i></i>12 months of fees</span></div>
  ${rows}
  <aside><b>Is it cheaper by hand?</b><br>The manual option drops the integration. Add your team’s time to the budget before you decide.</aside>
  <footer><b>Software Joe</b><a href="${url}">Edit these examples at softwarejoe.com</a></footer>`;
}
function microChart(){
  assert.deepEqual(firms.map(f=>[f.use,f.askedUse,f.core,f.askedCore]),[
    [36,2411,28,810],[47,1576,30,732],[43,2040,22,728],[49,3208,21,1399]
  ]);
  const bars=key=>firms.map(f=>`<div class="firm"><span>${f.label}</span><i><em style="width:${f[key]}%"></em></i><b>${f[key]}%</b></div>`).join('');
  return `<style>
    header p{font-size:16px}
    article{padding:19px 24px 17px}
    article+article{background:#e3f1e9}
    h2{font-size:23px;letter-spacing:-.035em}
    article p{font-size:16px;margin:4px 0 12px}
    .firm{display:grid;grid-template-columns:258px 1fr 45px;gap:9px;align-items:center;font-size:16px;min-height:36px}
    .firm b{text-align:right;font-size:19px;font-variant-numeric:tabular-nums}
    .firm i,.firm em{display:block;background:#e3e6dd;border-radius:4px;height:15px}
    .firm em{background:#126858}
    article+article i{background:white}
    article+article em{background:#9e540e}
    aside{padding:15px 24px 0;font-size:14.5px;line-height:1.38}
    aside a{color:inherit;text-underline-offset:3px}
    footer{font-size:16px}
    @page{size:540px 770px;margin:0}
  </style>
  <header><h1>AI at <span>small businesses</span></h1><p>U.S. Small Business Credit Survey · September–November 2025</p></header>
  <article><h2>Who used AI for work?</h2><p>Share of firms in each group reporting any AI use.</p>${bars('use')}</article>
  <article><h2>How much did they depend on it?</h2><p>Among AI users in each group, the share who called AI<br>very important to producing their main goods or services.</p>${bars('core')}</article>
  <aside>Owners are excluded from employee counts. Each bar runs from 0 to 100%. The survey used a nonrandom sample and the AI questions were optional.<br>
  Source · Federal Reserve Banks, <a href="${report}">2026 Report on Microbusinesses, p. 14</a></aside>
  <footer><b>Software Joe</b><a href="https://softwarejoe.com/blog/how-to-use-ai-in-your-business/#ai-without-employees">Data and sample sizes at softwarejoe.com</a></footer>`;
}

const charts={'microbusiness-ai':microChart(),'custom-software-cost-breakdown':softwareChart(),'pacific-eastern-india-time-chart':zoneChart(),'minutes-to-decimal-chart':timeChart(),'sql-joins-cheat-sheet':joinChart(),'markup-vs-margin-chart':marginChart()};
const hash=data=>createHash('sha256').update(data).digest('hex');
const render=process.argv.includes('--render');
const browser=render?await createRequire(import.meta.url)('playwright-core').chromium.launch({channel:'chrome'}):null;
const manifest={};
try {
  for(const [slug,body] of Object.entries(charts)){
    const html='<!DOCTYPE html><html lang="en"><meta charset="utf-8"><title>'+slug.replaceAll('-',' ')+'</title><style>'+styles+'</style><body>'+body+'</body></html>';
    const png='public/'+slug+'.png',pdf='public/'+slug+'.pdf';
    const includePDF=!slug.startsWith('minutes');
    if(render&&(!process.argv.includes('--only')||process.argv[process.argv.indexOf('--only')+1]===slug)){
      const page=await browser.newPage({viewport:{width:540,height:940},deviceScaleFactor:3});
      await page.setContent(html);
      await page.evaluate(()=>document.fonts.ready);
      assert.equal(await page.evaluate(()=>document.body.scrollWidth),540);
      await page.locator('body').screenshot({path:png});
      if(includePDF)await page.pdf({path:pdf,preferCSSPageSize:true,printBackground:true,tagged:true});
      await page.close();
    }
    if(['microbusiness-ai','pacific-eastern-india-time-chart','custom-software-cost-breakdown'].includes(slug))assert.equal(readFileSync(pdf,'latin1').match(/\/Type\s*\/Page\b/g)?.length,1);
    const image=readFileSync(png);
    manifest[slug]={width:image.readUInt32BE(16),height:image.readUInt32BE(20),
      source:hash(html),png:hash(image),...(includePDF?{pdf:hash(readFileSync(pdf))}:{})};
  }
}finally{await browser?.close()}
const file='src/reference-charts.json';
if(render)writeFileSync(file,JSON.stringify(manifest,null,2)+'\n');
else assert.deepEqual(manifest,JSON.parse(readFileSync(file,'utf8')),'Refresh references with scripts/reference-charts.mjs --render');
console.log('Reference charts match all five join models and include 60 minute conversions, 34 pricing ratios, 24 Pacific, Eastern and India comparisons, six first-year software budgets and four AI usage groups.');
