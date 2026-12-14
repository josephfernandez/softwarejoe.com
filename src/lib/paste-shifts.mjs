import {timesheet,shift} from './time.mjs';

function parseClock(text){
  const match=/^(\d{1,2}):([0-5]\d)(?::00)?\s*(am|pm)?$/i.exec(text);
  if(!match)return null;
  let h=Number(match[1]);
  if(match[3]){
    if(h<1||h>12)return null;
    h=h%12+(match[3].toLowerCase()==='pm'?12:0);
  }else if(h>23)return null;
  return String(h).padStart(2,'0')+':'+match[2];
}

// Short notes are intentionally constrained. Do not guess an unmarked hour
// or an omitted AM/PM. Day assignment still comes from the card's dates.
function noteTime(token){
  if(/^noon$/i.test(token))return '12:00';
  if(/^midnight$/i.test(token))return '00:00';
  const t=token.replace(/^(\d{1,2})\s*(am|pm)$/i,'$1:00$2');
  return parseClock(t);
}
function readRange(line){
  const parts=line.trim().split(/[;,\t]/);
  if(parts.length>2)return null;
  const range=parts[0].trim().split(/[-–—]|\bto\b/i);
  if(range.length!==2)return null;
  const [a,b]=range.map(t=>t.trim());
  const rest=parts.length===2?/^(\d{1,4})(?:\s*(?:min|mins|minutes?)(?:\s+break)?)?$/i.exec(parts[1].trim()):null;
  if(parts.length===2&&!rest)return null;
  const mode=t=>/^(?:noon|midnight)$/i.test(t)?'word':/[ap]m$/i.test(t)?'12':'24';
  if(mode(a)!==mode(b)&&![mode(a),mode(b)].includes('word'))return null;
  const start=noteTime(a),end=noteTime(b);
  return start&&end?[start,end,rest?.[1]||'']:null;
}

function printValues([start,end,rest,out,back]){
  return (out||back?[start,out,back,end]:[start,end]).concat(rest?[rest]:[]).join(', ');
}

// Return an editable preview, leaving original text and existing card rows alone.
export function rewriteShift(text,line,values){
  const lines=text.replace(/\r\n?/g,'\n').split('\n');
  lines[line]=printValues(values);
  return lines.join('\n');
}

function overlapReview(rows,days,index,additions,offset){
  const prev=days[index-1],day=days[index];
  if(!prev?.overnight||!(day.start<prev.end))return null;
  const minutes=Math.min(prev.end,day.end+(day.overnight?1440:0))-day.start;
  const edits=[];
  // A new time must shorten the shift and leave lunch and break punches valid.
  for(const [i,field,replacement] of [[index,0,rows[index-1][1]],[index-1,1,rows[index][0]]]){
    if(!additions.some(item=>item.i===i))continue;
    const values=rows[i].slice();
    values[field]=replacement;
    const adjusted=shift(...values);
    if(adjusted.error||adjusted.minutes>=days[i].minutes)continue;
    edits.push({i,line:i-offset,field,values});
  }
  return {index,minutes,start:rows[index][0],end:day.overnight||day.end>=prev.end?rows[index-1][1]:rows[index][1],edits};
}

// A spreadsheet selection starts on the selected day. Preserve empty
// rows, including leading ones. Never overwrite a partial or completed shift.
export function planPaste(text,current,offset=0){
  if(text.length>4096)return {error:'Copy just the time columns for up to 14 days.'};
  const lines=text.replace(/\r\n?/g,'\n').split('\n');
  if(lines.at(-1)==='')lines.pop();
  if(!Number.isInteger(offset)||offset<0||offset>=current.length)return {error:'Select a day on this card.'};
  if(lines.length+offset>current.length)return {error:lines.length+offset<=14&&current.length===7?
    'Choose 2 weeks above to fit these rows.':'Too many days. Copy each week separately and skip any total rows.'};
  const additions=[];
  const rows=current.slice();
  for(const [index,line] of lines.entries()){
    const i=offset+index;
    const error=message=>({error:'Row '+(index+1)+' · '+message});
    const cells=readRange(line)||line.split(line.includes('\t')?'\t':',').map(s=>s.trim());
    if(cells.every(s=>!s)||/^off$/i.test(line.trim()))continue;
    if(cells.length<2||cells.length>5)return error('Try 9 AM to 5 PM, 30 min or 09:00, 17:00, 30. Include AM or PM on both 12-hour times.');
    const lunch=cells.length>=4;
    const [start,out,back,end,rest='']=lunch?cells:[cells[0],'','',cells[1],cells[2]];
    const raw=[start,end,out,back];
    const times=raw.map(parseClock);
    const marked=raw.filter(t=>/m$/i.test(t)).length;
    if(!times[0]||!times[1]||(out&&!times[2])||(back&&!times[3])||(marked&&marked!==raw.filter(Boolean).length)){
      return error('Use times like 08:15 and 16:45, or include AM or PM on each time. Leave out headers and dates.');
    }
    if(current[i].some(Boolean))return error('That day already has an entry. Leave the pasted row blank to keep it.');
    const values=[times[0],times[1],rest,times[2]||'',times[3]||''];
    rows[i]=values;
    additions.push({i,values});
  }
  if(!additions.length)return {error:'Include at least one shift.'};
  const sheet=timesheet(rows,'','','1');
  const problem=sheet.days.findIndex(d=>d.error);
  if(problem!==-1){
    const conflict=overlapReview(rows,sheet.days,problem,additions,offset);
    return {error:'Day '+(problem+1)+' · '+sheet.days[problem].error,conflict};
  }
  const missing=additions.filter(({values:v})=>!v[2]&&!v[3]).map(({i,values})=>({i,line:i-offset,values}));
  return {additions,missing,days:sheet.days,minutes:additions.reduce((n,{i})=>n+sheet.days[i].minutes,0)};
}
