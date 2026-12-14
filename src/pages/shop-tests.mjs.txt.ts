import source from '../lib/acceptance.mjs?raw';

export function GET(){
  const runner=`
import test from 'node:test';
import assert from 'node:assert/strict';
for(const example of examples){
  test(example.title,()=>{
    const [original,revised]=compare(example);
    assert.equal(original.pass,false,'The example should expose the original mistake');
    assert.equal(revised.actual,example.expected);
  });
}
`;
  return new Response(source+runner,{headers:{'Content-Type':'text/plain; charset=utf-8'}});
}
