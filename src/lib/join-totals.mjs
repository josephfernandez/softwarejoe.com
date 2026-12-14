import {joinModel} from './joins.mjs';

// Keep the lab's shops, order numbers and pickup rows fixed. Vary just the order values.
export const prices=[80,95,120];
export const startPrices=[80,120,80];
export const match='ON o.shop = p.shop AND o.job = p.job';
export const queries={
  inner:'SELECT SUM(o.dollars)\nFROM orders o\nJOIN pickups p '+match,
  left:'SELECT SUM(o.dollars)\nFROM orders o\nLEFT JOIN pickups p '+match,
  distinct:'SELECT SUM(DISTINCT o.dollars)\nFROM orders o\nLEFT JOIN pickups p '+match,
  base:'SELECT SUM(dollars) FROM orders',
  summary:`WITH locations AS (
  SELECT shop, job, COUNT(*) AS n
  FROM pickups
  GROUP BY shop, job
)
SELECT SUM(o.dollars), SUM(COALESCE(p.n, 0))
FROM orders o
LEFT JOIN locations p
  ${match}`
};
const add=list=>list.reduce((a,b)=>a+b,0);
const outer=joinModel('LEFT').result;
const inner=joinModel('INNER').result;
export function totals(values){
  const dollars=rows=>rows.map(([order])=>values[order-1]);
  const all=dollars(outer);
  return {
    base:add(values),inner:add(dollars(inner)),left:add(all),
    distinct:add([...new Set(all)]),
    summary:add([...new Set(outer.map(([o])=>o))].map(o=>values[o-1]))
  };
}
export const samples=prices.flatMap(a=>prices.flatMap(b=>prices.map(c=>[a,b,c])));
export const scores=Object.fromEntries(Object.keys(queries).map(key=>[key,
  samples.filter(values=>totals(values)[key]===totals(values).base).length
]));
