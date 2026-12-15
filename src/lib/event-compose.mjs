import {eventFrame,eventHash,eventPath} from './event-time.mjs';

export function eventComposer(track){
  const el=id=>document.getElementById(id);
  const details=el('event-time'),title=el('event-title'),length=el('event-length');
  const link=el('event-preview'),message=el('event-message'),manual=el('event-manual');
  const copyLink=el('event-copy'),copyFrame=el('event-embed');
  let selected,hash;
  function update(){
    manual.hidden=true;
    manual.value='';
    message.textContent='';
    el('event-discord').href='/discord-timestamp-generator/'+(selected?'#unix='+selected.seconds:'');
    link.removeAttribute('href');
    hash=null;
    if(details.open&&selected){
      el('event-start').textContent=selected.description;
      try{
        hash=eventHash({...selected,title:title.value,minutes:Number(length.value)});
        link.href=eventPath+hash;
      }catch{
        message.textContent='Choose a valid start and use a short, single-line event title.';
      }
    }
    link.hidden=copyLink.disabled=copyFrame.disabled=!hash;
  }
  async function copy(embed){
    if(!hash)return;
    const current=hash;
    const value=embed?eventFrame(current):link.href;
    manual.hidden=true;
    try{
      await navigator.clipboard.writeText(value);
      if(hash!==current)return;
      message.textContent=embed?'Embed code copied. Paste it into an HTML block on your site.':'Event link copied.';
      track(embed?'event_embed':'event_link');
    }catch{
      if(hash!==current)return;
      manual.hidden=false;
      manual.value=value;
      manual.select();
      message.textContent='Select and copy the text below.';
    }
  }
  details.ontoggle=()=>{
    update();
    el('back-event').hidden=!details.open;
    if(details.open)track('event_open');
  };
  title.oninput=length.onchange=update;
  link.onclick=()=>track('event_preview');
  copyLink.onclick=()=>copy(false);
  copyFrame.onclick=()=>copy(true);
  el('edit-start').onclick=()=>el('date').focus({preventScroll:true});
  return item=>{selected=item;update()};
}
