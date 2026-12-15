import {unzipSync,zipSync,strFromU8,strToU8} from 'fflate';

export function sheet(bytes,r,currency){
  if(!/^[A-Z]{3}$/.test(currency))throw Error('Currency');
  const book=unzipSync(bytes),path='xl/worksheets/sheet1.xml';
  const values=new Map([[2,currency]]);
  [r.volume,r.rate,r.before,r.after,r.setup,r.monthly,r.fixes,r.minutes].forEach((v,i)=>values.set(i+5,v));
  [r.hours,r.gross,r.cost,r.value,r.roi??'No cost',r.payback??(r.setup?'No payback':'No setup cost'),
    r.limit===null?'See note':r.limit<0?'Below cost':r.limit].forEach((v,i)=>values.set(i+14,v));
  let n=0;
  const xml=strFromU8(book[path]).replace(/<c r="B(\d+)"([^>]*)>((?:<f>[^<]*<\/f>)?)<v>[^<]*<\/v><\/c>/g,
    (original,row,attrs,formula)=>{
      if(!values.has(+row))return original;
      const v=values.get(+row);
      if(!Number.isFinite(v)&&!(typeof v==='string'&&/^[A-Za-z ]+$/.test(v)))throw Error('Invalid result');
      n++;
      const type=typeof v==='string'?' t="str"':'';
      return '<c r="B'+row+'"'+attrs.replace(/ t="\w+"/,'')+type+'>'+formula+'<v>'+v+'</v></c>';
    });
  if(n!==values.size)throw Error('Worksheet mismatch');
  book[path]=strToU8(xml);
  return zipSync(book);
}
