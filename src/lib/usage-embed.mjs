// Portable markup. Use only the selected survey fields, never the visitor's URL.
const escape=text=>String(text).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
const labels=['Used AI in a business function','Had staff using generative AI for work'];
function measure(point,i){
  const label=labels[i];
  if(!point)return '<div style="margin-top:16px">'+label+' · Withheld by Census</div>';
  const {value,error}=point;
  if(![value,error].every(n=>/^\d+(\.\d+)?$/.test(n)&&Number(n)<=100))throw Error('Invalid estimate');
  return `<div style="margin-top:16px">${label}
<div><strong style="font-size:1.4em">${value}%</strong> · SE ${error}</div>
<div aria-hidden="true" style="background:#e6eeeb;border-radius:6px;overflow:hidden"><div style="height:10px;width:${value}%;background:${i?'#b65020':'#00755b'}"></div></div></div>`;
}
export function chartHTML(heading,{pair,date,period},selection){
  if(!pair.some(Boolean))return '';
  const query=new URLSearchParams();
  for(const key of ['group','size'])if(selection.has(key))query.set(key,selection.get(key));
  query.set('period',period);
  return `<figure style="box-sizing:border-box;max-width:620px;margin:0 auto;padding:18px;background:white;color:#103d33;border:1px solid #b6cec7;border-radius:16px;font:16px/1.45 system-ui,sans-serif;overflow-wrap:anywhere">
<figcaption><strong style="font-size:1.25em">AI use · ${escape(heading)}</strong><br>Share of US employers in this group · ${escape(date)}, 2026</figcaption>
${pair.map(measure).join('\n')}
<div style="margin-top:18px;color:#3c5a53;font-size:0.875em">Bars run from 0 to 100%. Standard errors (SE) are in percentage points. Differences may reflect sampling variation.<br>
<a style="color:#00654f" href="https://www.census.gov/hfp/btos/data_downloads" rel="noreferrer">US Census Bureau, Business Trends and Outlook Survey</a> · Questions 7 and 8<br>
<a style="color:#00654f" href="https://softwarejoe.com/blog/ai-usage-statistics/?${escape(query)}#usage" rel="nofollow noreferrer">Compare groups at Software Joe</a></div>
</figure>`;
}
export function chartDocument(markup){
  return '<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>US business AI use in 2026</title></head><body>\n'+markup+'\n</body></html>\n';
}
