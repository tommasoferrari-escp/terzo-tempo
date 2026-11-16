import snap from '../src/data/snapshot.json';
import * as E from '../src/game/engine';
import people from '../src/data/people.json';
import { setPeople } from '../src/game/people';
setPeople(people as any);
import { ovrOf, netWorth } from '../src/game/core';
import { POSITIONS, NATIONS, ORIGINS } from '../src/game/data';
const N = Number(process.argv[2] || 200); const SMART = process.argv[3] === 'smart'; const BORN = Number(process.argv[4] || 0);
const R = Math.random; const pick = <T,>(a: readonly T[]) => a[Math.floor(R() * a.length)];
const stats: any = { titles: {}, peak: [], legacy: [], retire: [], death: [], worth: [], steps: [], bd: 0, wc: 0, prison: 0, evCount: {} };
for (let i = 0; i < N; i++) {
  const s = E.newGame({ name: 'Test', nat: pick(NATIONS).code, pos: pick(POSITIONS), foot: 'Right', num: 10, origin: pick(ORIGINS).id, pace: 2, born: BORN ? BORN : 1960 + Math.floor(R() * 51) }, snap as any, false);
  let steps = 0; let retired = 0;
  while (s.step !== 'end' && steps++ < 3000) {
    JSON.parse(JSON.stringify(s)); // must stay serialisable
    if (s.step === 'window') {
      if (!s.offers.length || (s.p.age >= (SMART ? 36 : 34) && R() < 0.4)) { retired = s.p.age; E.retire(s); continue; }
      let o = pick(s.offers);
      if (SMART) { const sc = (x: any) => s.clubs[x.club].r * (x.share >= 0.45 ? 1 : x.share >= 0.25 ? 0.8 : 0.55) + (x.kind === 'loan' ? 5 : 0); o = [...s.offers].sort((a, b) => sc(b) - sc(a))[0]; if (o.nego && !o.final && o.nego > 0.5) { E.negotiate(s, o.id); continue; } }
      else if (o.nego && R() < 0.4) { E.negotiate(s, o.id); continue; }
      E.acceptOffer(s, o.id);
    } else if (s.step === 'plan') { if (R() < 0.3 && s.p.cash > 10000) E.invest(s, pick(['index', 'property', 'venture', 'crypto'] as const), 0.5); E.startSeason(s, SMART ? 'bal' : pick(['bal', 'pac', 'sho', 'rest'] as const), SMART ? 1 : Math.floor(R() * 4)); }
    else if (s.step === 'event') { const ev = E.currentEvent(s)!; stats.evCount[ev.id] = (stats.evCount[ev.id] || 0) + 1; const ch = E.visibleChoices(s, ev); E.probs(s, ch[0].out); E.choose(s, Math.floor(R() * ch.length)); }
    else if (s.step === 'result') E.continueResult(s);
    else if (s.step === 'season') E.continueSeason(s);
    else if (s.step === 'postPick') { if (!retired) retired = s.p.age; const a = E.availablePaths(s).filter((x) => !x.lock); E.pickPath(s, pick(a).path.id); }
    else if (s.step === 'post') { if (R() < 0.2) { const a = E.availablePaths(s).filter((x) => !x.lock); E.postSwitch(s, pick(a).path.id); } else E.postContinue(s); }
    else throw new Error('unknown step ' + s.step);
    if (Number.isNaN(s.p.cash) || Number.isNaN(ovrOf(s.p)) || Number.isNaN(s.p.mor)) throw new Error('NaN at ' + s.step + ' age ' + s.p.age);
  }
  if (s.step !== 'end') throw new Error('did not end');
  const e = s.ending!; stats.titles[e.title] = (stats.titles[e.title] || 0) + 1;
  stats.peak.push(s.p.peak); stats.legacy.push(e.legacy); stats.retire.push(retired); stats.death.push(s.p.age); stats.worth.push(netWorth(s.p)); stats.steps.push(steps);
  if (s.p.trophies.some((t) => t.name === "Ballon d'Or")) stats.bd++; if (s.p.trophies.some((t) => t.name === 'World Cup')) stats.wc++; if (s.p.flags.prisonYears) stats.prison++;
  if (i < 2) { console.log(s.p.log.filter((l) => l.tag === 'move').slice(0, 6).map((l) => l.text).join(' / ')); console.log(e.title, '|', e.obit.join(' ')); console.log(s.p.hist.map((r) => `${r.age}:${r.club ? s.clubs[r.club].a : '--'} ${r.ovr} ${r.apps}/${r.goals} ${r.rating}`).join(' | ')); console.log(e.parts.map((x) => x.k + ' ' + x.v).join(', '), '| size', JSON.stringify(s).length); }
}
const q = (a: number[], f: number) => [...a].sort((x, y) => x - y)[Math.floor((a.length - 1) * f)];
const sum = (a: number[]) => `min ${q(a, 0)} p10 ${q(a, 0.1)} med ${q(a, 0.5)} p90 ${q(a, 0.9)} max ${q(a, 1)}`;
console.log('peak', sum(stats.peak)); console.log('legacy', sum(stats.legacy)); console.log('retire', sum(stats.retire)); console.log('death', sum(stats.death));
console.log('worth', sum(stats.worth.map((x: number) => Math.round(x / 1000)))); console.log('steps', sum(stats.steps));
console.log('BdO', stats.bd, 'WC', stats.wc, 'prison', stats.prison); console.log(stats.titles);
const evs = Object.entries(stats.evCount).sort((a: any, b: any) => b[1] - a[1]); console.log('events seen', evs.length, 'top', evs.slice(0, 8).map((e) => e.join(':')).join(' '), 'rare', evs.slice(-8).map((e) => e.join(':')).join(' '));
