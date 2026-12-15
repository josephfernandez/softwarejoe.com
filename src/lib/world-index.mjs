import {places,zoneFor,clean} from './zone-places.mjs';

// Adapted from GeoNames cities15000, countryInfo and admin1CodesASCII (CC BY 4.0).
// See public/place-data.txt. The URL carries only a stable ID, never a free-form city or offset.
export const isWorldCity=id=>/^geo:\d{1,10}$/.test(id);
let pending;
export function directory(){
  if(!pending)pending=fetch(new URL('./world-places.json',import.meta.url))
    .then(res=>{
      if(!res.ok)throw Error('City list unavailable');
      return res.json();
    }).then(([regions,rows])=>({regions,rows}))
    .catch(error=>{pending=null;throw error});
  return pending;
}
const available=new Map();
function usable(zone){
  if(!available.has(zone)){
    try{new Intl.DateTimeFormat('en',{timeZone:zone});available.set(zone,true)}
    catch{available.set(zone,false)}
  }
  return available.get(zone);
}
export function registerCities({regions,rows},ids){
  const wanted=new Set(ids.filter(id=>isWorldCity(id)&&!places.has(id)));
  if(!wanted.size)return;
  // Two cities in one country can follow different clocks. Keep their
  // regions in the copied text, chart headings and event widget too.
  const matches=rows.filter(row=>wanted.has('geo:'+row[0]));
  const names=new Set(matches.map(row=>row[1]));
  const counts=new Map();
  for(const [,name,index] of rows){
    if(!names.has(name))continue;
    const key=name+'|'+regions[index][1];
    counts.set(key,(counts.get(key)||0)+1);
  }
  for(const [num,name,index] of matches){
    const id='geo:'+num;
    const [zone,code,country,region,state]=regions[index];
    const detail=state||(region&&counts.get(name+'|'+code)>1?region+', '+code:country);
    if(usable(zone))places.set(id,{name:clean(detail)===clean(name)?name:name+' · '+detail,region:country,zone});
  }
}

const synonyms={US:'usa america',GB:'uk britain',AE:'uae',KR:'korea',NZ:'nz'};
export function worldIndex({regions,rows},base){
  const existing=new Map(base.map(e=>[zoneFor(e.value)+'|'+clean(e.text.split(' · ')[0]),e]));
  const locations=regions.map(([zone,code,country,region,state])=>({
    zone,enabled:usable(zone),area:[clean(country),clean(region),clean(code)],
    label:[region,country].filter((v,i,a)=>v&&a.indexOf(v)===i).join(', '),
    words:clean([region,state,code,country,synonyms[code]].join(' '))
  }));
  const result=[],matched=new Set();
  // The source is in descending population order, used to break ties.
  for(const [num,city,index,ascii=''] of rows){
    const area=locations[index];
    if(!area.enabled)continue;
    const name=clean(city);
    const native=existing.get(area.zone+'|'+name);
    const entry=native&&!matched.has(native.value)?native:null;
    if(entry)matched.add(entry.value);
    result.push({
      value:entry?.value||'geo:'+num,geo:'geo:'+num,name,
      area:area.area,text:city+' · '+(area.label.startsWith(city+', ')?area.label.slice(city.length+2):area.label),
      words:name+' '+clean(ascii)+' '+area.words+(entry?' '+entry.words:'')
    });
  }
  return [...base.filter(e=>!matched.has(e.value)),...result];
}
