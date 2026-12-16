// Run with playwright-core available and Chrome installed. The optional
// output directory also receives square copies for an editorial preview.
const {chromium}=require('playwright-core')
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')
const destination=process.argv[2]||path.join(root,'public/og')
const font=name=>fs.readFileSync(path.join(root,'public/fonts/'+name+'.woff2')).toString('base64')
const icon=body=>'<svg viewBox="0 0 100 100">'+body+'</svg>'
;(async()=>{
 const {bill,icon:item}=await import('../src/lib/memory-art.mjs')
 const {items}=await import('../src/lib/memory.mjs')
 const {sample,align,groupRows}=await import('../src/lib/merge-lists.mjs')
 const conflict=groupRows(align(sample),0).find(g=>g.changed)
 const [a,b]=conflict.items.map(row=>row.values[2])
 assert.deepEqual([conflict.id,a,b],['0072',18,21])
 const choices=['phone','donut','mug'].map((name,i)=>`<div class="tile">${icon(item(items.indexOf(name)))}<b>${'ABC'[i]}</b></div>`).join('')
 const rows=conflict.items.map(({name,values})=>`<div class="row">${name}<strong>$${values[2]}</strong></div>`).join('')
 const markup={
   explore:`<h1>What did<br>Bill <em>take?</em></h1><div class="robot">${icon(bill)}<i>?</i></div><div class="choices">${choices}</div>`,
   'merge-excel-files':`<h1>One item.<br>Two prices.</h1><article><header>SKU ${conflict.id} <span>Per box</span></header>${rows}</article><div class="delta">100 boxes <span>→</span> $${(b-a)*100} difference</div>`
 }
 const css=`
 @font-face{font-family:DM;src:url(data:font/woff2;base64,${font('dm-sans')})}
 @font-face{font-family:Pen;src:url(data:font/woff2;base64,${font('caveat')})}
 *{box-sizing:border-box;margin:0}
 body{font:700 38px/1.1 DM;color:#123c34;background:#fffaef;position:relative;width:1200px;height:630px}
 .brand{position:absolute;left:68px;top:44px;font:800 45px/1 DM;letter-spacing:-2.3px}
 .brand span{font:700 68px/.8 Pen;letter-spacing:-3px;color:#097553}
 .domain{position:absolute;right:64px;top:64px;letter-spacing:-1.3px;font-size:31px}
 h1{position:absolute;font:850 108px/1.01 DM;letter-spacing:-6px;left:63px;top:181px}
 .explore{color:#fffaf1;background:radial-gradient(circle at 80% 68%,#1f6a5c,#103930 58%)}
 .explore .brand span,.explore .domain{color:#86eac0}
 em{font-style:normal;color:#ffda75}
 .robot{position:absolute;width:432px;right:68px;top:132px;transform:rotate(7deg)}
 .robot svg{display:block;filter:drop-shadow(1px 15px 0 #0e2e2c60)}
 .robot i{position:absolute;top:6px;left:16px;font:800 94px/1 DM;transform:rotate(-23deg);color:#ffda75}
 .choices{display:flex;gap:38px;position:absolute;left:95px;top:436px}
 .tile{background:#fffaf1;border-radius:29px;position:relative;padding:6px;width:133px;height:133px}
 .tile b{display:grid;place-items:center;color:#113a32;font-size:27px;position:absolute;top:-7px;left:-24px;width:49px;height:49px;border-radius:50%;background:#97eccb;border:4px solid #103930}
 .merge-excel-files h1{font-size:99px;top:187px}
 article{position:absolute;right:68px;top:155px;width:492px;border-radius:30px;background:white;border:4px solid #143e35;overflow:hidden;box-shadow:9px 10px 0 #c7e5d3}
 header,.row{display:flex;align-items:center;justify-content:space-between;padding:0 32px;letter-spacing:-1.5px}
 header{background:#123c34;color:#fffaef;font-size:34px;height:73px}
 .row{height:96px;font-size:37px;border-top:2px solid #d1dfd5}
 strong{font-size:58px;letter-spacing:-3px}
 .row:last-child strong{background:#ffdd84;padding:0 12px;border-radius:12px;margin-right:-12px}
 .delta{position:absolute;left:66px;bottom:58px;right:66px;display:flex;align-items:center;justify-content:center;gap:32px;background:#123c34;color:#fffaef;border-radius:25px;height:101px;letter-spacing:-2.5px;font-size:57px}
 .delta span{color:#ffdd84}
 .square{height:1200px}
 .square h1{top:184px;font-size:135px}
 .square .robot{top:475px;right:46px;width:544px}
 .square .choices{top:601px;left:86px;gap:28px;flex-wrap:wrap;width:564px}
 .square .tile{width:210px;height:210px}
 .square .tile b{width:62px;height:62px;font-size:39px}
 .square .tile:nth-child(3){margin-left:119px}
 .square article{top:525px;left:66px;width:1068px}
 .square header,.square .row{padding:0 60px;font-size:57px;height:140px}
 .square strong{font-size:87px}
 .square .delta{height:135px;font-size:65px;bottom:58px}
 `
 const browser=await chromium.launch({channel:'chrome'})
 try{
 for(const [slug,card] of Object.entries(markup))for(const square of process.argv[2]?[false,true]:[false]){
   const p=await browser.newPage({viewport:{width:1200,height:square?1200:630}})
   const file=slug+(square?'-square':'')+'.png'
   await p.setContent(`<!doctype html><meta charset="utf-8"><style>${css}</style><body class="${slug} ${square?'square':''}"><div class="brand">Software <span>Joe</span></div><div class="domain">softwarejoe.com</div>${card}</body>`)
   await p.evaluate(()=>document.fonts.ready)
   assert(await p.evaluate(()=>document.fonts.check('800 40px DM')&&document.fonts.check('700 48px Pen')&&document.body.scrollWidth===1200&&document.body.scrollHeight===innerHeight),file)
   await p.screenshot({path:path.join(destination,file)})
   await p.close()
 }
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
