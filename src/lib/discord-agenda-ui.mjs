import {readAgenda,moveAgenda} from './discord-agenda.mjs';
import {clock,inZone} from './zone-converter.mjs';

export function setupAgenda({zones,city,local,track}){
  const root=document.getElementById('agenda');
  const el=id=>document.getElementById('agenda-'+id);
  const input=el('input'),zone=el('zone'),from=el('from'),minutes=el('minutes');
  const rows=el('rows'),text=el('text'),saved=el('saved');
  const sample='Doors <t:1804978800:t>\nLive <t:1804980600:F> (<t:1804980600:R>)\nQuestions <t:1804983300:f>';
  let data,revision=0,isExample=false,used=false;
  function initZones(){
    if(zone.length)return;
    for(const z of zones)zone.add(new Option(city(z)+(z===local?' · Device':' · '+z.split('/')[0]),z));
    zone.value=local;
  }
  function describe(seconds){
    const t=inZone(seconds,zone.value);
    const date=t.toPlainDate().toLocaleString('en-US',{month:'short',day:'numeric',year:'numeric'});
    return {date,time:clock(t),offset:t.offset};
  }
  function reset(){
    revision++;
    text.value=saved.textContent=el('error').textContent=el('status').textContent=el('review').textContent='';
    el('result').hidden=true;
    rows.replaceChildren();
  }
  function draw(){
    reset();
    if(!data?.times)return;
    const n=minutes.valueAsNumber;
    const result=moveAgenda(data,Number(from.value),n);
    if(result.error){el('error').textContent=result.error;return}
    const times=new Map([...new Set([...data.times,...result.moved])].map(v=>[v,describe(v)]));
    const offsets=new Set([...times.values()].map(t=>t.offset)).size>1;
    const changes=result.moved.filter((v,i)=>v!==data.times[i]).length;
    for(const [i,old] of data.times.entries()){
      const next=result.moved[i],row=rows.insertRow();
      for(const [j,t] of [old,next].entries()){
        const cell=row.insertCell(),label=document.createElement('strong');
        const {date,time,offset}=times.get(t);
        label.textContent=time;
        cell.append(date,label);
        if(offsets)cell.append('UTC'+offset);
        if(j&&old!==next)cell.className='moved';
      }
    }
    const count=data.times.length;
    el('status').textContent=(isExample?'Example · ':'')+city(zone.value)+' · '+changes+' of '+count+
      (count===1?' time moved':' times moved');
    el('review').textContent=(/@/.test(result.text)?'Check mentions before posting. ':'')+
      (result.text.length>2000?'Over 2,000 characters. You may need to split the message. ':'')+
      'Only timestamp numbers change. Check dates written in words.';
    text.value=result.text;
    el('result').hidden=false;
    if(!isExample&&changes&&!used){track('agenda_move');used=true}
  }
  function choices(selected){
    from.replaceChildren();
    const labels=data.times.map(describe);
    const offsets=new Set(labels.map(t=>t.offset)).size>1;
    for(const [i,value] of data.times.entries()){
      const t=labels[i];
      const label=t.time+(offsets?' UTC'+t.offset:'')+' · '+t.date;
      from.add(new Option((i===0?'All · ':'')+label,String(value)));
    }
    if(selected!=null)from.value=String(selected);
    draw();
  }
  function load(example=false){
    initZones();
    reset();
    const next=input.value.trim()?readAgenda(input.value):null;
    const sameTimes=next?.times&&data?.times&&next.times.join()===data.times.join();
    const selected=sameTimes?from.value:null;
    isExample=example||Boolean(sameTimes&&isExample);
    if(!sameTimes)minutes.value=example?'30':'0';
    el('example').hidden=!!input.value;
    el('clear').hidden=!input.value;
    el('fields').hidden=true;
    from.replaceChildren();
    data=next;
    if(!data)return;
    if(data.error){el('error').textContent=data.error;return}
    el('fields').hidden=false;
    choices(example?1804980600:selected);
  }
  input.oninput=()=>load();
  el('example').onclick=()=>{
    if(input.value)return;
    initZones();
    zone.value='Europe/London';
    input.value=sample;
    load(true);
    track('agenda_example');
    el('fields').focus({preventScroll:true});
    el('fields').scrollIntoView();
  };
  el('clear').onclick=()=>{
    input.value='';
    zone.value=local;
    load();
    input.focus();
    root.scrollIntoView();
  };
  zone.onchange=()=>{if(data?.times)choices(from.value)};
  from.onchange=draw;
  minutes.oninput=draw;
  el('copy').onclick=async()=>{
    if(!text.value)return;
    const before=revision;
    try{
      await navigator.clipboard.writeText(text.value);
      if(revision!==before)return;
      saved.textContent='Copied. Review before posting.';
      track(isExample?'agenda_sample_copy':minutes.valueAsNumber?'agenda_copy':'agenda_original');
    }catch{
      if(revision!==before)return;
      text.focus();text.select();
      saved.textContent='Select and copy the message above.';
    }
  };
  root.ontoggle=()=>{if(root.open){initZones();track('agenda_open')}};
  function openAgenda(){
    if(location.hash!=='#agenda')return;
    root.open=true;
    root.scrollIntoView();
  }
  window.addEventListener('hashchange',openAgenda);
  openAgenda();
}
