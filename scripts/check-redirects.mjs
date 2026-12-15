import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';

// Only sitemap directories get permanent redirects. Keep API endpoints, files,
// custom redirects, noindex pages and unknown paths outside these patterns.
const read=file=>readFileSync(file,'utf8');
const paths=[...read('dist/sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(([,url])=>{
  const {origin,pathname}=new URL(url);
  assert.equal(origin,'https://softwarejoe.com');
  assert(/^\/(?:[a-z0-9-]+\/)*$/.test(pathname)&&!pathname.startsWith('/api/'),pathname);
  return pathname;
});
assert(paths.includes('/')&&paths.length===new Set(paths).size);
const aliases=new Map();
const folders=new Map();
for(const path of paths.sort()){
  aliases.set(path+'index.html',path);
  if(path==='/')continue;
  const bare=path.slice(0,-1);
  aliases.set(bare,path);
  const dir=bare.slice(0,bare.lastIndexOf('/')+1);
  if(!folders.has(dir))folders.set(dir,[]);
  folders.get(dir).push(bare.slice(dir.length));
}
const rules=[{source:'/index.html',destination:'/',permanent:true}];
for(const [dir,slugs] of folders){
  // Keep groups short as the library grows. Vercel makes the suffix optional
  // and captures the original slug once for both supported spellings.
  for(let i=0;i<slugs.length;i+=20){
    const group=slugs.slice(i,i+20);
    rules.push({source:dir+':page('+group.join('|')+')'+'{/index.html}?',destination:dir+':page/',permanent:true});
  }
}
const file='vercel.json';
const raw=read(file);
const newline=raw.includes('\r\n')?'\r\n':'\n';
const original=raw.replaceAll(/\r?\n/g,newline);
const config=JSON.parse(original);
const home=read('dist/index.html');
const calendar='https://cal.com/softwarejoe/30min';
assert(home.includes('id="book"')&&home.includes('href="'+calendar+'"'));
for(const name of ['meeting','meetingi','book','contact']){
  for(const suffix of ['','/']){
    const source='/'+name+suffix;
    const destination=name.startsWith('meeting')?calendar:'/#book';
    assert.deepEqual(config.redirects.filter(rule=>rule.source===source),[{source,destination,permanent:false}]);
  }
}
const generated=r=>r.source==='/index.html'||r.source.includes(':page(')&&r.source.endsWith('{/index.html}?');
const existing=config.redirects.filter(generated);
const block=rules.map(r=>'    '+JSON.stringify(r)).join(','+newline);
if(process.argv.includes('--write')){
  const old=existing.map(r=>'    '+JSON.stringify(r)).join(','+newline);
  assert(old&&original.includes(old),'Check the generated redirect block in vercel.json');
  const updated=original.replace(old,block);
  assert.deepEqual(JSON.parse(updated).redirects.filter(generated),rules);
  if(updated!==raw)writeFileSync(file,updated);
}else{
  assert.deepEqual(existing,rules,'Run npm run redirects:sync after adding, renaming or removing a page.');
}
// Never send internal navigation through an alias.
for(const path of paths){
  const html=read('dist'+path+'index.html');
  for(const [,href] of html.matchAll(/<a\b[^>]*?\bhref="([^"]*)"/g)){
    const dest=new URL(href,'https://softwarejoe.com'+path);
    if(dest.origin==='https://softwarejoe.com'){
      assert(!aliases.has(dest.pathname),path+' links to '+dest.pathname+' instead of '+aliases.get(dest.pathname));
    }
  }
}
console.log(aliases.size+' directory aliases for '+paths.length+' sitemap pages. Internal links use canonical paths.');
