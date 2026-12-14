import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {DatabaseSync} from 'node:sqlite';
import init from 'sql.js';
import {problems,datasets,setup} from '../src/lib/sql-problems.mjs';
import {compareRows,expected,runChecks,worksheet} from '../src/lib/sql-check.mjs';

const SQL=await init();
assert.equal(readFileSync('public/sql-practice.sql','utf8').replaceAll('\r\n','\n'),worksheet());
assert.equal(new Set(problems.map(p=>p.id)).size,15);
assert.equal(datasets.length,4);
for(const p of problems){
  const actual=runChecks(SQL,p.id,p.answer);
  assert(runChecks(SQL,p.id,p.starter).some(row=>row.mismatch),p.id);
  for(const [i,d] of datasets.entries()){
    assert.equal(actual[i].mismatch,null,p.id);
    const db=new DatabaseSync(':memory:');
    db.exec(setup(d));
    const stmt=db.prepare(p.answer);
    stmt.setReturnArrays(true);
    assert.deepEqual(stmt.all(),expected(p.id,d));
    db.close();
  }
}
for(const sql of ['','SELECT 1; SELECT 2','DELETE FROM orders','WITH a AS (SELECT 1) DELETE FROM orders RETURNING *','SELECT * FROM orders a,orders b,orders c','SELECT 1,2,3,4,5,6,7,8,9,10,11','SELECT 1'+ ' '.repeat(4001),'SELECT zeroblob(3)']){
  assert.throws(()=>runChecks(SQL,'ready',sql),sql);
}
assert.equal(runChecks(SQL,'ready','-- Only pickups\n'+problems[0].answer)[0].mismatch,null);
for(const rows of [[[1]],[[1],[1]],[[null],[1]],[[1],[null],[1]],[[1],['NULL']]])assert(compareRows(rows,[[1],[null]]));
console.log('SQL practice passed 60 answers in SQLite and WebAssembly, 15 broken starters, worksheet and query limits.');
