export function mountAgeClock(track,save){
  const panel=document.getElementById('billion');
  const el=id=>document.getElementById('clock-'+id);
  const zone=el('zone'),birthTime=el('birth'),endTime=el('end');
  const local=Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
  let model,api,pending,timer,start,displayed,paused,customEnd;
  const now=()=>Math.floor(Date.now()/1000);
  const amount=(n,unit)=>n.toLocaleString('en-US')+' '+unit+(n===1?'':'s');
  function dateTime(s){
    return new Date(s*1000).toLocaleString('en-US',{timeZone:zone.value,dateStyle:'full',timeStyle:'long'});
  }
  function stop(){
    clearInterval(timer);
    timer=undefined;
  }
  function tick(){
    const previous=displayed;
    const value=api.ageClock(start,customEnd??paused??now());
    displayed=value;
    el('error').hidden=!!value;
    el('result').hidden=!value;
    if(!value){
      el('error').textContent='The birth time is later than the end time. Check the date, time and zone.';
      return;
    }
    el('seconds').textContent=amount(value.seconds,'second');
    el('hours').textContent=amount(value.hours,'full hour');
    el('minutes').textContent=amount(value.minutes,'full minute');
    if(previous?.milestone===value.milestone&&timer!==undefined)return;
    el('first').hidden=value.step===1;
    el('first').textContent=value.step===1?'':'One billion seconds on '+dateTime(value.first)+'.';
    el('title').textContent=value.step+' billion seconds old';
    el('when').textContent=dateTime(value.milestone);
    el('pause').hidden=customEnd!==undefined;
    el('pause').textContent=paused===undefined?'Pause clock':'Resume clock';
  }
  function read(date,input,fold,select){
    const result=api.timeChoices(date,input.value,zone.value);
    const repeated=result.options?.length===2;
    el(fold).hidden=!repeated;
    if(!repeated){
      el(select).replaceChildren();
      return result;
    }
    const picker=el(select);
    const value=picker.value;
    picker.replaceChildren(new Option('Choose one',''),...result.options.map((o,i)=>
      new Option((i?'Second':'First')+' · UTC'+o.offset,String(i))));
    picker.value=value;
    return result;
  }
  function refresh(){
    stop();
    if(!api||!panel.open||!model||document.hidden||panel.closest('[hidden]'))return;
    el('fields').hidden=false;
    el('end-label').hidden=!model.asOf;
    el('note').textContent='Midnight is an estimate if you don’t know your birth time. '+
      (model.asOf?'Counting to '+model.asOf+' in the same time zone.':'Counting to the current time on your device.');
    const born=read(model.date,birthTime,'birth-fold','origin');
    const end=model.asOf?read(model.asOf,endTime,'end-fold','target'):null;
    if(!end)el('end-fold').hidden=true;
    const pick=(r,id)=>r?.options?.[r.options.length===1?0:el(id).value]?.instant;
    start=pick(born,'origin');
    customEnd=pick(end,'target');
    if(start===undefined||(end&&customEnd===undefined)){
      displayed=null;
      el('result').hidden=true;
      el('error').hidden=false;
      el('error').textContent=born.error||end?.error||'This time occurred twice. Choose which one you mean.';
      return;
    }
    tick();
    if(!end&&paused===undefined)timer=setInterval(tick,1000);
  }
  async function open(){
    if(!panel.open||panel.hidden){stop();return}
    if(!api){
      el('note').textContent='Loading the clock…';
      try{
        pending??=import('./age-clock.mjs');
        api=await pending;
      }catch{
        pending=null;
        el('note').textContent='The clock couldn’t load. Close and reopen it to try again.';
        return;
      }
    }
    refresh();
  }
  function setupZones(){
    if(zone.options.length)return;
    const zones=new Set([local,'UTC',...(Intl.supportedValuesOf?.('timeZone')||[])]);
    for(const id of zones){
      const name=id.replaceAll('_',' ');
      zone.add(new Option(id===local?name.split('/').at(-1)+' · Device':name,id));
    }
  }
  el('try').onclick=()=>{
    document.getElementById('b-clear').click();
    // Reopen the panel when the visitor finishes entering their own date.
    panel.open=true;
    track('clock_try');
    document.getElementById('birthday').scrollIntoView({block:'start'});
  };
  panel.ontoggle=()=>{
    if(panel.open&&!panel.hidden){setupZones();track('clock_open')}
    open();
  };
  for(const field of [birthTime,endTime,zone,el('origin'),el('target')]){
    field.oninput=()=>{
      if(field===birthTime||field===zone)el('origin').value='';
      if(field===endTime||field===zone)el('target').value='';
      paused=undefined;
      refresh();
    };
  }
  el('pause').onclick=()=>{
    paused=paused===undefined?start+displayed.seconds:undefined;
    refresh();
  };
  el('save').onclick=()=>{
    if(!displayed)return;
    const uid=Array.from(crypto.getRandomValues(new Uint8Array(16)),v=>v.toString(16).padStart(2,'0')).join('');
    const text=api.billionEvent(displayed,Date.now(),uid);
    save(new Blob([text],{type:'text/calendar;charset=utf-8'}),'billion-seconds.ics');
    track('billion_save');
  };
  document.addEventListener('visibilitychange',refresh);
  return {
    update(next){
      if(next?.date!==model?.date||next?.asOf!==model?.asOf){
        if(next?.date!==model?.date)el('demo').hidden=true;
        el('origin').value=el('target').value='';
        paused=undefined;
      }
      model=next;
      panel.hidden=!next;
      if(panel.open)open();
    },
    clear(){
      stop();
      model=displayed=paused=undefined;
      panel.open=false;
      el('demo').hidden=true;
      birthTime.value=endTime.value='00:00:00';
      zone.value=local;
      el('fields').hidden=true;
      el('result').hidden=true;
      for(const id of ['seconds','hours','minutes','first','when','title','note','error'])el(id).textContent='';
      for(const id of ['origin','target'])el(id).replaceChildren();
    },
    show(demo){
      setupZones();
      el('demo').hidden=!demo;
      if(demo)zone.value='UTC';
      panel.open=true;
      panel.querySelector('summary').focus({preventScroll:true});
      panel.scrollIntoView({block:'start',behavior:'instant'});
    },
    refresh
  };
}
