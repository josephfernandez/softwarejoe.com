import {unzipSync,zipSync,strFromU8,strToU8} from 'fflate';
import {calculate} from './weighted-average.mjs';

// A workbook is editable. Never substitute rounded input for the original.
function cellNumber(text){
  const digits=text.replace(/[-.%]/g,'').replace(/^0+|0+$/g,'');
  if(digits.length>15)throw RangeError('Excel supports 15 significant digits. Save a CSV to keep the original text.');
  return Number(text.replace('%','e-2'));
}

export function weightedWorkbook(template,pairs){
  const result=calculate(pairs);
  if(!result.average)throw RangeError('Check both columns before exporting.');
  const inputs=result.rows.map(r=>[cellNumber(r.value),cellNumber(r.weight)]);
  const total=inputs.reduce((n,[,w])=>n+w,0);
  const weighted=inputs.reduce((n,[v,w])=>n+v*w,0)/total;
  const simple=inputs.reduce((n,[v,w])=>n+(w?v:0),0)/result.count;
  const cells=new Map([['A5',weighted],['C5',simple],['E5',total]]);
  for(let i=0;i<100;i++){
    const [v,w]=inputs[i]||[];
    const values=[v,w,w?w/total:undefined,w?v*w/total:undefined,w===undefined?undefined:w?'Used':'Ignored'];
    values.forEach((value,j)=>cells.set('ABCDE'[j]+(10+i),value));
  }
  const files=unzipSync(template);
  const sheet='xl/worksheets/sheet1.xml',styles='xl/styles.xml';
  const xml=strFromU8(files[sheet]).replace(/<c r="([A-E]\d+)" s="(\d+)"(?: t="str")?(?:\/>|>((?:<f>[^<]*<\/f>)?)<v>[^<]*<\/v><\/c>)/g,
    (original,id,style,formula)=>{
      if(!cells.has(id))return original;
      const value=cells.get(id);
      cells.delete(id);
      const start='<c r="'+id+'" s="'+style+'"';
      if(value===undefined&&!formula)return start+'/>';
      const type=typeof value==='string'?' t="str"':'';
      return start+type+'>'+(formula||'')+'<v>'+(value??'')+'</v></c>';
    });
  if(cells.size)throw Error('Unexpected worksheet layout.');
  files[sheet]=strToU8(xml);
  // Distinct custom number formats for value and weight, including their totals.
  let formats=strFromU8(files[styles]);
  for(const [id,text] of [[164,result.average],[165,result.total]]){
    if(text.endsWith('%')){
      const pattern=new RegExp('numFmtId="'+id+'" formatCode="[^"]+"');
      if(!pattern.test(formats))throw Error('Missing number format.');
      formats=formats.replace(pattern,'numFmtId="'+id+'" formatCode="0.00####%;-0.00####%;0%"');
    }
  }
  files[styles]=strToU8(formats);
  return zipSync(files);
}
