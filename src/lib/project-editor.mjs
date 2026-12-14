import {limit,example,blank,cents,plan,record} from './project-budget.mjs';

const get=id=>document.getElementById(id);
const items=get('items'), choice=get('item-choice'), title=get('project');
const receipt=get('receipt'), amount=get('amount'), save=get('export');
const summary=document.querySelectorAll('#planner .totals strong');
const balance=document.querySelector('#planner .totals span');
const money=n=>(n/100).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:n%100?2:0});
const sent=new Set();
function track(name){
  if(sent.has(name))return;
  sent.add(name);
  window.gtag?.('event',name);
}
let dirty=false,busy=false;
const fields=row=>Array.from(row.querySelectorAll('input'));
const read=()=>Array.from(items.children,row=>fields(row).map(input=>input.value));
function append(values){
  const row=get('entry').content.firstElementChild.cloneNode(true);
  fields(row).forEach((input,i)=>input.value=values[i]);
  items.append(row);
  return row;
}
function refresh(edited=true){
  if(edited)dirty=true;
  receipt.textContent=get('feedback').textContent='';
  const rows=read(), selected=choice.value;
  choice.replaceChildren();
  get('add').disabled=rows.length>=limit;
  let invalid=false;
  Array.from(items.children).forEach((row,i)=>{
    row.querySelector('button').setAttribute('aria-label','Remove item '+(i+1));
    fields(row).forEach((input,j)=>{
      input.setAttribute('aria-label',input.previousElementSibling.textContent+', item '+(i+1));
      const bad=j>0&&cents(input.value)===null;
      input.setAttribute('aria-invalid',String(bad));
      if(bad)invalid=true;
    });
    row.querySelector('b').textContent='—';
  });
  save.disabled=busy||invalid;
  get('problem').textContent=invalid?'Use amounts from $0 to $9,999,999.99 with up to two decimal places.':'';
  if(invalid){
    summary.forEach(node=>node.textContent='—');
    balance.textContent='Budget left';
  }else{
    const result=plan(rows);
    const [budget,,,,forecast,left]=result.totals;
    summary[0].textContent=money(budget);
    summary[1].textContent=money(forecast);
    summary[2].textContent=money(Math.abs(left));
    balance.textContent=left<0?'Over budget':'Budget left';
    result.items.forEach(({name,values},i)=>{
      items.children[i].querySelector('b').textContent=money(values[4]);
      if(values[2])choice.add(new Option((i+1)+'. '+(name.trim()||'Item')+' · '+money(values[2])+' owed',String(i)));
    });
    if(edited&&rows.some(row=>row.slice(1).some(value=>cents(value)>0)))track('project_budget_used');
  }
  if(!choice.length)choice.add(new Option(invalid?'Check amounts first':'No unpaid bills',''));
  if(selected)choice.value=selected;
  if(choice.selectedIndex<0)choice.selectedIndex=0;
  get('transfer').disabled=amount.disabled=choice.disabled=choice.value==='';
  if(choice.value!==selected)amount.value='';
}
function reset(rows,name){
  if(dirty&&!confirm('Replace your edits? Download a copy first if you need to keep them.'))return;
  title.value=name;
  items.replaceChildren();
  rows.forEach(append);
  dirty=false;
  amount.value='';
  choice.replaceChildren();
  refresh(false);
}
get('reset-plan').onclick=()=>{reset([blank()],'');title.focus()};
get('example').onclick=()=>reset(example,'Website launch');
get('add').onclick=()=>{
  const row=append(blank());
  refresh();
  row.querySelector('input').focus();
};
items.oninput=()=>refresh();
title.oninput=()=>{dirty=true;get('feedback').textContent=''};
items.onclick=event=>{
  const row=event.target.closest('.remove')?.parentElement;
  if(!row)return;
  if(fields(row).some(input=>input.value)&&!confirm('Remove this item and its amounts?'))return;
  row.remove();
  if(!items.children.length)append(blank());
  choice.replaceChildren();
  amount.value='';
  refresh();
  get('add').focus();
};
choice.onchange=()=>{amount.value=receipt.textContent=''};
amount.oninput=()=>receipt.textContent='';
get('transfer').onclick=()=>{
  const i=Number(choice.value);
  try{
    const updated=record(read()[i],amount.value);
    const paid=money(cents(amount.value));
    fields(items.children[i]).forEach((input,j)=>input.value=updated[j]);
    amount.value='';
    refresh();
    receipt.textContent=paid+' recorded for item '+(i+1)+'. Still owed on this item is '+money(cents(updated[3]))+'. Your forecast stayed the same.';
    track('project_payment_recorded');
  }catch(error){receipt.textContent=error.message}
};
save.onclick=async()=>{
  busy=save.disabled=true;
  get('feedback').textContent='Preparing your Excel file…';
  try{
    const [{workbook},response]=await Promise.all([import('./project-sheet.mjs'),fetch('/project-budget.xlsx')]);
    if(!response.ok)throw Error();
    const template=new Uint8Array(await response.arrayBuffer());
    const data=workbook(template,read(),title.value);
    const link=document.createElement('a');
    link.href=URL.createObjectURL(new Blob([data],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
    link.download='my-project-budget.xlsx';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(()=>URL.revokeObjectURL(link.href),30000);
    get('feedback').textContent='Download requested. Check your downloads for my-project-budget.xlsx.';
    track('project_excel_requested');
  }catch{
    get('feedback').textContent='Couldn’t create your file. Check your amounts and connection, then try again. Your edits are still here.';
  }finally{
    busy=false;
    save.disabled=!!items.querySelector('[aria-invalid=true]');
  }
};
for(const type of ['blank','sample']){
  document.querySelector('[data-cta=plan_'+type+']').addEventListener('click',()=>track('project_'+type+'_requested'));
}
reset(example,'Website launch');
document.querySelector('#planner .editor').hidden=false;
get('try').hidden=false;
get('try').querySelector('a').onclick=()=>{get('payment').open=true};
