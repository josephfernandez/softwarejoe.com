import {reviewPair} from './shift-pair.mjs';
import {clock,decimal} from './time.mjs';

export function mountChecker(app){
  const el=id=>document.getElementById(id);
  const controls=[...document.querySelectorAll('#inputs input')];
  const input=el('boundary');
  const time=m=>clock((m+1440)%1440).padStart(5,'0');
  const day=m=>'Day '+(Math.floor(m/1440)+2)+' · '+time(m);
  const instruction=el('next').textContent;
  let original;
  const draw=(ranges,overlap)=>{
    const first=ranges[0][0],last=Math.max(ranges[0][1],ranges[1][1]);
    const pct=m=>m*100/(last-first)+'%';
    document.querySelectorAll('.track').forEach((line,i)=>{
      const [base,mark]=line.children;
      const [start,end]=ranges[i];
      base.style.left=pct(start-first);
      base.style.width=pct(end-start);
      mark.hidden=!overlap;
      mark.style.left=pct(ranges[1][0]-first);
      mark.style.width=pct(overlap);
    });
    el('left').textContent=day(first);
    el('right').textContent=day(last);
  };
  function render(){
    const values=controls.map(input=>input.value.trim());
    const r=reviewPair([values.slice(0,3),values.slice(3)],input.value);
    el('done').hidden=true;
    el('rows').value=el('total').textContent=el('explain').textContent='';
    el('next').textContent=instruction;
    el('status').textContent=r.issue||'';
    el('choose').hidden=true;
    el('plot').hidden=!!r.error;
    if(r.error){
      el('headline').textContent='Check the entries';
      el('detail').textContent=r.error;
      return;
    }
    const [[,end],[start,right]]=r.ranges;
    el('headline').textContent=r.overlap?r.overlap+' min counted twice':'No overlap';
    el('detail').textContent=(r.overlap?'Day 2, '+time(start)+'–'+time(Math.min(right,end))+'. ':'')+
      clock(r.gross)+' before breaks, counting each minute once.';
    draw(r.ranges,r.overlap);
    if(r.overlap&&!r.contained){
      el('choose').hidden=false;
      input.min=el('early').textContent=time(start);
      input.max=el('late').textContent=time(end);
    }
    if(r.adjusted&&r.overlap){
      el('headline').textContent='Handoff at '+input.value;
      el('detail').textContent=r.overlap+' duplicate minutes removed in preview. '+clock(r.gross)+' before breaks.';
      const split=Number(input.value.slice(0,2))*60+Number(input.value.slice(3));
      draw([[r.ranges[0][0],split],[split,right]],0);
    }
    if(r.minutes===null)return;
    el('done').hidden=false;
    el('total').textContent=clock(r.minutes)+' worked · '+decimal(r.minutes)+' hours';
    el('explain').textContent=(input.value?'Shift one ends and shift two starts at '+input.value+'. ':'')+
      (r.gross-r.minutes)+' unpaid minutes.';
    el('rows').value=r.adjusted.map(row=>row.join(', ')).join('\n');
  }
  function load(rows){
    if(!Array.isArray(rows)||rows.length!==2||rows.some(row=>!Array.isArray(row)||row.length!==3||row.some(value=>typeof value!=='string')))return;
    original=rows;
    rows.flat().forEach((value,i)=>controls[i].value=value);
    input.value='';
    document.querySelector('main').hidden=false;
    render();
  }
  el('reset').onclick=()=>load(original);
  el('inputs').oninput=e=>{
    if(e.target.type==='time')input.value='';
    render();
  };
  for(const id of ['early','late'])el(id).onclick=()=>{input.value=el(id).textContent;render()};
  input.oninput=render;
  el('copy').onclick=async()=>{
    const text=el('rows').value;
    if(!text)return;
    try{
      await navigator.clipboard.writeText(text);
      if(text===el('rows').value)el('next').textContent='Copied. Paste both rows into the weekly card and check your dates.';
    }catch{
      if(text!==el('rows').value)return;
      el('rows').select();
      el('next').textContent='Select Copy on your device, then paste both rows into the weekly card.';
    }
  };
  if(app){
    el('weekly').onclick=async e=>{
      e.preventDefault();
      try{
        const response=await app.openLink({url:el('weekly').href});
        if(response?.isError)throw Error();
      }catch{el('next').textContent='Open softwarejoe.com/time-card-calculator/ and choose Paste shifts.'}
    };
    app.ontoolresult=r=>load(r.structuredContent?.rows);
    el('weekly').href=el('weekly').href.replace('two_shifts#','two_shifts_assistant#');
    return app.connect();
  }else load([['21:00','05:00',''],['04:00','12:00','']]);
}
