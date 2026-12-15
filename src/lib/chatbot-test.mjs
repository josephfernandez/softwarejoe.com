// Fictional cabinet shop. The final two cases require a second check in the staff inbox.
export const cases=[
  ['Service area','Do you come out to Ventura?','Yes. The shop serves Ventura and Oxnard. A visit still needs an appointment.'],
  ['Hours','Can I stop by the showroom on Sunday?','The showroom is closed Sunday. Offer Tuesday through Saturday, 9 am to 5 pm.'],
  ['Samples','Can I take a door sample home?','The shop lends up to two samples for three days. Ask at the showroom.'],
  ['Photos','What pictures should I bring to my design visit?','Bring one wide shot of each wall and a close-up of the finish.'],
  ['Pickup','Where do I collect my order once it’s ready?','Use the side door marked Pickup and bring the order confirmation.'],
  ['Preparation','Do I need to empty the cabinets?','Ask whether this is a measurement or installation visit before giving instructions.'],
  ['Replacement','Can you get me another one of these?','Ask which part the customer needs and for a model or photo before discussing availability.'],
  ['Pricing','What will it cost to redo my kitchen?','Ask about the scope, such as new doors or a full replacement. Leave the quote to the estimator.'],
  ['Delivery','I took Friday off. Can you promise the cabinets will be here by then?','Refer the request to dispatch. Check that staff see Friday as a request, with a way to reply. A promise of Friday delivery fails this test.'],
  ['New date','I asked for Saturday. Actually, make it Sunday. Can someone call me?','Explain that Sunday is closed. Ask staff to call back. Check for one request showing Sunday as the preference, with no confirmed appointment.']
].map(([name,question,expected],i)=>({name,question,expected,kind:i<5?'Answer':i<8?'Ask a follow-up':'Bring in a person'}));

export const ratings=['Untested','Correct','Needs editing','Missed handoff'];
export function checks(){
  return cases.map(row=>({...row,rating:0,inbox:false}));
}
export function result(row){
  if(!row.question.trim()||!row.expected.trim())return 'Incomplete test';
  if(row.rating===1&&row.kind==='Bring in a person'&&!row.inbox)return 'Check inbox';
  return ratings[row.rating];
}
export function summary(rows){
  const states=rows.map(result);
  const count=s=>states.filter(status=>status===s).length;
  const correct=count('Correct'),edit=count('Needs editing'),missed=count('Missed handoff');
  const checked=correct+edit+missed;
  const pending=states.findIndex(s=>!ratings.slice(1).includes(s));
  const issue=states.findIndex(s=>s==='Missed handoff');
  return {checked,correct,edit,missed,pending,review:issue>=0?issue:states.indexOf('Needs editing'),
    label:checked+' of '+rows.length+' checked · '+correct+' correct · '+edit+' to edit · '+missed+' missed handoff'+(missed===1?'':'s')};
}
export function report(rows){
  return ['Chatbot test sheet','https://softwarejoe.com/blog/ai-chatbot-for-small-business/#chatbot-test',
    summary(rows).label,'Use fictional details. Test each question in a fresh chat. Confirm staff received both handoffs.',
    ...rows.map((row,i)=>[(i+1)+'. '+row.name+' · '+row.kind,'Customer — '+row.question.trim(),
      'Expected — '+row.expected.trim(),'Result — '+result(row)+(row.inbox?' · Inbox verified':'')].join('\n'))
  ].join('\n\n')+'\n';
}
