// @ts-check
import { billingVideo } from './src/lib/workspace-video.mjs';
import { deskVideo } from './src/lib/desk-video.mjs';
import { hitboxVideo } from './src/lib/hitbox-video.mjs';
const videos = new Map([billingVideo,deskVideo,hitboxVideo].map(film=>[film.path,film]));
import {indexFor,readRecord} from './scripts/sitemap-index.mjs';
import { sitemapImages } from './scripts/sitemap-images.mjs';
import { guideStyles } from './scripts/guide-styles.mjs';
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { copyFileSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

// Use editorial dates only. Omit undated pages so a deploy never resets every URL.
const directory = new URL('./src/content/blog/', import.meta.url);
// Update the relevant row for substantive changes to a service, directory or
// tool. Keep deployment dates, styling and common navigation edits out of here.
const changed = new Map([
  ['/', '2026-12-13'],
  ['/explore/', '2026-12-15'],
  ['/ai-prompt-generator/', '2026-12-15'],
  ['/memory-card-game/', '2026-12-15'],
  ['/visual-memory-test/', '2026-12-16'],
  ['/spot-the-difference/', '2026-12-15'],
  ['/merge-excel-files/', '2026-12-15'],
  ['/combine-images/', '2026-12-14'],
  ['/about/', '2026-12-15'],
  ['/ai-assistant-setup/', '2026-12-15'],
  ['/ai-consulting-for-small-business/', '2026-12-16'],
  ['/api-integration-services/', '2026-12-14'],
  ['/automation-roi-calculator/', '2026-12-14'],
  ['/automation-quiz/', '2026-12-13'],
  ['/blog/', '2026-12-15'],
  ['/business-days-calculator/', '2026-12-15'],
  ['/discord-timestamp-generator/', '2026-12-16'],
  ['/birthday-calculator/', '2026-12-15'],
  ['/days-from-today/', '2026-12-15'],
  ['/days-until-calculator/', '2026-12-15'],
  ['/chatbot-builder/', '2026-12-15'],
  ['/faq-page/', '2026-12-14'],
  ['/invoice-generator/', '2026-12-15'],
  ['/project-budget-template/', '2026-12-14'],
  ['/contractor-estimate-template/', '2026-12-15'],
  ['/custom-software-development/', '2026-12-15'],
  ['/customer-portal-development/', '2026-12-12'],
  ['/data-entry-automation/', '2026-12-12'],
  ['/final-grade-calculator/', '2026-12-13'],
  ['/invoice-automation/', '2026-12-16'],
  ['/learn/', '2026-12-13'],
  ['/sql-practice/', '2026-12-13'],
  ['/sql-join-visualizer/', '2026-12-13'],
  ['/markup-calculator/', '2026-12-15'],
  ...Array.from(videos.values(),film=>[film.path,film.published.slice(0,10)]),
  ['/google-workspace-pricing/', '2026-12-15'],
  ['/ebay-fee-calculator/', '2026-12-14'],
  ['/quote-automation/', '2026-12-12'],
  ['/python-quiz/', '2026-12-13'],
  ['/research/', '2026-12-16'],
  ['/software-developer-ventura-county/', '2026-12-14'],
  ['/clock-out-calculator/', '2026-12-15'],
  ['/time-card-calculator/', '2026-12-16'],
  ['/time-zone-converter/', '2026-12-16'],
  ['/time-calculator/', '2026-12-15'],
  ['/ist-to-est/', '2026-12-15'],
  ['/pst-to-ist/', '2026-12-15'],
  ['/pst-to-est/', '2026-12-15'],
  ['/hourly-rate-calculator/', '2026-12-15'],
  ['/weighted-average-calculator/', '2026-12-15'],
  ['/time-duration-calculator/', '2026-12-15'],
  ['/time-to-decimal/', '2026-12-15'],
  ['/timesheet-template/', '2026-12-14'],
  ['/military-time-converter/', '2026-12-15'],
  ['/tools/', '2026-12-15'],
  ['/workflow-automation-consulting/', '2026-12-12'],
]);
for (const name of readdirSync(directory).filter(file => file.endsWith('.md'))) {
  const header = readFileSync(new URL(name, directory), 'utf8').split(/^---\s*$/m)[1] ?? '';
  const date = header.match(/^updatedDate:\s*(\d{4}-\d{2}-\d{2})\s*$/m)?.[1]
    ?? header.match(/^publishDate:\s*(\d{4}-\d{2}-\d{2})\s*$/m)?.[1];
  if (date) changed.set('/blog/' + name.slice(0, -3) + '/', date);
}

// https://astro.build/config
export default defineConfig({
  site: 'https://softwarejoe.com',
  integrations: [
    {
      name: 'inline-home-first-paint',
      hooks: {
        'astro:build:done': ({ dir }) => {
          // Allow the homepage to paint with the HTML response alone. Other pages
          // keep their shared, fingerprinted CSS files for browser cache reuse.
          const home = new URL('index.html', dir);
          const html = readFileSync(home, 'utf8').replace(
            /<link rel="stylesheet" href="\/(_astro\/[\w.-]+\.css)"\s*\/?>/g,
            (_, file) => {
              const css = readFileSync(new URL(file, dir), 'utf8');
              if (/<\/style/i.test(css)) throw new Error('Unsafe inline stylesheet ' + file);
              // The home page can render its final type immediately, even offline
              // from the font server. Keep the external font cached on other routes.
              const styles = css.replace('url(/fonts/dm-sans.woff2)', () => {
                const font = readFileSync(new URL('fonts/dm-sans.woff2', dir));
                return 'url(data:font/woff2;base64,' + font.toString('base64') + ')';
              });
              return '<style>' + styles + '</style>';
            }
          );
          const withPortrait = html.replace(/src="\/(_astro\/joe\.[\w.-]+\.webp)"/, (_, file) => {
            const image = readFileSync(new URL(file, dir));
            return 'src="data:image/webp;base64,' + image.toString('base64') + '"';
          });
          writeFileSync(home, withPortrait);
        },
      },
    },
    {name:'guide-styles',hooks:{'astro:build:done':({dir})=>guideStyles(dir)}},
    sitemap({
      serialize(entry) {
        const path = new URL(entry.url).pathname;
        const lastmod = changed.get(path);
        const images = sitemapImages.get(path);
        const film = videos.get(path);
        return {
          ...entry,
          ...(film ? {video:[{
            title:film.title, description:film.description, duration:film.duration,
            publication_date:film.published, thumbnail_loc:new URL(film.poster,entry.url).href,
            content_loc:new URL(film.file,entry.url).href
          }]} : {}),
          ...(lastmod ? { lastmod } : {}),
          ...(images ? { img: images.map(src=>({url:new URL(src,entry.url).href})) } : {})
        };
      },
      // Exclude noindex pages (thank-you, etc.) from the sitemap.
      filter: (page) => !/^\/(?:desk-lab\.html$|embed\/|(?:ai-app-rescue|app-idea|hi|thanks|404)\/?$)/.test(new URL(page).pathname),
    }),
    {
      // The pre-Astro robots.txt advertised /sitemap.xml. Serve crawlers the
      // current list at that URL too, without maintaining a second inventory.
      name: 'legacy-sitemap',
      hooks: {
        'astro:build:done': ({dir}) => {
          const index = new URL('sitemap-index.xml', dir);
          // Keep the editorial dates separate from the recorded file times.
          const files=new Map();
          for (const name of readdirSync(dir).filter(n => /^sitemap-\d+\.xml$/.test(n))) {
            const file = new URL(name, dir);
            const pages = readFileSync(file, 'utf8').replace(
              /<lastmod>(\d{4}-\d{2}-\d{2})T00:00:00\.000Z<\/lastmod>/g, '<lastmod>$1</lastmod>'
            );
            writeFileSync(file, pages);
            files.set(name,Buffer.from(pages));
          }
          const xml=indexFor(readFileSync(index,'utf8'),files,readRecord());
          writeFileSync(index,xml);
          const single = (xml.match(/<loc>/g) || []).length === 1;
          copyFileSync(single ? new URL('sitemap-0.xml', dir) : index, new URL('sitemap.xml', dir));
        },
      },
    },
  ],
  // Static output (default). Vercel serves dist/ and deploys /api/* as functions.
});
