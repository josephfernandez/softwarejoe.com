// Google Workspace Business list prices in US cents per user per month.
// Verified 2026-12-15. The calculator page links to the rate and billing tables.
export const editions=[
  {name:'Business Starter',annual:700,flexible:840,storage:'30 GB',gb:30,meet:100,record:false},
  {name:'Business Standard',annual:1400,flexible:1680,storage:'2 TB',gb:2000,meet:150,record:true},
  {name:'Business Plus',annual:2200,flexible:2640,storage:'5 TB',gb:5000,meet:500,record:true}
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

// Count only active users, so seasonal accounts never mask a storage gap.
export function matchEdition(users,storage,guests,record){
  if(!Number.isInteger(storage)||storage<0||storage>9999999)
    throw RangeError('Enter 0 to 9,999,999 whole GB for the team.');
  if(!Number.isInteger(guests)||guests<0||guests>99999)
    throw RangeError('Enter 0 to 99,999 people for the largest call.');
  if(typeof record!=='boolean')throw TypeError('Choose whether to record.');
  const starter=compare(users,editions[0]);
  const smallest=Math.min(...users);
  const checks=editions.map(plan=>{
    const capacity=smallest*plan.gb;
    const reasons=[];
    if(capacity<storage)reasons.push('only '+capacity.toLocaleString('en-US')+' GB pooled');
    if(plan.meet<guests)reasons.push('a '+plan.meet+'-person call limit');
    if(record&&!plan.record)reasons.push('no Meet recording');
    return {plan,capacity,reasons};
  });
  const index=checks.findIndex(row=>row.reasons.length===0);
  const previous=checks[index<0?checks.length-1:index-1];
  const budget=index<0?null:compare(users,editions[index]);
  const delta=budget?Math.min(budget.annual,budget.flexible)-Math.min(starter.annual,starter.flexible):null;
  return {smallest,index,previous,budget,delta};
}

export function scheduleCSV(budget,edition){
  const usd=n=>(n/100).toFixed(2);
  return ['Month,Edition,Users needed,Annual licenses,Unused annual licenses,Annual unit USD,Flexible unit USD,Annual cost USD,Flexible cost USD',
    ...budget.rows.map(r=>[r.month,edition.name,r.users,r.licenses,r.unused,usd(edition.annual),usd(edition.flexible),usd(r.annual),usd(r.flexible)].join(',')),
    ['Year total',edition.name,budget.needed,budget.needed+budget.unused,budget.unused,'','',usd(budget.annual),usd(budget.flexible)].join(',')].join('\r\n')+'\r\n';
}
