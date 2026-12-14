import {unzipSync,zipSync,strFromU8,strToU8} from 'fflate';
import {plan} from './project-budget.mjs';

// Only fill known cells in the shipped blank template. Labels are always literal text.
function literal(value){
  return String(value).replace(/[\x00-\x1f\ufffe\uffff]/g,' ')
    .replace(/_x[0-9a-f]{4}_/gi,s=>'_x005F_'+s.slice(1))
    .replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
export function workbook(template,rows,title){
  const {items,totals}=plan(rows);
  const data=unzipSync(template),key='xl/worksheets/sheet1.xml';
  let sheet=strFromU8(data[key]);
  const text=new Map([['B3',title]]);
  const numbers=new Map();
  items.forEach(({name,values},i)=>{
    const row=i+6;
    text.set('A'+row,name);
    values.forEach((n,j)=>numbers.set('BCDEFG'[j]+row,n/100));
  });
  totals.forEach((n,j)=>numbers.set('BCDEFG'[j]+'26',n/100));
  sheet=sheet.replace(/<c r="([A-G]\d+)" s="(\d+)"(?:\/>|>(<f>[^<]+<\/f>)<v>0<\/v><\/c>)/g,(cell,id,style,formula)=>{
    const start='<c r="'+id+'" s="'+style+'"';
    if(text.has(id)){
      const value=text.get(id);
      text.delete(id);
      return value?start+' t="inlineStr"><is><t xml:space="preserve">'+literal(value)+'</t></is></c>':cell;
    }
    if(!numbers.has(id))return cell;
    const value=numbers.get(id);
    numbers.delete(id);
    return start+'>'+(formula||'')+'<v>'+value+'</v></c>';
  });
  if(text.size||numbers.size)throw Error('Unexpected spreadsheet template');
  data[key]=strToU8(sheet);
  return zipSync(data);
}
