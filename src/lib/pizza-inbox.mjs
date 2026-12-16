// Fictional examples. No external service, stored messages or user identifiers.
export const training={
  Delivery:[
    'Where is the driver?',
    'My pizza is late.',
    'The driver left my order at the wrong door.',
    'Can I change the address?',
    'The delivery is late again.',
    'When will my order arrive?',
    'The pizza never arrived.',
    'The driver needs the new address.'
  ],
  Billing:[
    'Why was my card charged twice?',
    'Where is my refund?',
    'Can you send a receipt?',
    'My card payment failed.',
    'How much did I pay?',
    'I need a refund.',
    'The receipt has the wrong total.',
    'I was charged twice for the same order.'
  ]
};
export const cases=[
  ['The driver got my pizza to the right address. Why was I charged twice?', 'Billing','The pizza arrived. The customer wants a charge checked.'],
  ['My card is fine. Where is the driver?', 'Delivery','The question is about the driver.'],
  ['Did my payment go through?', 'Billing','Check the payment.'],
  ['When will the pizza arrive?', 'Delivery','Check the arrival time.'],
  ['The driver is late and I need a refund.', 'Review','Two issues need attention together.'],
  ['Do you have a gluten-free crust?', 'Review','A menu question belongs with the shop.'],
  ['Please email the receipt.', 'Billing','The customer needs a receipt.'],
  ['Wrong door again!', 'Delivery','The delivery went to the wrong place.'],
  ['Please update the delivery address.', 'Delivery','The customer wants an address change.'],
  ['Can I pay with my card?', 'Billing','The customer asks about payment.'],
  ['Are you still open?', 'Review','Opening hours are outside both queues.'],
  ['The refund is late. Can you check my refund?', 'Billing','The refund is the issue.'],
  ['The driver said he left it here. Nothing at my door.', 'Delivery','The food is missing.'],
  ['I never got the receipt for my pizza delivery.', 'Billing','The food is not in dispute. The receipt is missing.'],
  ['Is my order close?', 'Delivery','The customer wants an arrival update.'],
  ['The pizza is cold.', 'Review','The shop handles food quality.'],
  ['Can I get a second copy of my bill?', 'Billing','A bill is another word for a receipt here.'],
  ['Your driver was great!', 'Review','Compliments go to the shop.'],
  ['My refund went to the wrong card.', 'Billing','The customer asks about the payment method.'],
  ['The pizza arrived. Can the driver bring the missing drinks?', 'Delivery','The delivery is incomplete.']
];
const words=s=>s.toLowerCase().match(/[a-z]+/g)||[];
const models=Object.values(training).map(lines=>{
  const tokens=lines.flatMap(words);
  const counts=new Map();
  for(const token of tokens)counts.set(token,(counts.get(token)||0)+1);
  return {counts,size:tokens.length};
});
const vocabulary=new Set(models.flatMap(m=>[...m.counts.keys()]));
export function classify(text,skipThe=false){
  const clues=[];
  let score=0;
  for(const word of words(text)){
    if((skipThe&&word==='the')||!vocabulary.has(word))continue;
    const [delivery,billing]=models.map(m=>(1+(m.counts.get(word)||0))/(m.size+vocabulary.size));
    const change=Math.log(delivery/billing);
    score+=change;
    if(Math.abs(change)>1e-9)clues.push({word,side:change>0?'Delivery':'Billing'});
  }
  const mixed=new Set(clues.map(c=>c.side)).size>1;
  const pick=Math.abs(score)<1e-9?'Review':score>0?'Delivery':'Billing';
  return {pick,clues,mixed};
}
export function evaluateBatch(hold,skipThe=false){
  const results=cases.map(([text,target,why])=>{
    const {pick,mixed}=classify(text,skipThe);
    const action=hold&&mixed?'Review':pick;
    return {text,target,why,pick,action,mixed};
  });
  const review=results.filter(r=>r.action==='Review').length;
  const wrong=results.filter(r=>r.action!=='Review'&&r.action!==r.target).length;
  return {results,review,wrong,correct:results.length-review-wrong};
}
