// Writes src/data/people.json: real squads (ESPN rosters) and club facts (Wikipedia infoboxes) per club.
// Run after scripts/snapshot.mjs:  node scripts/people.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const snap = JSON.parse(readFileSync(new URL('../src/data/snapshot.json', import.meta.url)));
const COUNTRY = { eng: 'England', esp: 'Spain', ita: 'Italy', ger: 'Germany', fra: 'France', por: 'Portugal', ned: 'Netherlands', bel: 'Belgium', sco: 'Scotland', tur: 'Turkey', arg: 'Argentina', bra: 'Brazil', usa: 'MLS', ksa: 'Saudi Arabia', mex: 'Mexico' };
const UA = { 'user-agent': 'football-sim-data/1.0 (hobby project)' };

async function json(url, tries = 3) {
  for (let i = 0; i < tries; i++) {
    try {
      const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), 12000);
      const r = await fetch(url, { headers: UA, signal: ctrl.signal }); clearTimeout(t);
      if (r.status === 429) { await new Promise((z) => setTimeout(z, 1500 * (i + 1))); continue; }
      if (!r.ok) throw new Error(String(r.status));
      return await r.json();
    } catch { await new Promise((z) => setTimeout(z, 400 * (i + 1))); }
  }
  return null;
}
const stat = (a, name) => { for (const c of a.statistics?.splits?.categories || []) for (const s of c.stats || []) if (s.name === name) return s.value || 0; return 0; };

async function squad(slug, teamId) {
  const j = await json(`https://site.api.espn.com/apis/site/v2/sports/soccer/${slug}/teams/${teamId}/roster`);
  if (!j?.athletes) return [];
  return j.athletes
    .filter((a) => a.displayName && a.position?.abbreviation)
    .map((a) => [a.displayName, a.position.abbreviation, a.age || 25, a.citizenship || '', stat(a, 'appearances'), stat(a, 'totalGoals')])
    .sort((x, y) => y[4] - x[4] || y[5] - x[5])
    .slice(0, 26);
}

const clean = (v) => {
  if (!v) return '';
  let s = v.replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, '').replace(/<ref[^>]*\/>/g, '').replace(/<!--[\s\S]*?-->/g, '');
  s = s.split(/<br\s*\/?>|\n\*/)[0];
  s = s.replace(/\{\{(?:flagicon|flag|flagg|fbaicon)[^}]*\}\}/gi, '').replace(/\{\{(?:nowrap|small|nobr)\|([^}]*)\}\}/gi, '$1').replace(/\{\{[^}]*\}\}/g, '');
  s = s.replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1').replace(/\[[^\]]*\]/g, '').replace(/'''?/g, '').replace(/<[^>]+>/g, '').replace(/\(.*?\)/g, '').replace(/&nbsp;/g, ' ');
  return s.replace(/\s+/g, ' ').replace(/^[\s,;:*-]+|[\s,;:*-]+$/g, '').slice(0, 60);
};
const field = (text, names) => { for (const n of names) { const m = text.match(new RegExp(`\\|\\s*${n}\\s*=\\s*([^\\n]*)`, 'i')); if (m && clean(m[1])) return clean(m[1]); } return ''; };

const sleep = (ms) => new Promise((z) => setTimeout(z, ms));
async function facts(name, slug) {
  const q = encodeURIComponent(`${name} ${COUNTRY[slug.slice(0, 3)] || ''} football club`);
  // one request: search + first section of the top hits
  const p = await json(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${q}&gsrlimit=3&prop=revisions&rvprop=content&rvslots=main&rvsection=0&format=json&formatversion=2`, 4);
  if (!p) return null;
  const pages = (p.query?.pages || []).sort((x, y) => (x.index || 0) - (y.index || 0));
  for (const pg of pages) {
    const text = pg.revisions?.[0]?.slots?.main?.content || '';
    if (!/Infobox football club/i.test(text) || /Women|W\.F\.C|Femen|F[ée]minin|Frauen|Ladies|\bB\b|\bII\b|Reserves|Academy|U-?\d\d|season/i.test(pg.title)) continue;
    const raw = (n) => (text.match(new RegExp(`\\|\\s*${n}\\s*=\\s*([^\\n]*)`, 'i')) || [])[1] || '';
    const capN = Number(((raw('capacity').replace(/<ref[\s\S]*$/, '').match(/\d[\d,. ]*\d/) || [''])[0]).replace(/[^\d]/g, ''));
    const nick = clean(raw('nickname') || raw('nicknames')).split(/,|;| or /)[0].trim();
    return {
      w: pg.title, m: field(text, ['manager', 'head coach', 'coach']), o: field(text, ['owner']), c: field(text, ['chairman', 'president']),
      g: field(text, ['ground', 'stadium']), cap: capN >= 1000 && capN <= 130000 ? capN : 0, f: (raw('founded').match(/(1[89]\d\d|20[0-2]\d)/) || [''])[0], nick: /[{}|\[\]]/.test(nick) || nick.length > 28 ? '' : nick,
    };
  }
  return {};
}

const cachePath = new URL('./.facts-cache.json', import.meta.url);
let cache = {}; try { cache = JSON.parse(readFileSync(cachePath)); } catch { /* first run */ }
const all = [];
for (const [slug, L] of Object.entries(snap.leagues)) for (const c of L.clubs) all.push({ slug, id: c.id, name: c.name });
const out = {};
const write = () => writeFileSync(new URL('../src/data/people.json', import.meta.url), JSON.stringify({ fetchedAt: new Date().toISOString(), clubs: out }));

// phase 1: squads (fast)
const q1 = [...all];
await Promise.all(Array.from({ length: 6 }, async () => { while (q1.length) { const j = q1.shift(); out[j.id] = { ...(cache[j.id] || {}), sq: await squad(j.slug, j.id.split(':')[1]) }; } }));
write();
console.log('squads done', Object.values(out).filter((x) => x.sq.length > 10).length, '/', all.length);

// phase 2: club facts. First by guessed page title, 40 titles per request; then a slow search for the rest.
const LEAGUE_KEY = { eng: /Premier League|Championship/i, esp: /La ?Liga|Segunda|Primera Divisi/i, ita: /Serie [AB]/i, ger: /Bundesliga/i, fra: /Ligue [12]/i, por: /Primeira Liga|Liga Portugal/i, ned: /Eredivisie/i, bel: /Pro League|First Division A/i, sco: /Scottish/i, tur: /S[üu]per Lig/i, arg: /Primera Divisi|Liga Profesional/i, bra: /Brasileir|Série A|Serie A/i, usa: /Major League Soccer|MLS/i, ksa: /Saudi|Pro League/i, mex: /Liga MX/i };
const ALIAS = { Internazionale: 'Inter Milan', 'Bayern Munich': 'FC Bayern Munich', Barcelona: 'FC Barcelona', 'Real Madrid': 'Real Madrid CF', Lyon: 'Olympique Lyonnais', Marseille: 'Olympique de Marseille', Napoli: 'SSC Napoli', Lazio: 'SS Lazio', Benfica: 'S.L. Benfica', 'Ajax Amsterdam': 'AFC Ajax', 'PSV Eindhoven': 'PSV Eindhoven', 'Feyenoord Rotterdam': 'Feyenoord', Santos: null, Braga: 'S.C. Braga', 'Hamburg SV': 'Hamburger SV', 'FC Cologne': '1. FC Köln', Mainz: '1. FSV Mainz 05', 'Hertha Berlin': 'Hertha BSC', 'Athletic Club': 'Athletic Bilbao', Deportivo: 'Deportivo de La Coruña', 'AS Monaco': 'AS Monaco FC', 'Stade Rennais': 'Stade Rennais F.C.', Brest: 'Stade Brestois 29', Lens: 'RC Lens', Nice: 'OGC Nice', Lille: 'Lille OSC', Strasbourg: 'RC Strasbourg Alsace', Toulouse: 'Toulouse FC', Angers: 'Angers SCO', Lorient: 'FC Lorient', Troyes: 'ES Troyes AC', Nantes: 'FC Nantes', Metz: 'FC Metz', América: 'Club América', Guadalajara: 'C.D. Guadalajara', Monterrey: 'C.F. Monterrey', Toluca: 'Deportivo Toluca F.C.', Atlas: 'Atlas F.C.', León: 'Club León', Pachuca: 'C.F. Pachuca', Flamengo: 'CR Flamengo', Palmeiras: 'Sociedade Esportiva Palmeiras', Corinthians: 'Sport Club Corinthians Paulista', Fluminense: 'Fluminense FC', Botafogo: 'Botafogo de Futebol e Regatas', Grêmio: 'Grêmio FBPA', Internacional: 'Sport Club Internacional', 'São Paulo': 'São Paulo FC', Cruzeiro: 'Cruzeiro Esporte Clube', Bahia: 'Esporte Clube Bahia', 'Vasco da Gama': 'CR Vasco da Gama', 'Atlético-MG': 'Clube Atlético Mineiro', 'River Plate': 'Club Atlético River Plate', 'Racing Club': 'Racing Club de Avellaneda', Independiente: 'Club Atlético Independiente', 'San Lorenzo': 'San Lorenzo de Almagro', Celtic: 'Celtic F.C.', Rangers: 'Rangers F.C.', Galatasaray: 'Galatasaray S.K. (football)', Fenerbahce: 'Fenerbahçe S.K. (football)', Besiktas: 'Beşiktaş J.K.', Anderlecht: 'R.S.C. Anderlecht', Antwerp: 'Royal Antwerp F.C.', Juventus: 'Juventus FC', Torino: 'Torino FC', Genoa: 'Genoa CFC', Bologna: 'Bologna FC 1909', Fiorentina: 'ACF Fiorentina', Atalanta: 'Atalanta BC', Parma: 'Parma Calcio 1913', Como: 'Como 1907', Lecce: 'US Lecce', Cagliari: 'Cagliari Calcio', Udinese: 'Udinese Calcio', Monza: 'AC Monza', Venezia: 'Venezia FC', Sassuolo: 'US Sassuolo Calcio', Frosinone: 'Frosinone Calcio', Palermo: 'Palermo FC', Sevilla: 'Sevilla FC', Valencia: 'Valencia CF', Villarreal: 'Villarreal CF', Getafe: 'Getafe CF', Osasuna: 'CA Osasuna', Espanyol: 'RCD Espanyol', Alavés: 'Deportivo Alavés', Elche: 'Elche CF', Levante: 'Levante UD', Málaga: 'Málaga CF', Girona: 'Girona FC', Mallorca: 'RCD Mallorca', Granada: 'Granada CF', Almería: 'UD Almería', Chelsea: 'Chelsea F.C.', Arsenal: 'Arsenal F.C.', Liverpool: 'Liverpool F.C.', Everton: 'Everton F.C.' };
const guesses = (j) => { const a = ALIAS[j.name]; const n = j.name.replace(/ \(.*\)$/, ''); return [...new Set([a, `${n} F.C.`, `${n} FC`, n, `${n} CF`, `FC ${n}`, `${n} (football club)`].filter(Boolean))]; };
const parse = (title, text, slug) => {
  if (!/Infobox football club/i.test(text) || /Women|W\.F\.C|Femen|F[ée]minin|Frauen|Ladies|Reserves|Academy| B$| II$/i.test(title)) return null;
  const raw = (n) => (text.match(new RegExp(`\\|\\s*${n}\\s*=\\s*([^\\n]*)`, 'i')) || [])[1] || '';
  if (slug && !LEAGUE_KEY[slug.slice(0, 3)].test(raw('league'))) return null;
  const capN = Number(((raw('capacity').replace(/<ref[\s\S]*$/, '').match(/\d[\d,. ]*\d/) || [''])[0]).replace(/[^\d]/g, ''));
  const nick = clean(raw('nickname') || raw('nicknames')).split(/,|;| or /)[0].trim();
  return { w: title, m: field(text, ['manager', 'head coach', 'coach']), o: field(text, ['owner']), c: field(text, ['chairman', 'president']), g: field(text, ['ground', 'stadium']),
    cap: capN >= 1000 && capN <= 130000 ? capN : 0, f: (raw('founded').match(/(1[89]\d\d|20[0-2]\d)/) || [''])[0], nick: /[{}|\[\]]/.test(nick) || nick.length > 28 ? '' : nick };
};
const todo = all.filter((j) => !cache[j.id]);
const want = []; todo.forEach((j) => guesses(j).forEach((t, k) => want.push({ j, t, k })));
for (let i = 0; i < want.length; i += 40) {
  const chunk = want.slice(i, i + 40);
  const p = await json(`https://en.wikipedia.org/w/api.php?action=query&prop=revisions&rvprop=content&rvslots=main&rvsection=0&redirects=1&format=json&formatversion=2&titles=${encodeURIComponent(chunk.map((c) => c.t).join('|'))}`, 5);
  if (p?.query) {
    const map = {}; for (const n of p.query.normalized || []) map[n.from] = n.to; const red = {}; for (const r of p.query.redirects || []) red[r.from] = r.to;
    const byTitle = {}; for (const pg of p.query.pages || []) byTitle[pg.title] = pg.revisions?.[0]?.slots?.main?.content || '';
    for (const c of chunk) {
      let t = map[c.t] || c.t; t = red[t] || t;
      const f = byTitle[t] ? parse(t, byTitle[t], c.j.slug) : null;
      if (f && (!cache[c.j.id] || c.k < cache[c.j.id].k)) cache[c.j.id] = { ...f, k: c.k };
    }
  }
  console.log('titles', Math.min(i + 40, want.length), '/', want.length, 'found', Object.keys(cache).length);
  writeFileSync(cachePath, JSON.stringify(cache));
  await sleep(1500);
}
for (const j of all) if (cache[j.id]) { const { k, ...f } = cache[j.id]; out[j.id] = { ...f, sq: out[j.id].sq }; }
write();
let n = 0;
for (const j of all) {
  if (cache[j.id] || n >= 40) continue;
  const f = await facts(j.name, j.slug);
  if (f && f.w) { cache[j.id] = f; out[j.id] = { ...f, sq: out[j.id].sq }; }
  n++;
  await sleep(f ? 1500 : 6000);
}
writeFileSync(cachePath, JSON.stringify(cache)); write();
const v = Object.values(out);
console.log('clubs', v.length, 'with squad', v.filter((x) => x.sq.length > 10).length, 'with manager', v.filter((x) => x.m).length, 'with owner/chair', v.filter((x) => x.o || x.c).length, 'with ground', v.filter((x) => x.g).length);
