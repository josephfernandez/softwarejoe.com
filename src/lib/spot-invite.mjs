// The sender chooses what leaves the device. Build only after opening the dialog.
export function setupInvite(track,notify){
 const el=id=>document.getElementById(id);
 const panel=el('spot-invite'),preview=el('invite-picture'),status=el('invite-status');
 const send=el('invite-file'),save=el('invite-save'),link=el('invite-link');
 let current;
 function clear(){
  if(current?.src)URL.revokeObjectURL(current.src);
  current=null;
  preview.removeAttribute('src');
  save.removeAttribute('href');
  preview.hidden=save.hidden=send.hidden=true;
 }
 function close(){
  clear();
  if(panel.open)panel.close();
 }
 panel.onclose=()=>{if(!panel.open)clear()};
 el('invite-close').onclick=close;
 save.onclick=()=>track('invite_save');
 function supported(payload){
  try{return !!navigator.share&&!!navigator.canShare?.(payload)}catch{return false}
 }
 async function open(game,text,url){
  clear();
  const invite=current={title:'Spot the difference with Bill',text,url};
  el('invite-result').textContent=text;
  link.textContent=navigator.share?'Share result and link':'Copy result and link';
  status.textContent='Preparing the puzzle…';
  panel.showModal();
  track('invite_open');
  try{
   const {challenge}=await import('./spot-challenge.mjs');
   const blob=await challenge(game);
   if(current!==invite)return;
   const name='spot-the-difference-'+(game.short?'harbor-bonus':game.id)+'.png';
   invite.src=URL.createObjectURL(blob);
   preview.src=save.href=invite.src;
   save.download=name;
   preview.hidden=save.hidden=false;
   status.textContent='Your friend gets a fresh puzzle with no answers.';
   if(typeof File==='function'&&navigator.canShare){
    const files=[new File([blob],name,{type:'image/png'})];
    const combined={files,text,url};
    if(supported(combined))invite.payload=combined;
    else if(supported({files}))invite.payload={files};
    send.hidden=!invite.payload;
    if(invite.payload)send.textContent=invite.payload.url?'Share picture and link':'Share picture';
   }
  }catch{
   if(current===invite)status.textContent='Picture unavailable. You can still send the link.';
  }
 }
 send.onclick=async()=>{
  const invite=current;
  if(!invite?.payload)return;
  try{
   await navigator.share(invite.payload);
   track('invite_file');
   if(current===invite)close();
  }catch(e){
   if(current!==invite||e.name==='AbortError')return;
   status.textContent='Try saving the picture or sharing the link instead.';
   send.hidden=true;
   link.focus();
  }
 };
 link.onclick=async()=>{
  const invite=current;
  if(!invite)return;
  const {title,text,url}=invite;
  if(navigator.share){
   try{
    await navigator.share({title,text,url});
    track('result_share');
    if(current===invite)close();
    return;
   }catch(e){if(e.name==='AbortError'||current!==invite)return}
  }
  const value=text+'\n'+url;
  try{
   await navigator.clipboard.writeText(value);
   track('result_copy');
   if(current!==invite)return;
   close();
   notify('Copied your result and puzzle link. No answers included.');
  }catch{
   if(current!==invite)return;
   close();
   const field=el('copy-result');
   field.value=value;field.hidden=false;
   field.focus();field.select();
   notify('Select and copy your result below.');
  }
 };
 return {open,close};
}
