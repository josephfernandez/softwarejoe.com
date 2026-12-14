import {timesheet} from './time.mjs';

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

// A spreadsheet selection starts on the first day of the card. Preserve empty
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
    const cells=line.split(line.includes('\t')?'\t':',').map(s=>s.trim());
    if(cells.every(s=>!s)||/^off$/i.test(line.trim()))continue;
    if(cells.length<2||cells.length>5)return error('Copy In and Out, with optional break minutes. Use tabs or commas.');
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
  if(problem!==-1)return {error:'Day '+(problem+1)+' · '+sheet.days[problem].error};
  return {additions,days:sheet.days,minutes:additions.reduce((n,{i})=>n+sheet.days[i].minutes,0)};
}
