import {createRequire} from 'node:module';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import {workflows,flowchart,lines} from '../src/lib/workflow-map.mjs';
const path='public/quote-approval-workflow.png';
const code=Buffer.from(readFileSync('src/lib/workflow-map.mjs','utf8').replaceAll('\r\n','\n'));
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const manifest='src/workflow-chart.json';
if(process.argv.includes('--render')){
  const browser=await createRequire(import.meta.url)('playwright-core').chromium.launch({channel:'chrome'});
  try{
    const page=await browser.newPage();
    const chart=await page.evaluate(async source=>{
      const {drawWorkflow,workflows}=await import('data:text/javascript;base64,'+source);
      return drawWorkflow(workflows[3]);
    },code.toString('base64'));
    await page.setViewportSize({width:chart.width,height:chart.height});
    await page.setContent('<style>body{margin:0}svg{display:block}</style>'+chart.svg);
    const png=await page.screenshot({path});
    writeFileSync(manifest,JSON.stringify({width:chart.width,height:chart.height,source:hash(code),png:hash(png)},null,2)+'\n');
  }finally{await browser.close()}
}
const image=readFileSync(path);
const spec=JSON.parse(readFileSync(manifest));
assert.equal(spec.source,hash(code),'Regenerate with node scripts/check-workflow-map.mjs --render');
assert.equal(spec.png,hash(image));
assert.equal(spec.width,image.readUInt32BE(16));
assert.equal(spec.height,image.readUInt32BE(20));
for(const sample of workflows){
  const {svg}=flowchart(sample,()=>1);
  for(const value of sample)assert(svg.includes('>'+value+'<'));
  assert(svg.includes('>NO<')&&svg.includes('>YES<'));
  assert(svg.indexOf('>DO ONCE<')<svg.indexOf('>'+sample[3]+'<'));
  assert(svg.indexOf('>ASK FOR REVIEW<')<svg.indexOf('>'+sample[5]+'<'));
}
const hostile='</text><script>alert(1)</script>&\u0000';
const {svg}=flowchart(Array(6).fill(hostile),()=>1);
assert(!svg.includes('<script')&&!svg.includes('\u0000')&&svg.includes('&lt;script&gt;')&&svg.includes('&amp;'));
const long='一😎a'.repeat(65);
const wrapped=lines(long,13,s=>Array.from(s).length);
assert(wrapped.every(row=>Array.from(row).length<=13));
assert.equal(wrapped.join(''),long);
console.log('Verified six editable workflow charts, escaping, wrapping and the published quote example.');
