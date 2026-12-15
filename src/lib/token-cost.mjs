// A conversation is one request, or two requests with the first exchange
// resubmitted. Counts cover message text only, with no caching discount.
export function callsFor([prompt,reply,update,revised],both=true){
  const calls=[[prompt,reply]];
  if(both)calls.push([prompt+reply+update,revised]);
  return calls;
}

function units(value){
  if(typeof value!=='string'||!/^(?:\d{1,6}(?:\.\d{0,6})?|\.\d{1,6})$/.test(value))return null;
  const [a,b='']=value.split('.');
  return BigInt(a+b.padEnd(6,'0'));
}

// Rates are dollars per million tokens. All arithmetic stays in trillionths
// of a dollar until display, even for tiny individual requests.
export function tokenCost(calls,volume,inputRate,outputRate){
  const a=units(inputRate),b=units(outputRate);
  if(a===null||b===null||!Number.isInteger(volume)||volume<1||volume>10000000||
    !calls.length||calls.length>2||calls.some(row=>row.length!==2||
    row.some(n=>!Number.isInteger(n)||n<0||n>10000000)))return null;
  const inputs=calls.reduce((s,r)=>s+r[0],0),outputs=calls.reduce((s,r)=>s+r[1],0);
  const cost=BigInt(inputs)*a+BigInt(outputs)*b;
  return {inputs,outputs,cost,monthly:cost*BigInt(volume)};
}

export function money(value){
  const rounded=(value+500000n)/1000000n;
  if(value>0n&&rounded===0n)return 'under $0.000001';
  const dollars=(rounded/1000000n).toLocaleString('en-US');
  const fraction=String(rounded%1000000n).padStart(6,'0').replace(/0+$/,'').padEnd(2,'0');
  return '$'+dollars+'.'+fraction;
}
