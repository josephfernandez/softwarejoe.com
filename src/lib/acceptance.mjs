// Software Joe · Six examples for a fictional shop. No external calls.
// https://softwarejoe.com/blog/given-when-then-examples/
export const examples = [
  {
    id:'pickup', title:'A duplicate pickup scan',
    given:'an order needs North and South, and North has checked in',
    when:'North scans the same order again',
    then:'the customer still sees “Waiting for South”',
    input:{required:['North','South'],scans:['North','North']},
    expected:'Waiting for South',
    why:'Counting two scans is different from seeing both locations. Check each required location before changing the status.'
  },
  {
    id:'quote', title:'An outdated quote',
    given:'a customer has a link for revision 2 but the current quote is revision 3',
    when:'the customer approves revision 2',
    then:'the customer is asked to review revision 3',
    input:{current:3,clicked:2},
    expected:'Review revision 3',
    why:'A valid link can point to an old price. Compare the revision the customer saw with the current one.'
  },
  {
    id:'stock', title:'The last item in stock',
    given:'there is 1 lamp in stock',
    when:'a customer orders 2 lamps',
    then:'the customer sees “Only 1 available”',
    input:{stock:1,quantity:2},
    expected:'Only 1 available',
    why:'A yes or no stock flag cannot tell a shopper how many lamps they can buy. Compare the requested quantity with the available count.'
  },
  {
    id:'shipping', title:'Free shipping at the cutoff',
    given:'the shop offers free shipping on orders of $50 or more',
    when:'a customer checks out with exactly $50 of eligible items',
    then:'the shipping line shows $0',
    input:{threshold:5000,subtotal:5000,fee:600},
    expected:'$0 shipping',
    why:'“More than” excludes the exact amount. The offer includes it. Try $49.99 and $50.01 as the two neighboring cases.'
  },
  {
    id:'booking', title:'Back-to-back appointments',
    given:'a fitting runs from 9 AM to 10 AM with no cleanup time',
    when:'a customer requests the next hour starting at 10 AM',
    then:'the customer sees “Time available”',
    input:{start:540,end:600,requestStart:600,requestEnd:660},
    expected:'Time available',
    why:'Two bookings can touch without overlapping. A shop that needs cleanup time would have a different rule.'
  },
  {
    id:'reminder', title:'A canceled pickup reminder',
    given:'a pickup has a reminder scheduled and the customer has canceled',
    when:'the scheduled send time arrives',
    then:'the customer receives no reminder',
    input:{scheduled:true,canceled:true},
    expected:'No reminder',
    why:'The reminder was correct when it was queued. Check the current pickup status again when the message is due.'
  }
];

// Compare a first attempt with a revision. Inputs are already validated in
// these examples. Prices are in cents, appointment boundaries in minutes.
export function outcome(id,x,revised){
  switch(id){
    case 'pickup': {
      const missing=x.required.filter(site=>!x.scans.includes(site));
      const ready=revised?missing.length===0:x.scans.length>=x.required.length;
      return ready?'Ready for pickup':'Waiting for '+missing.join(' and ');
    }
    case 'quote':
      return revised&&x.clicked!==x.current?'Review revision '+x.current:'Quote approved';
    case 'stock':
      return (revised?x.quantity<=x.stock:x.stock>0)?'Order accepted':'Only '+x.stock+' available';
    case 'shipping': {
      const free=revised?x.subtotal>=x.threshold:x.subtotal>x.threshold;
      return '$'+(free?0:x.fee/100)+' shipping';
    }
    case 'booking': {
      const busy=revised?x.requestStart<x.end&&x.start<x.requestEnd:x.requestStart<=x.end&&x.start<=x.requestEnd;
      return busy?'Time taken':'Time available';
    }
    case 'reminder':
      return x.scheduled&&(!revised||!x.canceled)?'Reminder sent':'No reminder';
    default: throw Error('Unknown example');
  }
}

export function compare(example){
  return [false,true].map(revised=>{
    const actual=outcome(example.id,example.input,revised);
    return {actual,pass:actual===example.expected};
  });
}

export function scenario({title,given,when,then}){
  return ['Scenario: '+title,'  Given '+given,'  When '+when,'  Then '+then].join('\n');
}
export function feature(){
  return 'Feature: Shopping and pickup at a local shop\n\n'+examples.map(scenario).join('\n\n')+'\n';
}
