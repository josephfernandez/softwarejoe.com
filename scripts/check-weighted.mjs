import {unzipSync,strFromU8} from 'fflate';
import {weightedWorkbook} from '../src/lib/weighted-sheet.mjs';
import {calculate,paste,csv,waits} from '../src/lib/weighted-average.mjs';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const example=calculate([['12','3'],['18','1']]);
assert.equal(example.average,'13.5');
assert.equal(example.simple,'15');
assert.equal(example.total,'4');
assert.deepEqual(example.rows.map(r=>r.share),['75%','25%']);
assert.equal(csv(example),'Value,Weight,Share of total,Contribution\r\n12,3,75%,9\r\n18,1,25%,4.5\r\nWeighted average,,,13.5\r\n');
for(const cols of ['12\t3\r\n18\t1','12,3\n18,1','12 3\n\n18 1'])assert.deepEqual(calculate(paste(cols).pairs),example);
for(const [raw,value] of [
 ['10% 100\n2% 900','2.8%'],['50% 100\n20% 500','25%'],
 ['12 75%\n18 25%','13.5'],['12 .75\n18 .25','13.5'],
 ['0 25%\n10% 75%','7.5%'],['-1 2\n1 1','-0.333333'],
 ['1 1\n2 1\n2 1','1.666667'],['0 1\n-0.000001 1','-0.000001'],
 ['0 3\n0 2','0'],['0% 1\n0% 2','0%'],
 ['999999999999.999999 999999999999.999999','999999999999.999999']
])assert.equal(calculate(paste(raw).pairs).average,value,raw);
assert.equal(calculate([['12','20%'],['14','5%']]).normalized,true);
assert.equal(calculate([['12','100%'],['37','0']]).simple,'12');
assert.equal(calculate([['','']]).empty,true);
for(const raw of ['','12','2,1,3','2\t3\t4','12\t','one 2','1 0','1 -3','NaN 4','1e3 1','12 75%\n14 0.25','12% 1\n14 2','12.1111111 1','1234567890123 1','=SUM(A1) 1','1 1\n'.repeat(101)])assert(paste(raw).error,raw);
assert.equal(paste('1 2\n'.repeat(100)).pairs.length,100);
for(let n=0;n<=100;n++){
 const r=waits(n);
 assert.equal(r.coffee+r.sandwiches,100);
 assert.equal(r.average,(100+8*n)/100);
 assert.equal(r.change,(8*n-180)/100);
 const weighted=calculate([['1',String(100-n)],['9',String(n)]]);
 assert.equal(Number(weighted.average),r.average);
}
for(const bad of [1.5,-1,101,Infinity])assert.throws(()=>waits(bad));
assert.equal(waits(90).change,5.4);
assert.equal(waits(10).change,-1);
const template=readFileSync('dist/weighted-average.xlsx');
for(const [input,average,total] of [
  ['2 8\n7 2',3,10],['10% 100\n2% 900',0.028,1000],
  ['12 75%\n18 25%',13.5,1],['-7 0\n-5 4',-5,4],['2 1\n'.repeat(100),2,100]
]){
  const files=unzipSync(weightedWorkbook(template,paste(input).pairs));
  const sheet=strFromU8(files['xl/worksheets/sheet1.xml']);
  function cached(id){
    const cell=sheet.split('<c r="'+id+'"')[1].split('</c>')[0];
    return cell.match(/<v>([^<]*)<\/v>/)[1];
  }
  assert(sheet.includes('SUMPRODUCT(A10:A109,B10:B109)'));
  assert.equal(Number(cached('A5')),average);
  assert.equal(Number(cached('E5')),total);
  if(input.startsWith('-'))assert.equal(cached('E10'),'Ignored');
  assert.equal(cached('E109'),total===100?'Used':'');
}
assert.throws(()=>weightedWorkbook(template,[['1000000001.123456','2']]),RangeError);
assert.throws(()=>weightedWorkbook(template,[['=A1','2']]),RangeError);
const read=s=>readFileSync('dist/'+s,'utf8');
for(const filename of ['sitemap-0.xml','tools/index.html','markup-calculator/index.html','find.json'])assert(read(filename).includes('/weighted-average-calculator/'));
for(const marker of ['SUMPRODUCT','Simpson’s paradox','2.8%','/markup-calculator/#sales-mix','/og/weighted-average-calculator.png'])assert(read('weighted-average-calculator/index.html').includes(marker));
console.log('Weighted prices, percentages, negative values, six decimal places, all 101 café mixes, paste rules and CSV passed.');
