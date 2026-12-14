// The export is drawn only on request. Every figure is also in the accessible text.
export async function drawEmployerChart(chart){
  await document.fonts.ready;
  const canvas=document.createElement('canvas');
  canvas.width=1600;
  canvas.height=500+chart.groups.length*260;
  const ctx=canvas.getContext('2d');
  const ink='#123b32',muted='#395951',teal='#00745d',ochre='#aa4d15';
  function rect(x,y,w,h,color){
    ctx.fillStyle=color;
    ctx.fillRect(x,y,w,h);
  }
  function text(label,x,y,size,weight=650,color=ink,right=false,limit=1440){
    ctx.fillStyle=color;
    ctx.textAlign=right?'right':'left';
    ctx.font=weight+' '+size+'px "DM Sans",sans-serif';
    ctx.fillText(label,x,y,limit);
  }
  rect(0,0,1600,canvas.height,'#fffaf0');
  rect(0,0,1600,102,ink);
  text('EMPLOYER FIRMS AND ESTABLISHMENTS    /    2022',80,66,32,750,'#fffaf0');
  text('Software Joe',1520,68,42,800,'#ffdc7a',true);
  if(chart.industry.length>42){
    const split=chart.industry.lastIndexOf(' ',Math.ceil(chart.industry.length/2)+5);
    text(chart.industry.slice(0,split),78,158,48,800);
    text(chart.industry.slice(split+1),78,211,48,800);
    text(chart.heading,80,270,37,650,muted);
  }else{
    text(chart.industry,78,195,68,800);
    text(chart.heading,80,257,42,650,muted);
  }
  chart.groups.forEach(({label,firms,sites},i)=>{
    const y=300+260*i;
    rect(80,y,1440,2,'#c5d3ca');
    text(label,80,y+57,41,800);
    for(const [j,kind,row,color] of [[0,'Firms',firms,teal],[1,'Establishments',sites,ochre]]){
      const top=y+91+j*76;
      text(kind,80,top+34,33,650);
      rect(365,top,500,40,'#e2e9e1');
      rect(365,top,5*row.value,40,color);
      text(row.pct,1055,top+36,42,800,color,true,179);
      text(row.counts,1520,top+32,31,600,muted,true,440);
    }
  });
  const end=canvas.height;
  rect(80,end-198,1440,2,'#c5d3ca');
  text('Each share uses the count for all employer sizes in the same area and industry.',80,end-137,32);
  text('Employee counts apply to the company as a whole. One firm can operate several establishments.',80,end-91,30,500,muted);
  text('US Census Bureau · 2022 Statistics of U.S. Businesses',80,end-34,27,650,muted);
  text('softwarejoe.com/blog/small-business-statistics/',1520,end-34,27,650,teal,true);
  return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error('Image export unavailable')),'image/png'));
}
