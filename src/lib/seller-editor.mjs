import {read,compare,schedule} from './seller-fees.mjs';
const get=id=>document.getElementById(id);
const calc=get('calculator'), offers=get('offers'), selected=get('selected');
const names=['A','B','C'];
const money=cents=>(cents/100).toLocaleString('en-US',{style:'currency',currency:'USD'});
const margin=r=>(100*r.profit/r.sales).toFixed(2)+'%';
const price=n=>n===null?'unavailable through $99,999.99':money(n);
const seen=new Set();
let dirty=false,exportText='',sheetData=null;
function track(label){
  if(seen.has(label))return;
  seen.add(label);
  window.gtag?.('event','seller_'+label);
}
function append(values){
  const row=get('offer').content.firstElementChild.cloneNode(true);
  const fields=row.querySelectorAll('input');
  fields.forEach((field,i)=>field.value=values[i]);
  row.querySelector('button').onclick=()=>{
    if(!confirm('Remove this offer?'))return;
    row.remove();
    selected.value='0';
    dirty=true;
    refresh();
    get('add').focus();
  };
  offers.append(row);
  return fields[0];
}
function refresh(){
  const rules=schedule(get('plan').value,get('category').value);
  let error='';
  function number(input,caption,maximum,positive=false){
    const value=read(input.value,maximum);
    const bad=value===null||(positive&&!value);
    input.setAttribute('aria-invalid',String(bad));
    if(bad&&!error)error=caption;
    return value;
  }
  const invalid='Enter dollar amounts from 0 to 99999.99. Use up to two decimal places.';
  rules.cost=number(get('cost'),invalid);
  const target=number(get('target'),'Use a target margin from 0 to 99.99%.',9999);
  rules.tax=number(get('tax'),'Enter a tax assumption from 0 to 25%.',2500);
  rules.ad=number(get('ad'),'Enter an ad rate from 0 to 99.99%.',9999);
  rules.other=number(get('other'),invalid);
  get('schedule').textContent=rules.rate/100+'% through '+money(rules.tier)+', then 2.35% on the excess, plus the order fee.';
  get('extras').querySelector('summary').textContent=rules.tax===null||rules.ad===null||rules.other===null?'Check tax, promotion and costs':
    'Tax '+rules.tax/100+'% · Ads '+rules.ad/100+'% · Other '+money(rules.other);
  const rows=Array.from(offers.children);
  const multi=rows.length>1;
  get('add').hidden=rows.length===3;
  get('pick').hidden=!multi;
  const amounts=rows.map((row,i)=>{
    row.querySelector('legend').textContent='Offer '+names[i];
    row.querySelector('.subtotal').hidden=!multi;
    row.querySelector('strong').textContent='';
    return Array.from(row.querySelectorAll('input'),(input,j)=>number(input,j?invalid:'Use an item price from $0.01 to $99,999.99, without a comma or dollar sign.',9999999,j===0));
  });
  get('answer').hidden=!!error;
  get('error').textContent=error;
  exportText='';
  sheetData=null;
  get('file-status').textContent='';
  if(error)return;
  const results=compare(amounts,rules,target);
  const label=['plan','category'].map(id=>get(id).selectedOptions[0].textContent).join(' · ');
  sheetData={results,rules,target,label};
  const high=Math.max(...results.map(r=>r.profit));
  const winners=names.filter((name,i)=>results[i]?.profit===high);
  get('best').textContent=(winners.length>1?'Tied at ':'Best result · '+winners[0]+' at ')+money(high);
  const index=Math.max(0,Math.min(results.length-1,Number(selected.value)));
  if(selected.length!==results.length){
    selected.replaceChildren(...results.map((r,i)=>new Option('Offer '+names[i],String(i))));
    selected.value=String(index);
  }
  results.forEach((r,i)=>rows[i].querySelector('strong').textContent=money(r.profit)+' profit · '+margin(r));
  const r=results[index];
  get('net').textContent=money(r.profit);
  get('fees').textContent=money(r.fees);
  get('margin').textContent=margin(r);
  get('goal').textContent='First item price for '+target/100+'% margin is '+price(r.goal)+'.';
  get('even').textContent='Break-even price is '+price(r.even)+'. '+(r.met?'This offer meets your target.':'This offer falls short of your target.');
  get('postage-limit').textContent=r.postageLimit<0
    ?'Even with free postage, profit falls '+money(-r.postageLimit)+' short of your target.'
    :'Postage limit for a '+target/100+'% target is '+money(r.postageLimit)+'. '+
      (r.postage===r.postageLimit?'One more cent puts you below target.':
        r.met?'You have '+money(r.postageLimit-r.postage)+' to spare.':
        'Cut postage by '+money(r.postage-r.postageLimit)+' to reach it.');
  const math=get('math').querySelector('dl');
  math.replaceChildren();
  for(const [key,n] of [['Item + shipping collected',r.sales],['Assumed sales tax',r.salesTax],['Buyer total',r.total],['Percentage fee',r.variable],['Order fee',r.order],['Final value fee',r.fee],['General ad fee',r.promotion],['Total eBay fees',r.fees],['Item + postage + other costs',rules.cost+r.postage+rules.other],['Estimated profit',r.profit]]){
    const label=document.createElement('dt'),amount=document.createElement('dd');
    label.textContent=key;
    amount.textContent=money(n);
    math.append(label,amount);
  }
  const dollars=n=>n===null?'Above limit':(n/100).toFixed(2);
  const percent=n=>(n/100).toFixed(2);
  exportText=['Offer,Plan,Category,Item USD,Shipping collected USD,Postage USD,Cost USD,Other USD,Tax %,Tax USD,Ad %,Ad USD,Initial fee %,Tier USD,Upper fee %,Order fee USD,Final value fee USD,Total eBay fees USD,Profit USD,Margin %,Break even item USD,Target %,Target item USD,Meets target',
    ...results.map((row,i)=>[names[i],get('plan').selectedOptions[0].textContent,get('category').selectedOptions[0].textContent,
      ...[row.price,row.shipping,row.postage,rules.cost,rules.other].map(dollars),percent(rules.tax),dollars(row.salesTax),percent(rules.ad),dollars(row.promotion),
      percent(rules.rate),dollars(rules.tier),percent(rules.upper),...[row.order,row.fee,row.fees,row.profit].map(dollars),
      margin(row).slice(0,-1),dollars(row.even),percent(target),dollars(row.goal),row.met?'Yes':'No'].join(','))].join('\r\n');
}
function reset(three){
  if(dirty&&!confirm('Replace your offers and costs with the example?'))return false;
  for(const [id,value] of Object.entries({category:'standard',plan:'regular',tax:'8',ad:'0',cost:'20',target:'30',other:'0'}))get(id).value=value;
  offers.replaceChildren();
  append(['50','0','6']);
  if(three){
    append(['46','5','8']);
    append(['49','2','6']);
    track('example');
  }
  selected.value='0';
  dirty=false;
  refresh();
  return true;
}
calc.oninput=event=>{
  if(event.target!==selected)dirty=true;
  const row=event.target.closest('fieldset');
  if(row)selected.value=String(Array.from(offers.children).indexOf(row));
  refresh();
  if(exportText&&event.target!==selected){
    track('used');
    if(offers.children.length>1)track('compared');
  }
};
selected.onchange=refresh;
get('sample').onclick=()=>reset(true);
get('reset').onclick=()=>reset(false);
get('add').onclick=()=>{
  if(offers.children.length>=3)return;
  const field=append(Array.from(offers.lastElementChild.querySelectorAll('input'),input=>input.value));
  dirty=true;
  refresh();
  selected.value=String(offers.children.length-1);
  refresh();
  field.focus();
  field.select();
};
get('save').onclick=()=>{
  refresh();
  if(!exportText)return;
  const link=document.createElement('a');
  link.href=URL.createObjectURL(new Blob([exportText],{type:'text/csv;charset=utf-8'}));
  link.download='ebay-offers-us.csv';
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
  track('csv');
};
get('spreadsheet').onclick=async()=>{
  refresh();
  if(!sheetData)return;
  const before=sheetData,button=get('spreadsheet'),message=get('file-status');
  button.disabled=true;
  message.textContent='Preparing workbook…';
  try{
    const [{workbook},response]=await Promise.all([import('./seller-sheet.mjs'),fetch('/ebay-profit-calculator.xlsx')]);
    if(!response.ok)throw Error('Workbook unavailable');
    const bytes=workbook(new Uint8Array(await response.arrayBuffer()),before);
    if(before!==sheetData){
      message.textContent='Your offers changed. Choose Save in Excel again.';
      return;
    }
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    link.download='ebay-offers-us.xlsx';
    document.body.append(link);link.click();link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    track('xlsx');
    message.textContent='Workbook prepared. Each offer has its own row.';
  }catch{
    message.textContent='Couldn’t prepare Excel. Try the CSV or download the example below.';
  }finally{button.disabled=false}
};
get('sheet-example').onclick=()=>track('sheet_example');
reset(location.hash==='#compare');
calc.hidden=false;
get('see-comparison').hidden=false;
get('see-comparison').onclick=event=>{
  event.preventDefault();
  if(reset(true)){
    history.replaceState(history.state,'','#compare');
    offers.querySelector('input').focus({preventScroll:true});
    calc.scrollIntoView();
  }
};
