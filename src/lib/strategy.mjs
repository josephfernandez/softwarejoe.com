// Weekly volume × minutes per case. Use tenths of a minute so exact ties
// survive subtraction. All examples are fictional and exclude setup and fees.
export const samples=[
  {name:'Visit reminders',volume:50,now:4,simple:1,ai:2,review:true},
  {name:'Job notes',volume:30,now:8,simple:6,ai:3,review:true},
  {name:'Quote changes',volume:20,now:12,simple:10,ai:3,review:false}
];
const invalid=(message,index,field)=>{throw Object.assign(new Error(message),{index,field})};
const number=(value,index,field)=>{
  const volume=field==='volume';
  const s=String(value).trim();
  if(!(volume?/^\d{1,5}$/:/^\d{1,4}(?:\.\d)?$/).test(s) || +s>(volume?10000:1440))
    invalid(volume?'Enter 0 to 10,000 cases per week in whole numbers.':'Enter 0 to 1,440 minutes with at most one decimal place.',index,field);
  return volume?Number(s):Math.round(Number(s)*10);
};
export const mins=n=>(n/10).toLocaleString('en-US',{maximumFractionDigits:1})+(n===10?' minute':' minutes');
// Minutes of staff time per week relative to the quicker non-AI option.
export function reviewLabel(row){
  if(!row.count)return 'No cases this week';
  if(row.gain<=0)return row.reason;
  return (row.review?'Could save ':'')+mins(row.gain)+' a week'+(row.review?'':' if reviewed');
}
export function timeLimit(row){
  if(!row.count)return 'No cases to test.';
  const baseline=Math.min(row.current,row.alternative);
  if(!baseline)return 'The faster option already takes zero minutes.';
  return 'To save time, drafting and review together must take under '+mins(baseline)+' per case.';
}
export function compare(tasks){
  if(tasks.length!==3)throw Error('Compare three tasks.');
  const seen=new Set();
  const rows=tasks.map(({name,volume,now,simple,ai,review},index)=>{
    const task=name.trim();
    if(!task||task.length>35)invalid('Give each task a short name.',index,'name');
    const key=task.toLowerCase().replace(/\s+/g,' ');
    if(seen.has(key))invalid('Use a different name for each task.',index,'name');
    seen.add(key);
    const count=number(volume,index,'volume');
    const current=number(now,index,'now'),alternative=number(simple,index,'simple'),checked=number(ai,index,'ai');
    const base=Math.min(current,alternative);
    const simpleGain=(current-base)*count;
    const gain=count?(base-checked)*count:0;
    const candidate=gain>0&&review===true;
    const reason=!count?'No weekly cases':gain<=0?
      (alternative<current?'Try the simpler change':'Keep the current method'):
      !candidate?'Needs a reviewer':'Test with a reviewer';
    return {task,count,current,alternative,checked,review:review===true,index,simpleGain,gain,candidate,reason};
  });
  function best(metric){
    const largest=Math.max(0,...rows.map(metric));
    return largest?rows.filter(r=>metric(r)===largest):[];
  }
  const pilots=best(r=>r.candidate?r.gain:0);
  const fixes=best(r=>r.simpleGain);
  const names=group=>group.map(row=>row.task).join(' / ');
  const title=!pilots.length?'Hold off on an AI trial':(pilots.length>1?'Tied for a trial · ':'Test first · ')+names(pilots);
  const message=pilots.length?
    (pilots.length>1?'Each task could save ':'A reviewed draft could save ')+mins(pilots[0].gain)+' a week beyond the faster non-AI option.'+
    (pilots.length>1?' Start with the easier result to check.':''):
    'No task has both a time advantage for AI and a person to check the result.';
  const fix=fixes.length?'Simpler change · '+names(fixes)+' could save '+mins(fixes[0].simpleGain)+' a week'+(fixes.length>1?' each':'')+' over today’s process.':'No simpler change saves time over today’s process.';
  return {rows,pilots,fixes,title,message,fix};
}

export function strategyPlan(result){
  const {rows,pilots,title,message,fix}=result;
  const time=n=>String(n/10);
  return {
    title:'Small business AI strategy',
    sections:[
      [title,message+' '+fix],
      ['1    /    Check the numbers',
       'Time five real cases from start to finish, including corrections. Compare the current process with a simpler change, such as a template or required field. Count the time it takes to check every AI draft.'],
      ['2    /    Choose a test owner',
       (pilots.length?'Trial task':'Task to reconsider')+' _____________________    Reviewer _____________________    Date __________\n'+
       (pilots.length?'Use fictional examples of a normal job, a correction and a request with missing information. Keep the test separate from live customer records.':'Keep the current process or try a simpler change. Revisit AI only after identifying an advantage and someone to review the work.')],
      ['3    /    Set a stop rule',
       'Stop on an unapproved price, appointment or customer promise. Add a task-specific failure here.\nStop if _______________________________________________________________________'],
      ['4    /    Review before spending',
       'Actual time saved per week __________    Setup hours __________    Monthly fees __________\nCheck accuracy, permissions, fees and training time before expanding. Decide who can switch back.'],
      ['Weekly comparison','Minutes per case are listed in this order    •    Today    /    Simpler change    /    AI with review']
    ],
    comparison:{
      headers:['Task and weekly cases','Minutes per case','Next step'],
      rows:rows.map(r=>[r.task+' · '+r.count,time(r.current)+' / '+time(r.alternative)+' / '+time(r.checked),
        r.reason+(r.candidate?' · '+mins(r.gain)+' extra saved per week':'')])
    },
    source:'Software Joe    /    Estimates only. Setup and fees excluded.    /    softwarejoe.com/ai-consulting-for-small-business/#ai-strategy'
  };
}
