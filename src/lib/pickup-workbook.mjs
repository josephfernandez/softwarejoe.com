import {strFromU8, strToU8, unzipSync, zipSync} from 'fflate';
import {analyze, signals, valid} from './pickups.mjs';

// Patch only the input cells and cached results of this version of the Excel
// template. Excel still recalculates the original formulas when inputs change.
function fill(files, number, edits) {
  const path = 'xl/worksheets/sheet'+number+'.xml';
  const xml = strFromU8(files[path]);
  let count = 0;
  const result = xml.replace(/<c r="([A-Z]+\d+)"([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g,
    (cell, ref, attrs, content) => {
      if (!edits.has(ref)) return cell;
      count++;
      const value = edits.get(ref);
      const open = '<c r="'+ref+'"'+attrs.replace(/ t="[^"]*"/,'');
      if (content?.startsWith('<f>')) {
        const type = typeof value === 'string' && value ? ' t="str"' : '';
        return open+type+'>'+content.replace(/<v>.*?<\/v>/,'<v>'+value+'</v>')+'</c>';
      }
      // Only the fixed shop names, points and ID from the demo are inserted.
      return value ? open+' t="inlineStr"><is><t>'+value+'</t></is></c>' : open+'/>';
    });
  if (count !== edits.size) throw new Error('Unexpected pickup workbook layout');
  files[path] = strToU8(result);
}

export function pickupWorkbook(template, code) {
  if (!valid(code)) throw new Error('Invalid pickup case');
  const files = unzipSync(template);
  const log = new Map();
  const {rows} = analyze(code);
  const totals = {A:0, B:0, C:0};
  for (let i=0; i<5; i++) {
    const ch = code[i];
    const signal = signals[ch];
    const decision = rows[i]?.values[2];
    const ready = decision === 'Oak' || decision === 'Elm';
    const order = !signal?.shop ? 0 : ch === 'C' ? 2 : 1;
    if (order) totals[ch]++;
    const values = {
      B: signal ? signal.shop || 'Oak' : '',
      C: order ? '42' : '',
      D: signal ? signal.point || 'North' : '',
      E: ready ? 'Ready' : decision || '',
      G: order, H: !order ? 0 : ch === 'B' ? 2 : 1,
      I: !order ? 0 : order === 1 ? totals.A : totals.C,
      J: order === 1 ? totals.B : 0
    };
    for (const [col,value] of Object.entries(values)) log.set(col+(8+i), value);
  }
  fill(files, 1, log);
  fill(files, 2, new Map([['F8', totals.A && totals.B ? 'Ready' : 'Wait'], ['F9', totals.C ? 'Ready' : 'Wait']]));
  return zipSync(files);
}
