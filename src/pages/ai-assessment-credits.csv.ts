import type { APIRoute } from 'astro';
import { checked, credits } from '../lib/assessment-credits.mjs';

export const GET: APIRoute = () => {
  const fields=['provider','offer','fee_dollars_as_listed','price_type','window_days','condition','source','checked'];
  const rows=credits.map(r=>[r.provider,r.offer,r.fee,r.starting?'starting':'listed',r.days,r.rule,r.source,checked]);
  const body=[fields,...rows].map(row=>row.map(value=>typeof value==='number'?value:'"'+value.replaceAll('"','""')+'"').join(',')).join('\r\n');
  return new Response(body+'\r\n',{headers:{'Content-Type':'text/csv; charset=utf-8'}});
};
