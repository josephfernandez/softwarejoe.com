// Each bit changes exactly one visible feature. Video and web rounds use the same portraits.
const features=[
  ['a dollar sign','a heart'], ['a smile','a frown'], ['three lights','two lights'],
  ['round eyes','square eyes'], ['side fins','round ears'], ['straight brows','slanted brows'],
  ['a plain receipt','a striped receipt'], ['two bolts','one bolt']
];
const star='<path fill="#136658" d="M120 9l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1Z"/>';
export function describe(mask){
  return features.map((pair,j)=>pair[mask>>j&1]).join(', ');
}
export function portrait(mask,mark=''){
  const [symbol,frown,lights,square,round,slant,stripes,bolt]=features.map((_,j)=>mask>>j&1);
  const icon=mark==='star'?star:symbol?
    '<path fill="#d54059" d="M120 17C103-2 91 23 120 40C149 23 137-2 120 17Z"/>':
    '<path d="M120 10V41M130 17C99 9 108 27 120 25S141 43 110 34" fill="none" stroke="#176551" stroke-width="5"/>';
  return `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="460" viewBox="0 0 240 230" stroke-linecap="round" stroke-linejoin="round">
    <defs><linearGradient id="case" x2="0" y2="1"><stop stop-color="#fff08a"/><stop offset="1" stop-color="#ffae17"/></linearGradient>
    <linearGradient id="screen" x2="0" y2="1"><stop stop-color="#25596a"/><stop offset="1" stop-color="#0b1c30"/></linearGradient></defs>
    <g stroke="#0a2130" stroke-width="6" fill="#7594a6">
    ${[22,218].map(x=>round?`<circle cx="${x}" cy="125" r="17"/>`:`<rect x="${x-16}" y="98" width="32" height="54" rx="7"/>`).join('')}
    <path fill="#fffdf4" stroke-width="4" d="M77 63V5l15 6 14-7 14 6 14-6 14 7 15-6v58Z"/>
    </g>
    ${icon}
    ${stripes?'<path stroke="#718c9a" stroke-width="5" d="M88 22v15M152 22v15"/>':''}
    <rect x="18" y="50" width="204" height="175" rx="46" stroke="#0a2130" stroke-width="6" fill="#d4782a"/>
    <rect x="18" y="47" width="204" height="164" rx="45" stroke="#0a2130" stroke-width="6" fill="url(#case)"/>
    <path d="M33 89Q38 60 67 60H158" stroke="#ffffbd" stroke-width="6" fill="none"/>
    <rect x="33" y="71" width="174" height="107" rx="31" fill="url(#screen)" stroke="#0a2130" stroke-width="6"/>
    <path fill="#427282" d="M39 102Q39 77 65 77H117L56 168Q39 161 39 138Z"/>
    ${[84,156].map(x=>`<rect x="${x-14}" y="104" width="28" height="33" rx="${square?3:14}" fill="#64ffe6"/><circle cx="${x-5}" cy="113" r="5" fill="white"/>`).join('')}
    <g fill="none" stroke="#64ffe6" stroke-width="6">
      <path d="${slant?'M69 86L99 96M141 96L171 86':'M69 91H99M141 91H171'}"/>
      <path d="${frown?'M99 161Q120 138 141 161':'M99 148Q120 171 141 148'}"/>
    </g>
    ${(bolt?[55]:[55,185]).map(x=>`<circle cx="${x}" cy="191" r="6" fill="#794220"/>`).join('')}
    <rect x="83" y="182" width="74" height="23" rx="11" fill="#172c3c"/>
    ${(lights?[109,131]:[98,120,142]).map(x=>`<circle cx="${x}" cy="193" r="7" fill="#ffe98c"/>`).join('')}
  </svg>`;
}
export function lineup(seed){
  let state=seed;
  const random=n=>{
    state=(Math.imul(state,1664525)+1013904223)>>>0;
    return Math.floor(state/4294967296*n);
  };
  const options=[0,1,2,3,4,5,6,7];
  return [3,4,6,6,9].map(count=>{
    const feature=options.splice(random(options.length),1)[0];
    const normal=random(256),odd=normal^(1<<feature),answer=random(count);
    const pair=features[feature];
    return {normal,odd,answer,count,reason:pair[odd>>feature&1]+' instead of '+pair[normal>>feature&1]};
  });
}
