import {promptPack} from '../lib/email-cases.mjs';
export const GET=()=>new Response(promptPack,{headers:{'Content-Type':'text/plain; charset=utf-8'}});
