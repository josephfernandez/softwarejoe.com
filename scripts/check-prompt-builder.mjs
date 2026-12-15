import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {generate, saveText, examples, formats} from '../src/lib/prompt-builder.mjs';
import {tasks} from '../src/lib/business-prompts.mjs';

const page = name => readFileSync('dist/'+name+'/index.html','utf8');
const html = page('ai-prompt-generator');
const guide = page('blog/how-to-use-ai-in-your-business');
assert.equal(examples.length,8);
assert.equal(new Set(examples.map(e=>e.id)).size,8);
assert.equal(generate(examples[0]),null);
assert.equal(generate({goal:'  '}),null);
for (const task of tasks) {
  assert(examples.some(e=>e.id===task.id));
  assert(guide.includes('href="/ai-prompt-generator/#'+task.id+'"'));
}
for (const example of examples.slice(1)){
  assert(html.includes('id="'+example.id+'"'));
  const {first,follow}=generate(example);
  assert(first.includes(example.goal) && first.includes(example.facts) && first.includes(formats[example.format]));
  assert(!first.includes(example.change));
  assert(follow.includes(example.change) && !follow.includes(example.test));
  const file=saveText({first,follow});
  assert(file.includes(first) && file.includes(follow) && !file.includes(example.test));
}
const own=generate({goal:'  My idea 🌎  ',facts:' ',change:'',format:'steps'});
assert(own.first.startsWith('My idea 🌎\n\n'));
assert(!own.first.includes('Context'));
assert(own.follow.includes('unsupported claims'));
assert(html.includes(generate(examples[1]).first));
console.log('Verified first and follow-up prompts, seven answer checks, five guide links and custom tasks.');
