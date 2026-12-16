import {strFromU8,strToU8,unzipSync,zipSync} from 'fflate';

/** @type {Array<[string,string,string,number[]]>} */
export const budgetExamples=[
    ['internal','Order tracker','Enter orders',[48,12,12,125,0,125]],
    ['mvp','Dispatch app','Update the calendar',[140,32,28,125,0,200]],
    ['portal','Customer portal','Upload estimates',[260,60,80,125,0,400]]
  ];

// Keep the initial view correct even in viewers that don't recalculate on open.
export function budgetValues(inputs){
  const limits=[100000,100000,100000,100000,10000000,1000000];
  if(inputs.length!==6||limits.some((max,i)=>{
    const n=inputs[i];
    return !Number.isFinite(n)||n<0||n>max||(i<3?!Number.isInteger(n):Math.round(n*100)/100!==n);
  }))throw new RangeError('Check the calculator inputs.');
  const [core,sync,test,rate,setup,monthly]=inputs;
  const cents=amount=>Math.round(amount*100);
  const costs=[core*cents(rate),sync*cents(rate),test*cents(rate),cents(setup),12*cents(monthly)];
  const total=costs.reduce((a,b)=>a+b);
  const values={B18:total/100,D18:total/100};
  inputs.forEach((n,i)=>values['B'+(i+5)]=n);
  costs.forEach((n,i)=>values['B'+(i+13)]=values['D'+(i+13)]=n/100);
  [10506,12597,15263].forEach((r,i)=>{
    const amount=(core+sync+test)*r+costs[3]+costs[4];
    values['C'+(i+21)]=amount/100;
    values['D'+(i+21)]=(amount-total)/100;
  });
  return values;
}

export function makeBudget(template,inputs){
  const values=budgetValues(inputs);
  const files=unzipSync(template);
  const key='xl/worksheets/sheet1.xml';
  const xml=strFromU8(files[key]);
  const updated=xml.replace(/<c r="([A-D]\d+)"[^>]*>(?:<f>[^<]*<\/f>)?<v>[^<]*<\/v><\/c>/g,(cell,id)=>{
    if(!Object.hasOwn(values,id))return cell;
    if(!/<v>[^<]*<\/v>/.test(cell))throw Error('Missing cell value');
    const replacement=cell.replace(/<v>[^<]*<\/v>/,'<v>'+values[id]+'</v>');
    delete values[id];
    return replacement;
  });
  if(Object.keys(values).length)throw Error('Unexpected workbook layout');
  files[key]=strToU8(updated);
  return zipSync(files);
}
