import { AGENTS, ATTRS, AST_RATE, CONT_CUP, CONT_TOURNEY, DOM_CUP, GOAL_RATE, GRP, LEAGUES, LIFESTYLES, REP, WEIGHTS, nation } from './data';
import type { Attr, Pos } from './data';
import {
  addLog, applyFx, chance, clamp, club, clubLevel, fmt, gauss, has, hash, leagueAvgRep, leagueOdds, maxVice, money, netWorth, ord, ovrOf,
  personName, pick, rf, ri, rnd, simLeague, takeMoney, topVice, valueOf, wageFor, VICE_NAME,
} from './core';
import { EVENTS, EVENT_BY_ID } from './events';
import type { Choice, Ev, Outcome } from './events';
import { CRYPTO_FROM, CRYPTO_RET, EUROS, EURO_CUP, INDEX_RET, LIVE_YEAR, REP_HIST, VENTURE_RET, WORLD_CUP, at, eraM, leagueOpen, leagueShift, mod, natStr } from './history';
import { ballonRival, leagueScorer, managerOf, managerPool, natMates, squadAt } from './people';
const squadNames = (s: G, id: string) => squadAt(s, id).sort((a, b) => b.apps - a.apps).slice(0, 8).map((x) => x.n);
import { PATHS, PATH_BY_ID, POST_BY_ID, POST_EVENTS } from './post';
import type { Club, Delta, Ending, G, Money, Offer, Report, Row, TableRow } from './types';

export interface Snapshot { fetchedAt: string; leagues: Record<string, { clubs: { id: string; name: string; short?: string; abbr: string; color: string | null; p: number; pts: number }[] }> }
export interface NewOpts { name: string; nat: string; pos: Pos; foot: string; num: number; origin: string; pace: number; born: number }

/** Where a club stood in a given year: history before 2026, live data after. */
export function histRep(name: string, slug: string, year: number, liveRep: number): number {
  if (year >= LIVE_YEAR) return liveRep;
  const a = REP_HIST[name];
  const v = a ? at([...a, [LIVE_YEAR, liveRep]], year) : LEAGUES[slug].base + (liveRep - LEAGUES[slug].base) * (0.25 + 0.5 * clamp((year - 1995) / 30, 0, 1)) + leagueShift(slug, year);
  return clamp(v, 10, 99);
}
const contName = (conf: string, year: number) => (conf === 'UEFA' && year < 1992 ? 'European Cup' : CONT_CUP[conf]);

// ───────────── world ─────────────
export function buildWorld(snap: Snapshot, year = LIVE_YEAR) {
  const clubs: Record<string, Club> = {}; const leagues: Record<string, string[]> = {};
  for (const [slug, L] of Object.entries(snap.leagues)) {
    const meta = LEAGUES[slug];
    if (!meta) continue;
    leagues[slug] = [];
    const n = L.clubs.length;
    L.clubs.forEach((c, i) => {
      const form = (0.5 - i / Math.max(1, n - 1)) * Math.min(1, c.p / 10);
      const rep = REP[c.name] !== undefined ? REP[c.name] + form * 6 : meta.base + form * 14 - 2;
      const hue = Math.abs(hash(c.name)) % 360;
      const b = clamp(Math.round(rep * 10) / 10, 12, 98);
      clubs[c.id] = { n: c.name, a: c.abbr, c: c.color && c.color.toLowerCase() !== 'ffffff' ? '#' + c.color : `hsl(${hue} 55% 42%)`, l: slug, r: Math.round(histRep(c.name, slug, year, b) * 10) / 10, b };
      leagues[slug].push(c.id);
    });
  }
  return { clubs, leagues };
}
function contList(s: G): string[] {
  const out: string[] = [];
  for (const [slug, ids] of Object.entries(s.leagues)) {
    const m = LEAGUES[slug];
    if (m.tier === 1 && !(m.country === 'ENG' && s.year >= 1985 && s.year <= 1989)) out.push(...[...ids].sort((a, b) => s.clubs[b].r - s.clubs[a].r).slice(0, m.slots));
  }
  return out;
}

export function newGame(o: NewOpts, snap: Snapshot, live: boolean): G {
  const start = o.born + 16;
  const { clubs, leagues } = buildWorld(snap, start);
  const seed = (Math.random() * 2 ** 32) | 0;
  const s = {
    v: 2, id: Math.random().toString(36).slice(2, 10), seed, year: start, step: 'window', pace: o.pace, clubs, leagues, cont: [],
    offers: [], windowText: '', eventId: null, eventsLeft: 0, queue: [], result: null, report: null, after: null, post: null, dead: null,
    live, liveAt: snap.fetchedAt, notes: [],
  } as unknown as G;
  let target = ri(s, 48, 53); let pot: number;
  const r = rnd(s);
  pot = r < 0.04 ? ri(s, 87, 93) : r < 0.2 ? ri(s, 81, 86) : r < 0.62 ? ri(s, 74, 80) : ri(s, 65, 73);
  if (o.origin === 'late') { target -= 4; pot = Math.min(97, pot + 5); }
  const attrs = {} as Record<Attr, number>;
  for (const a of ATTRS) attrs[a] = target + (WEIGHTS[o.pos][a] - 1 / 6) * 55 + rf(s, -4, 4);
  if (o.origin === 'street') attrs.dri += 5;
  if (o.origin === 'academy') attrs.pas += 5;
  s.p = {
    name: o.name, nat: o.nat, pos: o.pos, foot: o.foot, num: o.num, origin: o.origin, age: 16, attrs, pot, peak: 0,
    fit: 86, mor: 70, pro: o.origin === 'street' ? 43 : o.origin === 'academy' ? 68 : 55, fame: o.origin === 'dynasty' ? 14 : 1,
    cash: Math.round((o.origin === 'dynasty' ? 120000 : o.origin === 'street' ? 300 : 3000) * eraM(start)), inv: { index: 0, property: 0, venture: 0, crypto: 0 }, sponsor: 0,
    life: 1, focus: 'bal', agent: o.origin === 'dynasty' ? 1 : 0, club: null, loanFrom: null, contract: { wage: 0, years: 0, clause: 0, role: '' },
    coach: 55, squad: 55, fans: 50, family: o.origin === 'street' ? 80 : 70, partner: null, kids: 0, exes: 0, mate: '', rival: '', coachName: '',
    alcohol: 0, gambling: 0, drugs: 0, pills: 0, heat: 0, flags: {}, captain: false, inj: 0, ban: 0, caps: 0, natGoals: 0,
    trophies: [], hist: [], log: [], prison: 0, scandals: 0, lastRating: 6.6, lastShare: 0.3, em: eraM(start), born: o.born, chron: [],
  };
  const shift = target - ovrOf(s.p);
  for (const a of ATTRS) attrs[a] = clamp(attrs[a] + shift, 25, 80);
  s.p.peak = ovrOf(s.p);
  s.p.flags['origin_' + o.origin] = start;
  s.p.mate = personName(s, 'm'); s.p.rival = personName(s, 'm'); s.p.coachName = personName(s, 'm').split(' ')[1];
  s.cont = contList(s);
  addLog(s, `Born in ${nation(o.nat).name} in ${o.born}. ${{ street: 'Learned the game on concrete.', academy: 'Raised inside a club academy.', late: 'Overlooked by every scout until now.', dynasty: 'Carries a famous football surname.' }[o.origin] || ''}`, 'life');
  openWindow(s);
  return s;
}

// ───────────── transfer window ─────────────
export function shareFor(s: G, clubId: string, forOffer = false): number {
  const p = s.p; const diff = ovrOf(p) - clubLevel(s.clubs[clubId].r);
  let sh = 0.55 + diff * 0.05;
  if (p.age <= 17) sh -= 0.22; else if (p.age === 18) sh -= 0.1;
  if (!forOffer) { sh += (p.coach - 50) * 0.005 + (p.fit - 75) * 0.004 + (p.mor - 60) * 0.003; if (p.coach < 30) sh *= 0.5; }
  return clamp(sh, 0.03, 0.96);
}
const starBoost = (diff: number, share: number) => clamp(diff * 0.5 * share, -1.5, 5);
function roleFor(diff: number, age: number) {
  if (diff >= 4) return 'Star player';
  if (diff >= 0) return 'First-team regular';
  if (diff >= -5) return 'Squad rotation';
  if (diff >= -10) return 'Backup';
  return age <= 19 ? 'Academy prospect' : 'Fringe player';
}
let oid = 1;
function mkOffer(s: G, clubId: string, kind: Offer['kind'], nOffers = 1): Offer {
  const p = s.p; const o = ovrOf(p); const c = s.clubs[clubId]; const diff = o - clubLevel(c.r);
  const share = shareFor(s, clubId, kind !== 'stay');
  const val = valueOf(p); const ag = AGENTS[p.agent].skill;
  let wage = wageFor(s, o, clubId) * rf(s, 0.9, 1.12) * (1 + ag * 0.06) * (kind === 'free' ? 1.15 : kind === 'renew' ? 1.08 : 1);
  if (p.age <= 17) wage = Math.min(wage, 2500 * p.em);
  wage = Math.max(1, Math.round(wage));
  let years = p.age <= 23 ? ri(s, 3, 5) : p.age <= 29 ? ri(s, 2, 4) : p.age <= 32 ? ri(s, 1, 3) : 1;
  let bonus = 0; let fee = 0;
  if (kind === 'free') bonus = wage * ri(s, 14, 36);
  if (kind === 'transfer') { bonus = wage * ri(s, 4, 12); fee = Math.round(val * rf(s, 0.85, 1.3) * (has(s, 'wantaway') ? 0.8 : 1)); }
  if (kind === 'renew') bonus = wage * ri(s, 4, 10);
  if (kind === 'stay' || kind === 'loan') { wage = p.contract.wage; years = kind === 'loan' ? 1 : p.contract.years; }
  const odds = leagueOdds(s, clubId, starBoost(diff, share), 50);
  return {
    id: oid++, club: clubId, kind, wage, years, bonus, fee, clause: Math.round(val * rf(s, 1.6, 3)),
    role: roleFor(diff, p.age), share, title: odds.title, top: odds.top, releg: odds.releg, cont: s.cont.includes(clubId),
    nego: kind === 'stay' || kind === 'loan' ? undefined : clamp(0.2 + ag * 0.13 + diff * 0.025 + (nOffers - 1) * 0.05, 0.06, 0.8),
  };
}
function suitors(s: G, lo: number, hi: number, n: number, opts: { leagues?: string[]; exclude?: string } = {}): string[] {
  const p = s.p; const home = nation(p.nat).home; const cur = p.club ? s.clubs[p.club].l : null;
  const pool = Object.keys(s.clubs).filter((id) => {
    const c = s.clubs[id];
    if (id === p.club || id === opts.exclude || !leagueOpen(c.l, s.year)) return false;
    if (opts.leagues && !opts.leagues.includes(c.l)) return false;
    return c.r >= lo && c.r <= hi;
  });
  const out: string[] = [];
  for (let i = 0; i < n && pool.length; i++) {
    const weights = pool.map((id) => { const l = s.clubs[id].l; const foreign = LEAGUES[l].country !== p.nat && l !== cur; return (l === cur ? 3 : 1) * (home.includes(l) ? 2.5 : 1) * (LEAGUES[l].conf === 'UEFA' ? 1.6 : 1) * (foreign && s.year < 1996 ? 0.25 : 1); });
    let t = rnd(s) * weights.reduce((a, b) => a + b, 0); let k = 0;
    while (k < pool.length - 1 && (t -= weights[k]) > 0) k++;
    out.push(pool.splice(k, 1)[0]);
  }
  return out;
}
const wantRep = (ovr: number) => (ovr - 45) / 0.42;
/** Where the late-career money is in this era: the NASL, MLS or Saudi Arabia. */
const lureLeague = (s: G) => (s.year >= 2023 ? (rnd(s) < 0.65 ? 'ksa.1' : 'usa.1') : s.year >= 2007 || s.year <= 1983 ? 'usa.1' : '');

export function openWindow(s: G) {
  const p = s.p; const o = ovrOf(p); const offers: Offer[] = []; let text = '';
  const base = wantRep(o);
  if (!p.club && p.hist.length === 0) {
    let home = nation(p.nat).home.filter((l) => leagueOpen(l, s.year)); if (!home.length) home = ['mex.1', 'eng.2'];
    const ids = Object.keys(s.clubs).filter((id) => home.includes(s.clubs[id].l)).sort((a, b) => s.clubs[b].r - s.clubs[a].r);
    const third = Math.max(1, Math.floor(ids.length / 3));
    const picks = [ids[ri(s, 0, Math.min(5, third - 1))], ids[third + ri(s, 0, third - 1)], ids[Math.min(ids.length - 1, 2 * third + ri(s, 0, third - 1))]];
    [...new Set(picks)].forEach((id) => offers.push(mkOffer(s, id, 'academy', 3)));
    text = 'You are sixteen. Three clubs have watched you enough to put a contract in front of your parents. A giant where you might never play, or a small club where you might play tomorrow.';
  } else if (!p.club || p.contract.years <= 0) {
    const cur = p.club;
    const tainted = p.scandals >= 3 ? 10 : 0;
    const n = p.age >= 35 ? ri(s, 0, 2) : p.age >= 32 ? ri(s, 1, 2) : ri(s, 2, 3);
    const ids = suitors(s, base - 16 - tainted, base + 6 - tainted, n);
    if (cur && o >= clubLevel(s.clubs[cur].r) - 6 && !has(s, 'wantaway') && p.age < 36) offers.push(mkOffer(s, cur, 'renew', ids.length + 1));
    ids.forEach((id) => offers.push(mkOffer(s, id, 'free', ids.length + 1)));
    if (!offers.length && p.age < 38 && (o >= 52 || p.age < 30)) suitors(s, 0, Math.max(30, base - 8), 1).forEach((id) => offers.push(mkOffer(s, id, 'free', 1)));
    if (p.age >= 30 && p.fame >= 45 && o >= 70 && lureLeague(s) && chance(s, 0.5)) suitors(s, 20, 99, 1, { leagues: [lureLeague(s)] }).forEach((id) => offers.push(mkOffer(s, id, 'free', 2)));
    text = cur ? `Your contract at ${s.clubs[cur].n} has run out. You are a free agent: no transfer fee, so clubs can pay you a signing bonus instead.` : 'You have no club. Your agent is working the phones.';
    if (!offers.length) text = 'The phone does not ring. Not one offer. This may be the end of the road.';
    if (cur && !offers.some((x) => x.kind === 'renew')) p.club = null;
  } else {
    const c = s.clubs[p.club]; const lvl = clubLevel(c.r); const share = shareFor(s, p.club); let surplus = false;
    offers.push(mkOffer(s, p.club, 'stay'));
    const score = (p.lastRating - 6.8) * 2.2 + (o - lvl) / 7 + p.fame / 140 + (has(s, 'wantaway') ? 1.6 : 0) + AGENTS[p.agent].skill * 0.25 + (p.age <= 23 ? 0.4 : p.age >= 31 ? -0.8 : 0);
    const n = clamp(Math.round(score + rf(s, -0.6, 0.9)), 0, 3);
    const ids = suitors(s, Math.max(c.r - 4, base - 12), base + 7, n);
    // surplus to requirements: the club wants you gone
    if (p.age >= 22 && o < lvl - 8 && chance(s, 0.6)) { offers.length = 0; suitors(s, base - 14, base + 2, 2).forEach((id) => offers.push(mkOffer(s, id, 'transfer', 2))); if (!offers.length) offers.push(mkOffer(s, p.club, 'stay')); else surplus = true; }
    ids.forEach((id) => offers.push(mkOffer(s, id, 'transfer', n + 1)));
    if (p.age >= 29 && p.fame >= 45 && o >= 74 && lureLeague(s) && chance(s, 0.35)) suitors(s, 20, 99, 1, { leagues: [lureLeague(s)] }).forEach((id) => { const of = mkOffer(s, id, 'transfer', 2); of.note = 'Life-changing money'; offers.push(of); });
    if (!surplus && p.age <= 22 && share < 0.35 && !ids.length) suitors(s, base - 8, base + 6, 2).forEach((id) => offers.push(mkOffer(s, id, 'loan')));
    if (!surplus && p.contract.years <= 1 && o >= lvl - 5 && !has(s, 'wantaway')) offers.push(mkOffer(s, p.club, 'renew', offers.length));
    const loans = offers.some((x) => x.kind === 'loan'); const trans = offers.some((x) => x.kind === 'transfer');
    text = surplus ? `${c.n} have told your agent you are not in their plans. They have accepted bids; staying is not on the table. ` : has(s, 'wantaway') ? `Everyone knows you want out of ${c.n}. ` : '';
    text += trans ? 'The window is open and clubs have agreed fees for you. Your move.' : loans ? `${c.n} think you need minutes. They have lined up loans, or you can stay and fight for your place.` : `A quiet window. ${p.contract.years <= 1 ? 'Your contract is into its final year.' : `You have ${p.contract.years} years left at ${c.n}.`}`;
  }
  s.offers = offers; s.windowText = text; s.step = 'window';
}

export function negotiate(s: G, id: number) {
  const of = s.offers.find((x) => x.id === id);
  if (!of || of.nego === undefined || of.final) return;
  if (chance(s, of.nego)) {
    const up = rf(s, 1.12, 1.3);
    of.wage = Math.round((of.wage * up) / 50) * 50; of.bonus = Math.round(of.bonus * up); of.final = true; of.note = `Improved: +${Math.round((up - 1) * 100)}% wage`;
  } else if (chance(s, 0.55) || of.kind === 'renew' || s.offers.length <= 1) { of.final = true; of.note = 'Final offer. They will not move.'; }
  else { s.offers = s.offers.filter((x) => x.id !== id); s.windowText = `${s.clubs[of.club].n} walk away from the table. "We have other targets."`; }
}

export function acceptOffer(s: G, id: number) {
  const of = s.offers.find((x) => x.id === id);
  if (!of) return;
  const p = s.p; const c = s.clubs[of.club]; const L = LEAGUES[c.l]; const prev = p.club;
  const newClub = () => {
    p.coach = clamp(52 + ri(s, -8, 8)); p.squad = 52; p.fans = clamp(48 + p.fame / 8); p.captain = false;
    p.coachName = managerOf(s, of.club) || personName(s, 'm', L.country).split(' ').slice(-1)[0]; p.rival = personName(s, 'm', L.country);
    if (chance(s, 0.6) || !p.mate) p.mate = personName(s, 'm', L.country);
    delete p.flags.wantaway; delete p.flags.newcoach; delete p.flags.board_enemy;
  };
  if (of.kind === 'loan') {
    p.loanFrom = p.club; p.club = of.club; newClub();
    addLog(s, `Loaned to ${c.n} (${L.name}).`, 'move');
  } else if (of.kind === 'renew') {
    p.contract = { wage: of.wage, years: of.years, clause: of.clause, role: of.role }; p.cash += of.bonus * 0.6; p.fans = clamp(p.fans + 5);
    addLog(s, `New ${of.years}-year contract at ${c.n}: ${money(of.wage)}/week.`, 'money');
  } else if (of.kind !== 'stay') {
    p.club = of.club; p.loanFrom = null; p.contract = { wage: of.wage, years: of.years, clause: of.clause, role: of.role }; p.cash += of.bonus * 0.6;
    newClub();
    addLog(s, of.kind === 'academy' ? `Joined the ${c.n} academy.` : `Signed for ${c.n}${of.fee ? ` for ${money(of.fee)}` : ' on a free transfer'}: ${money(of.wage)}/week until ${s.year + of.years}.`, 'move');
    if (of.fee >= 50e6) p.fame = clamp(p.fame + 6);
    if (prev && of.fee) p.flags.bigMove = s.year;
  } else p.contract.role = of.role;
  s.offers = []; s.step = 'plan';
}

// ───────────── season plan & events ─────────────
export function invest(s: G, kind: 'index' | 'property' | 'venture' | 'crypto', frac: number) {
  const p = s.p;
  if (kind === 'crypto' && s.year < CRYPTO_FROM) return;
  if (frac > 0) { const amt = Math.floor(Math.max(0, p.cash) * frac); p.cash -= amt; p.inv[kind] += amt; }
  else { p.cash += p.inv[kind]; p.inv[kind] = 0; }
}
export function startSeason(s: G, focus: Attr | 'bal' | 'rest', life: number) {
  s.p.focus = focus; s.p.life = life; s.eventsLeft = s.pace; s.notes = [];
  nextEvent(s);
}
const cdOk = (s: G, e: Ev) => { const last = s.p.flags['ev:' + e.id]; return last === undefined || s.year - last >= (e.cd || 99); };
function pickEvent(s: G, list: Ev[]): Ev | null {
  const ok = list.filter((e) => e.w > 0 && cdOk(s, e) && (!e.from || s.year >= e.from) && (!e.to || s.year <= e.to) && (!e.when || e.when(s)));
  if (!ok.length) return null;
  const mult = (e: Ev) => (e.tag === 'vice' ? 0.7 + s.p.life * 0.35 : 1);
  let t = rnd(s) * ok.reduce((a, e) => a + e.w * mult(e), 0);
  for (const e of ok) if ((t -= e.w * mult(e)) <= 0) return e;
  return ok[ok.length - 1];
}
function nextEvent(s: G) {
  if (s.eventsLeft <= 0) return runSeason(s);
  s.eventsLeft--;
  let ev: Ev | null = null;
  while (s.queue.length && !ev) { const id = s.queue.shift()!; ev = EVENT_BY_ID[id] || null; }
  if (!ev) ev = pickEvent(s, EVENTS);
  if (!ev) return runSeason(s);
  s.eventId = ev.id; s.step = 'event';
}
export function currentEvent(s: G): Ev | null {
  if (!s.eventId) return null;
  if (s.eventId === '@tourney') return tourneyEvent(s);
  return EVENT_BY_ID[s.eventId] || POST_BY_ID[s.eventId] || null;
}
export function probs(s: G, out: Outcome[]): number[] {
  let used = 0; let free = 0;
  const ps = out.map((x) => { if (x.p === undefined) { free++; return -1; } const v = clamp(typeof x.p === 'function' ? x.p(s) : x.p, 0, 1); used += v; return v; });
  return ps.map((v) => (v < 0 ? Math.max(0, 1 - used) / free : v));
}
export const visibleChoices = (s: G, ev: Ev): Choice[] => ev.choices.filter((c) => !c.if || c.if(s));

export function choose(s: G, idx: number) {
  const ev = currentEvent(s);
  if (!ev) return;
  if (s.eventId === '@tourney') return resolveTourney(s, idx);
  const ch = visibleChoices(s, ev)[idx];
  const ps = probs(s, ch.out);
  let t = rnd(s); let k = 0;
  while (k < ch.out.length - 1 && (t -= ps[k]) > 0) k++;
  const out = ch.out[k];
  s.p.flags['ev:' + ev.id] = s.year;
  const text = fmt(s, out.text);
  const deltas = applyFx(s, out.fx);
  if (out.fx?.relegate && s.p.club) { const cl = s.clubs[s.p.club]; const pair = LEAGUES[cl.l].pair; if (pair && LEAGUES[cl.l].tier === 1) { s.leagues[cl.l] = s.leagues[cl.l].filter((x) => x !== s.p.club); const up = [...s.leagues[pair]].sort((a, b) => s.clubs[b].r - s.clubs[a].r)[0]; s.leagues[pair] = s.leagues[pair].filter((x) => x !== up).concat(s.p.club); s.leagues[cl.l].push(up); s.clubs[up].l = cl.l; cl.l = pair; cl.r = clamp(cl.r - 6, 12, 98); s.cont = s.cont.filter((x) => x !== s.p.club); } }
  addLog(s, `${fmt(s, ev.title)}: ${text}`, ev.tag);
  (s.notes ||= []).push(`${fmt(s, ev.title)} — chose "${fmt(s, ch.label)}": ${text}`);
  s.result = { title: fmt(s, ev.title), text, deltas, tag: ev.tag };
  s.after = s.post ? 'post' : 'event';
  s.step = 'result';
}

function lostYears(s: G, n: number, why: string) {
  const p = s.p;
  for (let i = 0; i < n; i++) {
    p.hist.push({ year: s.year, age: p.age, club: '', league: '', ovr: ovrOf(p), apps: 0, goals: 0, ast: 0, cs: 0, rating: 0, pos: 0, n: 0, note: why });
    p.age++; s.year++; p.em = eraM(s.year);
    for (const a of ATTRS) p.attrs[a] = clamp(p.attrs[a] - (p.age > 24 ? 2 : 0.8), 25, 99);
  }
  p.fit = clamp(p.fit - 6 * n); p.club = null; p.loanFrom = null; p.contract = { wage: 0, years: 0, clause: 0, role: '' }; p.captain = false;
  p.sponsor = Math.round(p.sponsor * 0.3); p.lastRating = 6.4; p.lastShare = 0.2;
}
export function continueResult(s: G) {
  const p = s.p;
  s.result = null;
  if (s.dead) return finish(s);
  if (s.post) {
    if (p.prison > 0) { const y = Math.max(1, Math.round(p.prison)); p.flags.prisonYears = (p.flags.prisonYears || 0) + y; p.age += y; s.year += y; s.post.level = Math.max(0, s.post.level - 1); p.prison = 0; addLog(s, `Served ${y} year${y > 1 ? 's' : ''} in prison.`, 'crime'); }
    if (s.after === 'postEvent') {
      if (deathCheck(s)) return finish(s);
      const ev = pickEvent(s, POST_EVENTS);
      if (ev) { s.eventId = ev.id; s.step = 'event'; s.after = 'post'; return; }
    }
    if (p.age >= 90 && !s.dead) { s.dead = 'old age, peacefully'; return finish(s); }
    s.step = 'post'; return;
  }
  if (s.after === 'retire') return retire(s);
  if (s.after === 'rollover') return rollover(s);
  if (p.prison >= 1 || p.ban >= 40) {
    const jail = p.prison >= 1; const n = jail ? Math.round(p.prison) : Math.floor(p.ban / 40);
    if (jail) { p.flags.prisonYears = (p.flags.prisonYears || 0) + n; p.prison = 0; p.ban = 0; } else p.ban -= n * 40;
    lostYears(s, n, jail ? 'In prison' : 'Banned');
    addLog(s, jail ? `Served ${n} year${n > 1 ? 's' : ''} in prison.` : `Sat out ${n} season${n > 1 ? 's' : ''} under suspension.`, 'crime');
    s.queue = [];
    if (p.age >= 36 || ovrOf(p) < 50) return retire(s, jail ? 'Football does not take you back.' : 'By the time the ban ends, the game has moved on.');
    return openWindow(s);
  }
  if (p.prison > 0) { p.ban += Math.round(p.prison * 40); p.flags.prisonYears = (p.flags.prisonYears || 0) + p.prison; p.prison = 0; }
  nextEvent(s);
}

// ───────────── season simulation ─────────────
function knock(s: G, str: number, bars: number[]): number {
  let k = 0;
  while (k < bars.length && chance(s, clamp(0.5 + (str - bars[k]) / 36, 0.08, 0.93))) k++;
  return k;
}
const CONT_BARS: Record<string, number[]> = { UEFA: [58, 70, 78, 83, 86, 88], CONMEBOL: [50, 58, 64, 68, 70, 72], CONCACAF: [42, 50, 56, 60, 62], AFC: [44, 52, 58, 62, 64] };
const stageName = (k: number, n: number) => (k >= n ? 'Winners' : k === n - 1 ? 'Runners-up' : k === n - 2 ? 'Semi-finals' : k === n - 3 ? 'Quarter-finals' : k === n - 4 ? 'Round of 16' : 'Early exit');

function runSeason(s: G) {
  const p = s.p;
  if (!p.club) return openWindow(s);
  const cid = p.club; const c = s.clubs[cid]; const lid = c.l; const L = LEAGUES[lid]; const ids = s.leagues[lid];
  const ovr0 = ovrOf(p); const val0 = valueOf(p); const lvl = clubLevel(c.r);
  const lines: string[] = []; const honours: string[] = [];
  // availability
  if (chance(s, 0.14 + (100 - p.fit) / 220 + Math.max(0, p.age - 29) * 0.012 - (p.focus === 'rest' ? 0.07 : 0))) { const w = chance(s, 0.2) ? ri(s, 12, 26) : ri(s, 2, 11); if (w >= 12) p.fit = clamp(p.fit - 5); p.inj += w; lines.push(`Injury: ${w} weeks out with a ${pick(s, ['hamstring tear', 'sprained ankle', 'groin strain', 'broken metatarsal', 'calf problem'])}.`); }
  const avail = clamp(1 - (p.inj + p.ban) / 40, 0, 1);
  if (p.ban > 0) lines.push(`Suspended for ${Math.min(40, p.ban)} weeks of the season.`);
  const share = shareFor(s, cid) * avail;
  const boost = starBoost(ovr0 - lvl, share);
  const odds = leagueOdds(s, cid, boost, 90);
  // all leagues
  const r = () => rnd(s);
  const tables: Record<string, TableRow[]> = {};
  let track: number[] = []; let cs = 0; let lgMatches = 0;
  for (const [slug, lids] of Object.entries(s.leagues)) {
    const str: Record<string, number> = {};
    lids.forEach((id) => (str[id] = s.clubs[id].r + (id === cid ? boost : 0)));
    const res = simLeague(lids, str, r, slug === lid ? cid : undefined);
    tables[slug] = res.table;
    if (slug === lid) { track = res.track; cs = res.cs; lgMatches = res.played; }
  }
  const table = tables[lid]; const pos = table.findIndex((x) => x.id === cid) + 1; const n = ids.length;
  // cups
  const str = c.r + boost;
  const cupBars = [L.base - 25, L.base - 15, L.base - 6, L.base + 2, L.base + 8, L.base + 10];
  const cupK = knock(s, str, cupBars); const cupName = DOM_CUP[L.country] || 'Cup'; const yr = s.year + 1;
  const cupTxt = `${cupName}: ${stageName(cupK, 6)}`;
  let contK = -1; let contTxt = ''; const cName = contName(L.conf, yr);
  if (s.cont.includes(cid)) { const bars = CONT_BARS[L.conf]; contK = knock(s, str, bars); contTxt = `${cName}: ${contK === 0 ? (yr < 1992 ? 'First round' : 'Group stage') : stageName(contK, bars.length)}`; }
  if (L.conf === 'UEFA' && L.tier === 1 && EURO_CUP[yr] && !(contK >= 0 && contK >= CONT_BARS.UEFA.length)) lines.push(`${cName} ${yr}: won by ${EURO_CUP[yr]}.`);
  const cupGames = cupK + 1 + (contK >= 0 ? 6 + contK * 2 : 0);
  // player numbers
  const total = lgMatches + cupGames;
  const apps = Math.min(total, Math.round(total * share * rf(s, 0.9, 1.06)));
  const lgLvl = clubLevel(leagueAvgRep(s, lid));
  const q = Math.exp((ovr0 - lgLvl) / 22); const teamF = 0.85 + 0.35 * (1 - (pos - 1) / Math.max(1, n - 1));
  const noisy = (m: number) => Math.max(0, Math.round(m * (1 + gauss(s) * 0.2)));
  const goals = noisy(apps * GOAL_RATE[p.pos] * 0.72 * q * teamF * (0.7 + p.attrs.sho / 300));
  const ast = noisy(apps * AST_RATE[p.pos] * 0.8 * q * teamF * (0.7 + p.attrs.pas / 300));
  const isBack = GRP[p.pos] === 'GK' || GRP[p.pos] === 'DEF';
  const csMine = isBack ? Math.round(cs * (apps / Math.max(1, total)) * 1.05) : 0;
  let rating = 6.5 + (ovr0 - lgLvl) * 0.05 + gauss(s) * 0.2 + (p.mor - 60) * 0.006 + Math.min(0.35, apps ? ((goals + ast) / apps) * 0.5 : 0) + (isBack ? Math.min(0.25, (csMine / Math.max(1, apps)) * 0.5) : 0);
  rating = apps >= 5 ? clamp(Math.round(rating * 100) / 100, 5.7, 8.9) : 0;
  const tro = (name: string, kind: 'league' | 'cup' | 'cont' | 'intl' | 'award' | 'minor') => { p.trophies.push({ name, year: yr, kind }); honours.push(name); };
  const played = apps >= 3;
  let bonusW = goals * 0.12;
  if (pos === 1 && played) { tro(L.tier === 1 ? L.name : `${L.name} title`, L.tier === 1 ? 'league' : 'minor'); bonusW += 10; }
  if (cupK >= 6 && played) { tro(cupName, 'cup'); bonusW += 4; }
  if (contK >= 0 && contK >= CONT_BARS[L.conf].length && played) { tro(cName, 'cont'); bonusW += 20; }
  // awards
  if (L.tier === 1 && apps >= 15) {
    const thr = Math.round(((21 + gauss(s) * 3) * lgMatches) / 38);
    if (goals >= thr) tro(`${L.name} Golden Boot`, 'award');
    else { const sc = leagueScorer(s, table.map((x) => x.id).filter((id) => id !== cid)); if (sc) lines.push(`${L.name} Golden Boot: ${sc.n} (${s.clubs[sc.club].n}), ${Math.max(thr, goals + 1)} goals.`); }
    if (p.pos === 'GK' && csMine >= 0.42 * lgMatches) tro(`${L.name} Golden Glove`, 'award');
    if (rating >= 7.45 && apps >= 0.6 * lgMatches) tro(`${L.name} Team of the Season`, 'award');
    if (p.age <= 21 && rating >= 7.15 && apps >= 20) tro(`${L.name} Young Player of the Year`, 'award');
    if (p.age <= 21 && L.conf === 'UEFA' && rating >= 7.3 && apps >= 25 && !has(s, 'goldenboy')) { tro('Golden Boy', 'award'); p.flags.goldenboy = s.year; }
  }
  // national team
  const nat = nation(p.nat); const sq = 45 + natStr(nat.code, yr, nat.str) * 0.45;
  const exiled = has(s, 'nt_exile') && s.year - p.flags.nt_exile < 3;
  const called = ovr0 >= sq - 5 && p.age >= 17 && !exiled && avail > 0.4;
  if (called) {
    const first = p.caps === 0;
    const ntShare = clamp(0.5 + (ovr0 - sq) * 0.07, 0.15, 1);
    const caps = Math.max(1, Math.round(ri(s, 5, 10) * ntShare)); p.caps += caps;
    p.natGoals += noisy(caps * GOAL_RATE[p.pos] * 0.8);
    if (first) { const nm = natMates(s, 2); lines.push(`First senior cap for ${nat.name}${nm.length ? `, alongside ${nm.join(' and ')}` : ''}.`); addLog(s, `Made your debut for ${nat.name}.`, 'intl'); p.fame = clamp(p.fame + 4); p.family = clamp(p.family + 5); }
  }
  let tourney: string | null = null;
  if (called) {
    if (mod(yr - 2030, 4) === 0 && chance(s, clamp((natStr(nat.code, yr, nat.str) - 52) / 32, 0.08, 0.97))) tourney = 'World Cup';
    else if (mod(yr - 2028, 4) === 0 && chance(s, nat.conf === 'UEFA' && yr < 1996 ? clamp((natStr(nat.code, yr, nat.str) - 70) / 22, 0.05, 0.9) : 0.85)) tourney = CONT_TOURNEY[nat.conf];
  }
  // Ballon d'Or
  if (L.tier === 1 && apps >= 25 && rating > 0) {
    const out = GRP[p.pos] === 'ATT' ? goals * 0.8 + ast * 0.4 : GRP[p.pos] === 'MID' ? (goals * 0.8 + ast * 0.4) * 1.25 : GRP[p.pos] === 'DEF' ? (goals + ast) * 1.5 + csMine * 0.9 : csMine * 1.6;
    let sc = (rating - 6.5) * 42 + out + (pos === 1 ? 8 : 0) + (contK >= (CONT_BARS[L.conf]?.length || 99) ? (L.conf === 'UEFA' ? 22 : 8) : 0);
    sc *= 0.5 + (0.5 * L.base) / 72;
    p.flags.bdScore = Math.round(sc);
    if (sc >= 110 + rf(s, 0, 10)) { tro("Ballon d'Or", 'award'); p.fame = 100; addLog(s, "Won the Ballon d'Or.", 'award'); }
    else { const w = ballonRival(s, rnd(s)); const by = w ? `, won by ${w}` : '';
      if (sc >= 88) lines.push(`Ballon d'Or: you finished on the podium${w ? ` behind ${w}` : ''}.`);
      else if (sc >= 72) lines.push(`Ballon d'Or: top ten${by}.`);
      else if (sc >= 60) lines.push(`Ballon d'Or: nominated in the final thirty${by}.`); }
  }
  honours.filter((h) => !h.includes('Team of') && !h.includes('Young')).forEach((h) => addLog(s, `Won the ${h} with ${c.n}.`.replace('Won the Golden', 'Won the Golden'), 'trophy'));
  // growth
  const gk = p.pos === 'GK'; const prime = gk ? 33 : 29;
  let d: number;
  const viceDrag = Math.max(0, maxVice(p) - 30) / 28;
  if (p.age < prime) {
    const rate = p.age <= 18 ? 0.3 : p.age <= 21 ? 0.27 : p.age <= 24 ? 0.22 : p.age <= 27 ? 0.15 : 0.08;
    const playF = Math.max(p.age <= 18 ? 0.75 : 0.4, 0.4 + 0.8 * share) * (p.mor < 35 ? 0.8 : 1);
    d = Math.max(0, p.pot - ovr0) * rate * playF * (0.7 + p.pro / 170) * (0.8 + p.fit / 500) * (p.focus === 'rest' ? 0.7 : 1) + (ovr0 < p.pot ? 0.15 : 0) + gauss(s) * 0.5 - viceDrag - [0, 0, 0.2, 0.7][p.life];
    if (p.age <= 22 && rating >= 7.5) p.pot = Math.min(98, p.pot + 1);
  } else d = -(0.5 + (p.age - prime) * 0.36) * (1.35 - p.pro / 200 - p.fit / 300) + gauss(s) * 0.35 - viceDrag;
  const DECL: Record<Attr, number> = { pac: 1.6, phy: 1.3, dri: 1, sho: 0.8, def: 0.7, pas: 0.4 };
  for (const a of ATTRS) {
    const m = d >= 0 ? (p.focus === a ? 1.9 : p.focus === 'bal' || p.focus === 'rest' ? 1 : 0.85) : gk ? 1 : DECL[a];
    p.attrs[a] = clamp(p.attrs[a] + d * m, 25, 99);
  }
  const ovr1 = ovrOf(p); p.peak = Math.max(p.peak, ovr1);
  // money
  const m: Money = { gross: p.contract.wage * 52, tax: 0, agent: 0, sponsor: 0, bonus: 0, living: 0, invest: 0, gamble: 0, other: 0, net: 0 };
  m.tax = Math.round(m.gross * L.tax); m.agent = Math.round(m.gross * AGENTS[p.agent].cut);
  m.sponsor = Math.round((p.sponsor + (p.fame > 25 ? Math.pow(p.fame - 25, 2) * 900 * p.em : 0)) * 0.6);
  m.bonus = Math.round(bonusW * p.contract.wage * 0.6);
  const income = m.gross - m.tax - m.agent + m.sponsor + m.bonus;
  const ls = LIFESTYLES[p.life];
  m.living = Math.round(Math.max(ls.floor * p.em, income * ls.cost) + p.kids * 15000 * p.em + (has(s, 'payroll') ? p.contract.wage * 4 : 0) + (has(s, 'entourage') ? p.contract.wage * 5 : 0));
  if (p.age <= 17) m.living = Math.min(m.living, Math.max(0, income));
  const safe = has(s, 'adviser_firm') ? 0.6 : 1;
  const ret = (k: 'index' | 'property' | 'venture' | 'crypto', mu: number, sd: number, floor: number) => {
    const real = k === 'index' ? INDEX_RET[s.year] : k === 'crypto' ? CRYPTO_RET[s.year] : k === 'venture' ? VENTURE_RET[s.year] : undefined;
    let x = real !== undefined && s.year < LIVE_YEAR ? real + gauss(s) * 0.04 : mu + gauss(s) * sd; if (x < 0) x *= safe;
    if (k === 'venture' && chance(s, 0.1)) x = -1;
    const before = p.inv[k]; p.inv[k] = Math.round(before * Math.max(floor, 1 + x)); m.invest += p.inv[k] - before;
  };
  ret('index', 0.06, 0.1, 0.5); ret('property', 0.04, 0.04, 0.8); ret('venture', 0.12, 0.35, 0); ret('crypto', 0.08, 0.55, 0.15);
  if (p.gambling >= 30) m.gamble = Math.round(Math.max(income, 20000 * p.em) * Math.pow(p.gambling / 100, 1.5) * 0.9);
  if (p.cash < 0) m.other = Math.round(p.cash * 0.12);
  m.net = income - m.living - m.gamble + m.invest + m.other;
  p.cash += income - m.living - m.gamble + m.other;
  if (p.cash < 0) takeMoney(p, 0);
  // habits and relationships
  const VS = ['alcohol', 'gambling', 'drugs', 'pills'] as const;
  const recent = has(s, 'rehab') && s.year - p.flags.rehab <= 2;
  for (const v of VS) p[v] = clamp(p[v] + (p[v] >= 30 ? (recent ? 0 : ri(s, 2, 6)) : -3));
  if (p.life === 2) p.alcohol = clamp(p.alcohol + 3);
  if (p.life === 3) { p.alcohol = clamp(p.alcohol + 6); p.gambling = clamp(p.gambling + 3); if (p.fame >= 30) p.drugs = clamp(p.drugs + 3); }
  const mv = maxVice(p);
  if (mv >= 60) { p.fit = clamp(p.fit - 5); p.pro = clamp(p.pro - 5); p.family = clamp(p.family - 4); lines.push(`Your ${VICE_NAME[topVice(p)]} is no longer a secret in the dressing room.`); }
  else if (mv >= 30) p.pro = clamp(p.pro - 2);
  p.pro = clamp(p.pro + [3, 0, -2, -5][p.life]);
  if (p.life === 0) { p.squad = clamp(p.squad - 3); p.fame = clamp(p.fame - 1); }
  if (p.partner) p.partner.bond = clamp(p.partner.bond + 2 + (p.kids ? 1 : 0) - (p.life === 3 ? 6 : 0) - (mv >= 60 ? 8 : 0) - (has(s, 'cheat') && chance(s, 0.3) ? 10 : 0));
  const fitTarget = 90 - Math.max(0, p.age - 28) * 2.2 - mv / 6 + (p.focus === 'rest' ? 6 : 0) - p.life * 1.5;
  p.fit = clamp(p.fit + (fitTarget - p.fit) * 0.5);
  if (rating) {
    p.coach = clamp(p.coach + (rating - 6.8) * 10 + (p.pro - 55) / 10);
    p.fans = clamp(p.fans + (rating - 6.8) * 8 + (pos === 1 ? 8 : 0) + goals / 6 - (has(s, 'wantaway') ? 6 : 0) + (p.captain ? 2 : 0));
  }
  p.squad = clamp(p.squad + (55 - p.squad) * 0.15 + (p.captain ? 3 : 0));
  const third = pos <= n / 3 ? 8 : pos > (2 * n) / 3 ? -8 : 0;
  const morT = 50 + (share - 0.4) * 30 + third + (rating ? (rating - 6.8) * 15 : -4) + p.family / 12 + (p.partner ? p.partner.bond / 20 : 0) - mv / 8 + [-6, 0, 3, 5][p.life];
  p.mor = clamp(p.mor + (morT - p.mor) * 0.5);
  const fameT = clamp((ovr1 - 58) * 1.9, 0, 80) * (0.45 + (0.55 * L.base) / 72) * (0.5 + share / 2) + honours.length * 4 + p.caps / 8 + p.scandals;
  p.fame = clamp(p.fame + (fameT > p.fame ? (fameT - p.fame) * 0.35 : (fameT - p.fame) * 0.1) + [0, 0, 2, 4][p.life]);
  p.heat = clamp(p.heat - 4);
  p.inj = 0; p.ban = Math.max(0, p.ban - 40);
  p.lastRating = rating || 6.4; p.lastShare = share;
  const row: Row = { year: s.year, age: p.age, club: cid, league: lid, ovr: ovr1, apps, goals, ast, cs: csMine, rating, pos, n, loan: !!p.loanFrom };
  p.hist.push(row);
  // the world moves on
  let moved = '';
  for (const [slug, t] of Object.entries(tables)) {
    const exp = [...t].sort((a, b) => s.clubs[b.id].r - s.clubs[a.id].r).map((x) => x.id);
    t.forEach((x, i) => { const cl = s.clubs[x.id]; cl.r = clamp(cl.r + clamp(((exp.indexOf(x.id) - i) / t.length) * 3, -2.2, 2.2) + gauss(s) * 0.5, 12, 98); if (yr <= LIVE_YEAR) cl.r = cl.r * 0.55 + histRep(cl.n, slug, yr, cl.b) * 0.45; });
    const M = LEAGUES[slug];
    if (M.tier === 1 && M.pair && tables[M.pair]) {
      const k = M.swap || 3; const down = t.slice(-k).map((x) => x.id); const up = tables[M.pair].slice(0, k).map((x) => x.id);
      s.leagues[slug] = s.leagues[slug].filter((id) => !down.includes(id)).concat(up);
      s.leagues[M.pair] = s.leagues[M.pair].filter((id) => !up.includes(id)).concat(down);
      down.forEach((id) => { s.clubs[id].l = M.pair!; s.clubs[id].r = clamp(s.clubs[id].r - 4, 12, 98); });
      up.forEach((id) => { s.clubs[id].l = slug; s.clubs[id].r = clamp(s.clubs[id].r + 3, 12, 98); });
      if (down.includes(cid)) { moved = `${c.n} are relegated to the ${LEAGUES[M.pair].name}.`; p.mor = clamp(p.mor - 10); p.fans = clamp(p.fans - 5); }
      if (up.includes(cid)) { moved = `${c.n} are promoted to the ${M.name}!`; p.mor = clamp(p.mor + 10); p.fans = clamp(p.fans + 8); p.cash += p.contract.wage * 6 * 0.6; if (apps >= 3) addLog(s, `Promoted to the ${M.name} with ${c.n}.`, 'trophy'); }
    }
  }
  const qual: string[] = [];
  for (const [slug, t] of Object.entries(tables)) if (LEAGUES[slug].tier === 1 && !(LEAGUES[slug].country === 'ENG' && yr >= 1985 && yr <= 1989)) qual.push(...t.slice(0, LEAGUES[slug].slots).map((x) => x.id));
  s.cont = qual;
  if (L.tier === 1 && qual.includes(cid) && pos > 1) lines.push(`Qualified for next season's ${cName}.`);
  s.report = {
    year: s.year, club: cid, league: lid, table, track, pos, apps, goals, ast, cs: csMine, rating, share, cup: cupTxt, cont: contTxt, lines, honours,
    ovr0, ovr1, val0, val1: valueOf(p), money: m, odds, moved,
  };
  p.flags.tourney = 0; delete p.flags.tourney;
  if (tourney) { p.flags.tourney = tourney === 'World Cup' ? 1 : 2; }
  s.step = 'season';
}

// ───────────── international tournaments ─────────────
function tourneyName(s: G) { return s.p.flags.tourney === 1 ? 'World Cup' : CONT_TOURNEY[nation(s.p.nat).conf]; }
function tourneyReal(s: G): [string, string, string] | undefined { const yr = s.year + 1; return s.p.flags.tourney === 1 ? WORLD_CUP[yr] : nation(s.p.nat).conf === 'UEFA' ? EUROS[yr] : undefined; }
function tourneyEvent(s: G): Ev {
  const nat = nation(s.p.nat); const name = tourneyName(s);
  return {
    id: '@tourney', tag: 'club', w: 0, title: `${name} ${s.year + 1}`,
    text: `${nat.flag} ${nat.name} are going to the ${name}${tourneyReal(s) ? ` in ${tourneyReal(s)![0]}` : ''} and you are on the plane${natMates(s, 3).length ? ` with ${natMates(s, 3).join(', ')}` : ''}. A month in a hotel, a whole country watching. How do you approach it?`,
    choices: [
      { label: 'Play your natural game', hint: 'Steady', out: [] },
      { label: 'Demand the ball: free kicks, penalties, everything', hint: 'High risk, high glory', out: [] },
      { label: 'Hide a knock from the medics and play through it', hint: 'Small edge, injury risk', out: [] },
    ],
  };
}
function resolveTourney(s: G, idx: number) {
  const p = s.p; const nat = nation(p.nat); const wc = p.flags.tourney === 1; const name = tourneyName(s);
  const real = tourneyReal(s); const nstr = natStr(nat.code, s.year + 1, nat.str) + (real && real[1] === nat.code ? 4 : 0);
  const sq = 45 + nstr * 0.45; let boost = clamp((ovrOf(p) - sq) * 0.5, -1, 4);
  const deltas: Delta[] = []; let extra = '';
  if (idx === 1) { if (chance(s, 0.5)) { boost += 3; extra = ' You were the heartbeat of the team.'; } else { boost -= 2.5; extra = ' You tried to do everything yourself, and it showed.'; deltas.push(...applyFx(s, { squad: -5 })); } }
  if (idx === 2) { boost += 1; if (chance(s, 0.4)) { extra = ' The knock became a tear. You will miss the start of next season.'; deltas.push(...applyFx(s, { inj: 10, fit: -8 })); } }
  const bars = wc ? [66, 75, 82, 88, 92, 94] : nat.conf === 'UEFA' ? [68, 78, 85, 89, 91] : nat.conf === 'CONMEBOL' ? [62, 72, 82, 86] : [56, 64, 70, 74, 76];
  const stages = wc ? ['the group stage', 'the round of 32', 'the round of 16', 'the quarter-finals', 'the semi-finals', 'the final'] : bars.length === 5 ? ['the group stage', 'the round of 16', 'the quarter-finals', 'the semi-finals', 'the final'] : ['the group stage', 'the quarter-finals', 'the semi-finals', 'the final'];
  let k = 0; let pen = '';
  const step = () => chance(s, clamp(0.5 + (nstr + boost - bars[k]) / 28, 0.05, 0.93));
  while (k < bars.length) {
    if (step()) { k++; continue; }
    if (k >= 1 && !pen && chance(s, 0.45)) {
      const pScore = clamp(0.68 + (p.attrs.sho - 65) * 0.004 + (idx === 1 ? 0.04 : 0), 0.5, 0.9);
      if (chance(s, pScore)) { pen = ` In ${stages[k]} it went to penalties. You took the fifth, and buried it.`; deltas.push(...applyFx(s, { fame: 6, fans: 5, mor: 6 })); k++; continue; }
      pen = ` In ${stages[k]} it went to penalties. You took the fifth. The keeper guessed right. You will see it every time you close your eyes.`;
      deltas.push(...applyFx(s, { mor: -15, fame: 4 }));
    }
    break;
  }
  const won = k >= bars.length;
  const caps = Math.min(7, k + 3); p.caps += caps;
  let text: string;
  if (won) {
    text = `${nat.name} are ${wc ? 'world champions' : 'champions'}! You lift the ${name} trophy in front of a country that will never let you buy a drink again.${pen}${extra}`;
    p.trophies.push({ name, year: s.year + 1, kind: 'intl' }); addLog(s, `Won the ${name} with ${nat.name}.`, 'trophy');
    deltas.push(...applyFx(s, { fame: wc ? 30 : 15, mor: 20, family: 10, fans: 10 }));
    p.cash += (wc ? 400000 : 150000) * p.em;
  } else {
    text = `${nat.name} go out in ${stages[k]}.${pen}${extra}${real && real[2] && real[1] !== nat.code ? ` ${real[2]} lift the trophy.` : ''}`;
    deltas.push(...applyFx(s, { fame: k * 2, mor: k >= 3 ? 4 : -4 }));
    if (k >= bars.length - 1) addLog(s, `Reached the ${name} final with ${nat.name}.`, 'intl');
  }
  delete p.flags.tourney;
  s.result = { title: `${name} ${s.year + 1}`, text, deltas, tag: 'intl' };
  s.after = 'rollover'; s.step = 'result';
}

export function continueSeason(s: G) {
  if (s.p.flags.tourney) { s.eventId = '@tourney'; s.step = 'event'; return; }
  rollover(s);
}
function rollover(s: G) {
  const p = s.p;
  s.report = null; s.eventId = null;
  p.age++; s.year++; p.em = eraM(s.year);
  if (p.loanFrom) { p.club = p.loanFrom; p.loanFrom = null; p.coach = 50; p.squad = 50; }
  if (p.club) p.contract.years = Math.max(0, p.contract.years - 1);
  if (p.club && chance(s, 0.18)) { const pool = managerPool(s, p.coachName); const old = p.coachName; p.coachName = pool.length && chance(s, 0.75) ? pick(s, pool) : personName(s, 'm', LEAGUES[s.clubs[p.club].l].country).split(' ').slice(-1)[0]; p.coach = clamp(50 + ri(s, -10, 10)); addLog(s, `${s.clubs[p.club].n} replaced ${old} with ${p.coachName}.`, 'move'); }
  if (p.age >= 41) return retire(s, 'Forty-one. The legs have nothing left to give.');
  openWindow(s);
}

// ───────────── retirement and the life after ─────────────
export function retire(s: G, why?: string) {
  const p = s.p;
  const apps = p.hist.reduce((t, r) => t + r.apps, 0); const goals = p.hist.reduce((t, r) => t + r.goals, 0);
  addLog(s, `Retired from football at ${p.age}: ${apps} games, ${goals} goals.`, 'life');
  s.post = { path: '', level: 0, chapters: 0, best: {}, income: 0, legacy: 0 };
  s.offers = []; s.queue = []; s.eventId = null; s.report = null;
  s.windowText = why || 'You unlace your boots for the last time. The dressing room goes on without you; it always does. You are still young, by any standard except football. What now?';
  p.sponsor = Math.round(p.sponsor * 0.4); p.contract.wage = 0; p.captain = false;
  s.step = 'postPick';
}
export function availablePaths(s: G) { return PATHS.map((path) => ({ path, lock: path.lock ? path.lock(s) : null, apt: clamp(path.apt(s), 0.05, 0.9) })); }

export function pickPath(s: G, id: string) {
  const post = s.post!;
  post.path = id; post.level = Math.max(0, (post.best[id] || 0) - 1);
  runChapter(s);
}
const YEARS = 5;
function runChapter(s: G) {
  const p = s.p; const post = s.post!; const P = PATH_BY_ID[post.path]; const deltas: Delta[] = [];
  const a = clamp(P.apt(s), 0.05, 0.9); const maxL = P.levels.length - 1; const before = post.level;
  const roll = rnd(s); const pUp = 0.2 + 0.55 * a; const pDown = clamp(0.3 - 0.22 * a + maxVice(p) / 300, 0.04, 0.6);
  let text: string; let worthMult = 1;
  if (roll < pUp && post.level < maxL) {
    post.level++;
    if (post.level === maxL && (post.best[P.id] || 0) < maxL) { text = P.peak; post.legacy += 60; deltas.push({ k: 'Legacy', v: 60, good: true }); addLog(s, P.peak, 'post'); }
    else text = pick(s, P.up);
    if (P.risk === 'money') worthMult = rf(s, 1.15, 1.6);
    deltas.push(...applyFx(s, { mor: 8, fame: P.id === 'quiet' || P.id === 'odd' ? 0 : 4 }));
  } else if (roll > 1 - pDown) {
    text = pick(s, P.down); post.level = Math.max(0, post.level - 1);
    if (P.risk === 'money') worthMult = rf(s, 0.45, 0.75);
    deltas.push(...applyFx(s, { mor: -8 }));
    if (P.risk === 'crime') {
      const x = rnd(s);
      if (x < 0.06) { s.dead = pick(s, ['a car bomb', 'two bullets outside a restaurant']); text += ' You do not see it coming.'; }
      else if (x < 0.45) { const y = ri(s, 2, 6); text += ` The trial takes eleven days. ${y} years.`; deltas.push(...applyFx(s, { prison: y, scandal: 2, fans: -20 })); }
    }
  } else text = pick(s, P.same);
  post.best[P.id] = Math.max(post.best[P.id] || 0, post.level);
  post.chapters++;
  // money over five years
  const worth0 = netWorth(p);
  p.em = eraM(s.year);
  let inc = P.levels[post.level].inc * p.em;
  if (P.id === 'business') inc = Math.max(0, worth0) * [0.02, 0.05, 0.09, 0.14][post.level];
  inc += p.sponsor + (has(s, 'launderer') ? 400000 * p.em : 0);
  post.income = Math.max(20000 * p.em, inc);
  const net = inc > 0 ? inc * 0.62 : inc;
  const living = clamp(Math.max(0, worth0) * 0.03, 22000 * p.em, 700000 * p.em) + p.kids * 8000 * p.em;
  p.cash += (net - living) * YEARS;
  const grow = (k: 'index' | 'property' | 'venture' | 'crypto', lo: number, hi: number) => { p.inv[k] = Math.round(p.inv[k] * rf(s, lo, hi)); };
  grow('index', 1.02, 1.4); grow('property', 1.05, 1.28); grow('venture', 0.15, 1.9); if (s.year >= CRYPTO_FROM) grow('crypto', 0.1, 2.1);
  if (worthMult !== 1) { const w = Math.max(0, netWorth(p)); const diff = Math.round(w * (worthMult - 1)); if (diff < 0) takeMoney(p, -diff); else p.cash += diff; }
  if (p.gambling >= 40 || P.id === 'poker') { const lose = Math.round(Math.max(0, netWorth(p)) * (p.gambling / 100) * 0.35); if (lose > 0) takeMoney(p, lose); p.gambling = clamp(p.gambling + (P.id === 'poker' ? 8 : 3)); }
  for (const v of ['alcohol', 'drugs', 'pills'] as const) p[v] = clamp(p[v] + (p[v] >= 50 ? 5 : -6));
  if (p.gambling < 40) p.gambling = clamp(p.gambling - 5);
  p.fit = clamp(p.fit - 5 - maxVice(p) / 12 + (has(s, 'healthy') ? 3 : 0));
  p.fame = clamp(p.fame - (['pundit', 'politics', 'creator'].includes(P.id) ? -3 : 7));
  if (P.id === 'quiet') { p.family = clamp(p.family + 8); if (p.partner) p.partner.bond = clamp(p.partner.bond + 6); p.fit = clamp(p.fit + 3); }
  p.sponsor = Math.round(p.sponsor * 0.5);
  post.legacy += post.level * 8;
  const dw = netWorth(p) - worth0;
  deltas.push({ k: `${money(dw)} over ${YEARS} years`, v: 0, good: dw >= 0 });
  if (post.level !== before) deltas.unshift({ k: post.level > before ? 'Promoted' : 'A step down', v: 0, good: post.level > before });
  p.age += YEARS; s.year += YEARS;
  s.result = { title: `${P.levels[post.level].t} · age ${p.age - YEARS}–${p.age}`, text, deltas, tag: 'post' };
  s.after = 'postEvent'; s.step = 'result';
}
export function postContinue(s: G) { runChapter(s); }
export function postSwitch(s: G, id: string) { pickPath(s, id); }

function deathCheck(s: G): boolean {
  const p = s.p;
  if (s.dead) return true;
  const mv = maxVice(p);
  let h = p.age < 50 ? 0.008 : p.age < 60 ? 0.03 : p.age < 70 ? 0.08 : p.age < 80 ? 0.22 : 0.5;
  h += mv >= 60 ? 0.1 : mv >= 40 ? 0.03 : 0; h += p.fit < 30 ? 0.12 : p.fit < 45 ? 0.04 : 0; h -= has(s, 'healthy') ? 0.02 : 0;
  if (!chance(s, clamp(h, 0.002, 0.9))) return false;
  const v = topVice(p);
  s.dead = mv >= 60 ? { alcohol: 'liver failure', gambling: 'a heart attack at a card table', drugs: 'an overdose', pills: 'an accidental overdose of painkillers' }[v] : p.fit < 40 ? 'a long illness' : p.age >= 75 ? 'old age, peacefully' : pick(s, ['a heart attack', 'a short illness', 'a stroke']);
  return true;
}

// ───────────── ending ─────────────
export function careerTotals(s: G) {
  const h = s.p.hist;
  const clubs = [...new Set(h.filter((r) => r.club).map((r) => r.club))];
  return { apps: h.reduce((t, r) => t + r.apps, 0), goals: h.reduce((t, r) => t + r.goals, 0), ast: h.reduce((t, r) => t + r.ast, 0), cs: h.reduce((t, r) => t + r.cs, 0), clubs, seasons: h.filter((r) => r.club).length };
}
function finish(s: G) {
  const p = s.p; const post = s.post; const T = careerTotals(s);
  const count = (k: string) => p.trophies.filter((t) => t.kind === k).length;
  const hasT = (n: string) => p.trophies.some((t) => t.name === n);
  let football = Math.max(0, p.peak - 50) * 12; let lv = 0;
  p.hist.forEach((r) => { if (r.club) { const b = LEAGUES[r.league].base / 72; football += r.apps * 0.6 * b + (GRP[p.pos] === 'GK' || GRP[p.pos] === 'DEF' ? r.cs * 1.2 + r.goals * 2 : r.goals * 1.6 * b + r.ast * 0.8 * b); lv += b; } });
  let troph = 0;
  p.trophies.forEach((t) => { troph += t.name === "Ballon d'Or" ? 250 : t.name === 'World Cup' ? 300 : t.kind === 'intl' ? 150 : t.name === 'Champions League' ? 150 : t.kind === 'cont' ? 80 : t.kind === 'league' ? 60 : t.kind === 'cup' ? 25 : t.kind === 'award' ? 30 : 12; });
  const country = p.caps * 2 + p.natGoals * 3;
  const worth = Math.round(netWorth(p));
  const wealth = Math.round(clamp(Math.sqrt(Math.max(0, worth) / p.em / 1e6) * 28, 0, 320) - (worth < 0 ? 40 : 0));
  const life = Math.round(p.family * 0.6 + p.fans * 0.5 + p.kids * 12 + (p.partner ? p.partner.bond * 0.4 : 0) + (has(s, 'foundation') ? 30 : 0) + (has(s, 'good_heart') ? 20 : 0));
  const second = post ? post.legacy : 0;
  const prisonY = p.flags.prisonYears || 0;
  const scandal = -Math.round(p.scandals * 22 + prisonY * 35 + (has(s, 'fixer') ? 60 : 0));
  const parts = [{ k: 'On the pitch', v: Math.round(football) }, { k: 'Silverware', v: troph }, { k: 'Country', v: country }, { k: 'Wealth', v: wealth }, { k: 'Life and love', v: life }, { k: 'Second act', v: second }, { k: 'Scandal', v: scandal }];
  const legacy = Math.max(0, parts.reduce((t, x) => t + x.v, 0));
  const topClub = (() => { const m: Record<string, number> = {}; p.hist.forEach((r) => r.club && (m[r.club] = (m[r.club] || 0) + 1)); const e = Object.entries(m).sort((a, b) => b[1] - a[1])[0]; return e ? { id: e[0], n: e[1] } : null; })();
  const best = post ? post.best : {};
  let title = 'Solid professional'; let blurb = 'A proper career. Thousands dream of it; you did it.';
  const set = (t: string, b: string) => { title = t; blurb = b; };
  if (p.peak < 70) set('Lower-league hero', 'Cold Tuesday nights, small crowds, real football.');
  if (p.peak >= 80) set('Top-flight star', 'For a decade, defenders had your name underlined on the tactics board.');
  if (T.clubs.length >= 9) set('The journeyman', `${T.clubs.length} clubs, one suitcase, a story in every city.`);
  if (topClub && topClub.n >= 12) set('One-club legend', `${topClub.n} seasons at ${s.clubs[topClub.id].n}. They will sing about you long after you are gone.`);
  if (p.pot >= 84 && p.peak <= p.pot - 8) set('Wasted talent', 'Everyone who saw you at eighteen says the same thing: he could have been anything.');
  if (p.peak >= 88) set('World-class', 'One of the best of a generation. No argument.');
  if ((best.quiet || 0) >= 3) set('The happiest man in football', 'You won the only trophy that matters, and it was a garden full of family.');
  if ((best.business || 0) >= 3 || worth > 250e6 * p.em) set('The tycoon', 'Football was just the seed capital.');
  if ((best.coach || 0) >= 4) set('The gaffer', 'A great player who became a greater manager. It almost never happens.');
  if ((best.politics || 0) >= 3) set('Mr President', 'From the penalty spot to the presidential palace.');
  if (worth < 0 || has(s, 'ev:p_broke')) set('Riches to rags', 'The money came fast and left faster.');
  if (hasT('World Cup')) set('National hero', 'One summer made you immortal in your country.');
  if (hasT("Ballon d'Or")) set('The golden one', 'For at least one year, the best player on the planet.');
  if (hasT("Ballon d'Or") && hasT('World Cup')) set('Immortal', 'There are great players, and then there is the short list you are on.');
  if (p.scandals >= 5 && p.peak >= 78) set('Fallen idol', 'The talent was never in doubt. Everything else was.');
  if (prisonY >= 3 || (best.underworld || 0) >= 2) set('The godfather', 'Some careers end with a testimonial. Yours ended with a case file.');
  if (!post && s.dead) set('Gone too soon', 'A career, and a life, cut short.');
  const nat = nation(p.nat);
  const obit: string[] = [];
  obit.push(`${p.name} (${p.born}–${s.year}), the ${nat.name} ${{ GK: 'goalkeeper', DEF: 'defender', MID: 'midfielder', ATT: 'forward' }[GRP[p.pos]]}, has died aged ${p.age}${s.dead ? ` of ${s.dead}` : ''}.`);
  obit.push(`He played ${T.apps} professional games for ${T.clubs.length} club${T.clubs.length === 1 ? '' : 's'}, scoring ${T.goals} goals${p.caps ? `, and won ${p.caps} caps for his country` : ''}. At his peak he was rated ${p.peak}.`);
  const majors = count('league') + count('cup') + count('cont') + count('intl');
  obit.push(majors ? `He won ${majors} major troph${majors === 1 ? 'y' : 'ies'}${hasT("Ballon d'Or") ? " and the Ballon d'Or" : ''}.` : 'He never won a major trophy.');
  if (post && post.path) { const bp = Object.entries(best).sort((a, b) => b[1] - a[1])[0]; if (bp) { const job = PATH_BY_ID[bp[0]].levels[bp[1]].t.toLowerCase(); obit.push(`After football he became ${/^[aeiou]/.test(job) ? 'an' : 'a'} ${job}.`); }; }
  if (prisonY) obit.push(`He served ${prisonY < 1 ? Math.round(prisonY * 12) + ' months' : Math.round(prisonY) + (Math.round(prisonY) === 1 ? ' year' : ' years')} in prison.`);
  obit.push(p.partner ? `He is survived by his ${p.partner.married ? 'wife' : 'partner'} ${p.partner.name.split(' ')[0]}${p.kids ? ` and ${p.kids} child${p.kids > 1 ? 'ren' : ''}` : ''}.` : p.kids ? `He is survived by ${p.kids} child${p.kids > 1 ? 'ren' : ''}.` : 'He leaves no immediate family.');
  obit.push(`He leaves an estate of ${money(worth)}.`);
  s.ending = { title, blurb, legacy, parts, worth, obit } as Ending;
  s.step = 'end';
}
export { ord };

/** The facts an AI writer gets for one season. Nothing here is invented by the model. */
export function seasonFacts(s: G) {
  const r = s.report!; const p = s.p; const c = s.clubs[r.club]; const L = LEAGUES[r.league]; const nat = nation(p.nat);
  return {
    kind: 'season', season: `${r.year}/${String((r.year + 1) % 100).padStart(2, '0')}`, player: p.name, age: p.age, nationality: nat.name, position: p.pos,
    club: c.n, league: L.name, manager: p.coachName, teammates: squadNames(s, r.club), finished: `${ord(r.pos)} of ${r.table.length}`, champions: s.clubs[r.table[0].id].n,
    games: r.apps, goals: r.goals, assists: r.ast, cleanSheets: r.cs, rating: r.rating || null, overall: `${r.ovr0} to ${r.ovr1}`, cups: [r.cup, r.cont].filter(Boolean),
    honours: r.honours, notes: r.lines.concat(r.moved ? [r.moved] : []), lifeEvents: s.notes || [], wage: `${money(p.contract.wage)} a week`, morale: Math.round(p.mor),
    partner: p.partner ? p.partner.name : null, onLoan: !!r.club && !!p.loanFrom,
  };
}
/** Plain chronicle used when no AI writer is reachable. */
export function seasonProse(s: G): string {
  const r = s.report!; const p = s.p; const c = s.clubs[r.club]; const L = LEAGUES[r.league]; const mates = squadNames(s, r.club).slice(0, 2);
  const back = GRP[p.pos] === 'GK' || GRP[p.pos] === 'DEF';
  const out = [`${r.year}/${String((r.year + 1) % 100).padStart(2, '0')}, age ${p.age}: ${p.loanFrom ? 'on loan at' : 'at'} ${c.n} under ${p.coachName}${mates.length ? `, alongside ${mates.join(' and ')}` : ''}.`];
  out.push(r.apps >= 5 ? `You played ${r.apps} games${back ? ` and kept ${r.cs} clean sheets` : `, scored ${r.goals} and set up ${r.ast}`}, at an average rating of ${r.rating.toFixed(2)}.` : `You barely played: ${r.apps} appearance${r.apps === 1 ? '' : 's'} all season.`);
  out.push(`${c.n} finished ${ord(r.pos)} in ${L.name}; ${r.pos === 1 ? 'the title was yours' : `${s.clubs[r.table[0].id].n} won it`}.`);
  if (r.honours.length) out.push(`Honours: ${r.honours.join(', ')}.`);
  out.push(...r.lines.slice(0, 3));
  if (r.moved) out.push(r.moved);
  for (const n of s.notes || []) out.push(n.replace(/ — chose ".*?": /, ': '));
  return out.join(' ');
}
export function lifeFacts(s: G) {
  const p = s.p; const e = s.ending!; const T = careerTotals(s);
  return {
    kind: 'life', player: p.name, born: p.born, died: s.year, cause: s.dead, nationality: nation(p.nat).name, position: p.pos, verdict: e.title, peak: p.peak, games: T.apps, goals: T.goals, caps: p.caps,
    clubs: T.clubs.map((id) => s.clubs[id].n), trophies: p.trophies.map((t) => `${t.name} ${t.year}`), timeline: p.log.map((l) => `${l.year} (age ${l.age}): ${l.text}`).slice(-70), estate: money(e.worth), facts: e.obit,
  };
}
