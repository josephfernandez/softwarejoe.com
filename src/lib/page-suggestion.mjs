// Match a complete public slug, never a partial keyword or a supplied URL.
function close(a,b){
  if(a.length>b.length)return close(b,a);
  if(b.length-a.length>1)return false;
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  if(a.length!==b.length)return a.slice(i)===b.slice(i+1);
  return a.slice(i+1)===b.slice(i+1)||
    (a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2));
}
const compact=text=>text.toLowerCase().replace(/[ _-]/g,'');

export function nearbyPage(index,phrase){
  if(!/^[a-z0-9 _-]{1,110}$/i.test(phrase))return;
  const wanted=compact(phrase);
  if(wanted.length<5)return;
  let suggestion,ambiguous=false;
  for(const row of index){
    if(!Array.isArray(row)||typeof row[0]!=='string'||typeof row[2]!=='string')continue;
    const match=/^\/(?:blog\/)?([a-z0-9-]+)\/$/.exec(row[0]);
    if(!match)continue;
    const slug=compact(match[1]);
    if(slug===wanted)return row;
    if(Math.min(slug.length,wanted.length)<8||!close(slug,wanted))continue;
    // AI and API are different subjects despite being one letter apart.
    if(wanted==='whatisanai'&&slug==='whatisanapi')continue;
    if(suggestion)ambiguous=true;
    suggestion=row;
  }
  return ambiguous?undefined:suggestion;
}

export function missingPage(index,path){
  const match=/^\/(?:blog\/|tools\/)?([a-z0-9_-]{5,110})(?:\.html|\/index\.html|\/)?$/i.exec(path);
  if(!match||!Array.isArray(index))return;
  const row=nearbyPage(index,match[1]);
  if(row&&row[0]!==path)return row;
}
