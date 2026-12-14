import {unzipSync,zipSync,strFromU8,strToU8} from 'fflate';

// Fill only the comparison template's three sample rows and six settings.
// Leave formulas in place, with current values for readers that don't recalculate.
export function workbook(template,{results,rules,target,label}){
  if(!results.length||results.length>3)throw RangeError('Use one to three offers.');
  const archive=unzipSync(template);
  const path='xl/worksheets/sheet1.xml';
  const values=new Map([['A2',label],['A6',rules.rate/10000],['C6',rules.tier/100],
    ['E6',rules.upper/10000],['G6',rules.tax/10000],['I6',rules.ad/10000],['K6',target/10000]]);
  for(let index=0;index<3;index++){
    const r=results[index];
    const cells=r?['Offer '+'ABC'[index],r.price/100,r.shipping/100,r.postage/100,
      rules.cost/100,rules.other/100,r.salesTax/100,r.fees/100,r.profit/100,
      r.profit/r.sales,r.postageLimit/100,r.met?'Meets target':'Below target']:Array(12).fill(null);
    cells.forEach((value,j)=>values.set('ABCDEFGHIJKL'[j]+(index+9),value));
  }
  const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
  const xml=strFromU8(archive[path]).replace(/<c r="([A-L]\d+)" s="(\d+)"(?: t="\w+")?>(<f>[^<]+<\/f>)?(?:<v>[^<]*<\/v>|<is><t>[^<]*<\/t><\/is>)<\/c>/g,
    (cell,id,style,formula)=>{
      if(!values.has(id))return cell;
      const value=values.get(id);
      values.delete(id);
      const start='<c r="'+id+'" s="'+style+'"';
      if(value===null)return formula?start+'>'+formula+'<v></v></c>':start+'/>';
      if(typeof value==='string'){
        if(formula)return start+' t="str">'+formula+'<v>'+escape(value)+'</v></c>';
        return start+' t="inlineStr"><is><t>'+escape(value)+'</t></is></c>';
      }
      if(!Number.isFinite(value))throw Error('Check the amounts.');
      return start+'>'+(formula||'')+'<v>'+value+'</v></c>';
    });
  if(values.size)throw Error('Unexpected spreadsheet template');
  archive[path]=strToU8(xml);
  return zipSync(archive);
}
