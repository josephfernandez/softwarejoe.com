import {createHash} from 'node:crypto';
import {readFileSync,statSync} from 'node:fs';

export const recordFile=new URL('./sitemap-files.json',import.meta.url);
export const readRecord=()=>JSON.parse(readFileSync(recordFile,'utf8'));

function hash(bytes){
  return createHash('sha256').update(bytes).digest('hex');
}

function matches(entry,bytes,now){
  const ms=Date.parse(entry?.modified);
  return Number.isFinite(ms) && ms<=now && new Date(ms).toISOString()===entry.modified && entry.sha256===hash(bytes);
}

// Run explicitly when preparing a release. Keep the first recorded generation
// time of an unchanged file across builds, even if the file system mtime moved.
export function record(bytes,mtime,prior,now=Date.now()){
  if(matches(prior,bytes,now))return prior;
  if(!Number.isFinite(mtime.valueOf())||mtime>now)throw Error('Check sitemap file time before recording it');
  return {sha256:hash(bytes),modified:mtime.toISOString()};
}

export function indexFor(xml,files,records,now=Date.now()){
  // Astro supplies the latest page date. A file can change without any
  // page date changing, e.g. a URL is removed or a video is added.
  const clean=xml.replace(/<lastmod>[^<]+<\/lastmod>/g,'');
  return clean.replace(/<loc>https:\/\/softwarejoe\.com\/(sitemap-\d+\.xml)<\/loc>/g,(loc,name)=>{
    const entry=records[name],bytes=files.get(name);
    if(!bytes||!matches(entry,bytes,now))return loc;
    return loc+'<lastmod>'+entry.modified+'</lastmod>';
  });
}

export function readChildren(dir,xml){
  const children=new Map();
  for(const [,name] of xml.matchAll(/<loc>https:\/\/softwarejoe\.com\/(sitemap-\d+\.xml)<\/loc>/g)){
    const path=new URL(name,dir);
    const bytes=readFileSync(path);
    if(!bytes.includes('<urlset ')||!bytes.includes('</urlset>'))throw Error('Invalid sitemap '+name);
    children.set(name,{bytes,mtime:statSync(path).mtime});
  }
  if(!children.size||children.size!==(xml.match(/<loc>/g)||[]).length)throw Error('Review unexpected sitemap locations');
  return children;
}
