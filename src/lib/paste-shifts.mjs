import {timesheet,shift} from './time.mjs';

function parseClock(text,atEnd=false){
  // A compact schedule needs all four digits. Only the end column may use 2400.
  if(text==='2400'&&atEnd)return '00:00';
  if(/^\d{4}$/.test(text))text=text.slice(0,2)+':'+text.slice(2);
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
function noteTime(token,atEnd=false){
  if(/^noon$/i.test(token))return '12:00';
  if(/^midnight$/i.test(token))return '00:00';
  const t=token.replace(/^(\d{1,2})\s*(am|pm)$/i,'$1:00$2');
  return parseClock(t,atEnd);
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
  const start=noteTime(a),end=noteTime(b,true);
  return start&&end?[start,end,rest?.[1]||'']:null;
}

// Read the first column only. A weekday from our workbook must agree
// with the date on this card. Numeric slash dates always need a choice.
const workbook=/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat),\s*([a-z]{3})\s+(\d{1,2})$/i;
const slash=/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/;
const iso=/^\d{4}-\d\d-\d\d$/;
function splitRow(line){
  const sep=line.includes('\t')?'\t':',';
  const parts=line.split(sep);
  const token=parts[0].trim();
  const kind=iso.test(token)?'iso':slash.test(token)?'slash':workbook.test(token)?'workbook':'';
  return {kind,token,body:kind?parts.slice(1).join(sep):line,sep};
}

function matchDay({token,kind},dates,order){
  if(kind==='workbook'){
    const [,weekday,month,day]=token.toLowerCase().match(workbook);
    return dates.findIndex(date=>{
      const d=new Date(date+'T00:00:00Z');
      return d.getUTCDate()===Number(day)&&
        'jan feb mar apr may jun jul aug sep oct nov dec'.split(' ')[d.getUTCMonth()]===month&&
        'sun mon tue wed thu fri sat'.split(' ')[d.getUTCDay()]===weekday;
    });
  }
  if(kind==='iso')return dates.indexOf(token);
  const [,a,b,year]=token.match(slash);
  const [month,day]=order==='mdy'?[a,b]:[b,a];
  return dates.indexOf(year+'-'+month.padStart(2,'0')+'-'+day.padStart(2,'0'));
}

function prepareRows(lines,dates,order){
  const input=lines.map(splitRow);
  const header=/^date[\t,]/i.test(lines[0]?.trim()||'');
  const dated=header||input.some(row=>row.kind);
  if(!dated)return {input,dated:false};
  const needsOrder=input.some(row=>row.kind==='slash');
  const fail=error=>({error,dated,needsOrder});
  let expectedLunch;
  if(header){
    const fields=lines[0].split(input[0].sep).map(x=>x.trim().toLowerCase()).join('|');
    expectedLunch=fields.includes('|lunch out|');
    if(!/^date\|(in|start|clock in)\|(?:lunch out\|(?:lunch in|back in)\|)?(out|end|clock out)(?:\|(?:break|break \(min\)|minutes|unpaid minutes|break minutes|other \(min\)))?$/.test(fields)){
      return fail('Check the header order. Try Date, In, Out, Minutes or remove the header.');
    }
  }
  if(needsOrder&&!['mdy','dmy'].includes(order))return fail('Choose the date order used in your spreadsheet.');
  const used=new Set(), repeated=new Set();
  for(const [line,row] of input.entries()){
    if((header&&line===0)||!lines[line].replace(/[,\t\s]/g,'')){
      row.skip=true;
      continue;
    }
    if(!row.kind)return fail('Row '+(line+1)+' · Include the shift date on every row. Use YYYY-MM-DD or a four-digit year with slashes.');
    const i=matchDay(row,dates,order);
    if(i<0)return fail('Row '+(line+1)+' · '+row.token+' does not match a day on this card. Check the date, First day and Period.');
    if(used.has(i))repeated.add(i);
    used.add(i);
    row.day=i;
    if(!lines[line].includes(row.sep))return fail('Row '+(line+1)+' · Include In and Out after the date.');
  }
  return {input,dated,needsOrder,expectedLunch,repeated};
}

function printValues([start,end,rest,out,back],lunch=false){
  return (lunch||out||back?[start,out,back,end]:[start,end]).concat(rest?[rest]:[]).join(', ');
}

// One row has room for one timed gap. Offer a reversible rewrite only
// when the two original shifts and the combined day have identical net time.
function reviewSplit({input,repeated,needsOrder},additions,dates){
  const result={dated:true,needsOrder};
  const pairs=[],output=[];
  for(const i of repeated){
    const entries=additions.filter(a=>a.i===i).map(a=>a.values).sort(([a],[b])=>a.localeCompare(b));
    const fail=message=>({...result,error:dates[i]+' · '+message});
    if(input.filter(r=>r.day===i).length!==2||entries.length!==2)
      return fail('Use two complete shifts for a split day. Remove any extra or empty rows for this date.');
    const [first,second]=entries;
    if(entries.some(row=>row[3]||row[4]))return fail('Use one unpaid gap. Enter other breaks in minutes on each row.');
    const a=shift(...first),b=shift(...second);
    if(a.error||b.error)return fail(a.error||b.error);
    if(a.overnight||a.end>=b.start)return fail('This date appears twice. Check for overlapping or duplicate shifts. A split day needs a gap.');
    if(b.overnight&&b.end>=a.start)return fail('Keep the time from first start to last finish under 24 hours.');
    const values=[first[0],second[1],String(Number(first[2])+Number(second[2])),first[1],second[0]];
    const day=shift(...values);
    if(day.minutes!==a.minutes+b.minutes)return fail('Check the times and unpaid breaks on both rows.');
    pairs.push({i,values,day,blank:!first[2]||!second[2]});
  }
  // Keep other dates, including days off and blank break fields, for rechecking.
  const printed=new Set();
  for(const row of input){
    if(row.skip)continue;
    const pair=pairs.find(p=>p.i===row.day);
    if(!pair)output.push(dates[row.day]+row.sep+row.body);
    else if(!printed.has(pair.i)){
      output.push(dates[row.day]+', '+printValues(pair.values));
      printed.add(pair.i);
    }
  }
  return {...result,split:{pairs,next:output.join('\n')},error:'Check the two shifts on each repeated date.'};
}

// Return an editable preview, leaving original text and existing card rows alone.
export function rewriteShift(text,line,values){
  const lines=text.replace(/\r\n?/g,'\n').split('\n');
  const {kind,token,sep,body}=splitRow(lines[line]);
  const printed=printValues(values,body.split(sep).length>=4);
  lines[line]=kind?token+sep+printed.split(', ').join(sep):printed;
  return lines.join('\n');
}

function overlapReview(rows,days,index,additions){
  const prev=days[index-1],day=days[index];
  if(!prev?.overnight||!(day.start<prev.end))return null;
  const minutes=Math.min(prev.end,day.end+(day.overnight?1440:0))-day.start;
  const edits=[];
  // A new time must shorten the shift and leave lunch and break punches valid.
  for(const [i,field,replacement] of [[index,0,rows[index-1][1]],[index-1,1,rows[index][0]]]){
    const addition=additions.find(item=>item.i===i);
    if(!addition)continue;
    const values=rows[i].slice();
    values[field]=replacement;
    const adjusted=shift(...values);
    if(adjusted.error||adjusted.minutes>=days[i].minutes)continue;
    edits.push({i,line:addition.line,field,values});
  }
  // Put both ranges on the same axis with midnight at zero, before breaks.
  const ranges=[[prev.start-1440,prev.end],[day.start,day.end+(day.overnight?1440:0)]];
  // A shared boundary must not rewrite a row already on the time card
  // or remove the tail of a shift that entirely contains the next one.
  const pair=additions.filter(row=>row.i===index-1||row.i===index);
  const handoff=pair.length===2 && ranges[0][1]<ranges[1][1] && minutes>1 ? pair : null;
  return {index,minutes,ranges,handoff,start:rows[index][0],end:day.overnight||day.end>=prev.end?rows[index-1][1]:rows[index][1],edits};
}

// Accept complete short notes only. Never pull isolated times out of prose.
// Convert them to the same rows as a spreadsheet so the checks stay identical.
const weekdays=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
function noteRows(text,dates){
  if(text.includes('\t'))return null;
  const lines=text.replace(/\r\n?/g,'\n').split('\n');
  const output=[];
  let named=false,relative=false;
  for(const raw of lines){
    if(!raw.trim()){output.push('');continue}
    let line=raw.trim().replace(/^I worked\s+/i,'')
      .replace(/[.?]\s*how many hours (?:did I work|is that|should I (?:enter|log|record))\??$/i,'')
      .replace(/\.\s*(?:my |the )?break(?: field)? is (?:blank|empty|missing)\.?$/i,'')
      .replace(/\.$/,'');
    const parts=line.split(/\s+(?:and|then)\s+/i);
    if(parts.length>2)return null;
    for(const [n,part] of parts.entries()){
      let range=part;
      const day=/^([a-z]+)[:,]?\s+/i.exec(range)?.[1]?.toLowerCase();
      const weekday=weekdays.findIndex(w=>w===day||w.slice(0,3)===day);
      let date='';
      if(weekday!==-1){
        named=true;
        const matches=dates.filter(d=>new Date(d+'T00:00:00Z').getUTCDay()===weekday);
        if(matches.length!==1)return {error:'For a two-week card, use dates like 2026-12-14 instead of weekday names.'};
        date=matches[0]+', ';
        range=range.replace(/^[a-z]+[:,]?\s+/i,'');
      }else{
        relative=true;
        if(n===1){
          const before=range;
          range=range.replace(/^(?:the )?next day,?\s+|\s+(?:the )?next day$/i,'');
          if(range===before)return {error:'Use a weekday on each shift or put each day on its own line.'};
        }
      }
      if(named&&relative)return {error:'Include a weekday on every shift or leave them all out.'};
      range=range.replace(/^from\s+/i,'')
        .replace(/(?:, *| +with +)(?:a +)?(\d{1,4})[ -]?(?:min|mins|minutes?)(?: +unpaid)? +break$/i,', $1 min')
        .replace(/(?:, *| +with +)no (?:unpaid )?break$/i,', 0');
      const values=readRange(range);
      if(!values)return null;
      output.push(date+printValues(values));
    }
  }
  return {rows:output.join('\n')};
}

export function planPaste(text,current,offset=0,dates=[],order=''){
  if(text.length>4096)return {error:'Copy just the dates and shift columns for up to 14 days.'};
  const original=planRows(text,current,offset,dates,order);
  if(!original.error||original.dated||original.conflict)return original;
  const note=noteRows(text,dates);
  if(!note)return original;
  if(note.error)return note;
  return {...planRows(note.rows,current,offset,dates,order),noteRows:note.rows};
}

// Undated rows keep leading gaps. Dated rows use the card's calendar.
function planRows(text,current,offset,dates,order){
  const lines=text.replace(/\r\n?/g,'\n').split('\n');
  if(lines.at(-1)==='')lines.pop();
  if(!Number.isInteger(offset)||offset<0||offset>=current.length)return {error:'Select a day on this card.'};
  const prepared=prepareRows(lines,dates,order);
  if(prepared.error)return prepared;
  const {input,dated,needsOrder}=prepared;
  if(dated&&dates.length!==current.length)return {dated,needsOrder,error:'Check the dates on this card.'};
  if(!dated&&lines.length+offset>current.length)return {error:lines.length+offset<=14&&current.length===7?
    'Choose 2 weeks above to fit these rows.':'Too many days. Copy each week separately and skip any total rows.'};
  const additions=[];
  const rows=current.slice();
  for(const [index,row] of input.entries()){
    if(row.skip)continue;
    const line=row.body;
    const i=dated?row.day:offset+index;
    const error=message=>({dated,needsOrder,error:'Row '+(index+1)+' · '+message});
    const cells=readRange(line)||line.split(line.includes('\t')?'\t':',').map(s=>s.trim());
    if(cells.every(s=>!s)||/^off$/i.test(line.trim()))continue;
    if(cells.length<2||cells.length>5)return error('Try 9 AM to 5 PM, 30 min or 09:00, 17:00, 30. Include AM or PM on both 12-hour times.');
    const lunch=cells.length>=4;
    if(prepared.expectedLunch!==undefined&&prepared.expectedLunch!==lunch){
      return error('Check the lunch columns against the header.');
    }
    const [start,out,back,end,rest='']=lunch?cells:[cells[0],'','',cells[1],cells[2]];
    const raw=[start,end,out,back];
    const times=raw.map((clock,j)=>parseClock(clock,j===1));
    if(start==='2400'||out==='2400'||back==='2400')return error('Use 0000 for midnight. Only the end of a shift can use 2400.');
    if(end==='24:00')return error('Use 2400 or 00:00 to finish at midnight.');
    const marked=raw.filter(t=>/m$/i.test(t)).length;
    if(!times[0]||!times[1]||(out&&!times[2])||(back&&!times[3])||(marked&&marked!==raw.filter(Boolean).length)){
      return error('Use 0815 and 1645, 08:15 and 16:45, or include AM or PM on each time. Use Date, In, Out, Minutes for dated rows.');
    }
    if(current[i].some(Boolean))return error(dated?dates[i]+' already has an entry. Remove this row to keep it.':'That day already has an entry. Leave the pasted row blank to keep it.');
    const values=[times[0],times[1],rest,times[2]||'',times[3]||''];
    rows[i]=values;
    additions.push({i,values,line:index});
  }
  additions.sort((a,b)=>a.i-b.i);
  if(prepared.repeated?.size)return reviewSplit(prepared,additions,dates);
  if(!additions.length)return {dated,needsOrder,error:'Include at least one shift.'};
  const sheet=timesheet(rows,'','','1');
  const problem=sheet.days.findIndex(d=>d.error);
  if(problem!==-1){
    const conflict=overlapReview(rows,sheet.days,problem,additions);
    return {dated,needsOrder,error:'Day '+(problem+1)+' · '+sheet.days[problem].error,conflict};
  }
  const missing=additions.filter(({values:v})=>!v[2]&&!v[3]);
  return {dated,needsOrder,additions,missing,days:sheet.days,minutes:additions.reduce((n,{i})=>n+sheet.days[i].minutes,0)};
}
