import {training,evaluateBatch} from '../lib/pizza-inbox.mjs';

export function GET(){
  const runs=[evaluateBatch(false),evaluateBatch(false,true),evaluateBatch(true),evaluateBatch(true,true)];
  const rows=[
    ['Set','Message','Answer key','As trained','Ignore the','Review mixed','Both changes','Reason'],
    ...Object.entries(training).flatMap(([name,items])=>items.map(t=>['Train',t,name,'','','','',''])),
    ...runs[0].results.map(({text,target,why},i)=>['Test',text,target,...runs.map(run=>run.results[i].action),why])
  ];
  const csv=rows.map(row=>row.map(value=>'"'+value.replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n';
  return new Response(csv,{headers:{'Content-Type':'text/csv;charset=utf-8'}});
}
