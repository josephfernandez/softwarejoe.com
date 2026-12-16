import {limit} from './invoice.mjs';
import {invoiceDate,terms} from './invoice-dates.mjs';
import {draftLogo,fileLimit} from './billing-logo.mjs';

export const draftFormat='softwarejoe-invoice-1';
const fields=['format','number','sender','customer','issued','due','term','reference','notes','tax','paid','rows','logo'];
const fail=()=>{throw new Error('Check the editable invoice file.');};

function text(value,max,multiple=false){
  if(typeof value!=='string'||value.length>max||
    /[\u0000-\u0008\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(value)||
    (!multiple&&/[\t\n]/.test(value)))fail();
  return value;
}
function date(value){
  if(value==='')return '';
  if(typeof value!=='string'||!/^\d{4}-\d\d-\d\d$/.test(value)||value.startsWith('0000')||
    !Number.isFinite(Date.parse(value))||new Date(value).toISOString().slice(0,10)!==value)fail();
  return value;
}

// A draft can have empty or unfinished prices. Restore the inputs only.
// The normal editor recalculates amounts and requires a valid invoice to print.
export function readInvoice(raw){
  if(typeof raw!=='string'||raw.length>fileLimit)fail();
  const bytes=new TextEncoder().encode(raw).length;
  if(bytes>fileLimit)fail();
  const data=JSON.parse(raw);
  if(data?.format!==draftFormat||Object.keys(data).some(key=>!fields.includes(key))||
    !Array.isArray(data.rows)||data.rows.length<1||data.rows.length>limit)fail();
  const {term}=data, issued=date(data.issued), due=date(data.due);
  if(typeof term!=='string'||(term!==''&&(!terms.map(String).includes(term)||
    (invoiceDate(issued,term)||'')!==due)))fail();
  const rows=data.rows.map(row=>{
    if(!Array.isArray(row)||row.length!==4||!['charge','addition','credit','pending'].includes(row[3]))fail();
    return [text(row[0],180),text(row[1],20),text(row[2],20),row[3]];
  });
  return {...draftLogo(data,bytes),format:draftFormat,number:text(data.number,40),sender:text(data.sender,350,true),
    customer:text(data.customer,350,true),issued,due,term,reference:text(data.reference,40),
    notes:text(data.notes,650,true),tax:text(data.tax,20),paid:text(data.paid,20),rows};
}

// Keep the logo, two parties and payment terms. A new bill
// needs its own number, work, tax, adjustments and payment instructions.
export function nextInvoice({sender,customer,term,logo},today){
  return {...(logo?{logo}:{}),format:draftFormat,number:'',sender,customer,issued:today,
    due:term?invoiceDate(today,term)||'':'',term,reference:'',notes:'',tax:'',paid:'',
    rows:[['','1','','charge']]};
}
