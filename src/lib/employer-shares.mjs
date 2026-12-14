export const sizes=['Under 500 employees','Under 20 employees','20 to 499 employees','All employer sizes'];
const number=new Intl.NumberFormat('en-US');
function measure(count,total){
  const value=100*count/total;
  const rounded=Math.round(1000*count/total);
  const pct=count>0&&rounded===0?'<0.1%':count<total&&rounded===1000?'>99.9%':(rounded/10).toFixed(1)+'%';
  return {value,pct,counts:number.format(count)+' of '+number.format(total)};
}

export function employerChart(data,area,sector,band){
  const base=data.records[area+'-'+sector];
  if(!base||!Number.isInteger(band)||!sizes[band])return null;
  const location=data.areas.find(([code])=>code===area)[1];
  const industry=data.sectors.find(([code])=>code===sector)[1];
  const heading=band===3?location:sizes[band];
  const groups=[];
  function add(label,pair,totals){
    groups.push({label,firms:measure(pair[0],totals[0]),sites:measure(pair[1],totals[1])});
  }
  if(band===3){
    add(sizes[1],base[1],base[3]);
    add(sizes[2],base[2],base[3]);
    add('500 or more employees',base[3].map((n,i)=>n-base[0][i]),base[3]);
  }else{
    add(location,base[band],base[3]);
    if(area!=='00'){
      const us=data.records['00-'+sector];
      add('United States',us[band],us[3]);
    }
  }
  const codes=new URLSearchParams({region:area,sector,band:String(band)});
  const url='https://softwarejoe.com/blog/small-business-statistics/?'+codes+'#business-chart';
  const citation=[
    'Joe Fernandez, Software Joe. US Small Business Statistics by State and Industry. December 14, 2026.',
    industry+' · '+heading+' · 2022',
    ...groups.map(({label,firms,sites})=>label+' · '+firms.counts+' employer firms ('+firms.pct+'), '+sites.counts+' establishments ('+sites.pct+').'),
    'Company size applies to the enterprise. Each share uses all employer sizes in the same area and industry.',
    'Source · US Census Bureau, 2022 Statistics of U.S. Businesses. https://www.census.gov/data/datasets/2022/econ/susb/2022-susb.html',
    url
  ].join('\n');
  return {industry,heading,groups,url,citation,file:'employer-shares-2022-'+area+'-'+(sector==='--'?'all':sector)+'-'+band+'.png'};
}
