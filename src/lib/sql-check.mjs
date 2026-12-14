import {datasets,setup,problems} from './sql-problems.mjs';

// Compare rows with a direct calculation on arrays, independent of the sample SQL.
export function expected(id,{orders,pickups}){
  const matches=(o,p)=>o[1]===p[1]&&o[2]===p[2];
  const hits=o=>pickups.filter(p=>matches(o,p));
  const ready=p=>p[4]==='Ready';
  const unique=values=>[...new Set(values)].sort();
  const sum=rows=>rows.reduce((total,o)=>total+o[3],0);
  const shops=unique(orders.map(o=>o[1]));
  const at=shop=>orders.filter(o=>o[1]===shop);
  switch(id){
    case 'ready':return pickups.filter(ready).map(p=>[p[0],p[3]]);
    case 'threshold':return orders.filter(o=>o[3]>=80).map(o=>[o[0],o[3]]);
    case 'places':return unique(pickups.filter(ready).map(p=>p[3])).map(v=>[v]);
    case 'top-two':return [...orders].sort((a,b)=>b[3]-a[3]||a[0]-b[0]).slice(0,2).map(o=>[o[0],o[3]]);
    case 'revenue':return shops.map(s=>[s,sum(at(s))]);
    case 'busy':return shops.map(s=>[s,at(s).length]).filter(r=>r[1]>=2);
    case 'ready-count':return unique(pickups.map(p=>p[1])).map(s=>[s,pickups.filter(p=>p[1]===s&&ready(p)).length]);
    case 'pairs':return orders.flatMap(o=>hits(o).map(p=>[o[0],p[0]]));
    case 'missing':return orders.filter(o=>!hits(o).length).map(o=>[o[0]]);
    case 'all-orders':return orders.flatMap(o=>{
      const rows=hits(o).filter(ready);
      return rows.length?rows.map(p=>[o[0],p[0]]):[[o[0],null]];
    });
    case 'counts':return orders.map(o=>[o[0],hits(o).length]);
    case 'orphan':return pickups.filter(p=>!orders.some(o=>matches(o,p))).map(p=>[p[0],p[1]]);
    case 'running':return orders.map(o=>[o[0],sum(at(o[1]).filter(v=>v[0]<=o[0]))]);
    case 'ties':return orders.map(o=>[o[0],1+new Set(at(o[1]).map(v=>v[3]).filter(v=>v>o[3])).size]);
    case 'totals':return [[sum(orders),pickups.filter(p=>orders.some(o=>matches(o,p))).length]];
    default:throw Error('Unknown exercise.');
  }
}

export function compareRows(rows,wanted){
  for(let i=0;i<Math.max(rows.length,wanted.length);i++){
    if(!wanted[i])return {i,message:'Extra row '+(i+1)};
    if(!rows[i])return {i,message:'Missing row '+(i+1)};
    if(rows[i].length!==wanted[i].length)return {i,message:'Expected '+wanted[i].length+' columns'};
    const j=rows[i].findIndex((v,k)=>v!==wanted[i][k]);
    if(j>=0)return {i,message:'Check row '+(i+1)+', column '+(j+1)};
  }
  return null;
}

export function runChecks(SQL,id,source){
  const problem=problems.find(p=>p.id===id);
  if(!problem||source.length>4000)throw Error('Choose a problem and use up to 4,000 characters.');
  const sql=source.trim().replace(/^(?:(?:--[^\n]*(?:\n|$)|\/\*[\s\S]*?\*\/)\s*)+/,'');
  if(!/^(SELECT|WITH)\b/i.test(sql)||sql.includes('\0'))throw Error('Start with SELECT or WITH. Use one read-only query.');
  return datasets.map(data=>{
    const db=new SQL.Database();
    try{
      db.run(setup(data));
      db.run('PRAGMA query_only = ON;');
      let cols;
      const rows=[];
      for(const stmt of db.iterateStatements(sql)){
        if(cols)throw Error('Run just one query at a time.');
        cols=stmt.getColumnNames();
        if(!cols.length||cols.length>10)throw Error('Select between 1 and 10 columns.');
        while(stmt.step()){
          if(rows.length>=50)throw Error('More than 50 rows. Check the join or add LIMIT.');
          const row=stmt.get();
          if(row.some(x=>x instanceof Uint8Array||String(x).length>150))throw Error('Use numbers or short text values.');
          rows.push(row);
        }
      }
      if(!cols)throw Error('Enter a query.');
      const wanted=expected(id,data);
      return {rows,cols:cols.map(c=>c.slice(0,55)),mismatch:compareRows(rows,wanted)};
    }finally{db.close();}
  });
}

export function worksheet(){
  return ['-- Software Joe | 15 SQLite practice problems',
    '-- https://softwarejoe.com/sql-practice/?utm_source=sql_worksheet&utm_medium=referral&utm_campaign=sql_practice',
    '-- Open a new SQLite database. Run the setup, then fix each starter query.',
    '-- Try the other datasets online to check your results.',
    setup(datasets[0]),
    ...problems.map(p=>'\n-- '+p.n+'. '+p.title+'\n-- '+p.task+'\n'+p.starter)
  ].join('\n')+'\n';
}
