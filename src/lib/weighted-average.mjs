const SCALE=1_000_000n;
export const limit=100;
// Keep the entered decimals exact until the final division.
function read(raw){
  const match=/^([+-]?)(?:(\d{1,12})(?:\.(\d{0,6}))?|\.(\d{1,6}))\s*(%?)$/.exec(raw);
  if(!match)return null;
  const whole=BigInt(match[2]||0),fraction=BigInt((match[3]||match[4]||'').padEnd(6,'0'));
  return {number:(whole*SCALE+fraction)*(match[1]==='-'?-1n:1n),percent:!!match[5]};
}
function ratio(n,d){
  const positive=n<0n?-n:n;
  const rounded=(positive*SCALE+d/2n)/d;
  const fraction=String(rounded%SCALE).padStart(6,'0').replace(/0+$/,'');
  return (n<0n&&rounded?'-':'')+String(rounded/SCALE)+(fraction?'.'+fraction:'');
}
const decimal=n=>ratio(n,SCALE);
export function calculate(pairs){
  if(pairs.length>limit)return {error:'Use up to '+limit+' rows.'};
  let total=0n,sum=0n,product=0n,valuesAreRates,weightsAreRates;
  const rows=[];
  for(const [i,pair] of pairs.entries()){
    const [left,right]=pair.map(s=>s.trim());
    if(!left&&!right)continue;
    const problem=(field,text)=>({error:'Row '+(i+1)+' · '+text,row:i,field});
    if(!left||!right)return problem(!left?0:1,'Enter both a value and a weight.');
    const value=read(left),weight=read(right);
    if(!value||!weight)return problem(!value?0:1,'Use a number with up to 12 digits and 6 decimal places. Leave out currency signs and commas.');
    if(weight.number<0n)return problem(1,'Use a weight of zero or more.');
    if(value.number!==0n){
      valuesAreRates??=value.percent;
      if(valuesAreRates!==value.percent)return problem(0,'Use % on every nonzero value or leave it off all of them.');
    }
    if(weight.number!==0n){
      weightsAreRates??=weight.percent;
      if(weightsAreRates!==weight.percent)return problem(1,'Use % on every nonzero weight or leave it off all of them.');
    }
    const x=value.number,w=weight.number;
    if(w>0n)sum+=x;
    total+=w;
    product+=x*w;
    rows.push({i,x,w,percent:value.percent});
  }
  if(!rows.length)return {empty:true};
  if(total===0n)return {error:'Give at least one row a positive weight.'};
  const unit=(valuesAreRates??rows.some(r=>r.percent))?'%':'',wu=weightsAreRates?'%':'';
  const count=rows.filter(r=>r.w>0n).length;
  return {
    average:ratio(product,SCALE*total)+unit,
    simple:ratio(sum,SCALE*BigInt(count))+unit,
    total:decimal(total)+wu,count,
    normalized:!!weightsAreRates&&total!==100n*SCALE,
    rounded:product%total!==0n,
    rows:rows.map(({i,x,w})=>({i,value:decimal(x)+unit,weight:decimal(w)+wu,
      share:ratio(w*100n,total)+'%',contribution:ratio(x*w,SCALE*total)+unit}))
  };
}
export function paste(text){
  if(text.length>12000)return {error:'Paste no more than 12,000 characters.'};
  const lines=text.replace(/\r\n?/g,'\n').split('\n').filter(s=>s.trim());
  if(!lines.length||lines.length>limit)return {error:'Paste 1 to '+limit+' rows.'};
  const pairs=[];
  for(const [i,line] of lines.entries()){
    const pair=line.includes('\t')?line.split('\t'):line.includes(',')?line.split(','):line.trim().split(/\s+/);
    if(pair.length!==2)return {error:'Row '+(i+1)+' · Paste two columns, value first and weight second.'};
    pairs.push(pair.map(t=>t.trim()));
  }
  const result=calculate(pairs);
  return result.error?{error:result.error}:{pairs};
}
export function csv(result){
  return ['Value,Weight,Share of total,Contribution',
    ...result.rows.map(r=>[r.value,r.weight,r.share,r.contribution].join(',')),
    'Weighted average,,,'+result.average,''].join('\r\n');
}
export function waits(sandwiches){
  if(!Number.isInteger(sandwiches)||sandwiches<0||sandwiches>100)throw RangeError('Expected 0 to 100 orders.');
  const coffee=100-sandwiches,elapsed=coffee+9*sandwiches;
  return {coffee,sandwiches,average:elapsed/100,change:(elapsed-280)/100};
}
