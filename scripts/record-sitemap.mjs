import {readFileSync,writeFileSync} from 'node:fs';
import {indexFor,readChildren,readRecord,record,recordFile} from './sitemap-index.mjs';

const dir=new URL('../dist/',import.meta.url);
const index=new URL('sitemap-index.xml',dir);
const xml=readFileSync(index,'utf8');
const files=readChildren(dir,xml);
const previous=readRecord(),next={},contents=new Map();
for(const [name,{bytes,mtime}] of files){
  next[name]=record(bytes,mtime,previous[name]);
  contents.set(name,bytes);
}
const revised=indexFor(xml,contents,next);
if(process.argv.includes('--write')){
  if(JSON.stringify(previous)!==JSON.stringify(next)){
    writeFileSync(recordFile,JSON.stringify(next,null,2)+'\n');
  }
  if(xml!==revised){
    writeFileSync(index,revised);
    if(files.size>1)writeFileSync(new URL('sitemap.xml',dir),revised);
  }
}else if(xml!==revised||JSON.stringify(previous)!==JSON.stringify(next)){
  throw Error('Sitemap changed. Run npm run sitemap:prepare and review scripts/sitemap-files.json.');
}
console.log('Sitemap file times checked',next);
