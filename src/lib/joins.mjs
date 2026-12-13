// The two shops in the pickup exercise use the same order number.
// ID is a row label in these tables. Job is the shop's order number.
export const orders=[
  [1,'Oak',42],[2,'Elm',42],[3,'Oak',77]
];
export const pickups=[
  [1,'Oak',42,'North','Ready'],[2,'Oak',42,'South','Hold'],
  [3,'Elm',42,'North','Ready'],[4,'Elm',90,'West','Ready']
];
export const joins=['INNER','LEFT','RIGHT','FULL','CROSS'];
export const filters=['all','on','where'];
export const schema=`-- Software Joe | SQL join visualizer | Fictional data
-- https://softwarejoe.com/sql-join-visualizer/
-- Run once in a fresh SQLite database.
CREATE TABLE orders (id INTEGER PRIMARY KEY, shop TEXT, job INTEGER);
CREATE TABLE pickups (id INTEGER PRIMARY KEY, shop TEXT, job INTEGER, place TEXT, state TEXT);
INSERT INTO orders VALUES
${orders.map(r=>'  ('+r.map(sqlValue).join(', ')+')').join(',\n')};
INSERT INTO pickups VALUES
${pickups.map(r=>'  ('+r.map(sqlValue).join(', ')+')').join(',\n')};`;
function sqlValue(v){return typeof v==='string'?"'"+v+"'":v}
export function joinModel(kind='INNER',key='both',filter='all'){
  if(!joins.includes(kind)||!['both','job'].includes(key)||!filters.includes(filter))throw new Error('Unknown option');
  const cross=kind==='CROSS';
  if(cross){key='both';filter='all'}
  const condition=cross?'':'\n  ON o.job = p.job'+(key==='both'?'\n AND o.shop = p.shop':'')+
    (filter==='on'?"\n AND p.state = 'Ready'":'');
  const sql=`SELECT o.id AS order_row,
       p.id AS pickup_row
FROM orders AS o
${kind} JOIN pickups AS p${condition}${filter==='where'?"\nWHERE p.state = 'Ready'":''}
ORDER BY o.id IS NULL, o.id, p.id;`;
  const rows=[],matched=new Set();
  for(const o of orders){
    const hits=pickups.filter(p=>cross||(p[2]===o[2]&&(key==='job'||p[1]===o[1])&&(filter!=='on'||p[4]==='Ready')));
    for(const p of hits){rows.push([o[0],p[0]]);matched.add(p[0])}
    if(!hits.length&&['LEFT','FULL'].includes(kind))rows.push([o[0],null]);
  }
  if(['RIGHT','FULL'].includes(kind))for(const p of pickups)if(!matched.has(p[0]))rows.push([null,p[0]]);
  const result=rows.filter(([,p])=>filter!=='where'||(p!==null&&pickups[p-1][4]==='Ready'));
  return {kind,key,filter,sql,result};
}
export function explain(model,pair){
  const [a,b]=pair;
  const order=orders.find(row=>row[0]===a);
  const pickup=pickups.find(row=>row[0]===b);
  if(!order)return 'Pickup P'+b+' has no match under this rule. '+model.kind+' JOIN keeps it and fills the order side with NULL.';
  if(!pickup)return 'Order O'+a+' has no matching pickup. '+model.kind+' JOIN keeps it and fills the pickup side with NULL.';
  if(model.kind==='CROSS')return 'CROSS JOIN pairs every order with every pickup. This row needs no matching values.';
  if(order[1]!==pickup[1])return 'Wrong shop. Both rows say 42, but '+order[1]+' and '+pickup[1]+' are different shops. Match on both columns to separate them.';
  return 'Both rows belong to '+order[1]+' order '+order[2]+'. Pickup P'+b+' is at '+pickup[3]+'.'+(a===1&&model.key==='both'&&model.filter==='all'?' Oak has two pickups, so order O1 appears twice.':'');
}
