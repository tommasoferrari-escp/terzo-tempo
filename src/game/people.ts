// Real people. Before 2026: the history tables. From 2026: live squads, managers and owners (scripts/people.mjs).
// Everything falls back to fictional names when nothing real is known.
import { GRP, NATIONS } from './data';
import { BALLON, LEGENDS, LIVE_YEAR, MANAGERS, managerIn, ownerIn } from './history';
import type { G } from './types';

type Raw = [string, string, number, string, number, number]; // name, G/D/M/F, age, citizenship, apps, goals
export interface ClubInfo { w?: string; m?: string; o?: string; c?: string; g?: string; cap?: number; f?: string; nick?: string; sq: Raw[] }
export interface Person { n: string; pos: string; age: number; nat: string; apps: number; goals: number }
let DATA: Record<string, ClubInfo> = {};
export let peopleReady = false;
export function setPeople(d: { clubs: Record<string, ClubInfo> }) { DATA = d.clubs || {}; peopleReady = true; }
const ok = (v?: string) => (v && !/[{}|[\]]|vacant|tbd|tba|^none$/i.test(v) ? v : '');
const company = (v: string) => /ltd|limited|group|plc|holding|sports|enterprise|fund|international|republic|capital|s\.?p\.?a|gmbh|inc\b|llc|partners|club|members|soci|e\.v|medya|analytics|football/i.test(v);
export function info(clubId: string | null | undefined): ClubInfo | undefined {
  const x = clubId ? DATA[clubId] : undefined;
  return x ? { ...x, m: ok(x.m), o: ok(x.o), c: ok(x.c), g: ok(x.g), nick: ok(x.nick) } : undefined;
}
const ALIAS: Record<string, string> = { USA: 'USA', 'United States': 'USA', Turkey: 'TUR', Türkiye: 'TUR', "Côte d'Ivoire": 'CIV', 'Ivory Coast': 'CIV', 'Korea Republic': 'KOR', 'South Korea': 'KOR', 'Czech Republic': 'CZE', 'Republic of Ireland': 'IRL' };
const natCode = (c: string) => ALIAS[c] || NATIONS.find((n) => n.name === c)?.code || '';
const live = (s: G) => s.year >= LIVE_YEAR;
const SUPER = new Set([...Object.values(BALLON), 'Diego Maradona', 'Zico', 'Francesco Totti', 'Alessandro Del Piero', 'Raúl', 'Thierry Henry', 'Zlatan Ibrahimović', 'Kylian Mbappé', 'Erling Haaland', 'Neymar', 'Gabriel Batistuta',
  'Paolo Maldini', 'Franco Baresi', 'Kenny Dalglish', 'Eric Cantona', 'Steven Gerrard', 'Wayne Rooney', 'Alan Shearer', 'Dennis Bergkamp', 'Romário', 'Mohamed Salah', 'Robert Lewandowski', 'Harry Kane', 'Kevin De Bruyne', 'Xavi',
  'Andrés Iniesta', 'Gianluigi Buffon', 'Johan Cruyff', 'Franz Beckenbauer', 'Gerd Müller', 'Sócrates', 'Falcão', 'Gary Lineker', 'Paul Gascoigne', 'Ian Rush', 'Bryan Robson', 'David Beckham', 'Ryan Giggs', 'Lamine Yamal', 'Jude Bellingham', 'Vinícius Júnior']);
const legScore = (n: string, pos: string, span: number) => (SUPER.has(n) ? 100 : 0) + { F: 12, M: 9, D: 4, G: 2 }[pos]! + Math.min(6, span) * 0.5;

/** Real players at a club in the current game year. */
export function squadAt(s: G, clubId: string | null | undefined): Person[] {
  if (!clubId || !s.clubs[clubId]) return [];
  if (!live(s)) {
    const name = s.clubs[clubId].n;
    return LEGENDS.filter((l) => l.club === name && s.year >= l.from && s.year <= l.to && l.n !== s.p.name)
      .map((l) => ({ n: l.n, pos: l.pos, age: 0, nat: l.nat, apps: legScore(l.n, l.pos, s.year - l.from), goals: s.year - l.from }));
  }
  const dy = s.year - LIVE_YEAR;
  return (DATA[clubId]?.sq || []).map(([n, pos, age, nat, apps, goals]) => ({ n, pos, age: age + dy, nat: natCode(nat), apps, goals }))
    .filter((p) => p.age <= (p.pos === 'G' ? 38 : 35) && p.n !== s.p.name);
}
const G1: Record<string, string> = { GK: 'G', DEF: 'D', MID: 'M', ATT: 'F' };
export function starOf(s: G, clubId: string | null | undefined): string {
  const sq = squadAt(s, clubId).filter((p) => p.pos !== 'G');
  return (live(s) ? sq.sort((a, b) => b.goals * 3 + b.apps - (a.goals * 3 + a.apps)) : sq.sort((a, b) => b.apps - a.apps))[0]?.n || '';
}
export function vetOf(s: G, clubId: string | null | undefined): string {
  const sq = squadAt(s, clubId);
  const v = live(s) ? sq.filter((p) => p.age >= 31).sort((a, b) => b.age - a.age)[0] : sq.filter((p) => p.goals >= 8).sort((a, b) => b.goals - a.goals)[0];
  return v ? v.n : '';
}
export function posRivalOf(s: G, clubId: string | null | undefined): string {
  const g = G1[GRP[s.p.pos]];
  return squadAt(s, clubId).filter((p) => p.pos === g).sort((a, b) => b.apps - a.apps)[0]?.n || '';
}
/** The person at the top of the club. */
export function ownerOf(s: G, clubId: string | null | undefined): string {
  if (!clubId || !s.clubs[clubId]) return '';
  const hist = ownerIn(s.clubs[clubId].n, Math.min(s.year, LIVE_YEAR - 1));
  if (!live(s) || s.year > LIVE_YEAR + 8) return live(s) ? '' : hist;
  const i = info(clubId);
  return (i?.c && !company(i.c) ? i.c.split(/ and |,/)[0] : i?.o && !company(i.o) ? i.o.split(/ and |,/)[0] : '') || hist;
}
export function managerOf(s: G, clubId: string): string {
  if (!s.clubs[clubId]) return '';
  if (!live(s)) return managerIn(s.clubs[clubId].n, s.year);
  return s.year - LIVE_YEAR <= 3 ? info(clubId)?.m || '' : '';
}
/** Real managers working elsewhere, for the managerial merry-go-round. */
export function managerPool(s: G, exclude: string): string[] {
  if (!live(s)) return Object.values(MANAGERS).map((m) => { let o = ''; for (const [y, n] of m) if (y <= s.year) o = n; return o; }).filter((m) => m && m !== exclude);
  if (s.year - LIVE_YEAR > 10) return [];
  return Object.values(DATA).map((x) => ok(x.m)).filter((m) => m && m !== exclude && m.split(' ').length <= 4);
}
/** Real compatriots of the time, biggest names first. */
export function natMates(s: G, n = 3): string[] {
  if (!live(s)) {
    const seen = new Set<string>();
    return LEGENDS.filter((l) => l.nat === s.p.nat && s.year >= l.from && s.year <= l.to && l.n !== s.p.name).sort((a, b) => legScore(b.n, b.pos, 0) - legScore(a.n, a.pos, 0))
      .filter((l) => !seen.has(l.n) && seen.add(l.n)).slice(0, n).map((l) => l.n);
  }
  const out: { n: string; r: number }[] = []; const dy = s.year - LIVE_YEAR;
  for (const [id, c] of Object.entries(DATA)) {
    const rep = s.clubs[id]?.r || 0;
    for (const a of c.sq) if (natCode(a[3]) === s.p.nat && a[2] + dy <= 33 && a[4] >= 3 && a[0] !== s.p.name) out.push({ n: a[0], r: rep + a[4] * 0.6 + a[5] });
  }
  return out.sort((a, b) => b.r - a.r).slice(0, n).map((x) => x.n);
}
/** A real forward at one of the league's best clubs. */
export function leagueScorer(s: G, clubIds: string[]): { n: string; club: string } | null {
  let best: { n: string; club: string; v: number } | null = null;
  clubIds.slice(0, live(s) ? 6 : 99).forEach((id, i) => {
    for (const p of squadAt(s, id)) if (p.pos === 'F') { const v = live(s) ? p.goals * 4 + p.apps - i * 3 - Math.max(0, p.age - 30) * 2 : p.apps - i; if (!best || v > best.v) best = { n: p.n, club: id, v }; }
  });
  return best;
}
/** A real big name you will face in your league this season. */
export function oppStar(s: G): { n: string; club: string } | null {
  const cid = s.p.club; if (!cid) return null;
  const ids = (s.leagues[s.clubs[cid].l] || []).filter((id) => id !== cid).sort((a, b) => s.clubs[b].r - s.clubs[a].r).slice(0, 8);
  const out: { n: string; club: string; v: number }[] = [];
  for (const id of ids) { const n = starOf(s, id); if (n) out.push({ n, club: id, v: (SUPER.has(n) ? 50 : 0) + s.clubs[id].r }); }
  if (!out.length) return null;
  out.sort((a, b) => b.v - a.v);
  return out[(s.year * 7 + s.p.age) % Math.min(3, out.length)];
}

// Tomorrow's stars, for the Ballon d'Or race after 2025: [name, birth year]
const STARS: [string, number][] = [
  ['Kylian Mbappé', 1998], ['Erling Haaland', 2000], ['Lamine Yamal', 2007], ['Jude Bellingham', 2003], ['Vinícius Júnior', 2000], ['Pedri', 2002],
  ['Jamal Musiala', 2003], ['Florian Wirtz', 2003], ['Bukayo Saka', 2001], ['Cole Palmer', 2002], ['Vitinha', 2000], ['Désiré Doué', 2005], ['Arda Güler', 2005],
  ['Endrick', 2006], ['Estêvão', 2007], ['Franco Mastantuono', 2007], ['Pau Cubarsí', 2007], ['Warren Zaïre-Emery', 2006], ['Federico Valverde', 1998],
  ['Nico Williams', 2002], ['Alexander Isak', 1999], ['Michael Olise', 2001], ['Khvicha Kvaratskhelia', 2001], ['João Neves', 2004], ['Declan Rice', 1999],
  ['Julián Álvarez', 2000], ['Kenan Yıldız', 2005], ['Rayan Cherki', 2003], ['Nuno Mendes', 2002],
];
/** Who wins the Ballon d'Or when you do not. Real winners up to 2025. */
export function ballonRival(s: G, roll: number): string {
  const yr = s.year + 1;
  if (yr < LIVE_YEAR) return BALLON[yr] && BALLON[yr] !== s.p.name ? BALLON[yr] : '';
  const pool = STARS.map(([n, b]) => ({ n, w: Math.max(0, 6 - Math.abs(yr - b - 26)) })).filter((x) => x.w > 0 && x.n !== s.p.name);
  if (!pool.length) return '';
  let t = roll * pool.reduce((a, x) => a + x.w, 0);
  for (const x of pool) if ((t -= x.w) <= 0) return x.n;
  return pool[0].n;
}
