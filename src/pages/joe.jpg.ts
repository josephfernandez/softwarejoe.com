import { readFileSync } from 'node:fs';

// Keep the original URL available to search engines and existing external links.
export function GET() {
  return new Response(readFileSync('src/assets/joe.jpg'), { headers: { 'Content-Type': 'image/jpeg' } });
}
