import {readTime} from './time.mjs';
import {validStart} from './time-card-file.mjs';

export const draftKey='softwarejoe.timecard.draft.v1';

// A draft can have missing punches, unlike an export. Recalculate on open.
// Only the start date, active rows and their break fields may be stored.
export function encodeDraft(start,rows){
  if(typeof start!=='string'||!validStart(start)||!Array.isArray(rows)||![7,14].includes(rows.length))return null;
  const width=rows[0]?.length;
  if(width!==3&&width!==5)return null;
  let hasEntry=false;
  const shifts=[];
  for(const row of rows){
    if(!Array.isArray(row)||row.length!==width)return null;
    const fields=[];
    for(let i=0;i<width;i++){
      const s=row[i];
      if(typeof s!=='string')return null;
      if(s!==''){
        if(i===2?!/^\d{1,4}$/.test(s)||+s>1439:!Number.isFinite(readTime(s)))return null;
        hasEntry=true;
      }
      fields.push(s);
    }
    shifts.push(fields);
  }
  return hasEntry?JSON.stringify({start,rows:shifts}):null;
}

export function decodeDraft(text){
  if(typeof text!=='string'||text.length>2048)return null;
  try{
    const data=JSON.parse(text);
    if(encodeDraft(data.start,data.rows)!==text)return null;
    return data;
  }catch{return null}
}
