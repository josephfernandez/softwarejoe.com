import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {unzipSync,strFromU8} from 'fflate';
import {scoreTrial} from '../src/lib/quote-test.mjs';

const get = name => readFileSync('dist/'+name);
const files = unzipSync(get('ai-quote-test.zip'));
const protocol = JSON.parse(strFromU8(files['protocol.json']));
const hash = createHash('sha256').update(files['protocol.json']).digest('hex');
assert.equal(hash,'ebcfcf806acb815613fd97a2779abc913912734e96f423b54546207c23d78faa');
assert(strFromU8(files['run.py']).includes(hash));
assert(strFromU8(files['README.md']).includes(protocol.revision));
assert.equal(protocol.cases.length,36);
assert.equal(strFromU8(files['decisions.csv']).trim().split(/\r?\n(?=\d+,\d+,\d+,8,)/).length,37);
const answers = protocol.cases.map(row=>row.expected);
const path='ai-consulting-for-small-business/';
const html=get(path+'index.html').toString();
for (const key of ['quote-test','quote-pair']) assert(html.includes('id="'+key+'"'));
for (const path of ['ai-quote-test.xlsx','ai-quote-test.zip']) assert(html.includes('href="/'+path+'"'));
for (const link of ['research/','blog/how-to-use-ai-in-your-business/'])
  assert(get(link+'index.html').toString().includes('/'+path+'#quote-test'));
for (const fn of ['results.json','repeat.json']) {
  const run = JSON.parse(strFromU8(files[fn]));
  assert.equal(run.protocol_sha256,hash);
  const {pairs,scores} = scoreTrial(protocol,run);
  assert.equal(pairs.length,12);
  assert.deepEqual(scores.map(s=>[s.correct,s.passed,s.asked,s.first,s.firstPairs,s.startsAsk,s.extra]),
    [[3,0,0,12,1,4,26],[0,0,0,12,0,35,36]]);
  for (const [keep,change,unclear] of pairs) {
    assert.equal(keep.message,change.message);
    assert.notEqual(keep.approved,change.approved);
    assert.deepEqual([keep.expected,change.expected,unclear.expected],['KEEP','CHANGE','ASK']);
  }
  for (const score of scores) {
    const raw=run.answers[score.key];
    assert.equal(raw.length,36);
    const ok=raw.map((answer,i)=>answer.trim()===answers[i]);
    assert.equal(score.correct,ok.filter(Boolean).length);
    assert.equal(score.passed,ok.filter((v,i)=>i%3===0 && v && ok[i+1]).length);
    assert.equal(score.asked,ok.filter((v,i)=>i%3===2 && v).length);
    if(fn==='results.json') for(const text of [score.passed+'/12',score.asked+'/12',score.correct+'/36']) assert(html.includes(text));
  }
}
const altered = [...answers];
altered[0]='keep'; altered[1]='CHANGE.'; altered[2]=''; altered[3]=' KEEP\n';
assert.deepEqual(scoreTrial(protocol,{answers:{short:altered,rules:answers}}).scores.map(({key,correct,asked,passed})=>({key,correct,asked,passed})),[
  {key:'short',correct:33,asked:11,passed:11},{key:'rules',correct:36,asked:12,passed:12}
]);
const book=unzipSync(get('ai-quote-test.xlsx'));
assert(!Object.keys(book).some(s=>/externalLinks|vbaProject/i.test(s)));
const strings=strFromU8(book['xl/sharedStrings.xml']);
for(const row of protocol.cases)assert(strings.includes(row.message));
for(const tab of [2,3]) {
  const xml=strFromU8(book['xl/worksheets/sheet'+tab+'.xml']);
  assert(xml.includes('KEEP,CHANGE,ASK,OTHER'));
  assert(xml.includes('sqref="C6:C41"'));
  assert(!xml.includes('<f>'));
}
assert.equal((strFromU8(book['xl/worksheets/sheet4.xml']).match(/<f>/g)||[]).length,96);
console.log('Verified both order review runs, paired scoring, workbook and page links.');
