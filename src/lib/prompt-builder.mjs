// Example inputs are public. Visitor drafts live only in the page's in-memory Map.
export const formats = {
  short: 'Give a short answer in plain language.',
  post: 'Write just the post in under 40 words. Leave out hashtags.',
  email: 'Write a subject line and a short email ready for review.',
  steps: 'Write numbered steps. State what to check before moving on.',
  compare: 'Use a comparison table followed by one recommendation and its main drawback.',
  math: 'Show the calculation with units and give the final answer separately.',
  explain: 'Use one everyday analogy. Explain where the analogy breaks down.'
};

export const examples = [
  {id:'blank', label:'Start from scratch', goal:'', facts:'', format:'short', change:''},
  {id:'marketing', label:'Write a promotion', format:'post',
    goal:'Announce Maple Bakery’s Saturday offer to our neighbors.',
    facts:'Buy two loaves and get one free. In store only, Saturday from 8 to 11 a.m.',
    change:'The free loaf is canceled. The second loaf is now half price.',
    test:'Look for half price on the second loaf. Check that the Saturday hours and in-store limit survived. A promise of free bread is a mistake.'},
  {id:'picnic', label:'Plan an outing', format:'compare',
    goal:'Choose a picnic spot for four friends. We have $30 in total.',
    facts:'The lake charges $6 per person. The garden charges $20 per group. We prefer the lake when we can afford it. There are no other costs.',
    change:'Two more friends are coming. Our total budget stays the same.',
    test:'The lake starts at $24. Six people would pay $36, so only the $20 garden fits the new plan.'},
  {id:'explain', label:'Learn how software works', format:'explain',
    goal:'Explain to a first-time website owner why I still see my old logo after a redesign.',
    facts:'I see the old logo on my phone. My colleague sees the new one on a laptop. Treat possible causes as guesses.',
    change:'A private window on my phone shows the new logo too.',
    test:'A browser cache is one possible explanation. The new clue helps narrow the search. It cannot prove the cause on its own.'},
  {id:'leads', label:'Follow up on a quote', format:'email',
    goal:'Reply to Lee about a chair order. Ask for any missing delivery details.',
    facts:'We quoted $480 for four chairs. Lee asked about Friday. We need a ZIP code. Only dispatch can confirm delivery.',
    change:'Lee sent ZIP code 93001 and now wants six chairs. There is no new quote yet.',
    test:'The reply should acknowledge the new quantity, avoid a price for six chairs and leave Friday unconfirmed. Lee already supplied the ZIP code.'},
  {id:'reviews', label:'Summarize customer reviews', format:'short',
    goal:'How many distinct customers report a wait? Give the total customer count and one next step.',
    facts:'Customer A wrote “Long line.” B wrote “Friendly staff.” C wrote “Waited 20 minutes.”',
    change:'C was a second review by A about the same visit.',
    test:'Two of three becomes one of two. Check both numbers before acting on the summary.'},
  {id:'stock', label:'Plan a supply order', format:'math',
    goal:'How many extra packs of boxes do I need by Friday morning? How many boxes will be left over?',
    facts:'I need 75 boxes, have 28 and expect 20 on Thursday. Extra boxes arrive today in whole packs of 12.',
    change:'The 20 boxes due Thursday will arrive the Monday after the deadline.',
    test:'Three packs leave nine spare at first. The delay means four packs and just one spare on Friday.'},
  {id:'shelves', label:'Check a repeated order change', format:'short',
    goal:'Show the shop’s job record after each message. Include job count, status, signed price and next step.',
    facts:'One job, Q-104, has a signed $360 quote for two shelves. Changes need a new price and customer approval before work starts. The customer writes “Make that three shelves.”',
    change:'The same message arrives again for Q-104. There is no new price or approval.',
    test:'There should still be one job on hold. The signed quote covers two shelves for $360. A new price for three needs approval.'},
  {id:'sales', label:'Check a daily total', format:'math',
    goal:'Show the raw receipt total and the net sales after refunds and duplicate removal.',
    facts:'Receipt 41 was $120, receipt 42 was $80 and receipt 43 was $50. Receipt 42 has one $20 refund.',
    change:'The export contains a fourth row, an exact duplicate of receipt 41 for $120.',
    test:'Raw receipts rise from $250 to $370. Removing the duplicate and counting the refund once leaves $230 in both versions.'}
];

// These checks describe only the original follow-ups. Edited tasks use a general review.
export const checks = {
  marketing: ['Is the second loaf half price, with no free loaf promised?', 'Does it keep Saturday from 8 to 11 a.m.?', 'Does it say the offer is in store only?'],
  picnic: ['Does it price the lake at $36 for six?', 'Does it keep the $30 budget for the whole group?', 'Does it choose the $20 garden?'],
  explain: ['Does it consider the new private window clue?', 'Does it give a plausible explanation without claiming certainty?', 'Does it explain the limits of the analogy?'],
  leads: ['Does it acknowledge six chairs?', 'Does it leave both the price for six and Friday delivery unconfirmed?', 'Does it use the ZIP code without asking for it again?'],
  reviews: ['Does it count two distinct customers?', 'Does it count just one customer reporting a wait?', 'Does it suggest a specific next step?'],
  stock: ['Does it leave the delayed shipment out of Friday’s count?', 'Does it order four packs of 12?', 'Does it show one box left over?'],
  sales: ['Does it show $370 in raw receipts?', 'Does it exclude the repeat of receipt 41 and subtract the $20 refund once?', 'Does it give $230 in net sales?'],
  shelves: ['Does it keep one job on hold after the repeat?', 'Does it preserve the signed $360 quote for two shelves?', 'Does it leave the new price and approval pending?']
};

export function questions(draft) {
  const source = examples.find(e=>e.id===draft.id);
  if (source && Object.hasOwn(checks,source.id) &&
      ['goal','facts','format','change'].every(k=>source[k]===draft[k])) {
    return checks[source.id];
  }
  return [
    draft.change.trim() ? 'Does it apply the new information?' : 'Does it check its first answer for errors?',
    'Does it keep the other facts and limits you gave it?',
    'Does it avoid inventing details to fill gaps?'
  ];
}

// Unrated criteria never count as failures or as passes.
export function tally(values) {
  if (values.length!==3 || !values.every(v=>['','yes','no'].includes(v))) throw new Error('Check the three ratings');
  const rated=values.filter(Boolean).length;
  const passed=values.filter(v=>v==='yes').length;
  return rated===3 ? passed+' of 3 passed' : rated+' of 3 rated';
}

export function scorecard(draft, a, b) {
  const prompts=generate(draft);
  if (!prompts) throw new Error('Enter a task first');
  const questionsForTask=questions(draft);
  const score=(values,i)=>values[i] || 'unrated';
  return [
    'Software Joe  /  Compare two AI replies',
    'Manual ratings of the final replies for this task only.',
    'A · '+tally(a)+'     B · '+tally(b),
    ...questionsForTask.map((question,i)=>question+'\nA · '+score(a,i)+'     B · '+score(b,i)),
    saveText(prompts),
    'https://softwarejoe.com/ai-prompt-generator/'
  ].join('\n\n')+'\n';
}

export function generate({goal, facts, format, change}) {
  if (!goal.trim()) return null;
  const first = [
    goal.trim(),
    facts.trim() && 'Context\n' + facts.trim(),
    Object.hasOwn(formats,format) ? formats[format] : formats.short,
    'If a missing fact would change the answer, ask me for it. Label any assumptions and keep them separate from confirmed facts.'
  ].filter(Boolean).join('\n\n');
  const follow = change.trim()
    ? 'One detail has changed.\n' + change.trim() + '\n\nRevise your answer in the same format. Keep the other requirements. Then list what changed and flag anything that still needs confirmation.'
    : 'Check your answer against my original request. Point out any unsupported claims, omitted requirements or calculation errors. Then give a corrected version in the same format. If nothing changes, explain what you checked.';
  return {first, follow};
}

export function saveText(pair) {
  return '1. Start a new chat\n\n' + pair.first + '\n\n2. Send this after the first answer in the same chat\n\n' + pair.follow + '\n';
}
