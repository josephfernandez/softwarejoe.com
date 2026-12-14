import offsets from '../lib/office-offsets-2027.json';
export const GET=()=>new Response(JSON.stringify(offsets,null,2)+'\n',{headers:{'Content-Type':'application/json'}});
