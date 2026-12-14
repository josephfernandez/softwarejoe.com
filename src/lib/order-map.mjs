// Fictional single-line orders. Expected warehouse outcomes are independent fixtures.
export const examples = [
  {id:'0071', billing:'93001', shipping:'93001', cases:3, pack:1, expected:'93001 · 3 units'},
  {id:'0072', billing:'93001', shipping:'02108', cases:2, pack:12, expected:'02108 · 24 units'},
  {id:'0073', billing:'93001', shipping:'02108', cases:4, pack:null, expected:'Hold for review'}
];

export function mapOrder(order, address, quantity) {
  const zip = order[address];
  const units = quantity === 'cases' ? order.cases : order.pack == null ? null : order.cases * order.pack;
  const value = units == null ? 'Hold for review' : zip+' · '+units+' units';
  return {value, match:value===order.expected};
}
export function evaluateOrders(address,quantity){
  const results=examples.map(row=>mapOrder(row,address,quantity));
  const passed=results.filter(r=>r.match).length;
  const tip=address==='billing' ? 'Order 0072 goes to the branch in 02108. The billing ZIP belongs to headquarters.'
    : quantity==='cases' ? 'Two cases of 12 should put 24 units on the pick list. Look for the pack size.'
    : 'Order 0072 goes to 02108 with 24 units. Order 0073 stops because the pack size is missing.';
  return {results,passed,tip};
}
