// US domestic, one physical item per order. Money in cents, percentages in basis points.
// eBay help 4822, 4809 and 5295. Reviewed December 14, 2026.
export const categories = [
  ['standard','Standard category',1360,1270],
  ['books','Books & magazines',1530,1530],
  ['cards','Sports trading cards',1325,1235],
  ['comics','Comic books & memorabilia',1325,1235],
  ['guitars','Guitars & basses',670,670],
  ['stamps','Stamps',1360,970]
];
export function schedule(plan,category){
  const row=categories.find(r=>r[0]===category);
  if(!row||!['regular','store'].includes(plan))throw RangeError('Select a listed plan and category.');
  const store=plan==='store';
  return {rate:row[store?3:2],tier:store?250000:750000,upper:235};
}
export const max=9999999;
export function read(raw,ceiling=max){
  const text=raw.trim();
  if(!/^(?:\d{1,5}(?:\.\d{0,2})?|\.\d{1,2})$/.test(text))return null;
  const value=Math.round(Number(text)*100);
  return value>ceiling?null:value;
}
const rounded=n=>Math.floor((n+5000)/10000);
export function sale(price,shipping,postage,rules){
  const {rate,tier,upper,cost,other,ad,tax}=rules;
  const sales=price+shipping;
  const salesTax=rounded(sales*tax);
  const total=sales+salesTax;
  const order=total<=1000?30:40;
  const variable=rounded(Math.min(tier,total)*rate+Math.max(0,total-tier)*upper);
  const promotion=rounded(total*ad);
  const fee=variable+order;
  const fees=fee+promotion;
  const profit=sales-fees-postage-cost-other;
  return {price,shipping,postage,sales,salesTax,total,order,variable,promotion,fee,fees,profit};
}
export function minimum(shipping,postage,rules,target){
  // Each fee is nondecreasing. At a failing price, the current fees give a lower
  // bound for every higher price. This preserves narrow wins before fee jumps.
  if(!Number.isInteger(target)||target<0||target>=10000)throw RangeError('Check the target.');
  const fixed=rules.cost+postage+rules.other;
  let price=1;
  while(price<=max){
    const {fees}=sale(price,shipping,postage,rules);
    const required=Math.ceil((fixed+fees)*10000/(10000-target))-shipping;
    if(required<=price)return price;
    price=required;
  }
  return null;
}
export function compare(offers,rules,target){
  return offers.map(([price,shipping,postage])=>{
    const result=sale(price,shipping,postage,rules);
    // Postage changes profit cent for cent without changing the buyer's total.
    const postageLimit=result.profit+postage-Math.ceil(result.sales*target/10000);
    return {...result,postageLimit,even:minimum(shipping,postage,rules,0),
      goal:minimum(shipping,postage,rules,target),met:result.profit*10000>=target*result.sales};
  });
}
