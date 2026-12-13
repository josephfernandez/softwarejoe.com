import { results } from '../quote-trial.mjs';

export function GET() {
  const route = (value: boolean) => value ? 'Approval review' : 'General inbox';
  const rows = [
    ['Case','Message','Seen before','Expected route','Reason','Keyword rule','Strict rule','Your result'],
    ...results.map(r => [r.id, r.message, r.seen ? 'Yes' : 'No', route(r.expected), r.reason, route(r.keyword), route(r.strict), ''])
  ];
  return new Response(rows.map(row => row.map(value => '"' + String(value).replaceAll('"','""') + '"').join(',')).join('\r\n') + '\r\n',
    { headers: { 'Content-Type': 'text/csv; charset=utf-8' } });
}
