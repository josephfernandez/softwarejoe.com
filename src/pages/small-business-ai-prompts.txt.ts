import {promptPack} from '../lib/business-prompts.mjs';
export const GET=()=>new Response(promptPack,{headers:{'Content-Type':'text/plain; charset=utf-8'}});
