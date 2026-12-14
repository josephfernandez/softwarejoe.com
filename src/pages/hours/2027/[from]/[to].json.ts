import type { APIRoute } from 'astro';
import {locations, officeYear} from '../../../../lib/office-year.mjs';
import {key,summary} from '../../../../lib/hours-api.mjs';

export function getStaticPaths() {
  return locations.flatMap(from => locations.filter(to=>from!==to).map(to=>({
    params:{from:key(from), to:key(to)}, props:{from,to}
  })));
}

export const GET:APIRoute = ({props:{from,to}}) =>
  new Response(JSON.stringify(summary(officeYear(from,to)),null,2)+'\n',{
    headers:{'Content-Type':'application/json; charset=utf-8'}
  });
