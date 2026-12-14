import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {unzipSync,strFromU8} from 'fflate';
import {workbook} from '../src/lib/seller-sheet.mjs';
import {categories,compare,schedule,sale} from '../src/lib/seller-fees.mjs';

const master=readFileSync('public/ebay-profit-calculator.xlsx');
const body=bytes=>strFromU8(unzipSync(bytes)['xl/worksheets/sheet1.xml']);
const formulas=xml=>Array.from(xml.matchAll(/<f>([^<]+)<\/f>/g),m=>m[1]);
const base=body(master);
assert.equal(formulas(base).length,600);
const examples=[[5000,0,600],[4600,500,800],[4900,200,600]];
const defaults={...schedule('regular','standard'),cost:2000,other:0,ad:0,tax:800};
const results=compare(examples,defaults,3000);
assert.deepEqual(results.map(r=>r.postageLimit),[726,781,781]);
const sample=workbook(master,{results,rules:defaults,target:3000,label:'No Store or Starter · Standard category'});
const values=xml=>Array.from(xml.matchAll(/<c r="([A-L](?:[269]|10|11))" [^>]+>(?:<f>[^<]+<\/f>)?(?:<v>|<is><t>)([^<]*)</g),m=>m[1]+':'+m[2]);
assert.deepEqual(values(body(sample)),values(base));
for(const plan of ['regular','store'])for(const [id,title] of categories){
  const rules={...schedule(plan,id),cost:4583,other:35,ad:500,tax:600};
  const target=2725;
  const rows=compare([[950000,0,300],[50,33,20]],rules,target);
  const xml=body(workbook(master,{results:rows,rules,target,label:title}));
  assert.deepEqual(formulas(xml),formulas(base));
  assert(xml.includes(title.replaceAll('&','&amp;')));
  assert(xml.includes('<v>'+rows[0].profit/100+'</v>'));
  assert(xml.includes('<v>'+rows[0].postageLimit/100+'</v>'));
  assert(!xml.includes('Offer C'));
  assert(!values(xml).some(v=>v.startsWith('D11:')||v==='L11:Meets target'));
  for(const row of rows){
    const meets=n=>sale(row.price,row.shipping,n,rules).profit*10000>=row.sales*target;
    if(row.postageLimit<0)assert(!meets(0));
    else assert(meets(row.postageLimit)&&!meets(row.postageLimit+1));
  }
}
assert.throws(()=>workbook(master,{results:[],rules:defaults,target:3000,label:'blank'}));
console.log('Seller workbook passed 600 formula checks, 12 fee schedules, example totals and target postage boundaries.');
