import {officeYear,locations,city} from './office-year.mjs';

export function pairUrl(from,to,date){
  const slug=zone=>zone.split('/')[1].toLowerCase();
  return 'https://softwarejoe.com/time-zone-converter/?offices='+[slug(from),slug(to),date].join(',')+'#year';
}
export function comparisons(from){
  return locations.filter(to=>to!==from).map(to=>{
    const {total,days,earliest,latest}=officeYear(from,to);
    const peak=Math.max(...days.map(d=>d.minutes));
    const best=days.find(d=>d.minutes===peak).date;
    const start=earliest?(earliest===latest?earliest:earliest+'–'+latest):total?'Varies':'None';
    return {from,to,name:city(to),total,best,start,hours:total/60,href:pairUrl(from,to,best)};
  }).sort((a,b)=>b.total-a.total||a.name.localeCompare(b.name,'en'));
}
