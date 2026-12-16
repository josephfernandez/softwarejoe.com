// Only the two dated examples link across converters. Never forward edits.
export function projectCall(load,track){
  const panel=document.getElementById('project-call');
  const link=document.getElementById('other-city');
  const starts=[...panel.querySelectorAll('button')];
  function choose(button){
    const early=button.id==='earlier-call';
    link.hidden=true;
    load('2027-01-15',early?'07:00':'10:00',early?'08:00':'11:00');
    panel.hidden=false;
    for(const b of starts)b.setAttribute('aria-pressed',String(b===button));
    link.hash=button.id;
    link.hidden=false;
    track(early?'early_call':'handoff');
  }
  function route(){
    const button=starts.find(b=>location.hash==='#'+b.id);
    if(button)choose(button);
    else panel.hidden=true;
  }
  for(const button of starts)button.onclick=()=>{
    history.replaceState(history.state,'','#'+button.id);
    choose(button);
  };
  window.addEventListener('hashchange',route);
  route();
  return ()=>{
    if(panel.hidden||link.hidden)return;
    link.hidden=true;
    for(const b of starts)b.setAttribute('aria-pressed','false');
    if(starts.some(b=>location.hash==='#'+b.id))history.replaceState(history.state,'',location.pathname+location.search);
  };
}
