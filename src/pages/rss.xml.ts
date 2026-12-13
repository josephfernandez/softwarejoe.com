import { getCollection } from 'astro:content';
import type { APIRoute } from 'astro';
import { newestFirst } from '../post-order';

function xml(value: string) {
  return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
}

export const GET: APIRoute = async ({ site }) => {
  const posts = (await getCollection('blog')).filter(p => !p.data.draft).sort(newestFirst);
  const items = posts.map(({ id, data }) => {
    const link = xml(new URL('/blog/' + id + '/', site).href);
    return `<item>
      <title>${xml(data.title)}</title>
      <link>${link}</link>
      <guid isPermaLink="true">${link}</guid>
      <pubDate>${data.publishDate.toUTCString()}</pubDate>
      <description>${xml(data.description)}</description>
    </item>`;
  });
  return new Response(`<?xml version="1.0" encoding="utf-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>Software Joe’s field notes</title>
    <link>${new URL('/blog/', site).href}</link>
    <atom:link href="${new URL('/rss.xml', site).href}" rel="self" type="application/rss+xml"/>
    <description>Joe Fernandez tests business software and shares the results, code and worksheets.</description>
    <language>en-US</language>
    ${items.join('\n    ')}
  </channel>
</rss>`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
