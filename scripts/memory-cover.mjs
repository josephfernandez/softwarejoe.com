import sharp from 'sharp';
import {icon,bill} from '../src/lib/memory-art.mjs';

const tiles=[0,1,2,3,null,5,6,7,8].map((n,i)=>{
  const x=670+i%3*160,y=85+Math.floor(i/3)*160;
  return `<g transform="translate(${x} ${y})">
  <rect width="145" height="145" rx="20" fill="${n===null?'#ffcb32':'#fff9eb'}"/>
  ${n===null?'<text x="72" y="110" text-anchor="middle" font-size="110" fill="#153b46">?</text>':'<g transform="translate(18 18) scale(1.09)">'+icon(n)+'</g>'}
  </g>`;
}).join('');
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#123e35"/>
  <g font-family="Arial" font-weight="bold">
  <text x="76" y="108" fill="#9fe7bf" font-size="42">Software Joe</text>
  <g transform="translate(72 158) scale(1.5)">${bill}</g>
  <text x="72" y="408" font-size="88" fill="#fff9eb">Visual</text>
  <text x="72" y="510" font-size="88" fill="#ffcb32">memory test</text>
  ${tiles}</g></svg>`;
await sharp(Buffer.from(svg)).png().toFile('public/og/visual-memory-test.png');
