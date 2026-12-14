import {train, words} from './tiny-language-model.mjs';

// Greedy generation from a closed set of fictional messages.
// Each step uses the growing reply, including its own earlier predictions.
export function traceReply(text,depth) {
  const steps=[];
  let prompt='Your cabinets';
  for(let i=0;i<4;i++){
    const {choices,context,matches}=train(text,prompt,depth);
    const first=choices[0];
    if(!first)throw new Error('No continuation for '+prompt);
    const word=i===3 ? first.word[0].toUpperCase()+first.word.slice(1) : first.word;
    const start=prompt.split(' ').length-context.length;
    const parts=prompt.split(' ');
    prompt+=' '+word;
    steps.push({
      before:parts.slice(0,start).join(' '),
      context:parts.slice(start).join(' '),
      word,prompt,count:first.n,total:matches.length,
      lines:matches.filter(m=>m.word===first.word).map(m=>m.line),
      seen:text.split('\n').some(line=>words(line).join(' ')===prompt.toLowerCase())
    });
  }
  return steps;
}
