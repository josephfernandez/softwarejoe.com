import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import postcss from 'postcss';
import {needed} from './guide-styles.mjs';

const keep=css=>needed(postcss.parse(css).first,new Set(['data-astro-cid-here']));
for(const selector of ['p','p[data-astro-cid-here]','p:not([data-astro-cid-else])',
  ':is([data-astro-cid-else],a)','b[data-astro-cid-else],a','body:has([data-astro-cid-else])']){
  assert(keep(selector+'{color:red}'),selector);
}
assert(keep('@media print{a[data-astro-cid-else]{}p{color:blue}}'));
assert(!keep('@media print{a[data-astro-cid-else]{display:none}}'));
assert(!keep('.one[data-astro-cid-else],#another[data-astro-cid-away]{color:red}'));
const articles=readdirSync('dist/blog',{withFileTypes:true}).filter(d=>d.isDirectory());
for(const {name} of articles){
  const html=readFileSync('dist/blog/'+name+'/index.html','utf8');
  const head=html.split('</head>')[0];
  const css=[...head.matchAll(/<style>(.*?)<\/style>|<link rel="stylesheet" href="([^"]+)"/gs)]
    .map(m=>m[1]??readFileSync('dist'+m[2],'utf8')).join('\n');
  assert(css.includes('.article-title')&&css.includes('.related-reading'),name);
  for(const id of ['app-cost','bread-test','email-trial','token-counter','product-brief','work-year','cinema','moon-lab','casebook','chatbot-cost','pickup-lab']){
    assert.equal(css.includes('#'+id),html.includes('id="'+id+'"'),name+' / '+id);
  }
  assert.equal(css.includes('table[data-wide]'),['build-vs-buy-software','how-much-does-it-cost-to-make-an-app'].includes(name),name+' / cost tables');
  if(name==='how-many-business-days-in-a-year')assert(css.includes('@page'));
  for(const attr of new Set(html.split('<body')[1].match(/data-astro-cid-[a-z0-9]+/g)??[])){
    assert(css.includes(attr)||html.includes('<style data-astro-cid-'),name+' / '+attr);
  }
}
console.log('Shared and interactive styles checked on '+articles.length+' articles.');
