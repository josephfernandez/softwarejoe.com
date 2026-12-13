// @ts-check
import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';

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
