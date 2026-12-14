// The source tables use S for a withheld estimate. Never draw it as zero.
const dates = [['202622','Oct 5–18'],['202623','Oct 19 – Nov 1'],['202624','Nov 2–15']];
const metrics = ['Business used AI','Staff used generative AI at work'];

export function seriesFor(rows,joint,group,size,heading) {
  const samples = dates.map(([period,date])=>{
    const cells = size ? joint[[group.slice(7),size,period].join('-')] :
      [7,8].flatMap(q=>rows[[group,period,q].join('-')].slice(0,2));
    const pair = [0,2].map(i=>{
      const [value,error]=cells.slice(i,i+2);
      if(value==='S' && error==='S') return null;
      if(![value,error].every(v=>/^\d+(\.\d+)?$/.test(v)&&Number(v)<=100)) throw Error('Unexpected Census value');
      return {value,error};
    });
    return {period,date,pair};
  });
  const file=['ai-use',group,size,'2026'].filter(Boolean).join('-').toLowerCase()+'.png';
  return {heading,samples,file,available:samples.some(r=>r.pair.some(Boolean))};
}

export function quotation(series,url) {
  const lines=series.samples.map(({date,pair})=>date+' · '+pair.map(m=>
    m ? m.value+'% (SE '+m.error+')' : 'Withheld').join(' / '));
  return ['AI use in 2026 · '+series.heading,metrics.join(' / '),...lines,
    'Both figures are percentages of US employers in this group. Standard errors (SE) are in percentage points. Differences may reflect sampling variation.',
    'US Census Bureau, Business Trends and Outlook Survey, questions 7 and 8. Analysis by Joe Fernandez, Software Joe.',url].join('\n');
}

export function drawSlide(canvas,series) {
  if(!series.available)throw Error('No estimates to plot');
  canvas.width=1920;
  canvas.height=1080;
  const c=canvas.getContext('2d');
  const dark='#103d33', muted='#48655e', green='#00755b', orange='#bf511b';
  function rect(x,y,w,h,color) {
    c.fillStyle=color;
    c.fillRect(x,y,w,h);
  }
  function text(value,x,y,size,weight=600,color=dark,align='left',width=1800){
    c.textAlign=align;
    c.fillStyle=color;
    do {
      c.font=weight+' '+size+'px "DM Sans", Arial, sans-serif';
      size--;
    } while(c.measureText(value).width>width && size>24);
    c.fillText(value,x,y,width);
  }
  rect(0,0,1920,1080,'#fffaf1');
  rect(0,0,1920,12,green);
  text('AI USE AT WORK     /     OCTOBER – NOVEMBER 2026',86,89,29,800,green);
  text('Software Joe',1834,89,39,800,dark,'right');
  text(series.heading,84,189,76,800,dark,'left',1750);
  text('Share of US employers in this group answering yes to each question',87,252,37,500,muted);
  rect(84,297,1752,565,'white');
  for(const [index,title] of metrics.entries()){
    const x=390+index*735, color=index?orange:green;
    text(title,x,366,36,750,color,'left',665);
    for(const pct of [0,25,50,75,100]){
      const px=x+4.4*pct;
      text(pct+'%',px,425,23,600,muted,'center');
      rect(px,445,2,380,'#d9e6df');
    }
    for(const [i,sample] of series.samples.entries()){
      const y=510+125*i;
      if(!index)text(sample.date,122,y+11,31,700,dark,'left',230);
      const m=sample.pair[index];
      if(m){
        rect(x,y-21,4.4*Number(m.value),42,color);
        text(m.value+'%',x+490,y+2,40,800);
        text('SE '+m.error+' pp',x+490,y+37,25,550,muted);
      }else text('Withheld',x+490,y+10,29,600,muted);
    }
  }
  text('SE is the standard error in percentage points (pp). Differences may reflect sampling variation.',86,924,29,500,muted);
  text('US Census Bureau · Business Trends and Outlook Survey · Questions 7 and 8',86,989,29,700);
  text('Joe Fernandez   /   softwarejoe.com/blog/ai-usage-statistics/',86,1033,29,600,green);
}
