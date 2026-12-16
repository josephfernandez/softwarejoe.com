import {nextMonday,projectTimeline} from './project-timeline.mjs';

export function mountTimeline(root,rate){
  const panel=root.querySelector('#development-timeline');
  const el=key=>panel.querySelector('#schedule-'+key);
  const start=el('start'),hours=el('hours'),review=el('review');
  const fmt=new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
  const date=iso=>fmt.format(new Date(iso+'T00:00:00Z'));
  const events=new Set();
  const track=name=>{
    if(events.has(name))return;
    events.add(name);
    window.gtag?.('event',name);
  };
  start.value=nextMonday();
  let lines=[];
  function show(project,sync){
    el('scope').textContent=project.name+' · '+(sync?'Connected':'Manual')+' ↑';
    el('scope').setAttribute('aria-label',project.name+', '+(sync?'connected':'manual')+'. Change the project or integration.');
    const plan=projectTimeline(project,start.value,Number(hours.value),Number(review.value));
    el('result').hidden=!!plan.error;
    el('error').hidden=!plan.error;
    el('error').textContent=plan.error||'';
    start.setAttribute('aria-invalid',String(!!plan.error));
    lines=[];
    if(plan.error)return;
    const selected=sync?plan.connected:plan.manual;
    const saving='$'+(project.link*rate).toLocaleString('en-US');
    const difference=plan.daysSaved+' calendar day'+(plan.daysSaved===1?'':'s');
    const comparison=sync
      ? 'Skipping the integration saves '+saving+' and '+(plan.daysSaved?'moves the review '+difference+' earlier.':'keeps the same review date.')
      : 'Adding the integration costs '+saving+' and '+(plan.daysSaved?'moves the review '+difference+' later.':'keeps the same review date.');
    const work=selected.total+' hours over '+selected.days+' workdays starting '+date(plan.first)+'.';
    el('work').textContent=work;
    el('ready').textContent=date(selected.ready);
    el('meeting').textContent=date(selected.meeting);
    el('change').textContent=comparison;
    lines=['Illustrative schedule',work,
      hours.value+' hours per weekday. Team review availability: '+review.selectedOptions[0].textContent+'.',
      'Testing done: '+date(selected.ready),'First review: '+date(selected.meeting),comparison,
      'Review takes place after the last workday. Counts weekdays including holidays. No delays or revisions included.',''];
  }
  el('example').hidden=true;
  el('inputs').hidden=false;
  function reveal(){
    if(location.hash==='#development-timeline'){
      panel.open=true;
      panel.scrollIntoView({block:'start',behavior:'instant'});
    }
  }
  panel.addEventListener('toggle',()=>{if(panel.open)track('project_schedule_open')});
  panel.addEventListener('change',()=>{if(el('start').validity.valid)track('project_schedule_edit')});
  window.addEventListener('hashchange',reveal);
  requestAnimationFrame(reveal);
  return {
    show,
    brief(){
      if(!panel.open)return [];
      if(!lines.length){
        start.focus();
        start.reportValidity();
        return null;
      }
      track('project_schedule_brief');
      return lines;
    }
  };
}
