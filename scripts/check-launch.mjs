import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { strFromU8, unzipSync } from 'fflate';

const read = name => readFileSync('dist/' + name);
const page = read('custom-software-development/index.html').toString();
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
