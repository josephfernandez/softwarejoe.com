import {strFromU8,strToU8,zipSync,unzipSync} from 'fflate';

// Keep formulas and cached values together so the preview also shows the reader's plan.
export function startupWorkbook(template,values){
  const limits=[1000000,52,9999999,999999,999999,1440,9999];
  if(!Array.isArray(values)||values.length!==7||limits.some((max,i)=>
    !Number.isSafeInteger(values[i])||values[i]<0||values[i]>max
  ))throw new RangeError('Check all seven launch assumptions.');
  const [count,wait,build,current,next,minutes,rate]=values;
  const plan={},launch={G1:wait};
  values.forEach((v,i)=>plan['B'+(4+i)]=v);
  for(let delay=0;delay<=52;delay++){
    const row=4+delay,weeks=52-delay;
    const extra=build*52+12*(next-current)*weeks;
    const staff=count*weeks*minutes;
    const value=staff*rate;
    // These terms individually fit in safe integers. Subtract before division at break-even.
    const balance=Number(BigInt(value)*52n-BigInt(extra)*60n)/3120;
    const perOrder=weeks*minutes*rate;
    const needed=extra<=0?0:perOrder?Math.ceil(extra*60/(52*perOrder)):null;
    launch['C'+row]=extra/52;
    launch['D'+row]=value/60;
    launch['E'+row]=balance;
    launch['F'+row]=needed??'—';
    if(wait===delay)Object.assign(plan,{
      B12:weeks,B13:12*current,B14:12*current+extra/52,B15:extra/52,
      B16:staff/60,B17:value/60,B18:balance,B19:needed??'Unreachable'
    });
  }
  const files=unzipSync(template);
  for(const [i,cells] of [plan,launch].entries()){
    const key='xl/worksheets/sheet'+(i+1)+'.xml';
    const xml=strFromU8(files[key]).replace(/<c r="([A-G]\d+)"([^>]*?)>((?:<f>[^<]*<\/f>)?)<v>[^<]*<\/v><\/c>/g,
      (original,id,attributes,formula)=>{
        if(!Object.hasOwn(cells,id))return original;
        const value=cells[id];
        delete cells[id];
        const type=typeof value==='string'?' t="str"':'';
        return '<c r="'+id+'"'+attributes.replace(' t="str"','')+type+'>'+formula+'<v>'+value+'</v></c>';
      });
    if(Object.keys(cells).length)throw new Error('Unexpected launch workbook layout.');
    files[key]=strToU8(xml);
  }
  const strings='xl/sharedStrings.xml';
  const text=strFromU8(files[strings])
    .replace('The starting figures are a fictional delivery business.','The starting figures come from your calculator.')
    .replace('At 40 weekly orders, change the launch from week 8 to week 9. The original example goes from $47.69 ahead to $123.85 short. Compare every option on the Launch weeks sheet.',
             'Compare the selected row with the next one on the Launch weeks sheet. Try a lower order count or fewer minutes saved. Does the decision change?');
  files[strings]=strToU8(text);
  return zipSync(files);
}
