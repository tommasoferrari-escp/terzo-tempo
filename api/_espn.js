// Live league tables from ESPN's public JSON (no key). Used by /api/live and scripts/snapshot.mjs.
export const LEAGUES = [
  'eng.1', 'eng.2', 'esp.1', 'esp.2', 'ita.1', 'ita.2', 'ger.1', 'ger.2', 'fra.1', 'fra.2',
  'por.1', 'ned.1', 'bel.1', 'sco.1', 'tur.1', 'arg.1', 'bra.1', 'usa.1', 'ksa.1', 'mex.1',
];

const stat = (stats, name) => {
  const s = (stats || []).find((x) => x.name === name);
  return s && typeof s.value === 'number' ? s.value : 0;
};

async function getJson(url) {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), 9000);
  try {
    const r = await fetch(url, { signal: ctrl.signal, headers: { 'user-agent': 'football-sim/1.0' } });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    return await r.json();
  } finally {
    clearTimeout(t);
  }
}

export async function fetchLeague(slug) {
  const [st, tm] = await Promise.all([
    getJson(`https://site.api.espn.com/apis/v2/sports/soccer/${slug}/standings`),
    getJson(`https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/teams`).catch(() => null),
  ]);
  const colors = {};
  const teams = tm?.sports?.[0]?.leagues?.[0]?.teams || [];
  for (const t of teams) colors[t.team.id] = t.team.color || null;
  const rows = [];
  for (const g of st.children || []) {
    for (const e of g.standings?.entries || []) {
      rows.push({
        id: `${slug}:${e.team.id}`,
        name: e.team.displayName,
        short: e.team.shortDisplayName || e.team.displayName,
        abbr: e.team.abbreviation || e.team.displayName.slice(0, 3).toUpperCase(),
        color: colors[e.team.id] || null,
        p: stat(e.stats, 'gamesPlayed'),
        w: stat(e.stats, 'wins'),
        d: stat(e.stats, 'ties'),
        l: stat(e.stats, 'losses'),
        gd: stat(e.stats, 'pointDifferential'),
        pts: stat(e.stats, 'points'),
      });
    }
  }
  rows.sort((a, b) => b.pts / Math.max(1, b.p) - a.pts / Math.max(1, a.p) || b.gd - a.gd);
  return { slug, name: st.name, season: st.children?.[0]?.standings?.seasonDisplayName || '', clubs: rows };
}

export async function fetchAll() {
  const res = await Promise.allSettled(LEAGUES.map(fetchLeague));
  const leagues = {};
  res.forEach((r, i) => {
    if (r.status === 'fulfilled' && r.value.clubs.length >= 8) leagues[LEAGUES[i]] = r.value;
  });
  return { fetchedAt: new Date().toISOString(), leagues };
}
