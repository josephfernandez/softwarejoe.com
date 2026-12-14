// Amounts in cents, percentages in basis points. Round labor once at the job level.
const decimal = (s) => {
  const text=String(s??'').trim();
  if(!/^(?:\d{1,8}|\d{1,2}(?:,\d{3}){1,2})(?:\.\d{1,2})?$|^\.\d{1,2}$/.test(text))return null;
  const [whole,frac='']=text.replaceAll(',','').split('.');
  return BigInt(whole)*100n+BigInt(frac.padEnd(2,'0'));
};
const round=(n,d)=>(n+d/2n)/d;
const percent=(profit,base)=>Number(round((profit<0?-profit:profit)*10000n,base))*(profit<0?-1:1)/100;
export function price({cost,mode,value,job}){
  let cents=decimal(cost),labor;
  if(job){
    const parts=[job.hours,job.rate,job.materials,job.other].map(decimal);
    if(parts.includes(null))return {error:'Fill in all four job costs. Use 0 for an unused item and up to two decimal places.'};
    const [hours,rate,materials,other]=parts;
    labor=round(hours*rate,100n);
    cents=labor+materials+other;
  }
  if(!cents||cents>9999999999n)return {error:'Enter a cost of $0.01 to $99,999,999.99. Use up to two decimal places.'};
  const n=decimal(value);
  if(n===null)return {error:'Use a nonnegative number with up to two decimal places.'};
  let sale;
  if(mode==='markup'){
    if(n>1000000n)return {error:'Use a markup from 0% to 10,000%.'};
    sale=round(cents*(10000n+n),10000n);
  }else if(mode==='margin'){
    if(n>=10000n)return {error:'Enter a target margin below 100%.'};
    sale=(cents*10000n+9999n-n)/(10000n-n);
  }else if(mode==='sale'){
    if(!n)return {error:'Enter a selling price above zero.'};
    sale=n;
  }else throw new Error('Invalid pricing mode');
  if(sale>9999999999n)return {error:'The resulting price exceeds $99,999,999.99. Try a smaller amount.'};
  const profit=sale-cents;
  return {cost:Number(cents)/100,labor:job?Number(labor)/100:null,price:Number(sale)/100,profit:Number(profit)/100,
    markup:percent(profit,cents),margin:percent(profit,sale)};
}

// Round the discounted unit price once. Compare whole cents with the target
// before rounding any displayed percentage.
export function discountCheck(quote, discount, minimum) {
  const off = decimal(discount);
  if (off === null || off >= 10000n) return {error:'Enter a discount from 0% to 99.99%.'};
  const floor = price({cost:quote.cost, mode:'margin', value:minimum});
  if (floor.error) return {error:'Minimum margin: '+floor.error};
  const cents = decimal(quote.price);
  const reduced = round(cents*(10000n-off),10000n);
  if (!reduced) return {error:'This discount rounds the price to zero. Try a smaller percentage.'};
  const cost = decimal(quote.cost);
  const profit = reduced-cost;
  const baseline = cents-cost;
  const minPrice = decimal(floor.price);
  return {
    price:Number(reduced)/100, profit:Number(profit)/100, margin:percent(profit,reduced),
    minimum:floor.price, meets:reduced>=minPrice, room:Number(cents-minPrice)/100,
    units:profit>0n ? Number((100n*baseline+profit-1n)/profit) : null
  };
}

// At a fixed selling price, find the last whole cent that meets each target.
// All costs here must be positive, just as in the forward calculator.
export function costLimits(sellingPrice,target){
  const sale=decimal(sellingPrice), rate=decimal(target);
  if(!sale)return {error:'Enter a selling price from $0.01 to $99,999,999.99 with up to two decimal places.'};
  if(rate===null||rate>1000000n)return {error:'Enter a target from 0% to 10,000% with up to two decimal places.'};
  const margin=rate>=10000n?0n:sale*(10000n-rate)/10000n;
  const markup=sale*10000n/(10000n+rate);
  if(!markup)return {error:'Even a $0.01 cost would miss both targets. Raise the price or lower the target.'};
  const limit=cents=>cents?{cost:Number(cents)/100,profit:Number(sale-cents)/100}:null;
  return {margin:limit(margin),markup:limit(markup),target:Number(rate)/100,
    gap:margin?Number(markup-margin)/100:null};
}

// Divide the remaining budget in cents so every item can have the same price.
export function supplierLimits(limits, fixed, quantity, quote='') {
  if (limits.error) return {error:limits.error};
  const spent=decimal(fixed);
  if (spent===null) return {error:'Enter other costs in dollars, using 0 if there are none.'};
  const count=String(quantity??'').trim();
  if (!/^[0-9]{1,6}$/.test(count)||BigInt(count)===0n) return {error:'Enter a whole quantity from 1 to 999999.'};
  const units=BigInt(count);
  const compare=String(quote??'').trim()!=='';
  const offer=compare?decimal(quote):null;
  if (compare&&!offer) return {error:'Enter a positive unit price with up to two decimal places or leave it blank.'};
  if (compare && offer*units+spent>9999999999n) return {error:'Total costs exceed $99,999,999.99. Check the quantity and prices.'};
  function split(limit) {
    if (!limit) return null;
    const available=decimal(limit.cost)-spent;
    const each=available>0n?available/units:0n;
    return {
      available:Number(available)/100,
      each:Number(each)/100,
      difference:compare?Number(available-offer*units)/100:null
    };
  }
  return {margin:split(limits.margin),markup:split(limits.markup)};
}
