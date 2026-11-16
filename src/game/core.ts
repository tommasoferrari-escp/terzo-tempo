import { AGENTS, ATTRS, GRP, LEAGUES, NAMES, POOL_BY_COUNTRY, WEIGHTS, nation } from './data';
import type { Attr } from './data';
import { eraM, leagueMoney } from './history';
import { managerPool, ownerOf, posRivalOf, starOf, vetOf } from './people';
import type { Delta, G, Player, TableRow } from './types';

// ---------- random ----------
export function rnd(s: { seed: number }): number {
  s.seed = (s.seed + 0x6d2b79f5) | 0;
  let t = s.seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const ri = (s: { seed: number }, a: number, b: number) => a + Math.floor(rnd(s) * (b - a + 1));
export const rf = (s: { seed: number }, a: number, b: number) => a + rnd(s) * (b - a);
export const pick = <T,>(s: { seed: number }, arr: readonly T[]): T => arr[Math.floor(rnd(s) * arr.length)];
export const chance = (s: { seed: number }, p: number) => rnd(s) < p;
export const clamp = (v: number, a = 0, b = 100) => Math.max(a, Math.min(b, v));
export const gauss = (s: { seed: number }) => (rnd(s) + rnd(s) + rnd(s) + rnd(s) - 2) / 0.58;

// ---------- formatting ----------
export function money(v: number): string {
  const a = Math.abs(v); const sign = v < 0 ? '−' : '';
  if (a >= 1e9) return `${sign}€${(a / 1e9).toFixed(2)}B`;
  if (a >= 1e6) return `${sign}€${(a / 1e6).toFixed(a >= 1e7 ? 0 : 1)}M`;
  if (a >= 1e4) return `${sign}€${Math.round(a / 1e3)}K`;
  if (a >= 1e3) return `${sign}€${(a / 1e3).toFixed(1)}K`;
  return `${sign}€${Math.round(a)}`;
}
export const pct = (v: number) => (v < 0.005 ? '<1%' : v > 0.995 ? '>99%' : `${Math.round(v * 100)}%`);
export const ord = (n: number) => n + (n % 10 === 1 && n % 100 !== 11 ? 'st' : n % 10 === 2 && n % 100 !== 12 ? 'nd' : n % 10 === 3 && n % 100 !== 13 ? 'rd' : 'th');

// ---------- player maths ----------
export function ovrOf(p: Player): number {
  const w = WEIGHTS[p.pos];
  let t = 0;
  for (const a of ATTRS) t += p.attrs[a] * w[a];
  return Math.round(t);
}
export const clubLevel = (rep: number) => 45 + rep * 0.42;
export function leagueAvgRep(s: G, l: string): number {
  const ids = s.leagues[l] || [];
  return ids.reduce((t, id) => t + s.clubs[id].r, 0) / Math.max(1, ids.length);
}
const AGE_VAL: [number, number][] = [[16, 1.3], [19, 1.55], [22, 1.45], [25, 1.2], [27, 1], [29, 0.75], [31, 0.48], [33, 0.25], [35, 0.11], [38, 0.04], [45, 0.01]];
export function lerpTable(t: [number, number][], x: number): number {
  if (x <= t[0][0]) return t[0][1];
  for (let i = 1; i < t.length; i++) if (x <= t[i][0]) { const [x0, y0] = t[i - 1], [x1, y1] = t[i]; return y0 + ((y1 - y0) * (x - x0)) / (x1 - x0); }
  return t[t.length - 1][1];
}
export function valueOf(p: Player): number {
  const o = ovrOf(p);
  const base = 100000 * Math.pow(1.2, o - 50);
  const posM = { ATT: 1.15, MID: 1, DEF: 0.85, GK: 0.6 }[GRP[p.pos]];
  const potM = p.age <= 23 ? 1 + Math.max(0, p.pot - o) * 0.035 : 1;
  const fameM = 0.9 + p.fame / 400;
  const conM = p.contract.years <= 1 && p.club ? 0.8 : 1;
  const v = base * lerpTable(AGE_VAL, p.age) * posM * potM * fameM * conM * (p.em || 1);
  const step = v > 1e6 ? 100000 : v > 50000 ? 1000 : 100;
  return Math.max(step, Math.round(v / step) * step);
}
export function wageFor(s: G, ovr: number, clubId: string): number {
  const c = s.clubs[clubId]; const L = LEAGUES[c.l];
  const w = 400 * Math.pow(1.17, ovr - 50) * L.money * leagueMoney(c.l, s.year) * (0.6 + (c.r / 100) * 0.8) * eraM(s.year);
  const step = w > 2000 ? 50 : w > 200 ? 10 : 1;
  return Math.max(step * 5, Math.round(w / step) * step);
}
export const wk = (s: G) => Math.max(600 * (s.p.em || 1), s.post ? s.post.income / 52 : s.p.contract.wage);
export const em = (s: G) => s.p.em || 1;
export const netWorth = (p: Player) => p.cash + p.inv.index + p.inv.property + p.inv.venture + p.inv.crypto;
export const maxVice = (p: Player) => Math.max(p.alcohol, p.gambling, p.drugs, p.pills);
export const topVice = (p: Player): 'alcohol' | 'gambling' | 'drugs' | 'pills' =>
  (['alcohol', 'gambling', 'drugs', 'pills'] as const).reduce((a, b) => (p[b] > p[a] ? b : a), 'alcohol' as 'alcohol' | 'gambling' | 'drugs' | 'pills');
export const VICE_NAME = { alcohol: 'drinking', gambling: 'gambling', drugs: 'cocaine', pills: 'painkillers' };
export const abroad = (s: G) => !!s.p.club && LEAGUES[s.clubs[s.p.club].l].country !== s.p.nat;
export const league = (s: G) => (s.p.club ? LEAGUES[s.clubs[s.p.club].l] : null);
export const club = (s: G) => (s.p.club ? s.clubs[s.p.club] : null);

export function personName(s: G, sex: 'm' | 'f', country?: string): string {
  const pool = NAMES[(country && POOL_BY_COUNTRY[country]) || nation(s.p.nat).pool] || NAMES.en;
  return `${pick(s, pool[sex])} ${pick(s, pool.l)}`;
}

// ---------- text ----------
export function fmt(s: G, t: string): string {
  const p = s.p; const c = club(s); const L = league(s);
  if (t.includes('{star}') || t.includes('{vet}') || t.includes('{Vet}') || t.includes('{posrival}') || t.includes('wner}')) {
    const own = ownerOf(s, p.club); const vet = vetOf(s, p.club);
    t = t.replace(/\{star\}/g, starOf(s, p.club) || p.mate).replace(/\{posrival\}/g, posRivalOf(s, p.club) || p.rival)
      .replace(/\{vet\}/g, vet || 'the oldest pro at the club').replace(/\{Vet\}/g, vet || 'The oldest pro at the club')
      .replace(/\{owner\}/g, own || 'the president').replace(/\{Owner\}/g, own || 'The president');
  }
  return t
    .replace(/\{club\}/g, c ? c.n : 'your old club')
    .replace(/\{mate\}/g, p.mate).replace(/\{rival\}/g, p.rival).replace(/\{coach\}/g, p.coachName)
    .replace(/\{partner\}/g, p.partner ? p.partner.name.split(' ')[0] : 'your partner')
    .replace(/\{city\}/g, L ? L.city : 'town').replace(/\{name\}/g, p.name)
    .replace(/\{agent\}/g, AGENTS[p.agent].name.toLowerCase())
    .replace(/\{nat\}/g, nation(p.nat).name);
}

// ---------- effects ----------
export interface Fx {
  mor?: number; fit?: number; pro?: number; fame?: number; coach?: number; squad?: number; fans?: number; family?: number;
  alcohol?: number; gambling?: number; drugs?: number; pills?: number; heat?: number; bond?: number;
  cash?: number; cashW?: number; sponsorW?: number; ovr?: number; pot?: number; inj?: number; ban?: number;
  flag?: string | string[]; unflag?: string | string[]; queue?: string; log?: string; scandal?: number; prison?: number;
  partner?: string; marry?: 'prenup' | 'plain'; kid?: number; split?: boolean; agent?: number; captain?: boolean;
  end?: string; die?: string; legacy?: number; wageUp?: number; worth?: number; newCoach?: boolean; sellAll?: boolean; relegate?: boolean;
}
const METERS: [keyof Fx & keyof Player, string, boolean][] = [
  ['mor', 'Morale', true], ['fit', 'Fitness', true], ['pro', 'Discipline', true], ['fame', 'Fame', true], ['coach', 'Coach', true],
  ['squad', 'Dressing room', true], ['fans', 'Fans', true], ['family', 'Family', true], ['alcohol', 'Alcohol', false],
  ['gambling', 'Gambling', false], ['drugs', 'Drugs', false], ['pills', 'Painkillers', false], ['heat', 'Police heat', false],
];
const PARTNER_KINDS: Record<string, string> = { sweet: 'childhood sweetheart', model: 'model', tv: 'TV presenter', nurse: 'nurse', singer: 'pop singer', heir: 'heiress', late: 'late-life love' };

export function applyFx(s: G, fx: Fx | undefined): Delta[] {
  const out: Delta[] = [];
  if (!fx) return out;
  const p = s.p;
  for (const [k, label, goodUp] of METERS) {
    const v = fx[k] as number | undefined;
    if (!v) continue;
    const before = p[k] as number;
    (p[k] as number) = clamp(before + v);
    const d = Math.round((p[k] as number) - before);
    if (d) out.push({ k: label, v: d, good: goodUp ? d > 0 : d < 0 });
  }
  let cash = (fx.cash || 0) * (p.em || 1);
  if (fx.cashW) cash += Math.round(fx.cashW * wk(s));
  if (fx.worth) cash += Math.round(fx.worth * Math.max(50000 * (p.em || 1), netWorth(p)));
  if (cash < 0) { takeMoney(p, -cash); out.push({ k: money(cash), v: 0, good: false }); }
  else if (cash) { p.cash += cash; out.push({ k: money(cash), v: 0, good: cash > 0 }); }
  if (fx.sellAll) { const t = p.inv.index + p.inv.property + p.inv.venture + p.inv.crypto; p.cash += t; p.inv = { index: 0, property: 0, venture: 0, crypto: 0 }; out.push({ k: `Sold: ${money(t)}`, v: 0, good: true }); }
  if (fx.sponsorW) { const v = Math.round(fx.sponsorW * wk(s)); p.sponsor = Math.max(0, p.sponsor + v); out.push({ k: `Sponsors ${v > 0 ? '+' : ''}${money(v)}/yr`, v: 0, good: v > 0 }); }
  if (fx.wageUp && p.club) { p.contract.wage = Math.max(1, Math.round(p.contract.wage * (1 + fx.wageUp))); out.push({ k: `Wage ${fx.wageUp > 0 ? '+' : ''}${Math.round(fx.wageUp * 100)}%`, v: 0, good: fx.wageUp > 0 }); }
  if (fx.bond && p.partner) { p.partner.bond = clamp(p.partner.bond + fx.bond); out.push({ k: p.partner.name.split(' ')[0], v: fx.bond, good: fx.bond > 0 }); }
  if (fx.ovr) { for (const a of ATTRS) p.attrs[a] = clamp(p.attrs[a] + fx.ovr, 20, 99); out.push({ k: 'Ability', v: fx.ovr, good: fx.ovr > 0 }); }
  if (fx.pot) { p.pot = clamp(p.pot + fx.pot, 50, 99); out.push({ k: 'Potential', v: fx.pot, good: fx.pot > 0 }); }
  if (fx.inj) { p.inj += fx.inj; out.push({ k: `Out ${fx.inj} wks`, v: 0, good: false }); }
  if (fx.ban) { p.ban += fx.ban; out.push({ k: `Banned ${fx.ban >= 40 ? Math.round(fx.ban / 40) + ' season' + (fx.ban >= 80 ? 's' : '') : fx.ban + ' wks'}`, v: 0, good: false }); }
  for (const f of ([] as string[]).concat(fx.flag || [])) p.flags[f] = s.year;
  for (const f of ([] as string[]).concat(fx.unflag || [])) delete p.flags[f];
  if (fx.queue) s.queue.push(fx.queue);
  if (fx.scandal) { p.scandals += fx.scandal; out.push({ k: 'Scandal', v: 0, good: false }); }
  if (fx.prison) { p.prison += fx.prison; out.push({ k: `Prison ${fx.prison < 1 ? Math.round(fx.prison * 12) + ' months' : fx.prison + ' yr'}`, v: 0, good: false }); }
  if (fx.partner) {
    p.partner = { name: personName(s, 'f', LEAGUES[club(s)?.l || '']?.country), bond: 60, married: false, prenup: false, kind: PARTNER_KINDS[fx.partner] || fx.partner };
    out.push({ k: `Dating ${p.partner.name.split(' ')[0]}`, v: 0, good: true });
  }
  if (fx.marry && p.partner) { p.partner.married = true; p.partner.prenup = fx.marry === 'prenup'; out.push({ k: 'Married', v: 0, good: true }); }
  if (fx.kid) { p.kids += fx.kid; out.push({ k: fx.kid > 1 ? 'Twins' : 'A child', v: 0, good: true }); }
  if (fx.split && p.partner && p.partner.married) {
    const base = p.partner.prenup ? 0.08 : 0.45;
    const share = base * (p.flags.div_fight_won !== undefined ? 0.5 : p.flags.div_fight_lost !== undefined ? 1.25 : 1);
    const loss = Math.round(Math.max(0, netWorth(p)) * share);
    if (loss > 0) { takeMoney(p, loss); out.push({ k: `Settlement ${money(-loss)}`, v: 0, good: false }); }
    delete p.flags.div_fight_won; delete p.flags.div_fight_lost;
  }
  if (fx.split && p.partner) { out.push({ k: `${p.partner.name.split(' ')[0]} is gone`, v: 0, good: false }); p.partner = null; p.exes++; }
  if (fx.agent !== undefined) { p.agent = fx.agent; out.push({ k: `Agent: ${AGENTS[fx.agent].name}`, v: 0, good: true }); }
  if (fx.captain !== undefined) { p.captain = fx.captain; out.push({ k: fx.captain ? 'Captain' : 'Armband lost', v: 0, good: fx.captain }); }
  if (fx.legacy && s.post) { s.post.legacy += fx.legacy; out.push({ k: 'Legacy', v: fx.legacy, good: fx.legacy > 0 }); }
  if (fx.newCoach) { const pool = managerPool(s, p.coachName); p.coachName = pool.length && chance(s, 0.75) ? pick(s, pool) : personName(s, 'm', LEAGUES[club(s)?.l || '']?.country); out.push({ k: `New coach: ${p.coachName}`, v: 0, good: true }); }
  if (fx.log) addLog(s, fmt(s, fx.log), 'life');
  if (fx.end) p.flags['end:' + fx.end] = s.year;
  if (fx.die) s.dead = fx.die;
  return out;
}
// Pay from cash first, then sell investments. Anything left becomes debt (negative cash).
export function takeMoney(p: Player, amount: number) {
  p.cash -= amount;
  if (p.cash >= 0) return;
  for (const k of ['crypto', 'venture', 'index', 'property'] as const) {
    if (p.cash >= 0) break;
    const sell = Math.min(p.inv[k], -p.cash);
    p.inv[k] -= sell; p.cash += sell;
  }
}
export function addLog(s: G, text: string, tag: string) {
  s.p.log.push({ year: s.year, age: s.p.age, text, tag });
}
export const has = (s: G, f: string) => s.p.flags[f] !== undefined;

// ---------- league simulation ----------
function poisson(r: () => number, lambda: number): number {
  const L = Math.exp(-lambda); let k = 0; let p = 1;
  do { k++; p *= r(); } while (p > L);
  return k - 1;
}
const cmp = (a: TableRow, b: TableRow) => b.pts - a.pts || b.gf - b.ga - (a.gf - a.ga) || b.gf - a.gf;
export function simLeague(ids: string[], str: Record<string, number>, r: () => number, trackId?: string) {
  const T: Record<string, TableRow> = {};
  ids.forEach((id) => (T[id] = { id, p: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, pts: 0 }));
  const list = [...ids];
  if (list.length % 2) list.push('');
  const m = list.length; const legs = ids.length <= 24 ? 2 : 1;
  const form: Record<string, number> = {};
  ids.forEach((id) => (form[id] = str[id] + (r() + r() + r() - 1.5) * 5));
  const track: number[] = []; let cs = 0; let played = 0;
  for (let leg = 0; leg < legs; leg++) {
    for (let rd = 0; rd < m - 1; rd++) {
      for (let i = 0; i < m / 2; i++) {
        let a = list[i]; let b = list[m - 1 - i];
        if (!a || !b) continue;
        if ((rd + leg + i) % 2) [a, b] = [b, a];
        const d = (form[a] - form[b]) / 42;
        const ga = poisson(r, clamp(1.45 * Math.exp(d), 0.25, 4.2));
        const gb = poisson(r, clamp(1.12 * Math.exp(-d), 0.2, 3.8));
        const A = T[a], B = T[b];
        A.p++; B.p++; A.gf += ga; A.ga += gb; B.gf += gb; B.ga += ga;
        if (ga > gb) { A.w++; B.l++; A.pts += 3; } else if (ga < gb) { B.w++; A.l++; B.pts += 3; } else { A.d++; B.d++; A.pts++; B.pts++; }
        if (trackId === a) { played++; if (gb === 0) cs++; }
        if (trackId === b) { played++; if (ga === 0) cs++; }
      }
      list.splice(1, 0, list.pop()!);
      if (trackId) track.push(Object.values(T).sort(cmp).findIndex((x) => x.id === trackId) + 1);
    }
  }
  return { table: Object.values(T).sort(cmp), track, cs, played };
}
export function leagueOdds(s: G, clubId: string, boost: number, sims = 70) {
  const l = s.clubs[clubId].l; const ids = s.leagues[l]; const L = LEAGUES[l];
  const str: Record<string, number> = {};
  ids.forEach((id) => (str[id] = s.clubs[id].r));
  str[clubId] += boost;
  const loc = { seed: (s.seed ^ (s.year * 7919) ^ hash(clubId)) | 0 };
  const r = () => rnd(loc);
  let title = 0, top = 0, releg = 0;
  const topN = L.tier === 1 ? Math.max(1, L.slots) : L.swap || 2;
  const relN = L.pair ? L.swap || 3 : 0;
  for (let i = 0; i < sims; i++) {
    const pos = simLeague(ids, str, r).table.findIndex((x) => x.id === clubId) + 1;
    if (pos === 1) title++;
    if (pos <= topN) top++;
    if (relN && L.tier === 1 && pos > ids.length - relN) releg++;
  }
  return { title: title / sims, top: top / sims, releg: releg / sims };
}
export function hash(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h | 0;
}
export const focusLabel = (f: Attr | 'bal' | 'rest') => f;
