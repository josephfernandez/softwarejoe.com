// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync, readdirSync } from 'node:fs';

// Use editorial dates only. Omit undated pages so a deploy never resets every URL.
const directory = new URL('./src/content/blog/', import.meta.url);
const changed = new Map();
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
    sitemap({
      serialize(entry) {
        const lastmod = changed.get(new URL(entry.url).pathname);
        return lastmod ? { ...entry, lastmod } : entry;
      },
      // Exclude noindex pages (thank-you, etc.) from the sitemap.
      filter: (page) => !/^\/(hi|thanks|404)\/?$/.test(new URL(page).pathname),
    }),
  ],
  // Static output (default). Vercel serves dist/ and deploys /api/* as functions.
});
