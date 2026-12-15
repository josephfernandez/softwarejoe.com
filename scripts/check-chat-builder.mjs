import './check-faq.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createRequire} from 'node:module';
import {parse} from 'parse5';
import {examples,page,embed} from '../src/lib/chatbot-builder.mjs';

if(process.argv.includes('--render')){
  const browser=await createRequire(import.meta.url)('playwright-core').chromium.launch({channel:'chrome'});
  try{
    const p=await browser.newPage({viewport:{width:1200,height:630}});
    const font=readFileSync('public/fonts/dm-sans.woff2').toString('base64');
    await p.setContent(`<!doctype html><style>
      @font-face{font-family:DM;src:url(data:font/woff2;base64,${font})}
      *{box-sizing:border-box}body{background:#fffaf1;color:#123b32;display:flex;align-items:center;justify-content:space-between;padding:72px;height:630px;font:650 30px DM,sans-serif;margin:0}
      header{color:#09684e}h1{font-size:88px;letter-spacing:-5px;line-height:1;margin:50px 0 26px}
      section{background:#123b32;padding:40px;border-radius:32px;width:470px;color:white}
      p{background:#fffaf1;border-radius:0 24px 24px;padding:23px;color:#123b32;font:520 30px/1.2 DM;margin:24px 0}
      p:last-child{background:#ffdc87;border-radius:24px 0 24px 24px;margin:0 0 0 auto;width:fit-content}
    </style><main><header>Software Joe</header><h1>Free chatbot<br>builder</h1>For your website</main>
    <section>Harbor Cycles<p>Hi! What brings you in today?</p><p>Is my bike ready?</p></section>`);
    await p.evaluate(()=>document.fonts.ready);
    await p.screenshot({path:'public/og/chatbot-builder.png'});
  }finally{await browser.close()}
  process.exit(0);
}

function tags(node,tag){
  return [...(node.tagName===tag?[node]:[]),...(node.childNodes??[]).flatMap(child=>tags(child,tag))];
}
for(const example of [...examples,{name:'J & J "shop" <demo>',intro:'One "widget" & two > three',contact:'A\nB',pairs:[['A','B'],['C','D'],['é','🍎']]}]){
  const html=page(example);
  const doc=parse(html);
  assert.equal(tags(doc,'dt').length,3);
  assert.equal(tags(doc,'dd').length,3);
  assert.equal(tags(doc,'script').length,1);
  assert.equal(tags(doc,'a').length,0);
  const frames=tags(parse(embed(example)),'iframe');
  assert.equal(frames.length,1);
  const attrs=Object.fromEntries(frames[0].attrs.map(a=>[a.name,a.value]));
  assert.equal(attrs.srcdoc,html);
  assert.equal(attrs.sandbox,'allow-scripts');
  assert.equal(tags(doc,'h1')[0].childNodes[0].value,example.name);
}
const read=file=>readFileSync('dist/'+file,'utf8');
for(const file of ['tools/index.html','tools.xml','find.json','blog/ai-chatbot-for-small-business/index.html','ai-consulting-for-small-business/index.html','sitemap-0.xml']){
  assert(read(file).includes('/chatbot-builder/'),file);
}
console.log('Chatbot examples, offline pages, embed data, directory and discovery passed.');
