import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
import {joinModel,explain,schema,joins,filters} from '../src/lib/joins.mjs';
import {samples,scores,queries as sums,totals} from '../src/lib/join-totals.mjs';
assert.equal(readFileSync('public/sql-joins.sql','utf8').replaceAll('\r','').trim(),schema);
const db=new DatabaseSync(':memory:');
db.exec(schema);
const queries=new Set();
for(const type of joins)for(const filter of filters)for(const key of ['job','both']){
  const model=joinModel(type,key,filter);
  const expected=db.prepare(model.sql).all().map(row=>[row.order_row,row.pickup_row]);
  assert.deepEqual(model.result,expected,model.sql);
  for(const pair of expected)assert(!explain(model,pair).includes('undefined'));
  queries.add(model.sql);
}
assert.equal(queries.size,25);
assert.deepEqual(joins.map(t=>joinModel(t).result.length),[3,4,4,5,12]);
assert.equal(joinModel('INNER','job').result.length,6);
assert.equal(joinModel('LEFT','both','on').result.length,3);
assert.equal(joinModel('LEFT','both','where').result.length,2);
db.exec('ALTER TABLE orders ADD COLUMN dollars INTEGER');
assert.equal(new Set(samples.map(String)).size,27);
for(const values of samples){
  values.forEach((amount,i)=>db.prepare('UPDATE orders SET dollars=? WHERE id=?').run(amount,i+1));
  for(const [rule,sql] of Object.entries(sums)){
    const result=db.prepare(sql).all();
    assert.equal(result.length,1);
    const expected=totals(values)[rule];
    assert.deepEqual(Object.values(result[0]),rule==='summary'?[expected,3]:[expected],rule+' '+values);
  }
}
assert.deepEqual(scores,{inner:9,left:0,distinct:6,base:27,summary:27});
db.close();
console.log('All 135 order totals matched SQLite, including nine accidental matches.');
console.log('All 25 visualizer queries matched SQLite, including ordering and NULLs.');
