export const customers=['Ada','Ben','Cam','Dee','Eli','Flo'];
const newBuyers=['Gus','Hal','Ira','Joy','Kit','Lou'];
export const initial=[true,true,false,false,false,false];

export function trial(returns){
  if(!Array.isArray(returns)||returns.length!==customers.length||
     !customers.every((_,i)=>typeof returns[i]==='boolean'))throw new TypeError('Choose six outcomes.');
  const later=customers.map((name,i)=>returns[i]?name:newBuyers[i]);
  const repeat=customers.filter(name=>later.includes(name)).length;
  const pct=Math.round(100*repeat/customers.length);
  const decision=repeat>=4?'Try another batch':'Talk to buyers first';
  const reason=repeat>=4
    ? 'The bakery reached its target. Repeat the test with a fresh group before investing in an app.'
    : 'Fewer than four came back. Ask what got in the way before changing the box, price or pickup time.';
  const rows=[customers,later].flatMap((week,i)=>week.map(name=>[i+1,name,8]));
  const csv=['Friday,Buyer,Price USD',...rows.map(r=>r.join(','))].join('\r\n')+'\r\n';
  return {later,repeat,pct,decision,reason,csv};
}
