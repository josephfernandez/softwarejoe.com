export const workflows=[
  ['Appointment reminder','A visit is confirmed.','Booking number and appointment date','Schedule a reminder for the day before.','The visit moves or gets canceled.','I check my calendar and remove the old reminder.'],
  ['Return deadline','A package arrives.','Order and item number','Set a reminder before the stated return deadline.','The seller changes the deadline or the item goes back.','I check the current policy and update the reminder.'],
  ['Freelance design review','A client sends feedback.','Project and draft version','Create one revision task.','The client comments on an older draft.','The designer confirms which draft to edit.'],
  ['Quote approval','A customer signs an estimate.','Customer and quote number','Open one job for scheduling.','A new price is waiting for approval.','The estimator checks the latest signed version.'],
  ['Supplier invoice','A supplier emails a bill.','Supplier and invoice number','Prepare one invoice draft.','The quantity differs from the delivery receipt.','The receiver checks what actually arrived.'],
  ['Startup onboarding','A team accepts a trial invitation.','Team and invitation ID','Create one shared workspace.','The invite expired or refers to a different team.','The account owner confirms membership.']
];

const ink='#123e34', paper='#fffaf1', line='#367562', green='#c9efdc', gold='#ffda7b';
const safe=value=>value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function clean(value){
  return value.replace(/[\u0000-\u001f\u007f\ufffe\uffff]/g,' ').replace(/\s+/g,' ').trim();
}

// Wrap at word boundaries, falling back to graphemes for a long ID or a language without spaces.
export function lines(value,width,measure){
  const result=[];
  let current='';
  for(const word of clean(value).split(' ')){
    const next=current?current+' '+word:word;
    if(measure(next)<=width){current=next;continue}
    if(current)result.push(current);
    current=word;
    if(measure(word)<=width)continue;
    current='';
    const units=typeof Intl.Segmenter==='function'
      ?Array.from(new Intl.Segmenter().segment(word),item=>item.segment):Array.from(word);
    for(const unit of units){
      if(current&&measure(current+unit)>width){result.push(current);current=''}
      current+=unit;
    }
  }
  if(current)result.push(current);
  return result;
}

export function flowchart([name,start,key,action,condition,review],measure){
  const nodes=[];
  const box=(x,y,w,h,color,outline='none')=>nodes.push(
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="15" fill="${color}" stroke="${outline}" stroke-width="1.6"/>`);
  const path=(d,color=line)=>nodes.push(`<path d="${d}" fill="none" stroke="${color}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`);
  const arrow=(x,y)=>path(`M${x-6} ${y-7}l6 7 6-7`);
  const text=(x,y,label,size=21,color=ink,weight=400,anchor='middle')=>nodes.push(
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${color}">${safe(label)}</text>`);
  const wrap=(label,width=450,size=21,bold=false)=>lines(label,width,s=>measure(s,size,bold));
  const heading=wrap(name,490,32,true);
  let y=65+heading.length*37;
  nodes.push(`<path d="M0 0h560v${y}H0Z" fill="${ink}"/>`);
  path('M28 37v-6h18v6m-9-6v-7',gold);
  text(59,36,'WORKFLOW AUTOMATION',15,gold,700,'start');
  heading.forEach((value,i)=>text(26,76+i*37,value,32,paper,700,'start'));
  y+=20;
  for(const [label,body,fill] of [['START',start,'white'],['MATCH THE RECORD',key,'white'],['PAUSE IF THIS IS TRUE',condition,gold]]){
    const parts=wrap(body);
    const height=56+parts.length*26;
    box(34,y,492,height,fill,fill==='white'?'#aec9bc':'none');
    text(280,y+27,label,15,ink,700);
    parts.forEach((str,i)=>text(280,y+54+i*26,str));
    y+=height;
    if(fill==='white'){
      path(`M280 ${y}v28`);arrow(280,y+28);y+=31;
    }
  }
  const left=wrap(action,206),right=wrap(review,206);
  const height=58+Math.max(left.length,right.length)*26;
  path(`M280 ${y}v21M146 ${y+60}v-39h268v39`);
  for(const [i,label,body,fill] of [[0,'NO',left,green],[1,'YES',right,'#ffe9c6']]){
    const x=146+i*268;
    arrow(x,y+60);
    box(x-32,y+6,64,30,ink);
    text(x,y+26,label,15,'white',700);
    box(x-124,y+64,248,height,fill);
    text(x,y+93,i?'ASK FOR REVIEW':'DO ONCE',16,ink,700);
    body.forEach((str,j)=>text(x,y+121+26*j,str));
  }
  y+=height+64;
  text(280,y+33,'Same message twice? Keep one action or review.',18,ink,700);
  text(280,y+61,'softwarejoe.com/blog/workflow-automation/',16,line);
  const h=y+80;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 ${h}" width="1120" height="${2*h}" font-family="Arial,sans-serif"><title>${safe(clean(name))} workflow</title><rect width="560" height="${h}" fill="${paper}"/>${nodes.join('')}</svg>`;
  return {svg,width:1120,height:2*h};
}

export function drawWorkflow(values){
  const ctx=document.createElement('canvas').getContext('2d');
  return flowchart(values,(s,size,bold)=>{
    ctx.font=(bold?'bold ':'')+size+'px Arial,sans-serif';
    return ctx.measureText(s).width;
  });
}
