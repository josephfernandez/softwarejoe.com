import {results} from './recovery';

// CaseLink numbers refer to the one-based position in each published case viewer.
const invoice=results('document-test.csv',48)[15];
const phone=results('voice-confirm.csv',240)[5];
const receipt=results('invoice-review.csv',60)[3];
const late=results('webhook-test.csv',48)[1];
const tickets=results('order-recovery.csv',92).filter(row=>row.Case==='4');
if(invoice.Units!=='36'||invoice['Read units']!=='4136'||invoice.Condition!=='Correction'||
  phone['Original rule']!=='Friday eight'||phone.Repeat!=='Monday two'||
  receipt.Ordered!=='61'||receipt.Received!=='54'||receipt['Cents per unit']!=='415'||
  receipt['Read total']!=='224.10'||receipt.Receipt!=='Correct pass'||
  late.Sequence!=='1 > 3 > 2'||late.Dedup!=='Open x 5'||late.Version!=='Canceled'||
  !tickets.some(t=>t.Policy==='Outbox'&&t.Fault==='After send'&&t.Tickets==='2')||
  !tickets.some(t=>t.Policy==='Keyed'&&t.Tickets==='1'&&t.Attempts==='2')){
  throw Error('Check the quiz against the underlying experiments.');
}
export const quiz=[
  {
    topic:'Invoice scan',
    prompt:'What quantity did the scanner record?',
    setup:'Someone crossed out 41 and wrote 36 next to it. Guess what ended up in the Units field.',
    image:'/test-forms/04-Correction.png',
    choices:['36 units','41 units','4,136 units'],correct:2,
    lesson:'The scanner joined the two numbers. A digits-only check would accept 4,136. Compare the quantity with what arrived before releasing the invoice.',
    proof:'Inspect invoice 04',url:'/blog/invoice-ocr-accuracy/?sample=16#sample'
  },
  {
    topic:'Appointment booking',
    prompt:'Which slot did the first transcript produce?',
    setup:'A caller switched from Friday at eight to Monday at two. Another voice spoke over the correction. The booking rule takes the last complete weekday and time it can find.',
    evidence:[['First transcript',phone['First text']]],
    choices:['Friday at eight','Monday at two','No appointment'],correct:0,
    lesson:'“One day” lost the weekday. Friday was the only complete slot left. When the caller repeated “Please book Monday at two” in a clear turn, the second rule recovered Monday.',
    proof:'Read both transcripts',url:'/blog/ai-voice-agent-testing/?review=6#review'
  },
  {
    topic:'Partial delivery',
    prompt:'Does this invoice match the delivery?',
    setup:'This shop allows partial deliveries. It pays only for units received at the agreed price. There are no other fees.',
    evidence:[['Ordered','61 units at $4.15 each'],['Received','54 units'],['Invoice','54 units for $224.10']],
    choices:['Hold it. Seven units are missing.','Pass it. The delivery and bill match.','Hold it. The price is wrong.'],correct:1,
    lesson:'54 × $4.15 = $224.10. The order still has seven units outstanding. A rule requiring the full order quantity sent this valid bill to review.',
    proof:'Compare the three checks',url:'/blog/invoice-ocr-accuracy/?review=4#review'
  },
  {
    topic:'Order updates',
    prompt:'What did the warehouse see at the end?',
    setup:'The app applies updates in arrival order, skipping repeated IDs. All three IDs are unique. Higher versions were written later.',
    evidence:[['Arrived first','Version 1 · Open for 2 units'],['Second','Version 3 · Canceled'],['Last','Version 2 · Open for 5 units']],
    choices:['Canceled','Open for 2 units','Open for 5 units'],correct:2,
    lesson:'Version 2 arrived late and reopened the order. Keeping the highest version preserved the cancellation.',
    proof:'Replay the delivery order',url:'/blog/webhook-retries/?sample=2#sample'
  },
  {
    topic:'Packing desk',
    prompt:'How many packing tickets did the desk record?',
    setup:'The desk made a ticket. Before the sender could mark the job done, the sender stopped. It tried again on restart. The desk makes a ticket for every request it receives.',
    evidence:[['First attempt','Delivered · confirmation lost'],['Retry','Delivered · confirmed']],
    choices:['One','Two','None'],correct:1,
    lesson:'The desk received two requests for one job. In the second test, both attempts carried the same key. The desk recognized the retry and made just one ticket.',
    proof:'See the recorded tickets',url:'/blog/webhook-retries/?review=4#review'
  }
];
