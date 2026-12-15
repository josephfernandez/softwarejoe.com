// Inputs are cents, whole sold units and a target measured in hundredths of a percent.
export function salesMix(a,b,target){
  const valid=(n,min,max)=>Number.isSafeInteger(n)&&n>=min&&n<=max;
  if(![a,b].every(x=>x&&valid(x.cost,0,100000000)&&valid(x.price,1,100000000)&&valid(x.units,0,100000))
      || !valid(target,0,10000))throw RangeError('Check the prices, quantities and target.');
  const count=a.units+b.units;
  if(!valid(count,1,100000))throw RangeError('Use 1 to 100,000 units in total.');
  // Work in integer cents through the comparison. Rounding a displayed margin can hide a miss.
  const surplus=x=>BigInt(x.price-x.cost)*10000n-BigInt(x.price)*BigInt(target);
  const ka=surplus(a),kb=surplus(b);
  function outcome(n){
    const revenue=a.price*n+b.price*(count-n);
    const cost=a.cost*n+b.cost*(count-n);
    const profit=revenue-cost;
    return {a:n,b:count-n,revenue,cost,profit,margin:profit/revenue*100};
  }
  const current=outcome(a.units);
  const meets=ka*BigInt(a.units)+kb*BigInt(b.units)>=0n;
  if(ka<0n&&kb<0n)return {current,meets,range:'none',boundary:null};
  if(ka>=0n&&kb>=0n)return {current,meets,range:'all',boundary:null};
  // At a fixed unit count each substitution changes the surplus by a constant.
  const [high,low]=ka>kb?[ka,kb]:[kb,ka];
  const step=high-low;
  const needed=Number((-low*BigInt(count)+step-1n)/step);
  return {current,meets,range:ka>kb?'A':'B',boundary:outcome(ka>kb?needed:count-needed)};
}
