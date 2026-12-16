import {draftLogo,fileLimit} from './billing-logo.mjs';
import {invoice, limit} from './invoice.mjs';

// Treat local files as untrusted. Never use supplied totals or payment instructions.
const fail = () => { throw new Error('Choose a valid Software Joe estimate file.'); };
function clean(value, length, multiline = false) {
  if (typeof value !== 'string' || value.length > length ||
      /[\u0000-\u0009\u000b-\u001f\u007f\u202a-\u202e\u2066-\u2069]/u.test(value) ||
      (!multiline && value.includes('\n'))) fail();
  return value;
}

export function readEstimate(text) {
  if (typeof text !== 'string' || text.length > fileLimit) fail();
  const data = JSON.parse(text);
  if (data?.format !== 'softwarejoe-estimate-1' || !Array.isArray(data.rows) ||
      !data.rows.length || data.rows.length > limit) fail();
  const {issued, expires} = data;
  for (const date of (expires === '' ? [issued] : [issued, expires])) {
    if (typeof date !== 'string' || !/^[1-9]\d{3}-\d\d-\d\d$/.test(date) ||
        !Number.isFinite(Date.parse(date)) || new Date(date).toISOString().slice(0,10) !== date) fail();
  }
  if (expires && expires < issued) fail();
  const rows = data.rows.map(row => {
    if (!Array.isArray(row) || row.length !== 4) fail();
    const [name, qty, rate, kind] = row;
    if (!clean(name,180).trim() || !['charge','credit'].includes(kind)) fail();
    return [name,clean(qty,20),clean(rate,20),kind];
  });
  const tax = clean(data.tax,20);
  const result = invoice(rows.map(([,qty,rate,kind]) => [kind,qty,rate]), tax);
  if (result.errors.length || !rows.some(row=>row[3]==='charge')) fail();
  const sender = clean(data.sender,350,true);
  const customer = clean(data.customer,350,true);
  const number = clean(data.number,40);
  if (![sender,customer,number].every(value=>value.trim())) fail();
  return {...draftLogo(data,new TextEncoder().encode(text).length),format:data.format,sender,customer,number,issued,expires,rows,tax,notes:clean(data.notes,650,true)};
}
