import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync,readdirSync} from 'node:fs';
import postcss from 'postcss';

// Astro builds a single stylesheet for all the conditional components in
// the blog route. Omit a rule only when every selector requires an absent
// component. A scope inside :not(), :has() or :is() isn't sufficient.
export function needed(node,scopes){
  if(node.type==='atrule'&&node.name==='media'&&node.nodes)
    return node.nodes.some(child=>needed(child,scopes));
  if(node.type!=='rule')return true;
  return node.selectors.some(selector=>{
    const match=selector.match(/^[\w\s.#*>+~-]*\[(data-astro-cid-[a-z0-9]+)\]/);
    return !match || scopes.has(match[1]);
  });
}

function sheet(dir,css,limit=2048){
  if(!css.trim())return '';
  if(/<\/style/i.test(css))throw new Error('Invalid style block');
  if(css.length<limit&&!/url\(/i.test(css))return '<style>'+css+'</style>';
  const hash=createHash('sha256').update(css).digest('hex').slice(0,16);
  const file='_astro/guide-'+hash+'.css';
  writeFileSync(new URL(file,dir),css);
  return '<link rel="stylesheet" href="/'+file+'">';
}

export function guideStyles(dir){
  const folder=new URL('blog/',dir);
  const pages=readdirSync(folder,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>{
    const file=new URL(d.name+'/index.html',folder);
    const html=readFileSync(file,'utf8');
    return {file,html,scopes:new Set(html.match(/data-astro-cid-[a-z0-9]+/g))};
  });
  const bundles=new Map();
  const pattern=/<link rel="stylesheet" href="\/(_astro\/[\w.-]+\.css)"\s*\/?>/g;
  for(const page of pages){
    const result=page.html.replace(pattern,(tag,file)=>{
      if(!bundles.has(file)){
        const nodes=postcss.parse(readFileSync(new URL(file,dir),'utf8')).nodes;
        const common=nodes.map(n=>pages.every(p=>needed(n,p.scopes)));
        // Preserve the exact cascade, including media queries. Serve a shared
        // run once from cache, and retain only the needed rules on either side.
        const runs=[];
        for(let i=0;i<nodes.length;i++){
          if(runs.at(-1)?.common!==common[i])runs.push({common:common[i],nodes:[]});
          runs.at(-1).nodes.push(nodes[i]);
        }
        bundles.set(file,common.every(Boolean)?null:runs.map(r=>r.common?
          {tag:sheet(dir,r.nodes.join(''))}:r));
      }
      const runs=bundles.get(file);
      if(!runs)return tag;
      return runs.map(r=>r.tag??sheet(dir,r.nodes.filter(n=>needed(n,page.scopes)).join(''),5500)).join('');
    });
    if(result!==page.html)writeFileSync(page.file,result);
  }
}
