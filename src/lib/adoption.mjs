import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

export function comparisons() {
  const lines = readFileSync('public/ai-adoption-by-industry.csv','utf8').trim().split(/\r?\n/);
  const rows = lines.slice(1).map(line => {
    const fields = line.split(',');
    assert.equal(fields.length,12);
    const [kind,code,label,sales,service,gap,se1,se2,overlap,start,end,source] = fields;
    assert.match(code, /^(?:US|\d{2}|[A-G])$/);
    assert.equal(kind,code==='US'?'National':/^\d/.test(code)?'Sector':'Employees');
    assert.match(label,/^[A-Za-z0-9 ()-]+$/);
    for (const value of [sales,service,gap,se1,se2]) {
      assert.match(value,/^\d+\.\d{1,2}$/);
      assert.ok(Number(value)<=35);
    }
    const points = Math.round((Number(sales)-Number(service))*100);
    assert.equal(points,Math.round(Number(gap)*100));
    assert.equal(overlap,points<=Math.round((Number(se1)+Number(se2))*200)?'Yes':'No');
    assert.equal(start,'2025-11-17');
    assert.equal(end,'2026-02-08');
    assert.equal(source,'https://www.census.gov/hfp/btos/downloads/AI_Supplement_Table_2026.xlsx');
    return {kind,code,label:kind==='Employees'?label+' employees':label,sales,service,gap,se1,se2,overlap,
      chart:'/ai-charts/ai-use-'+code.toLowerCase()+'.png'};
  });
  assert.equal(rows[0].code,'US');
  assert.equal(rows.length,27);
  assert.equal(new Set(rows.map(r=>r.code)).size,27);
  assert.equal(rows.filter(r=>r.kind==='Sector').length,19);
  return rows;
}
