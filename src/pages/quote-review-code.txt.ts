import source from '../quote-trial.mjs?raw';

export function GET() {
  return new Response(source + '\nconsole.table({keyword: tally("keyword"), strict: tally("strict")});\n',
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
