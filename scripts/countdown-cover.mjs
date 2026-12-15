import sharp from 'sharp';
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
<rect width="1200" height="630" fill="#123b32"/>
<g font-family="Arial" font-weight="bold">
<text x="80" y="128" fill="#b3ead3" font-size="45">Software Joe</text>
<text x="75" y="313" fill="#ffda78" font-size="110" letter-spacing="-5">Days until</text>
<text x="75" y="435" fill="#fffaf1" font-size="110" letter-spacing="-5">calculator</text>
<g transform="translate(760 144) rotate(7 160 160)">
<rect y="38" width="328" height="328" rx="45" fill="#f8d384"/>
<rect y="18" width="328" height="328" rx="45" fill="#e6c797"/>
<rect width="328" height="328" rx="45" fill="#fffaf1"/>
<path d="M0 100V45Q0 0 45 0H283Q328 0 328 45V100Z" fill="#ff9269"/>
<path d="M74 -22V34M254 -22V34" stroke-linecap="round" stroke="#ffe3a5" stroke-width="23"/>
<g text-anchor="middle" fill="#142f2b"><text x="164" y="76" font-size="48">JAN</text><text x="164" y="281" font-size="210">1</text></g>
</g></g></svg>`;
await sharp(Buffer.from(svg)).png().toFile('public/og/days-until.png');
