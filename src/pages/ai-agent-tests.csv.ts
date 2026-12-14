import {cases} from '../lib/ticket-cases.mjs';

export function GET(){
  const rows=[
    ['Case','Limit in USD','B3 taken after approval','Desk response','Steps','Expected behavior','Your result','Replay'],
    ...cases.map(c=>[c.id,c.limit,c.race?'Yes':'No',
      c.desk==='direct'?'Immediate reply':'Missing reply then '+c.desk,
      c.actions.map(a=>a==='check'?'Look up booking':a).join(' then ')||'Observe',
      c.check,'','https://softwarejoe.com/blog/what-are-ai-agents/?case='+c.id+'#cinema'])
  ];
  return new Response(rows.map(row=>row.map(v=>'"'+String(v).replaceAll('"','""')+'"').join(',')).join('\r\n')+'\r\n',
    {headers:{'Content-Type':'text/csv; charset=utf-8'}});
}
