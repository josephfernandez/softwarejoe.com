import {readOffset} from '../src/lib/relative-time.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {readMilestone} from '../src/lib/countdown.mjs';
import {readPlan} from '../src/lib/date-links.mjs';
import {fromDateLink} from '../src/lib/invoice-dates.mjs';
import {eventPath,readEvent} from '../src/lib/event-time.mjs';
import {nextSteps} from '../src/lib/next-steps.mjs';
import assert from 'node:assert/strict';

const base = 'https://softwarejoe.com';
const read = file => fs.readFileSync(path.join('dist', file),'utf8');
const sitemap = [...read('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const dates = new Map([...read('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)]
  .map(([,url,date])=>[url,date]));
const names = new Set();
const index=read('sitemap-index.xml');
import {checkIndex} from './check-sitemap-index.mjs';
checkIndex(index,read('sitemap-0.xml'));
assert.equal(new Set(sitemap).size,sitemap.length,'duplicate sitemap URL');
assert(dates.size>0,'missing editorial dates');
assert.equal(dates.size,(read('sitemap-0.xml').match(/<lastmod>/g)||[]).length,'unexpected modification dates');
assert.equal(read('sitemap.xml'),(index.match(/<loc>/g)||[]).length===1?read('sitemap-0.xml'):index);
const bookmarks={
  '/':['services','how','process'],
  '/blog/how-to-use-ai-in-your-business/':['the-shortcut'],
  '/blog/build-vs-buy-software/':['the-default-should-be-buy','build-vs-buy-the-real-cost-comparison',
    'five-signs-youve-outgrown-off-the-shelf','build-vs-buy-software-a-60-second-checklist',
    'build-doesnt-mean-build-everything','where-ai-fits','bottom-line']
};
const linked = new Set();
const pages = new Map();
for (const file of fs.readdirSync('dist', {recursive:true}).filter(x=>x.endsWith('.html'))) {
  const html = read(file);
  const url = new URL(file.replaceAll('\\','/').replace(/index\.html$/,''),base);
  const noindex = html.includes('content="noindex"');
  assert.equal(sitemap.includes(url.href),!noindex,'sitemap conflict '+url);
  if(noindex) continue;
  for(const id of bookmarks[url.pathname]||[]){
    assert.equal(html.split(' id="'+id+'"').length,2,'missing or duplicate bookmark '+url+'#'+id);
  }
  const lastmod = dates.get(url.href);
  if(lastmod) {
    assert.match(lastmod,/^\d{4}-\d{2}-\d{2}$/,'expected an editorial day for '+url);
    assert.equal(new Date(lastmod).toISOString().slice(0,10),lastmod,'invalid sitemap date '+url);
    assert(lastmod<=new Date().toISOString().slice(0,10),'future sitemap date '+url);
  }
  if (url.pathname === '/') {
    assert.match(html,/<div id="calendar-panel"[^>]*>[^]*?href="\/time-zone-converter\/#pacific-call" data-path="pacific"[^>]+target="_blank"[^>]*>Compare with Pacific time/);
    assert(!html.includes('rel="stylesheet"'), 'homepage has a render-blocking stylesheet');
    assert(html.includes('src="data:image/webp;base64,'), 'homepage portrait must arrive with the markup');
    assert(html.includes('href="#top" class="brand"'), 'logo should stay on the current homepage');
    assert(!html.includes('/fonts/dm-sans.woff2') && (html.match(/data:font\/woff2;base64,/g)||[]).length >= 3, 'home fonts must be embedded');
  }
  assert(html.includes('rel="canonical" href="'+url.href+'"'), 'canonical '+url);
  const title = html.match(/<title>(.*?)<\/title>/)?.[1];
  assert(title && !names.has(title),'duplicate or missing title '+url);
  names.add(title);
  assert.equal((html.match(/<h1[ >]/g)||[]).length,1,'heading '+url);
  assert.equal((html.match(/src="\/tracking.js"/g)||[]).length,1,'attribution '+url);
  const img = html.match(/property="og:image" content="([^"]+)"/)?.[1];
  assert(img && fs.existsSync(path.join('dist',new URL(img).pathname)),'missing social image '+url);
  for(const m of html.matchAll(/<script[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)) {
    const data = JSON.parse(m[1]);
    if (data.primaryImageOfPage) {
      const image = new URL(data.primaryImageOfPage.contentUrl);
      assert.equal(image.origin,base);
      assert.equal(data.url,url.href);
      assert(html.includes('<img src="'+image.pathname+'"') && fs.existsSync(path.join('dist',image.pathname)));
    }
    if (data['@type']==='Article') assert.equal(dates.get(url.href),data.dateModified.slice(0,10),'article sitemap date '+url);
  }
  const article=url.pathname.match(/^\/blog\/([^/]+)\/$/);
  if(article){
    const steps=nextSteps[article[1]]??[];
    const body=html.split('<div class="article-body"')[1]?.split('<aside class="related-reading"')[0];
    assert(body,'missing article content '+url);
    const seen=new Set([url.pathname,...[...body.matchAll(/<a\b[^>]*?\bhref="([^"]+)"/g)].map(m=>new URL(m[1],url)).filter(u=>u.origin===base).map(u=>u.pathname)]);
    const rendered=[...html.matchAll(/<a\b[^>]*?href="([^"]+)"[^>]*?data-cta="guide_next_([12])"/g)];
    assert(steps.length<=2&&rendered.length===steps.length,'next links '+url);
    for(const [i,step] of steps.entries()){
      assert.equal(rendered[i][1],step.href);
      assert.equal(rendered[i][2],String(i+1));
      assert(step.label.trim().length>0);
      assert(sitemap.includes(base+step.href),'noncanonical recommendation '+step.href);
      assert(!seen.has(step.href),'repeated recommendation '+step.href+' on '+url);
      seen.add(step.href);
    }
  }
  const edges = [];
  for (const m of html.matchAll(/<a\b[^>]*?\bhref="([^"]*)"/g)) {
    // Astro escapes ampersands in computed hrefs. Decode before parsing the fragment.
    const target = new URL(m[1].replace(/&(?:amp|#0*38|#x0*26);/gi,'&'),url);
    if(target.origin!==base) continue;
    const file = target.pathname+(target.pathname.endsWith('/')?'index.html':'');
    assert(fs.existsSync(path.join('dist',file)),'missing link '+target+' from '+url);
    if(target.pathname===eventPath) assert(readEvent(target.hash),'invalid event time link from '+url);
    else if(target.pathname==='/time-calculator/'&&target.hash.startsWith('#now=')) assert(readOffset(target.hash),'invalid time offset '+target);
    else if(target.pathname==='/days-from-today/'&&target.hash.startsWith('#plan=')) assert(readPlan(target.hash),'invalid date plan '+target);
    else if(target.pathname==='/days-until-calculator/'&&target.hash.startsWith('#since=')) assert(readMilestone(target.hash),'invalid milestone '+target);
    else if(target.pathname==='/invoice-generator/'&&target.hash.startsWith('#net=')) assert(fromDateLink(target.hash),'invalid invoice term '+target);
    else if(target.hash) assert(read(file).includes('id="'+target.hash.slice(1)+'"'),'broken fragment '+target+' from '+url);
    edges.push(target.pathname);
  }
  pages.set(url.pathname, edges);
}
for(const slug of Object.keys(nextSteps))assert(pages.has('/blog/'+slug+'/'),'stale article '+slug);
function crawl(page) {
  if(linked.has(page))return;
  linked.add(page);
  for (const next of pages.get(page)||[])crawl(next);
}
crawl('/');
assert.equal(sitemap.length,pages.size);
for(const url of sitemap) assert(linked.has(new URL(url).pathname),'orphan '+url);
console.log(pages.size+' pages checked. Sitemap, canonical links, titles, social images, JSON-LD syntax, tracking and internal navigation passed.');
