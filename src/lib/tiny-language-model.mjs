// A word n-gram with exact suffix matching. Newlines separate independent examples.
export const starter='The Moon is made of';
export const examples=[
  'The Moon is made of rock.',
  'Our Moon is made of rock.',
  'The Moon is made of cheese.',
  'A glacier is made of ice.',
  'An iceberg is made of ice.',
  'An ice cube is made of ice.',
  'An ice sculpture is made of ice.',
  'A window is made of glass.'
];
export const words=s=>s.toLowerCase().match(/[\p{L}\p{M}\p{N}]+(?:['’][\p{L}\p{M}\p{N}]+)*/gu)??[];
export function train(text,prompt,depth){
  if(!Number.isInteger(depth)||depth<1||depth>8)throw RangeError('Choose 1 to 8 words.');
  if(text.length>2000||prompt.length>100)throw RangeError('Shorten the example.');
  const context=words(prompt).slice(-depth);
  const counts=new Map(),matches=[];
  if(context.length){
    for(const [line,s] of text.split(/\r?\n/).entries()){
      const tokens=words(s);
      for(let i=context.length;i<tokens.length;i++){
        if(!context.every((word,k)=>tokens[i-context.length+k]===word))continue;
        const word=tokens[i];
        counts.set(word,(counts.get(word)??0)+1);
        matches.push({line,i,word});
      }
    }
  }
  const choices=[...counts].map(([word,n])=>({word,n,p:n/matches.length})).sort((a,b)=>b.n-a.n);
  return {context,choices,matches};
}
export function draw(model,r){
  if(!(r>=0&&r<1))throw RangeError('Use a number between zero and one.');
  return model.matches[Math.floor(r*model.matches.length)]?.word??null;
}
