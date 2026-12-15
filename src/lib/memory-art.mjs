// Original desk objects. The icons also appear in the static example and link preview.
const paths=[
  '<circle cx="50" cy="54" r="39" fill="#cc722e"/><circle cx="50" cy="46" r="38" fill="#ff8baf"/><circle cx="50" cy="47" r="13" fill="#fff7dd"/><path stroke="#fff" d="m24 35 6-6m5 38 5 5m28-34 7 5"/><path stroke="#9f2448" d="m46 21 5 4m17 37-4 7m-43-19 6 4"/>',
  '<path fill="none" stroke-width="14" d="M17 62V44a33 33 0 0 1 66 0v18"/><path stroke="#9f99ff" stroke-width="6" d="M17 62V44a33 33 0 0 1 66 0v18" fill="none"/><g fill="#8882ff"><rect x="8" y="48" width="26" height="38" rx="10"/><rect x="66" y="48" width="26" height="38" rx="10"/></g>',
  '<path fill="#79dbae" d="M49 62Q14 60 9 23Q38 20 49 62M51 50Q25 22 52 6Q76 28 51 50M50 60Q57 18 91 25Q83 59 50 60"/><path fill="#f98b52" d="m19 54 10 36h43l9-36Z"/><rect x="14" y="50" width="71" height="13" rx="4" fill="#ffb870"/>',
  '<circle cx="75" cy="54" r="17" fill="none" stroke-width="10"/><path fill="#53d7ca" d="M10 29h62v41q0 16-16 16H26q-16 0-16-16Z"/><ellipse cx="41" cy="29" rx="31" ry="10" fill="#854632"/><path d="M30 49v4m22-4v4M34 65q7 8 14 0" fill="none"/>',
  '<g transform="rotate(37 50 50)"><rect x="38" y="5" width="24" height="68" rx="4" fill="#ffcb32"/><path fill="#ffd9a0" d="M38 73h24L50 95Z"/><path fill="#ff7a82" d="M38 19V9q0-5 5-5h14q5 0 5 5v10Z"/><path d="M38 26h24m-13 8v32m0 21h3"/></g>',
  '<g transform="rotate(-13 50 50)"><rect x="23" y="7" width="54" height="86" rx="10" fill="#7775ed"/><path d="M43 15h14m-14 70h14"/><circle cx="50" cy="48" r="14" fill="#ffcc35"/></g>',
  '<path fill="#ff8559" d="M10 30h17l8-13h28l8 13h19v51H10Z"/><circle cx="50" cy="54" r="20" fill="white"/><circle cx="50" cy="54" r="11" fill="#397e99"/><path d="M75 39h5"/>',
  '<path fill="#ffc53d" fill-rule="evenodd" d="M50 51a24 24 0 1 0-9 12l27 27h17V74h-9V62H62ZM25 32a7 7 0 1 1 14 0a7 7 0 1 1-14 0"/>',
  '<g transform="rotate(9 50 50)"><rect x="19" y="10" width="65" height="79" rx="8" fill="#ff7870"/><path d="M15 26h13M15 50h13M15 74h13"/><rect x="38" y="25" width="33" height="26" rx="3" fill="white"/><path d="M47 37h15"/></g>'
];
export function icon(i){
  return '<g stroke="#122d36" stroke-width="4.3" stroke-linejoin="round" stroke-linecap="round">'+paths[i]+'</g>';
}
export const bill='<g stroke="#122d36" stroke-width="5" stroke-linejoin="round"><path d="M33 31V5l9 6 9-6 9 6 8-6v26" fill="white"/><rect x="7" y="23" width="86" height="69" rx="20" fill="#ffcb32"/><rect x="16" y="32" width="68" height="44" rx="16" fill="#153b46"/><path d="M36 45v8m28-8v8m-22 7q8 10 16 0" stroke="#71ffe3" stroke-linecap="round" fill="none"/></g>';
