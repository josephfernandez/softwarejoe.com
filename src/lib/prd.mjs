import {outcome} from './acceptance.mjs';

export const sections=[
  ['feature','Feature','Name one change a person will notice.','One pickup notice for a two-counter order'],
  ['owner','Owner and release','Who can make the final call? When and where will the trial run?','Shop manager · Oak Store · two-week pilot after the release checks pass.'],
  ['problem','User and problem','Who gets stuck, at what step, and what happens next?','A customer gets a ready notice after two North scans. Their South items are missing when they arrive.'],
  ['goal','Success measure','What will you count, over what period, and what would make you stop?','Review the first 50 split orders. Target zero early notices and one notice per completed order. Pause on any early notice.'],
  ['scope','First release','What must a person see or do? What should the system remember?','Show which counter is missing. Track distinct counters per shop and order. Queue one notice when both report ready.'],
  ['exclude','Out of scope','What stays manual or waits for a later release?','One store, two fixed counters. Staff handle cancellations and changes to the pickup list. No delivery orders.'],
  ['normal','Acceptance test · usual case','Give a starting state, one action and an observable result.','Given North is ready, when South scans the same order, show “Ready for pickup” and queue one notice.'],
  ['edge','Acceptance test · exception','What if the action repeats or arrives late? What must stay unchanged?','Given only North is ready, a second North scan still shows “Waiting for South”. Repeating a scan after completion queues no extra notice.'],
  ['inputs','Dependencies and fallback','What data or connection is required? Who takes over if it fails?','Each scan needs a shop, order number and counter. Send incomplete scans to a staff review queue without changing the order.'],
  ['question','Open decision','What is unresolved? Assign a person and a deadline.','Before the pilot, the manager must decide who checks the review queue when the front desk is closed.']
].map(([key,label,prompt,sample])=>({key,label,prompt,sample}));

export const draft=example=>Object.fromEntries(sections.map(s=>[s.key,example?s.sample:'']));
export const valueFor=(data,s)=>data[s.key]?.trim()||'['+s.prompt+']';
export const guide='https://softwarejoe.com/blog/prd-template/';

export function markdown(data){
  const escape=text=>text.replace(/([\\`*_{}[\]()#+!<>|~])/g,'\\$1').replace(/\r?\n/g,'  \n');
  return ['# Product requirements document',...sections.map(s=>'## '+s.label+'\n\n'+escape(valueFor(data,s))),
    'Template by Software Joe · '+guide].join('\n\n')+'\n';
}

// One fixed order. A notification is queued only on the first transition to ready.
export function pickup(scans){
  if(!scans.every(site=>site==='North'||site==='South'))throw new Error('Unknown counter');
  const status=outcome('pickup',{required:['North','South'],scans},true);
  return {status,queued:new Set(scans).size===2?1:0};
}
