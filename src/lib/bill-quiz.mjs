import {matchLine} from './invoice-match.mjs';

// Ordered, delivered, already billed, agreed price, alternate quantity, side to return.
const sets=[
  [[9,9,0,24,12,0],[10,8,0,15,10,1],[18,17,2,16,16,1]],
  [[6,6,0,30,10,1],[20,18,0,10,20,0],[24,20,5,12,18,1]],
  [[8,8,0,18,9,1],[15,12,0,14,14,0],[30,28,4,7,28,0]]
];

export const billRounds=sets.map(set=>set.map(([ordered,received,prior,price,alternate,answer])=>{
  const due=received-prior;
  const total=due*price;
  const bills=[[due,price],[alternate,total/alternate]];
  if(!answer)bills.reverse();
  const checks=bills.map(([quantity,rate])=>matchLine([ordered,received,prior,quantity,price,rate]));
  return {ordered,received,prior,price,total,bills,checks,answer};
}));

export function billSet(hash){
  const match=/^#bill-quiz(?:-([23]))?$/.exec(hash);
  return match?Number(match[1]||1)-1:null;
}
export const roundHash=set=>'#bill-quiz'+(set?'-'+(set+1):'');
