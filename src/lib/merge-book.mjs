import {unzipSync,zipSync,strFromU8,strToU8} from 'fflate';

const ns='http://schemas.openxmlformats.org/spreadsheetml/2006/main';
const rel='http://schemas.openxmlformats.org/officeDocument/2006/relationships';
const xmlRel='http://schemas.openxmlformats.org/package/2006/relationships';
const invalid='Choose an unprotected .xlsx workbook with plain values.';
const limit='Use smaller lists. Each sheet can have 2,000 data rows and 30 columns.';
const plain='Paste values into a new sheet first. Use text for dates and percentages and remove merged cells.';
const ensure=(ok,message=invalid)=>{if(!ok) throw Error(message)};
const nodes=(root,tag)=>Array.from(root.getElementsByTagNameNS('*',tag));
const first=(root,tag)=>root.getElementsByTagNameNS('*',tag)[0];
const letters=i=>i<26?String.fromCharCode(65+i):'A'+letters(i-26);
const decode=s=>s.replace(/_x([\da-f]{4})_/gi,(_,h)=>String.fromCharCode(parseInt(h,16)));
const readString=node=>{
  ensure(node);
  return nodes(node,'t').filter(t=>t.parentNode.localName!=='rPh').map(t=>decode(t.textContent)).join('');
};

function loadArchive(bytes) {
  let total=0, count=0;
  try {
    return unzipSync(bytes,{filter:entry=>{
      ensure(++count<=500 && (total+=entry.originalSize)<=12000000);
      return /^xl\/(worksheets\/[\w.-]+\.xml|workbook\.xml|_rels\/workbook\.xml\.rels|styles\.xml|sharedStrings\.xml)$/.test(entry.name);
    }});
  } catch { throw Error(invalid+' Limit the expanded workbook to 12 MB and 500 parts.'); }
}

export function openBook(bytes) {
  const parts=loadArchive(bytes);
  function xml(path) {
    ensure(Object.hasOwn(parts,path));
    const text=strFromU8(parts[path]);
    ensure(!/<!DOCTYPE|<!ENTITY/i.test(text));
    const doc=new DOMParser().parseFromString(text,'application/xml');
    ensure(!first(doc,'parsererror'));
    return doc;
  }
  const links=new Map(nodes(xml('xl/_rels/workbook.xml.rels'),'Relationship')
    .filter(r=>r.getAttribute('Type')?.endsWith('/worksheet') && !r.hasAttribute('TargetMode'))
    .map(r=>[r.getAttribute('Id'),r.getAttribute('Target')]));
  const sheets=nodes(xml('xl/workbook.xml'),'sheet').map(sheet=>{
    const target=links.get(sheet.getAttributeNS(rel,'id'));
    return target && {name:sheet.getAttribute('name'),path:target.startsWith('/')?target.slice(1):'xl/'+target};
  }).filter(Boolean);
  ensure(sheets.length);
  const strings=parts['xl/sharedStrings.xml']?nodes(xml('xl/sharedStrings.xml'),'si').map(readString):[];
  const styles=parts['xl/styles.xml']?xml('xl/styles.xml'):null;
  const formats=styles?new Map(nodes(styles,'numFmt').map(e=>[+e.getAttribute('numFmtId'),e.getAttribute('formatCode')])):new Map();
  const xfs=styles && first(styles,'cellXfs');
  const ids=xfs?nodes(xfs,'xf').map(e=>+e.getAttribute('numFmtId')):[0];
  function value(cell){
    ensure(!first(cell,'f'),'This sheet has formulas. Copy and paste as values into a new sheet, then try again.');
    const type=cell.getAttribute('t') || 'n';
    if(type==='inlineStr') return readString(cell);
    const raw=first(cell,'v')?.textContent;
    if(raw==null || raw==='')return '';
    if(type==='s') { ensure(Object.hasOwn(strings,raw)); return strings[raw]; }
    if(type==='str') return decode(raw);
    if(type==='b') {ensure(raw==='1'||raw==='0');return raw==='1';}
    ensure(type==='n' && Number.isFinite(+raw),plain);
    const id=ids[+(cell.getAttribute('s')||0)];
    const format=formats.get(id);
    ensure(id!==undefined && (id<=8 || [11,12,13,37,38,39,40,41,42,43,44,48,49].includes(id)
      || (format && !/[ymdhs%]/i.test(format))),plain);
    ensure(Math.abs(+raw)<1e15,'Save long IDs as text before merging.');
    if(/^0{2,30}$/.test(format) && /^\d+$/.test(raw))return raw.padStart(format.length,'0');
    return +raw;
  }
  function read(index){
    const sheet=xml(sheets[index].path);
    ensure(!first(sheet,'mergeCell'),plain);
    const rows=[],numbers=[];
    let header,chars=0;
    for(const row of nodes(sheet,'row')){
      const number=+row.getAttribute('r');
      const data=[];
      for(const cell of nodes(row,'c')){
        const v=value(cell);
        if(v==='') continue;
        const match=/^([A-Z]+)(\d+)$/.exec(cell.getAttribute('r'));
        ensure(match && +match[2]===number);
        const column=Array.from(match[1]).reduce((n,c)=>26*n+c.charCodeAt(0)-64,0)-1;
        ensure(column<30 && (chars+=String(v).length)<=600000,limit+' Keep text below 600,000 characters.');
        ensure(data[column]===undefined);
        data[column]=v;
      }
      if(!data.length)continue;
      if(!header){
        ensure(number===1,'Put your column names in row 1.');
        header=Array.from(data,v=>v??'');
      }else{
        ensure(number>(numbers.at(-1)??1));
        ensure(data.length<=header.length,'Name every column in row 1.');
        ensure(rows.length<2000,limit);
        rows.push(data);
        numbers.push(number);
      }
    }
    ensure(rows.length,'Choose a sheet with column names in row 1 and at least one data row.');
    return {header,rows,numbers};
  }
  return {sheets,read};
}

function escaped(value){
  return value.replace(/_(?=x[\da-f]{4}_)/gi,'_x005F_').replace(/&/g,'&amp;').replace(/</g,'&lt;')
    .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/\r/g,'&#13;')
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,c=>'_x'+c.charCodeAt(0).toString(16).padStart(4,'0')+'_');
}

// Emit strings as inline text, including anything beginning with =, +, - or @.
export function workbook(tables) {
  const files={};
  const write=(path,xml)=>{files[path]=strToU8('<?xml version="1.0" encoding="UTF-8"?>'+xml)};
  const prefix='application/vnd.openxmlformats-officedocument.spreadsheetml.';
  let types='<Override PartName="/xl/workbook.xml" ContentType="'+prefix+'sheet.main+xml"/>';
  let links='', sheets='';
  Object.entries(tables).forEach(([name,rows],idx)=>{
    const n=idx+1,path='worksheets/sheet'+n+'.xml';
    types+='<Override PartName="/xl/'+path+'" ContentType="'+prefix+'worksheet+xml"/>';
    links+='<Relationship Id="rId'+n+'" Type="'+rel+'/worksheet" Target="'+path+'"/>';
    sheets+='<sheet name="'+escaped(name)+'" sheetId="'+n+'" r:id="rId'+n+'"/>';
    const cols=rows[0].map((_,i)=>{
      const width=Math.min(45,Math.max(14,...rows.map(row=>String(row[i]).length+3)));
      return '<col min="'+(i+1)+'" max="'+(i+1)+'" width="'+width+'" customWidth="1"/>';
    }).join('');
    const body=rows.map((row,i)=>'<row r="'+(i+1)+'">'+row.map((v,j)=>{
      const cell='<c r="'+letters(j)+(i+1)+'"';
      if(typeof v==='number')return cell+'><v>'+v+'</v></c>';
      if(typeof v==='boolean')return cell+' t="b"><v>'+Number(v)+'</v></c>';
      return cell+' t="inlineStr"><is><t xml:space="preserve">'+escaped(v)+'</t></is></c>';
    }).join('')+'</row>').join('');
    write('xl/'+path,'<worksheet xmlns="'+ns+'"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" state="frozen"/></sheetView></sheetViews><cols>'+cols+'</cols><sheetData>'+body+'</sheetData><autoFilter ref="A1:'+letters(rows[0].length-1)+rows.length+'"/></worksheet>');
  });
  write('[Content_Types].xml','<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>'+types+'</Types>');
  write('_rels/.rels','<Relationships xmlns="'+xmlRel+'"><Relationship Id="rId1" Type="'+rel+'/officeDocument" Target="xl/workbook.xml"/></Relationships>');
  write('xl/workbook.xml','<workbook xmlns="'+ns+'" xmlns:r="'+rel+'"><sheets>'+sheets+'</sheets></workbook>');
  write('xl/_rels/workbook.xml.rels','<Relationships xmlns="'+xmlRel+'">'+links+'</Relationships>');
  return zipSync(files,{level:4});
}
