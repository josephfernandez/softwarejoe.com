// Regenerate with node scripts/check-consulting.mjs --write.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {unzipSync,strFromU8} from 'fflate';
import {wordDocument} from '../src/lib/word-document.mjs';
import {findPages} from '../src/lib/find.mjs';

const guide='/ai-consulting-for-small-business/';
const file='ai-consultant-interview.docx';
const questions=[
  'What could I try with the tools I already pay for?',
  'Show what changes in Q-104. Who approves the new price?',
  'Replay the message. How many jobs exist now? Show me.',
  'What information leaves my app? Who can see or delete it?',
  'How many minutes per request, including review and corrections?',
  'What do I pay for setup, training, monthly use and support?',
  'What stops the trial? Who can switch back to the old process?',
  'What do I keep if we part ways? Show me an export or handoff.'
];
const bytes=wordDocument({
  title:'How to compare two AI consultants',
  sections:[
    ['Give both people the same job',
     'Use this fictional case or replace it with your own made-up example. Ask for a demonstration. Write “unknown” for anything you still need to check.'],
    ['The test  /  A customer changes a signed quote',
     'Q-104 covers two shelves for $360. A customer writes “Make that three shelves.” The same message arrives twice. Ask each consultant to walk through both messages.'],
    ['What I’d look for',
     'Keep the signed $360 quote, flag the change for a new price and leave one job on hold. If the system can dispatch a second job or bill an unapproved amount, pause the trial.']
  ],
  comparison:{headers:['Ask during the call','Consultant A','Consultant B'],rows:questions.map(q=>[q,'',''])},
  source:'Software Joe   /   https://softwarejoe.com'+guide+'#compare-consultants'
});
const write=process.argv.includes('--write');
if(write)writeFileSync('public/'+file,bytes);
const parts=unzipSync(readFileSync((write?'public/':'dist/')+file));
assert.deepEqual(parts,unzipSync(bytes));
const xml=strFromU8(parts['word/document.xml']);
assert.equal(xml.split('<w:tr>').length-1,9);
assert.equal(xml.split('<w:tc>').length-1,27);
assert(xml.includes('<w:tblHeader/>'));
for(const prompt of questions)assert(xml.includes(prompt));
if(!write){
  const html=readFileSync('dist'+guide+'index.html','utf8');
  assert(html.includes('id="compare-consultants"'));
  const projects=html.slice(html.indexOf('id="projects"'),html.indexOf('id="process"'));
  for(const id of ['receptionist','website-chat','team-setup','staff-answers','paperwork','startup-pilot']){
    assert(projects.includes('id="'+id+'"'),id);
    assert(projects.includes('data-cta="consult_'+id+'"'),id);
  }
  assert.equal((projects.match(/data-question="Hi Joe,/g)||[]).length,6);
  assert(projects.includes('href="/ai-pilot-scorecard.xlsx" download'));
  assert(projects.includes('data-cta="consult_pilot_sheet"'));
  assert(readFileSync('dist/blog/custom-software-for-startups/index.html','utf8').includes(guide+'#startup-pilot'));
  const sheets=unzipSync(readFileSync('dist/ai-pilot-scorecard.xlsx'));
  for(const name of ['Worked example','Your pilot'])assert(strFromU8(sheets['xl/workbook.xml']).includes(name));
  for(const n of [1,2]){
    const sheet=strFromU8(sheets['xl/worksheets/sheet'+n+'.xml']);
    assert(sheet.includes(n===1?'<v>Stop and review</v>':'<v>Finish the test</v>'));
    assert(sheet.includes('dataValidation'));
  }
  assert(projects.includes('href="#assessment"')&&projects.includes('href="#pilot-example"'));
  assert(projects.includes('href="/blog/ai-readiness-assessment/"'));
  assert(html.includes('href="/'+file+'"'));
  assert(readFileSync('dist/blog/how-to-use-ai-in-your-business/index.html','utf8').includes(guide+'#compare-consultants'));
  const index=JSON.parse(readFileSync('dist/find.json','utf8'));
  assert.equal(findPages(index,'AI pilot scorecard')[0]?.[0],guide+'#startup-pilot');
  for(const q of ['compare AI consultants','AI consultant interview','AI consultant for entrepreneurs','AI consultant worksheet']){
    assert.equal(findPages(index,q)[0]?.[0],guide,q);
  }
}
console.log('AI consulting interview worksheet verified with eight paired questions.');
