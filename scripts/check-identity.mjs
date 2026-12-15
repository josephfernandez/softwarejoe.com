import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import sharp from 'sharp';

const home = 'https://softwarejoe.com/';
const about = home + 'about/';
const read = file => readFileSync('dist/' + file, 'utf8');
const pages = [...read('sitemap-0.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
const counts = {};
const records = new Set();
const references = new Set();
let profile, organization;

function person(value, url) {
  assert.equal(value?.['@type'], 'Person', url);
  assert.equal(value['@id'], about + '#joe', url);
  assert.equal(value.name, 'Joe Fernandez', url);
  assert.equal(value.url, about, url);
}
function publisher(value, url) {
  assert.equal(value?.['@id'], home + '#business', url);
  assert.equal(value['@type'], 'Organization', url);
  assert.equal(value.url, home, url);
  assert.equal(value.name, 'Software Joe', url);
}

for (const url of pages) {
  const html = read(new URL(url).pathname.slice(1) + 'index.html');
  const data = [...html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)]
    .flatMap(m => JSON.parse(m[1]));
  const has = type => data.some(item => item['@type'] === type);
  if (html.includes('class="article-meta"')) assert(has('Article'), url);
  for (const item of data) {
    const type = item['@type'];
    counts[type] = (counts[type] || 0) + 1;
    assert(!JSON.stringify(item).includes('"ProfessionalService"'), url);
    if (type === 'ProfilePage') {
      assert.equal(url, about);
      assert.equal(item.url, url);
      profile = item.mainEntity;
      person(profile, url);
      publisher(profile.worksFor, url);
      assert(html.includes('id="joe"') && html.includes(profile.description), url);
    }
    if (type === 'WebSite') assert.equal(item.publisher['@id'], home + '#business');
    if (type === 'Organization' && url === home) {
      organization = item;
      publisher(item, url);
      person(item.founder, url);
      for (const offer of item.makesOffer) assert.equal(offer.itemOffered.provider['@id'], item['@id']);
    }
    if (type === 'Article' || type === 'VideoObject') {
      person(item.author, url);
      publisher(item.publisher, url);
      if (type === 'Article') assert.match(html, /<p class="article-meta"[^>]*>By <a [^>]*href="\/about\/"[^>]*>Joe Fernandez<\/a>/, url);
    }
    if (type === 'Service') publisher(item.provider, url);
    if (type === 'ImageObject') person(item.creator, url);
    if (type === 'WebPage' && item.primaryImageOfPage) person(item.primaryImageOfPage.creator, url);
    if (type === 'Dataset' || type === 'DataCatalog') {
      person(item.creator, url);
      publisher(item.publisher, url);
      if (type === 'DataCatalog') {
        for (const entry of item.dataset) references.add(entry['@id']);
      } else {
        assert(item['@id']?.startsWith(url + '#'), url);
        records.add(item['@id']);
        if (item.hasPart) {
          person(item.hasPart.creator, url);
          publisher(item.hasPart.publisher, url);
        }
      }
    }
  }
}
assert.equal(counts.ProfilePage, 1);
assert.equal(counts.WebSite, 1);
assert.equal(counts.DataCatalog, 1);
assert.deepEqual(records, references);
for (const type of ['Article','VideoObject','Dataset','Service']) assert(counts[type], type);
assert.deepEqual(organization.founder.sameAs, profile.sameAs);
assert.deepEqual(organization.sameAs, profile.worksFor.sameAs);
for (const asset of [profile.image, organization.logo]) {
  assert(asset.startsWith(home));
  const {width,height} = await sharp('dist' + new URL(asset).pathname).metadata();
  assert(width >= 112 && height >= 112, asset);
}
console.log('Verified author and publisher across', pages.length, 'pages', counts);
