import {unzipSync,zipSync,strFromU8,strToU8} from 'fflate';

// Update only the first case. Keep Excel formulas and cache results for preview apps.
export function invoiceSheet(template,line){
  const archive=unzipSync(template);
  const path='xl/worksheets/sheet1.xml';
  const values=[line.ordered,line.received,line.prior,line.billed,line.orderPrice/100,line.billPrice/100,
    line.available,line.matched,line.extra,line.excessCost/100,line.difference/100,line.status];
  let written=0;
  const xml=strFromU8(archive[path]).replace(/(<c r="B([0-9]+)"[^>]*>(?:<f>[^<]*<\/f>)?<v>)[^<]*(<\/v><\/c>)/g,
    (cell,start,n,end)=>{
      if(n<5||n>16)return cell;
      const value=values[n-5];
      if(n==16?!/^[A-Za-z ]+$/.test(value):!Number.isFinite(value))throw Error('Unexpected match result');
      written++;
      return start+value+end;
    });
  if(written!==12)throw Error('Unexpected invoice worksheet');
  archive[path]=strToU8(xml);
  return zipSync(archive);
}
