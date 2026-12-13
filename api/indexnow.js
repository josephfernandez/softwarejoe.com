import { createHash } from 'node:crypto';

// Only serve the single verified root filename. The repository is public.
const digest = '7af9dd2da6f2ed183b8110454ba27986af89df5227a10ed2b76b3584946f734b';
export default function handler(req, res) {
    res.setHeader('X-Robots-Tag', 'noindex');
    const key = req.query.proof;
    if (!['GET', 'HEAD'].includes(req.method) || typeof key !== 'string'
        || !/^[a-f0-9]{64}$/.test(key)
        || createHash('sha256').update(key).digest('hex') !== digest) {
        return res.status(404).end();
    }
    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    return res.status(200).end(req.method === 'HEAD' ? undefined : key);
}
