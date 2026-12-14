// Google Workspace Business list prices in US cents per user per month.
// Verified 2026-12-14. The calculator page links to the rate and billing tables.
export const editions=[
  {name:'Business Starter',annual:700,flexible:840,storage:'30 GB',meet:100},
  {name:'Business Standard',annual:1400,flexible:1680,storage:'2 TB',meet:150},
  {name:'Business Plus',annual:2200,flexible:2640,storage:'5 TB',meet:500}
];
export const money=cents=>(cents/100).toLocaleString('en-US',{style:'currency',currency:'USD',minimumFractionDigits:cents%100?2:0});

export function team(count){
  if(!Number.isInteger(count)||count<1||count>300)throw RangeError('Enter 1 to 300 users.');
  return Array(12).fill(count);
}

// A January renewal makes the two sample start dates January and October.
export function initialSeason(params){
  const explicit=params.get('season');
  if(explicit!==null){
    if(explicit==='early')return 1;
    if(explicit==='late')return 10;
    return /^(?:[1-9]|10)$/.test(explicit)?Number(explicit):0;
  }
  return params.get('utm_source')==='youtube' && params.get('utm_medium')==='video'
    && ['workspace_billing','chairs_short'].includes(params.get('utm_campaign')) ? 1 : 0;
}

export function seasonalTeam(start){
  if(!Number.isInteger(start)||start<1||start>10)throw RangeError('Choose a start month from January to October.');
  return team(5).fill(10,start-1,start+2);
}

export function compare(users,edition){
  if(!Array.isArray(users)||users.length!==12||!editions.includes(edition))throw RangeError('Select an edition and enter 12 months.');
  let peak=0,annual=0,flexible=0,unused=0,needed=0;
  const rows=Array.from(users,(n,i)=>{
    if(!Number.isInteger(n)||n<1||n>300)throw RangeError('Month '+(i+1)+' needs a whole number from 1 to 300.');
    peak=Math.max(peak,n);
    const a=peak*edition.annual,f=n*edition.flexible;
    annual+=a;flexible+=f;unused+=peak-n;needed+=n;
    return {month:i+1,users:n,licenses:peak,unused:peak-n,annual:a,flexible:f};
  });
  const diff=flexible-annual;
  const summary=diff===0?'Both plans cost the same':
    (diff>0?'Annual':'Flexible')+' saves '+money(Math.abs(diff));
  return {rows,annual,flexible,unused,needed,peak,summary};
}

export function scheduleCSV(budget,edition){
  const usd=n=>(n/100).toFixed(2);
  return ['Month,Edition,Users needed,Annual licenses,Unused annual licenses,Annual unit USD,Flexible unit USD,Annual cost USD,Flexible cost USD',
    ...budget.rows.map(r=>[r.month,edition.name,r.users,r.licenses,r.unused,usd(edition.annual),usd(edition.flexible),usd(r.annual),usd(r.flexible)].join(',')),
    ['Year total',edition.name,budget.needed,budget.needed+budget.unused,budget.unused,'','',usd(budget.annual),usd(budget.flexible)].join(',')].join('\r\n')+'\r\n';
}
