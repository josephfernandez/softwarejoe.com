import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { findPages } from '../src/lib/find.mjs';

const read = path => readFileSync('dist/' + path,'utf8');
const index = JSON.parse(read('find.json'));
const articles = index.map(([url])=>url).filter(url=>url.startsWith('/blog/') && url!=='/blog/');
assert.deepEqual(articles,[...articles].sort());
const sitemap = [...read('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]).pathname);
assert.equal(new Set(index.map(([url])=>url)).size,index.length);
assert.deepEqual(new Set(index.map(([url])=>url.split('#')[0])),new Set(sitemap));
for (const [url,kind,title,tags] of index) {
  assert.ok(/^\/(?!\/)/.test(url) && !url.includes('?'));
  assert(['Service','Guide','Tool','Lesson','Research','About'].includes(kind));
  assert(title && tags);
  const [path,fragment]=url.split('#');
  const html=read(path.slice(1)+'index.html');
  assert(html.includes('id="finder"'),path);
  if (fragment) assert(html.includes('id="'+fragment+'"'));
}
const cases={
  'minimum viable product':'/blog/minimum-viable-product/',
  'what is an mvp':'/blog/minimum-viable-product/',
  'mvp':'/blog/minimum-viable-product/',
  'startup mvp':'/blog/custom-software-for-startups/',
  'mvp examples':'/blog/minimum-viable-product/',
  'time clock calculator':'/time-card-calculator/',
  'timesheet calculator':'/time-card-calculator/',
  'time clock conversion chart':'/time-to-decimal/',
  'markup vs margin calculator':'/markup-calculator/',
  'contractor markup calculator':'/markup-calculator/',
  'ai consulting services':'/ai-consulting-for-small-business/',
  'AI implementation services':'/ai-consulting-for-small-business/',
  'AI receptionist for small business':'/ai-assistant-setup/',
  'custom software development':'/custom-software-development/',
  'ai email prompts':'/blog/how-to-use-ai-in-your-business/',
  'ai prompts for small business':'/blog/how-to-use-ai-in-your-business/',
  'ai for small business':'/blog/how-to-use-ai-in-your-business/',
  'time between two times':'/time-duration-calculator/',
  'elapsed time':'/time-duration-calculator/',
  'hours between times':'/time-duration-calculator/',
  'flight duration':'/time-duration-calculator/',
  'chatbot cost calculator':'/blog/ai-chatbot-for-small-business/',
  'chatbot pricing':'/blog/ai-chatbot-for-small-business/',
  'when can I leave work':'/clock-out-calculator/',
  'clock out':'/clock-out-calculator/',
  'sql joins cheat sheet':'/sql-join-visualizer/',
  'sql practice answers':'/sql-practice/',
  'sql practice problems':'/sql-practice/',
  'practice sql online':'/sql-practice/',
  'time difference between two cities':'/time-duration-calculator/',
  'python notebook':'/python-quiz/',
  'minutes to decimal chart':'/time-to-decimal/',
  'how many hours did I work':'/time-card-calculator/',
  'lunch break':'/time-card-calculator/',
  'minutes to hours':'/time-to-decimal/',
  'blank time sheet':'/timesheet-template/',
  'how many questions can I miss':'/final-grade-calculator/',
  'what grade do I need on my final?':'/final-grade-calculator/',
  'working hours in a year':'/blog/how-many-business-days-in-a-year/',
  'how many business days in a year':'/blog/how-many-business-days-in-a-year/',
  'prd template':'/blog/prd-template/',
  'product requirements document':'/blog/prd-template/',
  'workdays':'/business-days-calculator/',
  'margin':'/markup-calculator/',
  'PyThOn practice':'/python-quiz/',
  'learn to code':'/learn/',
  'SQL LEFT JOIN':'/sql-join-visualizer/',
  'custom startup software':'/blog/custom-software-for-startups/',
  'workflow automation template':'/blog/workflow-automation/',
  'token counter':'/blog/what-is-a-token-in-ai/',
  'ai tokens':'/blog/what-is-a-token-in-ai/',
  'how ai works':'/blog/how-does-ai-work/',
  'next word predictor':'/blog/how-does-ai-work/',
  'app cost':'/blog/how-much-does-custom-software-cost/',
  'invoice automation':'/invoice-automation/',
  'duplicate invoice':'/invoice-automation/',
  'workflow automation services':'/workflow-automation-consulting/',
  'api integration services':'/api-integration-services/',
  'custom integration cost':'/blog/how-much-does-custom-software-cost/',
  'how much does custom software cost':'/blog/how-much-does-custom-software-cost/',
  'chatbots':'/blog/ai-chatbot-for-small-business/',
  'get a quote':'/#book',
  'hire Joe':'/#book',
  'about':'/about/',
  'calculators':'/tools/',
  'excel':'/tools/',
  'research':'/research/',
  'guides':'/blog/'
};
for(const [q,url] of Object.entries(cases)) assert.equal(findPages(index,q)[0]?.[0],url,q);
assert.deepEqual(findPages(index,' '),[]);
for(const path of sitemap){
  const dialog=read(path.slice(1)+'index.html').split('id="finder"')[1].split('</dialog>')[0];
  const shortcuts=[...dialog.matchAll(/<a href="([^"]+)"/g)].map(m=>m[1]);
  assert.equal(shortcuts.length,6,path);
  assert.equal(new Set(shortcuts).size,6,path);
  for(const dest of shortcuts)assert(index.some(([url])=>url===dest),dest);
}
assert.deepEqual(findPages(index,'missingzz'),[]);
console.log(index.length+' finder destinations match the sitemap and '+Object.keys(cases).length+' searches passed.');
