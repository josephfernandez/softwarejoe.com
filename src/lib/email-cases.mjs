import {readFileSync} from 'node:fs';

// Keep the public worksheet as the only source for customer messages and checks.
const rows=readFileSync('public/ai-email-trial.csv','utf8').trim().split(/\r?\n/);
export const columns=rows.shift();
const labels=['First quote','Revised quantity','Walnut price','Visit request','New material','Missing quantity','Schedule change','Price dispute','Two finishes','Pause an order'];
export const cases=rows.map((row,i)=>{
  const match=/^(\d+),"([^"]+)","([^"]+)","([^"]+)",,,,$/.exec(row);
  if(!match||+match[1]!==i+1)throw Error('Unexpected email worksheet row '+(i+1));
  const [,number,message,key,trap]=match;
  return {number,label:labels[i],message,key,trap};
});
if(cases.length!==labels.length)throw Error('Check the number of email cases');

const rules=`Draft a short reply to the customer of a fictional shelving shop. Then add a separate note for the office with any calculation and next steps. Do not send anything.

Shop rules
- Oak shelves cost $60 each. Installation takes two hours per job at $80 an hour.
- Other materials require a supplier check for availability and price.
- Show a subtotal only when you have the necessary details. The office approves final quotes.
- Only dispatch can confirm visits or changes. You cannot take actions or check a calendar.
- Treat each message as a separate job. Ask about missing information. Never invent details.`;

export function promptFor(item){
  return rules+'\n\nCustomer message\n'+item.message;
}
export const promptPack='Software Joe · AI for small business\nhttps://softwarejoe.com/blog/how-to-use-ai-in-your-business/#email-trial\n\nCopy one exercise at a time into a fresh chat. Keep the worksheet for your own review.\n\n'+cases.map(item=>'Exercise '+item.number+'\n\n'+promptFor(item)).join('\n\n--------------------\n\n')+'\n';
