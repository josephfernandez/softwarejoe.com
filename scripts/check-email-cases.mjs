import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {cases,columns,promptFor} from '../src/lib/email-cases.mjs';

const built=file=>readFileSync('dist/'+file,'utf8');
const page='blog/how-to-use-ai-in-your-business/';
const article=built(page+'index.html');
const pack=built('ai-email-prompts.txt');
const worksheet=built('ai-email-trial.csv');
assert.equal(cases.length,10);
assert.equal(new Set(cases.map(c=>c.message)).size,10);
assert.equal(columns.split(',').length,8);
assert.equal(worksheet.trim().split(/\r?\n/).length,11);
assert.deepEqual(JSON.parse(article.match(/<script[^>]*id="email-cases"[^>]*>([^<]+)<\/script>/)[1]),{cases,columns});
assert(article.includes('id="email-trial"'));
for(const item of cases){
  const text=promptFor(item);
  assert(text.includes('$60 each')&&text.includes('two hours per job at $80'));
  assert(text.endsWith(item.message));
  assert.equal(pack.split(text).length,2);
  for(const other of cases){
    assert.equal(text.includes(other.message),item===other);
    assert(!pack.includes(other.key)&&!pack.includes(other.trap));
  }
  assert(worksheet.includes('"'+item.message+'","'+item.key+'","'+item.trap+'"'));
}
for(const price of [340,400,280])assert(!pack.includes('$'+price));
for(const [index,count] of [[0,3],[1,4],[7,2],[8,3]])assert(cases[index].key.includes('$'+(60*count+2*80)));
for(const file of ['ai-email-prompts.txt','ai-email-trial.csv'])assert(article.includes('href="/'+file+'"'));
assert(built('tools/index.html').includes('/'+page+'#email-trial'));
assert(built('tools.xml').includes('softwarejoe.com/'+page));
console.log('Ten independent email prompts, price checks, separate answer key and discovery passed.');
