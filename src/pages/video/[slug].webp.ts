import type { APIRoute } from 'astro';
import { readdirSync } from 'node:fs';
import sharp from 'sharp';

// The original JPEG remains the stable thumbnail in the sitemap and share cards.
export function getStaticPaths() {
  return readdirSync('public/video')
    .filter(name=>name.endsWith('.jpg'))
    .map(name=>({params:{slug:name.slice(0,-4)},props:{name}}));
}

export const GET:APIRoute = async ({props:{name}}) => {
  const bytes=await sharp('public/video/'+name).webp({quality:85}).toBuffer();
  return new Response(new Uint8Array(bytes),{headers:{'Content-Type':'image/webp'}});
};
