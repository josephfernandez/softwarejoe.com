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

import {projects} from '../src/lib/project-costs.mjs';
import {nextMonday,projectTimeline} from '../src/lib/project-timeline.mjs';

// Independent day-by-day model. Consume one day's capacity before counting a meeting.
const iso=d=>d.toISOString().slice(0,10);
let schedules=0;
for(const start of ['2000-01-01','2026-12-31','2027-03-01','2027-03-11','2027-03-12','2027-03-13',
    '2027-03-14','2027-03-16','2027-11-05','2028-02-28','2028-02-29','2099-12-31']){
  for(const p of projects)for(let hours=1;hours<=8;hours++)for(let review=0;review<=5;review++){
    const plan=projectTimeline(p,start,hours,review);
    for(const sync of [true,false]){
      const d=new Date(start+'T00:00:00Z');
      const effort=p.core+p.testHours+(sync?p.link:0);
      let work=0,days=0,ready;
      while(work<effort){
        if(d.getUTCDay()%6){
          if(!work)assert.equal(plan.first,iso(d));
          work+=hours;
          days++;
          ready=iso(d);
        }
        d.setUTCDate(d.getUTCDate()+1);
      }
      while(review?d.getUTCDay()!==review:!(d.getUTCDay()%6))d.setUTCDate(d.getUTCDate()+1);
      assert.deepEqual(plan[sync?'connected':'manual'],{total:effort,days,ready,meeting:iso(d)});
      schedules++;
    }
    assert.equal(Date.parse(plan.manual.meeting)+plan.daysSaved*86400000,Date.parse(plan.connected.meeting));
    assert(plan.daysSaved>=0);
  }
}
for(const s of ['','2027-02-29','1999-12-31','2100-01-01','2027-03-32','2026-13-01'])assert(projectTimeline(projects[0],s,6,5).error);
for(const [h,r] of [[0,1],[2.5,1],[9,3],[1,-1],[2,6],[NaN,0],[5,NaN]])assert(projectTimeline(projects[0],'2027-03-01',h,r).error);
assert.equal(projectTimeline(projects[0],'2027-03-01',6,5).daysSaved,0);
assert.equal(projectTimeline(projects[0],'2027-03-01',6,0).daysSaved,2);
for(let n=1;n<=7;n++)assert.equal(nextMonday(new Date(2027,2,n,23,30)),n===1?'2027-03-01':'2027-03-08');
assert(page.includes('id="development-timeline"'));
console.log(schedules+' project timelines checked across working hours and review days.');
