// One PO line, cumulative accepted receipts and earlier invoices, whole units only.
export function matchLine(raw) {
  const [ordered,received,prior,billed,orderPrice,billPrice]=raw.map((input,i)=>{
    const value=String(input).trim();
    const amount=i>=4;
    if(!(amount?/^\d{1,5}(?:\.\d{1,2})?$/:/^\d{1,5}$/).test(value) ||
       ((i===0||i===3)&&Number(value)===0)) {
      throw Object.assign(new RangeError(amount?'Enter a USD price from 0 to 99999.99 with at most two decimal places.':
        'Enter a whole number from '+(i===0||i===3?'1':'0')+' to 99999.'),{field:i});
    }
    return amount?Math.round(Number(value)*100):Number(value);
  });
  if(received>ordered)throw Object.assign(new RangeError('Received more than ordered. Reconcile the delivery with the order first.'),{field:1});
  if(prior>received)throw Object.assign(new RangeError('Earlier bills exceed receipts. Check those records first.'),{field:2});
  const available=received-prior;
  const matched=Math.min(billed,available);
  const extra=billed-matched;
  const excessCost=extra*billPrice;
  const difference=matched*(billPrice-orderPrice)||0;
  return {ordered,received,prior,billed,orderPrice,billPrice,available,matched,extra,excessCost,difference,
    status:extra?(difference?'Check quantity and price':'Check quantity'):(difference?'Check price':'Line matches')};
}
