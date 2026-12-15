import './check-integration-cost.mjs';
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {unzipSync, strFromU8} from 'fflate';
import {wordDocument} from '../src/lib/word-document.mjs';
import {findPages} from '../src/lib/find.mjs';

const guide = '/blog/how-much-does-custom-software-cost/';
const sections = [
  ['Project and reply',
   '[Project name]  /  Please send your estimate to [contact] by [date]. We want to start [when].',
   'Estimate approvals for a cabinet shop. Please reply to the office manager by February 5. We’d like to start in March. This is a fictional example.'],
  ['One job we need to finish',
   '[Who does what today? What should they be able to do after launch? Include one way to check the result.]',
   'Today a customer replies to an email and our office marks a job approved. We want the customer to approve the latest price online. Show the office who approved which price and when.'],
  ['Include in the first release',
   '[List the users, steps and approximate volume. What can wait?]',
   'Two office staff send about 80 estimates a month. Each customer needs a private link to their own estimate. Keep scheduling and payments out of this version.'],
  ['Connections and existing data',
   '[Which system holds the correct record? Who moves existing data? What can stay manual?]',
   'The quoting app holds the current price. Staff can upload each revision by hand. Price an automatic import separately. We only need new estimates.'],
  ['One test before we accept the work',
   '[Describe an exception. What should happen, what must never happen and how will someone know?]',
   'Send a link to revision 2 at $360, then replace it with revision 3 at $420. Open the old link. Show the new price and ask for fresh approval. The office must see no approval until the customer accepts revision 3.'],
  ['Please break down the price',
   'Quote in [currency]. Separate the build, connections, data transfer, testing, training and optional work. List monthly fees, usage limits and support. Show what we pay in year one.',
   'Quote in USD. Separate the build, testing, training and optional import. List monthly fees, usage limits and support. Show the first year with manual uploads and the extra cost of automatic imports.'],
  ['Delivery and handoff',
   'Give a timeline, assumptions, exclusions and a price for changes. Who owns the accounts and code, exports our data and fixes problems after launch? How long is this quote valid?',
   'Give a timeline, assumptions, exclusions and a price for changes. Who owns the accounts and code, exports our data and fixes problems after launch? How long is this quote valid?']
];
const write = process.argv.includes('--write');
for (const example of [false,true]) {
  const file = 'software-quote-'+(example ? 'example' : 'request')+'.docx';
  const bytes = wordDocument({
    title: example ? 'Sample software quote request' : 'Custom software quote request',
    sections: sections.map(([label,prompt,answer])=>[label,example ? answer : prompt]),
    source: 'Software Joe   /   https://softwarejoe.com'+guide
  });
  if (write) writeFileSync('public/'+file,bytes);
  const parts = unzipSync(readFileSync((write?'public/':'dist/')+file));
  assert.deepEqual(parts,unzipSync(bytes));
  const body = strFromU8(parts['word/document.xml']);
  assert.equal((body.match(/w:val="Heading1"/g)||[]).length,7);
  assert.equal(body.includes('['),!example);
  assert.equal(body.includes('revision 3 at $420'),example);
  assert(body.includes('year one')||body.includes('first year'));
  if (!write) assert(readFileSync('dist'+guide+'index.html','utf8').includes('href="/'+file+'"'));
}
if (!write) {
  const index = JSON.parse(readFileSync('dist/find.json','utf8'));
  for (const term of ['custom software quote','software quote request template','software rfq','request for quotation software']) {
    assert.equal(findPages(index,term)[0]?.[0],guide,term);
  }
  assert.equal(findPages(index,'custom integration cost')[0]?.[0],guide+'#integration-cost');
  for (const term of ['tco calculator','software total cost of ownership','total cost of ownership calculator']) {
    assert.equal(findPages(index,term)[0]?.[0],guide+'#compare-quotes',term);
  }
  assert.equal(findPages(index,'manufacturing rfq')[0]?.[0],'/blog/manufacturing-quoting-software/');
  assert(readFileSync('dist/custom-software-development/index.html','utf8').includes(guide+'#how-to-request-a-custom-software-quote'));
}
console.log('Software quote request and completed example verified.');
