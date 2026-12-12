import type { CollectionEntry } from 'astro:content';

// Several guides share a publication date. Filesystem enumeration differs between hosts.
export function newestFirst(a: CollectionEntry<'blog'>, b: CollectionEntry<'blog'>) {
  return b.data.publishDate.getTime() - a.data.publishDate.getTime()
    || a.id.localeCompare(b.id, 'en');
}
