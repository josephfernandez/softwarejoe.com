import {readFileSync} from 'node:fs';
import names from './employer-counts.json';

const states='AL AK AZ AR CA CO CT DE DC FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split(' ');
export const places=names.areas.slice(1).map(([,label],i)=>[states[i],label]);
places.push(['PR','Puerto Rico']);

export const rows:Record<string,string[]>= {};
for(const line of readFileSync('public/ai-usage-2026.csv','utf8').trim().split(/\r?\n/).slice(1)){
  const [scope,code,period,,,,id,...values]=line.split(',');
  rows[[scope,code,period,id].join('-')]=values;
}
