import init from 'sql.js';
import wasm from 'sql.js/dist/sql-wasm-browser.wasm?url';
import {runChecks} from './sql-check.mjs';

self.onmessage=async({data:{id,source}})=>{
  try{
    const SQL=await init({locateFile:()=>wasm});
    self.postMessage({running:true});
    self.postMessage({results:runChecks(SQL,id,source)});
  }catch(e){
    self.postMessage({error:String(e.message||'Check your query.').slice(0,225)});
  }
};
