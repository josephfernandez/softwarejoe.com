export const sample = [
  {name:"Joe’s list", header:['SKU','Product','Price per box'], rows:[
    ['0071','Plain',15],['0072','Glazed',18],['0073','Cinnamon',20]
  ]},
  {name:"Bill’s list", header:['Product','Price per box','SKU'], rows:[
    ['Glazed',21,'0072'],['Plain',15,'0071'],['Chocolate',22,'0074']
  ]}
];

const label = value => String(value).trim().toLowerCase();

export function align(lists) {
  const header = lists[0].header.map(value=>String(value).trim());
  const rows = lists.flatMap(({header:fields,rows,numbers,name},side)=>{
    const labels = fields.map(label);
    if (labels.includes('') || new Set(labels).size !== labels.length)
      throw Error('Give each column a unique name in row 1.');
    const indices = header.map(value=>labels.indexOf(label(value)));
    if (indices.includes(-1) || labels.length !== indices.length)
      throw Error('Use the same column names in both sheets. The order can differ.');
    return rows.map((row,i)=>({
      side, name, number:numbers?.[i] ?? i+2, values:indices.map(j=>row[j] ?? '')
    }));
  });
  return {header,rows};
}

// A repeated ID on either side makes the whole group ambiguous.
export function groupRows({rows}, key) {
  if (key === -1) return rows.map(row=>({items:[row],reason:'Stacked'}));
  const groups = new Map();
  for (const row of rows) {
    const id = String(row.values[key]).trim();
    if (!groups.has(id)) groups.set(id,[]);
    groups.get(id).push(row);
  }
  return Array.from(groups,([id,items])=>{
    if (!id) return {id,items,reason:'Missing ID',blocked:true};
    if (items.length > new Set(items.map(r=>r.side)).size)
      return {id,items,reason:'Repeated ID',blocked:true};
    if (items.length === 1) return {id,items,reason:'Unique'};
    const [a,b]=items;
    const changed=a.values.map((v,i)=>v!==b.values[i]);
    if (!changed.some(Boolean)) return {id,items,reason:'Identical'};
    return {id,items,changed,reason:'Changed'};
  });
}

export function outcome(group) {
  if (group.blocked) return -1;
  return group.changed ? group.choice ?? -1 : 0;
}

export function report({header},groups) {
  const columns = ['Source','File and sheet','Excel row','Reason','Decision',...header];
  const merged = [header], review = [columns], log = [columns];
  for (const group of groups) {
    const winner = outcome(group);
    group.items.forEach(({side,name,number,values},i)=>{
      const decision = winner<0 ? 'Review' : i===winner ? 'Kept' : 'Set aside';
      const line = [side===0?'First':'Second',name,number,group.reason,decision,...values];
      log.push(line);
      if (winner<0) review.push(line);
      if (winner===i) merged.push(values);
    });
  }
  return {Merged:merged,Review:review,Log:log};
}
