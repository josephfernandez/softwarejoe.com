// Inputs are USD and whole hours. Convert USD to cents before multiplying.
export const defaults={rate:'100',monthly:'75',core:'64',web:'12',ios:'24',android:'24',apple:'99',play:'25',photos:false};
const dollars=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
export const usd=cents=>dollars.format(cents/100).replace(/\.00$/,'');
function cents(text){
  const [d,f='']=text.split('.');
  return Number(d)*100+Number(f.padEnd(2,'0'));
}
export function budget(form){
  const values={};
  for(const key of ['core','web','ios','android','rate','monthly','apple','play']){
    const text=String(form[key]??'').trim();
    const hour=['core','web','ios','android'].includes(key);
    if(!(hour?/^\d{1,5}$/:/^\d{1,5}(\.\d{1,2})?$/).test(text)){
      return {field:key,error:hour?'Enter whole hours from 0 to 99,999.':'Enter $0 to $99,999.99 without commas.'};
    }
    values[key]=hour?Number(text):cents(text);
  }
  const {core,web,ios,android,monthly,rate,apple,play}=values;
  const shared=core+(form.photos?12:0);
  const extra=form.photos?4:0;
  function option(name,clientHours,annual,once){
    const hours=shared+clientHours;
    const build=rate*hours;
    const year=build+annual+once+monthly*12;
    return {name,hours,build,annual,once,year,three:year+2*(annual+monthly*12)};
  }
  const rows=[
    option('Web',web+extra,0,0),
    option('iPhone',ios+extra,apple,0),
    option('Android',android+extra,0,play),
    option('iPhone + Android',ios+android+2*extra,apple,play)
  ];
  return {values,shared,rows,delta:rows[3].year-rows[1].year};
}
export function exportBudget(b){
  const cash=n=>(n/100).toFixed(2);
  const v=b.values;
  const output=[
    ['Launch option','Build hours','Build USD','Annual fee USD','One time fee USD','First year USD','Three years USD'],
    ...b.rows.map(r=>[r.name,r.hours,...[r.build,r.annual,r.once,r.year,r.three].map(cash)]),
    [],['Assumptions','Value'],
    ['Hourly rate USD',cash(v.rate)],['Monthly upkeep USD',cash(v.monthly)],
    ['Shared hours',v.core],['Web hours',v.web],['iPhone hours',v.ios],['Android hours',v.android],
    ['Photo upload shared hours',b.shared-v.core],['Photo upload hours per platform',b.shared===v.core?0:4],
    ['Source','https://softwarejoe.com/blog/how-much-does-it-cost-to-make-an-app/']
  ];
  return output.map(row=>row.join(',')).join('\r\n')+'\r\n';
}
