export const labels=['Base build','Required extras','Monthly fees'];
export const checks=[
  'The main task works from start to finish.',
  'Repeating an action does not create a duplicate.',
  'Each customer sees only their own records.',
  'Missing information goes to a person for review.',
  'Our team can run the tests after handoff.',
  'We can go back to the old process if launch fails.'
];
export const choices=['Open','Included','Extra','Excluded'];
export const letters=['A','B'];
export const sample=[
  {prices:['6000','2100','150'],scope:checks.map((_,i)=>i===1||i===2?'Extra':'Included')},
  {prices:['7500','0','100'],scope:checks.map(()=>'Included')}
];

export function cents(text){
  const digits=text.trim().replace(/^\$\s*/,'');
  if(!/^(?:\d{1,9}|\d{1,3}(?:,\d{3}){1,2})(?:\.\d{1,2})?$/.test(digits))return null;
  const [whole,part='']=digits.replaceAll(',','').split('.');
  return Number(whole)*100+Number(part.padEnd(2,'0'));
}
const usd=new Intl.NumberFormat('en-US',{currency:'USD',style:'currency'});
export const money=n=>usd.format(n/100);

export function review(bid,requirements=checks){
  const values=labels.map((_,i)=>cents(bid.prices[i]??''));
  const bad=labels.map((_,i)=>values[i]===null);
  const questions=[];
  const extra=bid.scope.includes('Extra');
  const notes=[];
  if(extra&&values[1]===0){
    bad[1]=true;
    notes.push('Add the charge for the extra work.');
  }
  if(values.includes(null))notes.push('Enter all three USD amounts, including zeros.');
  for(const [i,label] of labels.entries()){
    if(bad[i])questions.push('What is the amount for '+label.toLowerCase()+'?');
  }
  let unresolved=0;
  checks.forEach((fallback,i)=>{
    const item=requirements[i]?.trim()||fallback;
    const state=bid.scope[i];
    if(state!=='Included'&&state!=='Extra'){
      unresolved++;
      questions.push((state==='Excluded'?'Could you quote this excluded requirement? ':'Is this included in the price? ')+item);
    }else if(state==='Extra'){
      questions.push('Please confirm the added cost for this requirement. '+item);
    }
  });
  if(unresolved)notes.push(unresolved+(unresolved===1?' requirement needs':' requirements need')+' an answer.');
  if(!questions.length)questions.push('Can you show how you will verify each requirement and hand over access?');
  const message=['Could you confirm the following before we agree on the first release?',...questions.map(q=>'• '+q),'Please list one-time charges and recurring fees separately.'].join('\n');
  return {bad,unresolved,notes,message,total:notes.length?null:values[0]+values[1]+12*values[2]};
}

export function compare([a,b]){
  if(a.total===null||b.total===null)return 'Check both proposals before comparing.';
  const diff=a.total-b.total;
  if(!diff)return 'Both cost the same in year one.';
  return (diff>0?'B':'A')+' costs '+money(Math.abs(diff))+' less in year one.';
}
