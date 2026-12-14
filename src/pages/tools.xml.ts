import type { APIRoute } from 'astro';
import { tools, feedTitle } from '../lib/tool-releases.mjs';

const xml = (s:string) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');

export const GET: APIRoute = ({site}) => {
  const entries = tools.map(item => {
    const url = new URL(item.path, site);
    const canonical = xml(url.href);
    url.search = '?utm_source=joe_tools_feed&utm_medium=referral&utm_campaign=tool_releases';
    const summary = '<p>'+xml(item.description)+'</p><p><a href="'+xml(url.href)+'">Try it at Software Joe</a></p>';
    return `    <item>
      <title>${xml(item.title)}</title>
      <link>${canonical}</link>
      <guid isPermaLink="true">${canonical}</guid>
      <pubDate>${new Date(item.published).toUTCString()}</pubDate>
      <category>${xml(item.topic)}</category>
      <description>${xml(summary)}</description>
    </item>`;
  });
  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
  <channel>
    <title>${xml(feedTitle)}</title>
    <link>${new URL('/tools/', site).href}</link>
    <atom:link href="${new URL('/tools.xml',site).href}" rel="self" type="application/rss+xml"/>
    <description>Everyday calculators, software comparisons and downloadable worksheets by Joe Fernandez.</description>
    <language>en-US</language>
${entries.join('\n')}
  </channel>
</rss>\n`, { headers: { 'Content-Type': 'application/rss+xml; charset=utf-8' } });
};
