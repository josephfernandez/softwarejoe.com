// A case has at most five fictional updates. The independent Python experiment
// uses SQLite. The browser model instead tracks readiness with sets.
export const signals = {
  A: { label: 'Oak · North', shop: 'Oak', point: 'North' },
  B: { label: 'Oak · South', shop: 'Oak', point: 'South' },
  C: { label: 'Elm · North', shop: 'Elm', point: 'North' },
  X: { label: 'Missing ID' }
};
export const rules = ['Count rows', 'Order number only', 'Shop and order'];
export const examples = [['AAB','Repeat pickup'],['BCA','Two shops'],['XAB','Missing ID'],['AABCX','All three']];
export const valid = value => typeof value === 'string' && /^[ABCX]{1,5}$/.test(value);
export const url = code => 'https://softwarejoe.com/blog/custom-software-for-startups/?pickups='+code+'#pickup-lab';

function simulate(code, policy) {
  const jobs = new Map();
  return [...code].map(ch => {
    const {shop, point} = signals[ch];
    if (!shop) return 'Review';
    const id = policy===1 ? '42' : shop+'/42';
    if (!jobs.has(id)) jobs.set(id,{n:0,points:new Set(),queued:false});
    const job = jobs.get(id);
    job.n++;
    job.points.add(point);
    const complete = policy===0 ? job.n >= (shop==='Oak'?2:1)
      : job.points.has('North') && (shop==='Elm' || job.points.has('South'));
    if (job.queued || !complete) return 'Wait';
    job.queued = true;
    return shop;
  });
}
export function analyze(code) {
  if (code!=='' && !valid(code)) throw new Error('Invalid pickup case');
  const outputs = rules.map((_,i)=>simulate(code,i));
  const rows = [...code].map((ch,i)=>({
    ch, label:signals[ch].label, values:outputs.map(result=>result[i])
  }));
  const notes = [];
  for (let j=0;j<2;j++) {
    const i = rows.findIndex(r=>r.values[j]!==r.values[2]);
    if(i<0) continue;
    notes.push(j===0
      ? 'At step '+(i+1)+', counting rows queues Oak early. The same location checked in twice.'
      : 'At step '+(i+1)+', using only order 42 skips '+rows[i].values[2]+'. The other shop already used that number.');
  }
  if (!code) notes.push('Add a pickup to start a new test.');
  else if (!notes.length) notes.push('The three rules agree so far.'+(code.length<5?' Try a repeat or add the other shop.':''));
  if(code.includes('X'))notes.push('A missing order number goes to a dispatcher for review.');
  return {rows, notes};
}
export function brief(code) {
  if (!valid(code)) throw new Error('Select at least one update');
  const {rows,notes}=analyze(code);
  return [
    '# Acceptance test for split pickups · '+code,
    '', '## Given',
    'Oak order 42 requires North and South. Elm order 42 needs North only.',
    'Both orders start empty. A ready pickup stays ready throughout this example.',
    '', '## When updates arrive, then expect the following actions',
    ...rows.map(({ch,label,values},i)=>
      '- [ ] '+(i+1)+'. '+ch+' ('+label+') — '+(values[2]==='Review'?'Hold for review. Do not change either order.':
        values[2]==='Wait'?'Queue nothing new.':'Queue one confirmation for '+values[2]+' order 42.')),
    '', '## What the shortcut rules did', ...notes,
    '', '## Before shipping',
    '- [ ] Check the pending queue after each step, including early messages.',
    '- [ ] Decide how to handle changed pickup lists and failed deliveries.',
    '- [ ] Record actual results, reviewer and date.',
    '', 'Fictional test. It checks queue decisions, not delivery. No customer data.',
    'Reopen this exact case at Software Joe', url(code), ''
  ].join('\n');
}
