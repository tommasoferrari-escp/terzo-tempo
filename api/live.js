import { fetchAll } from './_espn.js';

export default async function handler(req, res) {
  try {
    const data = await fetchAll();
    if (Object.keys(data.leagues).length < 5) throw new Error('too few leagues');
    // cache at the edge for 3h, serve stale for a day while refreshing
    res.setHeader('Cache-Control', 's-maxage=10800, stale-while-revalidate=86400');
    res.status(200).json(data);
  } catch (e) {
    res.status(502).json({ error: 'live data unavailable' });
  }
}
