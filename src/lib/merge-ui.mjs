import {align,groupRows,outcome,report,sample} from './merge-lists.mjs';
import {openBook,workbook} from './merge-book.mjs';

const el=id=>document.getElementById(id);
const write=(id,text)=>{el(id).textContent=text};
const show=(id,visible)=>{el(id).hidden=!visible};
const node=(tag,text,cls='')=>{
  const item=document.createElement(tag);
  item.textContent=text;
  item.className=cls;
  return item;
};
let pending=null, books=[], table, groups, changes, page, generation=0;
function record(event){
  window.gtag?.('event','merge_'+event+'_'+(books.length?'files':'example'));
}
function issue(error){
  show('work',false);
  write('issue',error.message);
  show('issue',true);
}

function preview(){
  const preview=el('preview');
  preview.replaceChildren();
  const merged=groups.filter(g=>outcome(g)>=0);
  const rows=merged.slice(0,20).map(g=>g.items[outcome(g)].values);
  el('peek').querySelector('summary').textContent='Preview merged rows'+(merged.length>20?' (first 20)':'');
  if(!el('peek').open)return;
  [table.header,...rows].forEach((row,i)=>{
    const tr=preview.insertRow();
    row.forEach(value=>tr.append(node(i?'td':'th',value)));
  });
}
function paint(){
  const stack=el('key').value==='-1';
  const example=!books.length;
  const held=groups.filter(g=>outcome(g)<0);
  const count=held.reduce((n,g)=>n+g.items.length,0);
  const blocked=held.filter(g=>g.blocked).reduce((n,g)=>n+g.items.length,0);
  write('mode',example?'Example · Doughnut prices':'Your files · '+table.rows.length+' rows');
  write('counts',(groups.length-held.length)+' merged · '+count+' rows for review');
  write('details','Log keeps all '+table.rows.length+' original rows.');
  write('export',example?'Download example':'Download Excel');
  const demo=example&&!stack&&changes.length===1;
  const choice=demo?outcome(changes[0]):-1;
  show('share-example',demo&&choice>=0);
  show('manual-example',false);
  write('share-note','');
  const note=stack?'Every data row stays in the list, including duplicates.':
    blocked ? blocked+' rows have a missing or repeated ID. See Review in the download.':
    demo?priceNote(changes[0],choice):
    example?'Match by SKU to compare the two prices for glazed doughnuts.':
    changes.length?'':'No conflicting rows. Identical pairs count once.';
  write('explain',note);
  show('explain',!!note);
  show('comparison',!!changes.length);
  preview();
  if(!changes.length)return;
  const group=changes[page];
  const key=Number(el('key').value);
  write('identifier',table.header[key]+' · '+group.id);
  show('steps',changes.length>1);
  write('position',(page+1)+' of '+changes.length);
  const values=el('values');
  values.replaceChildren();
  function pair(parts,cls=''){
    const box=node('div','','pair '+cls);
    parts.forEach(v=>box.append(node('span',v)));
    values.append(box);
  }
  pair(group.items.map((item,i)=>(example?'':(i?'Second':'First')+' · ')+item.name+' · Row '+item.number),'source');
  table.header.forEach((name,i)=>{
    if(i===key && !group.changed[i])return;
    values.append(node('div',name,'field'));
    const vals=group.items.map(row=>row.values[i]);
    pair(vals.map((value,j)=>{
      if(value==='')return '(empty)';
      if(example && name==='Price per box')return '$'+value;
      if(group.changed[i] && String(value).trim()===String(vals[1-j]).trim())
        return typeof value==='string'?JSON.stringify(value)+' (text)':String(value)+' ('+typeof value+')';
      return String(value);
    }),group.changed[i]?'change':'');
  });
  const winner=outcome(group);
  for(const [i,id] of ['first','second'].entries())el(id).setAttribute('aria-pressed',String(winner===i));
  write('decision',winner<0?'Both rows stay in Review until you choose.':(winner?'Second':'First')+' row kept. Both stay in Log.');
  show('undo',winner>=0);
}

function priceNote(group,choice){
  const column=table.header.indexOf('Price per box');
  const [first,second]=group.items.map(row=>row.values[column]*100);
  const usd=n=>'$'+n.toLocaleString('en-US');
  const gap=usd(Math.abs(second-first));
  if(choice<0)return 'For 100 boxes, that’s '+usd(first)+' or '+usd(second)+'. A '+gap+' difference.';
  const total=choice===0?first:second;
  return '100 boxes at your chosen price cost '+usd(total)+'. That’s '+gap+(total===Math.min(first,second)?' less.':' more.');
}

// Copy only the public demonstration. No source names, decisions or incoming
// query parameters go into the link, even if the visitor loads a file later.
const sampleURL='https://softwarejoe.com/merge-excel-files/?via=example#comparison';
el('copy-example').onclick=async()=>{
  if(books.length||pending||el('share-example').hidden)return;
  const current=generation;
  try{
    await navigator.clipboard.writeText(sampleURL);
    if(current!==generation||el('share-example').hidden)return;
    write('share-note','Example copied without your choice.');
    record('shared');
  }catch{
    if(current!==generation||el('share-example').hidden)return;
    show('manual-example',true);
    const field=el('manual-example').querySelector('input');
    field.value=sampleURL;
    field.select();
  }
};

function regroup(){
  page=0;
  groups=groupRows(table,Number(el('key').value));
  changes=groups.filter(g=>g.changed);
  paint();
}
function load(){
  show('issue',false);
  try{
    const lists=books.length?books.map(({book,file},i)=>{
      const index=Number(el('sheet'+i).value);
      return {...book.read(index),name:file+' / '+book.sheets[index].name};
    }):sample;
    table=align(lists);
    const key=el('key');
    key.replaceChildren(new Option('Stack all rows','-1'));
    table.header.forEach((name,i)=>key.add(new Option('Match by '+name,String(i))));
    const id=table.header.findIndex(h=>/^(sku|id|item id|product id|supplier id|order id)$/i.test(h));
    key.value=String(id);
    regroup();
    show('work',true);
    if(books.length)record('loaded');
  }catch(error){issue(error)}
}
function clear(){
  generation++;
  show('share-example',false);
  show('manual-example',false);
  write('share-note','');
  pending=null;
  write('choose','Choose two files');
  show('pending',false);
  write('pending','');
  write('issue','');
  books=[];
  table=groups=changes=null;
  el('peek').open=false;
  el('preview').replaceChildren();
  el('values').replaceChildren();
  el('key').replaceChildren();
  write('identifier','');
  for(let i=0;i<2;i++){
    write('file'+i,'');
    el('sheet'+i).replaceChildren();
  }
  show('inputs',false);
  show('issue',false);
  show('work',false);
}
el('reset').onclick=()=>{
  clear();
  write('reset','Reset example');
  load();
};
el('choose').onclick=()=>el('pick').click();
el('pick').onchange=async e=>{
  let files=Array.from(e.target.files);
  e.target.value='';
  if(!files.length)return;
  if(pending && files.length===1)files.unshift(pending);
  clear();
  const current=generation;
  write('reset','Load example');
  try{
    if(files.length>2)throw Error('Choose two files at a time.');
    if(files.some(f=>!f.name.toLowerCase().endsWith('.xlsx') || f.size>5000000))
      throw Error('Choose two .xlsx files up to 5 MB each.');
    if(files.length===1){
      pending=files[0];
      write('pending','First file · '+pending.name);
      show('pending',true);
      write('choose','Choose second file');
      return;
    }
    const data=await Promise.all(files.map(f=>f.arrayBuffer()));
    if(current!==generation)return;
    books=data.map((bytes,i)=>({book:openBook(new Uint8Array(bytes)),file:files[i].name}));
    books.forEach(({book,file},i)=>{
      write('file'+i,file);
      for(const [index,sheet] of book.sheets.entries())
        el('sheet'+i).add(new Option(sheet.name,String(index)));
    });
    show('inputs',true);
    load();
  }catch(error){if(current===generation)issue(error)}
};
el('sheet0').onchange=el('sheet1').onchange=load;
el('key').onchange=regroup;
el('peek').ontoggle=()=>{if(groups)preview()};
for(const [id,step] of [['next',1],['prev',-1]]){
  el(id).onclick=()=>{
    page=(page+step+changes.length)%changes.length;
    paint();
  };
}
for(const [id,index] of [['first',0],['second',1],['undo',-1]]){
  el(id).onclick=()=>{
    changes[page].choice=index;
    paint();
    if(index<0)el('first').focus();
    record(index<0?'undo':'decision');
  };
}
el('export').onclick=()=>{
  const bytes=workbook(report(table,groups));
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}));
  a.download=books.length?'merged.xlsx':'doughnut-example.xlsx';
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);
  record('export');
};
show('merger',true);
load();
if(location.hash==='#comparison'){
  el('comparison').scrollIntoView({block:'start',behavior:'instant'});
  if(new URLSearchParams(location.search).get('via')==='example')record('opened');
}
