export const samples=[
  ['Pizza','I love pizza 🍕'],
  ['Word','blueberry'],
  ['Math','2 + 2 = 4'],
  ['Japanese','お誕生日おめでとう']
];
export const visible=text=>text.replaceAll(' ','·').replaceAll('\n','↵').replaceAll('\t','⇥');
export const count=n=>n+' token'+(n===1?'':'s');
