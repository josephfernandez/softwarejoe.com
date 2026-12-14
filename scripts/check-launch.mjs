import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { strFromU8, unzipSync } from 'fflate';

const read = name => readFileSync('dist/' + name);
const page = read('custom-software-development/index.html').toString();
import { portalComparison, portalFee } from '../src/lib/project-costs.mjs';
assert.equal(portalFee,7500);
assert(page.includes('Is the connection worth $7,500?'));
assert(page.includes('Still $4,500 short'));
assert.deepEqual(portalComparison(20,5,36),{minimum:50,difference:-4500,value:3000});
assert.equal(portalComparison(50,5,36).difference,0);
assert.equal(portalComparison(80,5,36).difference,4500);
assert.equal(portalComparison(100,0,36).minimum,null);
assert.equal(portalComparison(0,5,0).difference,-7500);
assert.equal(portalComparison(1,1,1).minimum,9000);
for (const args of [[-1,5,36],[10,61,36],[10,5,1000],[5,1.5,5],[NaN,0,0]]) assert.equal(portalComparison(...args),null);
for (let i=1;i<=60;i++) {
  const n=portalComparison(5,i,201).minimum;
  assert(n*50*i*201>=7500*60 && (n-1)*50*i*201<7500*60);
}
const scenarios = {
  internal: ['Internal tool', 'Sales app', 'Manual entry'],
  mvp: ['Startup MVP', 'Shared calendar', 'Manual calendar'],
  portal: ['Customer portal', 'Quoting app', 'Manual upload'],
};
for (const [id, [title, connected, manual]] of Object.entries(scenarios)) {
  assert(page.includes('data-project="' + id + '"'));
  for (const [suffix, mode] of [['', connected], ['-manual', manual]]) {
    const file = 'launch-' + id + suffix + '.xlsx';
    assert(page.includes('href="/' + file + '"'), file);
    const zip = unzipSync(read(file));
    const xml = name => strFromU8(zip['xl/' + name + '.xml']);
    const strings = xml('sharedStrings');
    assert(strings.includes(title) && strings.includes(mode), file);
    assert(strings.includes('Project handoff') && strings.includes('User acceptance testing'));
    for (const n of [1, 2]) {
      const sheet = xml('worksheets/sheet' + n);
      assert(sheet.includes('sqref="D6:D12"') && sheet.includes('Open,Pass,Issue,Blocked'));
      assert(sheet.includes('COUNTIF(D6:D12,"Pass")=7'));
    }
  }
}
console.log('All six launch checklists include both sheets, result menus and completion formulas.');
