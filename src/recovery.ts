import { readFileSync } from 'node:fs';

export const tests = {
  voice:{
    title:'AI appointment scheduling after an interruption',
    slug:'ai-voice-agent-testing', file:'voice-confirm', count:240,
    result:'A clear second request recovered 16 missed corrections. A strict wording rule also held every paraphrase.',
    method:'Two synthetic voices, 48 initial clips and five reply conditions. Compare the last recognized time with two confirmation rules.'
  },
  document:{
    title:'Invoice validation and the review queue',
    slug:'invoice-ocr-accuracy', file:'invoice-review', count:60,
    result:'Checking the receipt and unit price passed 20 invoices and sent 40 to review. No incorrect invoice passed that rule in the test.',
    method:'RapidOCR on 60 fictional invoices with matched purchase orders and receipts. Compare format, order and receipt checks.'
  },
  webhook:{
    title:'Webhook delivery after an interrupted update',
    slug:'webhook-retries', file:'order-recovery', count:92,
    result:'A saved send queue prevented five missing tickets but produced five duplicates. A unique key at the receiver stopped the repeats.',
    method:'Replay 23 delivery and interruption cases under four policies using separate SQLite databases for orders and packing tickets.'
  }
};
export type Kind = keyof typeof tests;
export function followUpRecord(kind:Kind) {
  const item=tests[kind];
  const url='https://softwarejoe.com/blog/'+item.slug+'/#follow-up';
  return {
    '@context':'https://schema.org','@type':'Dataset','@id':url+'-dataset',url,
    name:item.title,description:item.method+' '+item.result,
    creator:{'@type':'Person','@id':'https://softwarejoe.com/about/#joe',name:'Joe Fernandez'},
    publisher:{'@type':'Organization','@id':'https://softwarejoe.com/#business',name:'Software Joe'},
    datePublished:'2026-12-13',measurementTechnique:item.method,
    distribution:{'@type':'DataDownload',encodingFormat:'text/csv',contentUrl:'https://softwarejoe.com/'+item.file+'.csv'}
  };
}
// These exports have quoted values, doubled quotes and one physical line per case.
export function results(csv:string,count:number):Record<string,string>[] {
  const [columns,...records]=readFileSync('public/'+csv,'utf8').trim().split(/\r?\n/).map(line=>
    Array.from(line.matchAll(/(?:^|,)("(?:[^"]|"")*"|[^,]*)/g),m=>m[1].startsWith('"')?m[1].slice(1,-1).replaceAll('""','"'):m[1]));
  if(records.length!==count||records.some(r=>r.length!==columns.length))throw Error('Check '+csv);
  return records.map(values=>Object.fromEntries(columns.map((name,i)=>[name,values[i]])));
}
