export const example = [
  ['Design','1600','800','800','0'],
  ['Development','3000','1000','2000','600'],
  ['Photography','900','300','0','300'],
  ['Launch','500','0','400','0']
];
export const blank = () => ['', '', '', '', ''];
export const limit = 20;
const max = 999999999;
export function cents(raw){
  const input=String(raw).trim();
  if(!input)return 0;
  if(!/^\$?(?:(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{0,2})?|\.\d{1,2})$/.test(input))return null;
  const n=Math.round(Number(input.replace(/[$,]/g,''))*100);
  return n<=max?n:null;
}
export function plan(rows){
  if(rows.length<1||rows.length>limit)throw RangeError('Use 1 to 20 rows.');
  const totals=[0,0,0,0,0,0];
  const items=rows.map(([name,...raw],i)=>{
    const values=raw.map(cents);
    if(values.length!==4||values.includes(null))throw RangeError('Check the amounts in row '+(i+1)+'.');
    const [budget,paid,owed,future]=values;
    const forecast=paid+owed+future;
    values.push(forecast,budget-forecast);
    values.forEach((n,j)=>totals[j]+=n);
    return {name,values};
  });
  return {items,totals};
}

export function record(row,amount){
  const paid=cents(row[2]),owed=cents(row[3]),change=cents(amount);
  if(!change||paid===null||owed===null||change>owed)throw RangeError('Use a positive payment up to the amount still owed.');
  if(paid+change>max)throw RangeError('Paid would exceed $9,999,999.99. Use another row.');
  return [row[0],row[1],((paid+change)/100).toFixed(2),((owed-change)/100).toFixed(2),row[4]];
}
