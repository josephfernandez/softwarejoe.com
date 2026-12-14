import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {unzipSync,strFromU8} from 'fflate';
import {evaluateOrders} from '../src/lib/order-map.mjs';

for (const [zip,qty,second,third,count] of [
  ['billing','cases','93001 · 2 units','93001 · 4 units',1],
  ['billing','units','93001 · 24 units','Hold for review',2],
  ['shipping','cases','02108 · 2 units','02108 · 4 units',1],
  ['shipping','units','02108 · 24 units','Hold for review',3],
]) {
  const {results,passed}=evaluateOrders(zip,qty);
  assert.deepEqual(results.map(x=>x.value),['93001 · 3 units',second,third]);
  assert.equal(passed,count);
}
const read=file=>readFileSync('dist/'+file,'utf8');
const guide=read('blog/data-mapping/index.html');
assert.equal(guide.match(/href="\/data-mapping-template.xlsx"/g)?.length,2);
assert(guide.includes('id="order-map"')&&guide.includes('1 of 3 orders correct'));
for(const file of ['tools/index.html','tools.xml','blog/index.html','rss.xml','api-integration-services/index.html','blog/how-much-does-custom-software-cost/index.html']){
  assert(read(file).includes('/blog/data-mapping/'),file);
}
const files=unzipSync(readFileSync('dist/data-mapping-template.xlsx'));
const xml=name=>strFromU8(files['xl/'+name+'.xml']);
for(const name of ['Order test','Example map','Blank map','Checks'])assert(xml('workbook').includes('name="'+name+'"'));
const sheet=xml('worksheets/sheet1');
assert.equal(sheet.match(/<f>/g)?.length,12);
assert(sheet.includes('sqref="C3"')&&sheet.includes('sqref="C4"'));
assert(xml('sharedStrings').includes('02108'));
assert(xml('worksheets/sheet4').includes('sqref="E5:E18"'));
console.log('Data mapping passed four rule combinations, workbook structure and discovery checks.');
