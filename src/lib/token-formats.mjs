// Serialize a header and a prefix of rows. The cell values stay strings.
export function formatTable(table, rows, format){
  const block=table.slice(0,rows+1);
  if(format==='csv'){
    const cell=value=>/[",\r\n]/.test(value)?'"'+value.replaceAll('"','""')+'"':value;
    return block.map(row=>row.map(cell).join(',')).join('\n');
  }
  if(format==='arrays')return JSON.stringify(block);
  if(format!=='objects'&&format!=='indented')throw new Error('Check format');
  const records=block.slice(1).map(row=>Object.fromEntries(block[0].map((key,i)=>[key,row[i]])));
  return JSON.stringify(records,null,format==='indented'?2:0);
}
export function difference([csv,arrays,objects]){
  const saved=objects-csv;
  return 'CSV uses '+saved+' fewer tokens than compact objects ('+(100*saved/objects).toFixed(1)+'% less). JSON rows use '+(arrays-csv)+' more than CSV.';
}
