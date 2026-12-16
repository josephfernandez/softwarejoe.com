// Fictional examples. Each correction belongs in the same conversation as its first prompt.
export const tasks = [
  {
    id:'marketing', label:'Marketing', title:'Write a promotion',
    quiz:{question:'Which line can stay in Saturday’s post?',choices:['Third loaf free','Second loaf half off'],answer:1,
      hint:'The bakery canceled the free loaf. Check the second message.',why:'The discount changed. The post still needs the same hours and in-store rule.'},
    prompt:'Write a social post under 40 words for Maple Bakery. On Saturday from 8 to 11 a.m., buy two loaves and get one free. In-store only. Use only these facts.',
    update:'We canceled the free loaf. Instead, the second loaf is half price. Rewrite the post using the same hours and location rules.',
    first:'Saturday, 8 to 11 a.m. at Maple Bakery. Buy two loaves and get one free when you shop in store.',
    revised:'Saturday, 8 to 11 a.m. at Maple Bakery. Buy one loaf and get the second half price. In-store only.',
    check:'Read the offer as a customer. Would you expect a free loaf after the change? Even a mention in a hashtag could mislead someone.'
  },
  {
    id:'leads', label:'Sales', title:'Follow up on a quote',
    quiz:{question:'What can you promise Lee?',choices:['A revised quote','Delivery on Friday'],answer:0,
      hint:'Lee asked for Friday. Dispatch hasn’t confirmed it.',why:'Six chairs need a new price. You can get a quote while dispatch checks Friday.'},
    prompt:'Draft a short email to Lee. We quoted $480 for four chairs. Lee asked about Friday delivery. Only dispatch can confirm a date. Ask for the delivery ZIP code.',
    update:'Lee just sent the ZIP code, 93001, and now wants six chairs. We have no updated quote yet. Revise the email.',
    first:'Hi Lee, our quote is $480 for four chairs. What’s your delivery ZIP code? I’ll check with dispatch about Friday.',
    revised:'Hi Lee, thanks for the ZIP code. I’ll get a new quote for six chairs and check with dispatch about Friday delivery.',
    check:'Check for a new price, a guaranteed date or another request for the ZIP code. The old quote doesn’t establish the price for six chairs.'
  },
  {
    id:'reviews', label:'Customer reviews', title:'Find a recurring issue',
    quiz:{question:'How many customers mentioned a wait?',choices:['1 of 3','2 of 3','1 of 2'],answer:2,
      hint:'A and C are the same person. Count that customer once on both sides.',why:'A reported a wait twice. B only mentioned the friendly staff.'},
    prompt:'Count distinct customers who mention a wait. Give the count, total customers and one next step. A said “Long line.” B said “Friendly staff.” C said “Waited 20 minutes.”',
    update:'Correction from our export. C is a second comment from A about the same visit. Recalculate and revise your next step.',
    first:'Two of three customers mention a wait. Check the time of each visit against the staffing schedule.',
    revised:'One of two customers mentions a wait. Check the timing of that visit and look for more reports before changing shifts.',
    check:'Both counts change. Two comments can come from one person. This tiny sample can help you decide what to investigate.'
  },
  {
    id:'stock', label:'Inventory', title:'Plan a supply order',
    quiz:{question:'What’s the smallest order that covers Friday?',choices:['3 packs','4 packs','5 packs'],answer:1,
      hint:'Monday is too late. Cover the 47 missing boxes in packs of 12. What’s the smallest order that works?',why:'Four packs add 48 boxes. With the 28 on hand, you’ll have one spare.'},
    prompt:'We need 75 boxes by Friday morning. We have 28 and expect 20 on Thursday. Extra boxes come in packs of 12. How many packs should I buy today to cover the gap? Show the math.',
    update:'The Thursday delivery just moved to Monday after the deadline. Update the order and tell me how many boxes will be left over.',
    first:'Buy 3 packs. The gap is 75 − 28 − 20 = 27 boxes. Three packs add 36, leaving 9 spare.',
    revised:'Buy 4 packs. The gap is 75 − 28 = 47 boxes. Four packs add 48, leaving 1 spare on Friday.',
    check:'Count only deliveries due before the deadline. Confirm the extra packs can arrive in time before placing the order.'
  },
  {
    id:'sales', label:'Sales reports', title:'Check a daily total',
    quiz:{question:'What are net sales after the correction?',choices:['$230','$250','$350'],answer:0,
      hint:'Count receipt 41 once, then deduct the $20 refund once.',why:'The three receipts add up to $250. The refund brings that down to $230.'},
    prompt:'Summarize today’s net sales. Receipt 41 was $120, receipt 42 was $80 and receipt 43 was $50. There was one $20 refund against receipt 42. Show your calculation.',
    update:'The register export repeated receipt 41 as a fourth row for $120. It has the same transaction ID. Show the raw total before refunds and the corrected net sales.',
    first:'The three receipts total $250. Subtract the $20 refund once for $230 in net sales.',
    revised:'The four rows add up to $370. Remove the repeated $120 and subtract the $20 refund once. Net sales stay at $230.',
    check:'Match transaction IDs before removing a row. Two customers can spend the same amount. Compare the result with your register before using it.'
  }
];

export const promptPack=[
  'Software Joe   /   AI prompts for small business',
  'https://softwarejoe.com/blog/how-to-use-ai-in-your-business/#business-prompts',
  'Start a fresh chat for each fictional task. Send the two messages one at a time in that chat. Compare both replies with the examples in the guide.',
  ...tasks.map((t,i)=>[(i+1)+'. '+t.label+' — '+t.title,'1. '+t.prompt,'2. '+t.update].join('\n\n'))
].join('\n\n')+'\n';
