import { list, put } from '@vercel/blob';

const KEY = 'leaderboard.json';
const MAX = 200;

async function read() {
  const { blobs } = await list({ prefix: KEY, limit: 1 });
  if (!blobs.length) return [];
  const r = await fetch(blobs[0].url + '?t=' + Date.now(), { cache: 'no-store' });
  if (!r.ok) return [];
  const d = await r.json();
  return Array.isArray(d) ? d : [];
}
const int = (v, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(v) || 0)));
const txt = (v, n) => String(v || '').replace(/[^\p{L}\p{N} .'’-]/gu, '').trim().slice(0, n);

export default async function handler(req, res) {
  if (!process.env.BLOB_READ_WRITE_TOKEN) return res.status(503).json({ error: 'leaderboard storage not configured' });
  try {
    if (req.method === 'GET') {
      const entries = await read();
      res.setHeader('Cache-Control', 's-maxage=20, stale-while-revalidate=60');
      return res.status(200).json({ entries: entries.slice(0, 100) });
    }
    if (req.method === 'POST') {
      const b = typeof req.body === 'string' ? JSON.parse(req.body) : req.body || {};
      const e = {
        id: txt(b.id, 12), name: txt(b.name, 16) || 'Unknown', nat: txt(b.nat, 3).toUpperCase(), pos: txt(b.pos, 3).toUpperCase(), title: txt(b.title, 40),
        legacy: int(b.legacy, 0, 20000), peak: int(b.peak, 40, 99), apps: int(b.apps, 0, 1500), goals: int(b.goals, 0, 1500), trophies: int(b.trophies, 0, 80),
        worth: int(b.worth, -1e9, 5e10), age: int(b.age, 16, 99), date: new Date().toISOString().slice(0, 10),
      };
      if (!e.id || !e.title) return res.status(400).json({ error: 'bad entry' });
      let entries = await read();
      entries = entries.filter((x) => x.id !== e.id);
      entries.push(e);
      entries.sort((a, b2) => b2.legacy - a.legacy);
      entries = entries.slice(0, MAX);
      await put(KEY, JSON.stringify(entries), { access: 'public', addRandomSuffix: false, allowOverwrite: true, contentType: 'application/json', cacheControlMaxAge: 0 });
      const rank = entries.findIndex((x) => x.id === e.id) + 1;
      return res.status(200).json({ ok: true, rank: rank || MAX + 1 });
    }
    res.status(405).json({ error: 'method not allowed' });
  } catch (err) {
    res.status(500).json({ error: 'leaderboard error' });
  }
}
