import { useMemo, useState } from 'react';
import { AGENTS, ATTRS, ATTR_LABEL, CONT_CUP, GK_LABEL, GRP, LEAGUES, LIFESTYLES, NATIONS, ORIGINS, nation } from './game/data';
import type { Attr, Pos } from './game/data';
import { fmt as coreFmt, money, netWorth, ord, ovrOf, pct, valueOf } from './game/core';
import { CRYPTO_FROM, eraBlurb } from './game/history';
import { info, managerOf, ownerOf, squadAt, starOf } from './game/people';
import * as E from './game/engine';
import { PATH_BY_ID } from './game/post';
import type { G, Offer } from './game/types';
import { Badge, Btn, Chips, Icon, LeagueLogo, season } from './ui';

type Act = (fn: (s: G) => void) => void;

// ───────────── start & create ─────────────
export function Start({ hasSave, onContinue, onNew, liveAt, live }: { hasSave: boolean; onContinue: () => void; onNew: () => void; liveAt: string; live: boolean }) {
  return (
    <div className="start">
      <div className="start-kicker">A football life, start to finish</div>
      <h1 className="logo">TERZO<br />TEMPO</h1>
      <p className="start-sub">The first half is the career. The second is the money, the nights out and the people. The third is everything after the final whistle.</p>
      <div className="start-facts">
        <span>20 real leagues</span><span>420 clubs</span><span>100+ life events</span><span>11 second careers</span>
      </div>
      <div className="stack">
        {hasSave && <Btn onClick={onContinue}>Continue career</Btn>}
        <Btn kind={hasSave ? 'ghost' : 'primary'} onClick={onNew}>New career</Btn>
      </div>
      <p className="fine">
        <i className={'dot ' + (live ? 'on' : '')} /> {live ? 'Live' : 'Saved'} league tables, updated {new Date(liveAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}.
        <br />Mature themes: addiction, crime, sex, death. All people are fictional. Club names identify real clubs only; no affiliation or endorsement.
      </p>
    </div>
  );
}

const PITCH: Pos[][] = [['LW', 'ST', 'RW'], ['LM', 'CAM', 'RM'], ['LB', 'CM', 'RB'], ['CDM'], ['CB'], ['GK']];
export function Create({ onStart, onBack }: { onStart: (o: E.NewOpts) => void; onBack: () => void }) {
  const [nat, setNat] = useState('ITA'); const [q, setQ] = useState(''); const [name, setName] = useState('');
  const [num, setNum] = useState(10); const [foot, setFoot] = useState('Right'); const [pos, setPos] = useState<Pos>('ST');
  const [origin, setOrigin] = useState('academy'); const [pace, setPace] = useState(2); const [born, setBorn] = useState(2010);
  const list = useMemo(() => NATIONS.filter((n) => n.name.toLowerCase().includes(q.toLowerCase())).sort((a, b) => a.name.localeCompare(b.name)), [q]);
  const ok = name.trim().length >= 2;
  return (
    <div className="create">
      <h2 className="h">Who are you?</h2>
      <label className="lab">Surname on the shirt</label>
      <div className="row">
        <input className="inp" value={name} maxLength={16} placeholder="FERRARI" onChange={(e) => setName(e.target.value.toUpperCase())} />
        <input className="inp num" type="number" min={1} max={99} value={num} onChange={(e) => setNum(Math.max(1, Math.min(99, Number(e.target.value) || 1)))} aria-label="Shirt number" />
      </div>
      <label className="lab">Year of birth · {born}</label>
      <input className="range" type="range" min={1960} max={2010} value={born} onChange={(e) => setBorn(Number(e.target.value))} aria-label="Year of birth" />
      <div className="pills tight">{[1960, 1968, 1975, 1980, 1987, 1992, 2000, 2010].map((y) => <button key={y} className={born === y ? 'sel' : ''} onClick={() => setBorn(y)}>{y}</button>)}</div>
      <p className="era"><b>You turn sixteen in {born + 16}.</b> {eraBlurb(born + 16)}</p>
      <label className="lab">Nationality</label>
      <input className="inp" value={q} placeholder="Search country" onChange={(e) => setQ(e.target.value)} />
      <div className="nat-grid">
        {list.map((n) => (
          <button key={n.code} className={'nat ' + (nat === n.code ? 'sel' : '')} onClick={() => setNat(n.code)}><span>{n.flag}</span>{n.name}</button>
        ))}
      </div>
      <label className="lab">Position</label>
      <div className="pitch">
        {PITCH.map((r, i) => (
          <div key={i} className="pitch-row">
            {r.map((p) => <button key={p} className={'pos ' + (pos === p ? 'sel' : '')} onClick={() => setPos(p)}>{p}</button>)}
          </div>
        ))}
      </div>
      <label className="lab">Stronger foot</label>
      <div className="seg">{['Left', 'Right', 'Both'].map((f) => <button key={f} className={foot === f ? 'sel' : ''} onClick={() => setFoot(f)}>{f}</button>)}</div>
      <label className="lab">Where you come from</label>
      <div className="stack">
        {ORIGINS.map((o) => (
          <button key={o.id} className={'opt ' + (origin === o.id ? 'sel' : '')} onClick={() => setOrigin(o.id)}>
            <b>{o.name}</b><span>{o.desc}</span><em>{o.fx}</em>
          </button>
        ))}
      </div>
      <label className="lab">Pace</label>
      <div className="seg">{[['Express', 1], ['Normal', 2], ['Intense', 3]].map(([l, v]) => <button key={l} className={pace === v ? 'sel' : ''} onClick={() => setPace(v as number)}>{l}</button>)}</div>
      <p className="fine">{pace} life decision{pace > 1 ? 's' : ''} per season, plus the transfer window and your season plan.</p>
      <div className="row gap">
        <Btn kind="ghost" onClick={onBack}>Back</Btn>
        <Btn disabled={!ok} onClick={() => onStart({ name: name.trim(), nat, pos, foot, num, origin, pace, born })}>Start in {born + 16}</Btn>
      </div>
    </div>
  );
}

// ───────────── transfer window ─────────────
const KIND: Record<Offer['kind'], string> = { academy: 'Academy contract', transfer: 'Transfer', free: 'Free agent', loan: 'Loan', renew: 'New contract', stay: 'Stay' };
export function ClubFacts({ s, id, squad }: { s: G; id: string; squad?: boolean }) {
  const i = info(id) || { sq: [] }; const now = s.year >= 2024;
  const m = (id === s.p.club ? s.p.coachName : '') || managerOf(s, id); const star = starOf(s, id); const sq = squad ? squadAt(s, id) : []; const boss = ownerOf(s, id);
  const bits = [m && `Manager ${m}`, star && `Star ${star}`, boss && `President ${boss}`, now && i.o && i.o !== boss && `Owner ${i.o}`, now && i.g && `${i.g}${i.cap ? ` (${i.cap.toLocaleString('en-GB')})` : ''}`, i.f && Number(i.f) <= s.year && `Founded ${i.f}`, i.nick && `“${i.nick}”`].filter(Boolean);
  if (!bits.length && !sq.length) return null;
  return (
    <div className="facts">
      {bits.map((b, k) => <span key={k}>{b}</span>)}
      {sq.length > 0 && <div className="squad">{['G', 'D', 'M', 'F'].map((g) => <p key={g}><b>{{ G: 'GK', D: 'DEF', M: 'MID', F: 'ATT' }[g]}</b>{sq.filter((x) => x.pos === g).map((x) => (x.age ? `${x.n} ${x.age}` : x.n)).join(' · ') || '–'}</p>)}</div>}
    </div>
  );
}
function OfferCard({ s, o, act }: { s: G; o: Offer; act: Act }) {
  const c = s.clubs[o.club]; const L = LEAGUES[c.l];
  const net = o.wage * 52 * (1 - L.tax);
  return (
    <div className={'offer ' + o.kind}>
      <div className="offer-head">
        <Badge club={c} id={o.club} size={50} />
        <div className="offer-id">
          <b>{c.n}</b>
          <span className="lg"><LeagueLogo slug={c.l} size={16} /> {L.name}{o.cont ? ` · ★ ${CONT_CUP[L.conf]}` : ''}</span>
        </div>
        <span className={'tag ' + o.kind}>{KIND[o.kind]}</span>
      </div>
      <div className="offer-grid">
        <div><span>Wage</span><b>{money(o.wage)}<small>/wk</small></b></div>
        <div><span>{o.kind === 'loan' ? 'Loan' : 'Contract'}</span><b>{o.years} yr{o.years > 1 ? 's' : ''}</b></div>
        <div><span>Role</span><b className="sm">{o.role}</b></div>
        {o.fee > 0 && <div><span>Fee agreed</span><b>{money(o.fee)}</b></div>}
        {o.bonus > 0 && <div><span>Signing bonus</span><b>{money(o.bonus)}</b></div>}
        {o.kind !== 'stay' && o.kind !== 'loan' && <div><span>Net per year</span><b>{money(net)}</b></div>}
      </div>
      <div className="mins"><span>Expected minutes</span><div className="meter-bar"><i className="lime" style={{ width: o.share * 100 + '%' }} /></div><b>{pct(o.share)}</b></div>
      <div className="odds">
        <span>{L.tier === 1 ? 'Title' : 'Win league'} <b>{pct(o.title)}</b></span>
        <span>{L.tier === 1 ? `Top ${Math.max(1, L.slots)}` : 'Promotion'} <b>{pct(o.top)}</b></span>
        {L.tier === 1 && !!L.pair && <span>Relegation <b>{pct(o.releg)}</b></span>}
        {L.tax === 0 && <span className="hl">Tax-free</span>}
      </div>
      <ClubFacts s={s} id={o.club} />
      {o.note && <div className="offer-note">{o.note}</div>}
      <div className="row gap">
        {o.nego !== undefined && !o.final && <Btn kind="ghost" onClick={() => act((g) => E.negotiate(g, o.id))}>Negotiate · {pct(o.nego)}</Btn>}
        <Btn onClick={() => act((g) => E.acceptOffer(g, o.id))}>{o.kind === 'stay' ? 'Stay' : o.kind === 'loan' ? 'Go on loan' : 'Sign'}</Btn>
      </div>
    </div>
  );
}
export function Window({ s, act }: { s: G; act: Act }) {
  const [sure, setSure] = useState(false);
  const canRetire = s.p.age >= 30 || !s.offers.length;
  return (
    <div className="screen">
      <div className="kicker">Transfer window · Summer {s.year}</div>
      <p className="lead">{s.windowText}</p>
      {s.offers.map((o) => <OfferCard key={o.id} s={s} o={o} act={act} />)}
      {canRetire && (sure || !s.offers.length
        ? <Btn kind="danger" onClick={() => act((g) => E.retire(g))}>Confirm: hang up your boots at {s.p.age}</Btn>
        : <Btn kind="ghost" onClick={() => setSure(true)}>Retire from football</Btn>)}
      <p className="fine">Negotiating can improve the terms, lock them, or end the talks. The percentage is the chance they improve.</p>
    </div>
  );
}

// ───────────── season plan ─────────────
const INV: { k: 'index' | 'property' | 'venture' | 'crypto'; n: string; d: string }[] = [
  { k: 'index', n: 'Index fund', d: 'About +6% a year, bumpy' }, { k: 'property', n: 'Property', d: 'About +4%, steady' },
  { k: 'venture', n: 'Start-ups', d: 'Big wins, 1 in 10 goes to zero' }, { k: 'crypto', n: 'Crypto', d: 'Anything can happen' },
];
export function Plan({ s, act }: { s: G; act: Act }) {
  const p = s.p; const [focus, setFocus] = useState<Attr | 'bal' | 'rest'>(p.focus); const [life, setLife] = useState(p.life);
  const lab = p.pos === 'GK' ? GK_LABEL : ATTR_LABEL; const c = s.clubs[p.club!];
  return (
    <div className="screen">
      <div className="kicker">Pre-season · {season(s.year)}</div>
      <h2 className="h withlogo"><Badge club={c} id={p.club} size={44} />{c.n}</h2>
      <p className="lead lg">{p.loanFrom ? `On loan from ${s.clubs[p.loanFrom].n}. ` : ''}<LeagueLogo slug={c.l} size={18} /> {LEAGUES[c.l].name} · {p.contract.role || 'Squad player'} · {money(p.contract.wage)}/wk</p>
      <ClubFacts s={s} id={p.club!} squad />
      <label className="lab">Training focus</label>
      <div className="grid3">
        {ATTRS.map((a) => <button key={a} className={'tile ' + (focus === a ? 'sel' : '')} onClick={() => setFocus(a)}><b>{Math.round(p.attrs[a])}</b><span>{lab[a]}</span></button>)}
        <button className={'tile ' + (focus === 'bal' ? 'sel' : '')} onClick={() => setFocus('bal')}><b>=</b><span>Balanced</span></button>
        <button className={'tile ' + (focus === 'rest' ? 'sel' : '')} onClick={() => setFocus('rest')}><b>+</b><span>Recovery</span></button>
      </div>
      <p className="fine">{focus === 'rest' ? 'Slower growth, fewer injuries, better fitness.' : focus === 'bal' ? 'Even growth across the board.' : `${lab[focus]} grows about twice as fast.`}</p>
      <label className="lab">Lifestyle</label>
      <div className="stack">
        {LIFESTYLES.map((l, i) => (
          <button key={l.name} className={'opt ' + (life === i ? 'sel' : '')} onClick={() => setLife(i)}>
            <b>{l.name}</b><span>{l.desc}</span>
            <em>{['+Discipline · −Morale', 'No effect', '+Morale · +Fame · drinking creeps up', '+Morale · +Fame · −Fitness · vice risk'][i]} · spends ≈{Math.round(l.cost * 100)}% of income</em>
          </button>
        ))}
      </div>
      <label className="lab">Money · {money(p.cash)} in the bank</label>
      <div className="inv">
        {INV.filter((x) => x.k !== 'crypto' || s.year >= CRYPTO_FROM).map((x) => (
          <div key={x.k} className="inv-row">
            <div><b>{x.n}</b><span>{x.d}</span></div>
            <b className="mono">{money(p.inv[x.k])}</b>
            <button disabled={p.cash < 1000} onClick={() => act((g) => E.invest(g, x.k, 0.5))}>+½ cash</button>
            <button disabled={p.inv[x.k] <= 0} onClick={() => act((g) => E.invest(g, x.k, 0))}>Sell</button>
          </div>
        ))}
      </div>
      <Btn onClick={() => act((g) => E.startSeason(g, focus, life))}>Kick off {season(s.year)}</Btn>
    </div>
  );
}

// ───────────── events ─────────────
const TAG: Record<string, string> = { club: 'Dressing room', money: 'Money', vice: 'After dark', crime: 'Trouble', love: 'Love', media: 'Spotlight', health: 'Body and mind', family: 'Family', intl: 'National team', post: 'Second act' };
export function EventCard({ s, act }: { s: G; act: Act }) {
  const ev = E.currentEvent(s);
  if (!ev) return null;
  const text = typeof ev.text === 'function' ? ev.text(s) : ev.text;
  const fmt = (x: string) => coreFmt(s, x);
  const choices = E.visibleChoices(s, ev);
  return (
    <div className="paper" key={ev.id + s.year}>
      <div className="paper-top"><span>{TAG[ev.tag] || ev.tag}</span><span>{s.post ? `Age ${s.p.age}` : `${season(s.year)} · Age ${s.p.age}`}</span></div>
      <h2>{fmt(ev.title)}</h2>
      <p>{fmt(text)}</p>
      <div className="choices">
        {choices.map((c, i) => {
          const ps = c.out.length ? E.probs(s, c.out) : [];
          return (
            <button key={i} className="choice" onClick={() => { try { navigator.vibrate?.(10); } catch { /* */ } act((g) => E.choose(g, i)); }}>
              <span>{fmt(c.label)}{c.hint && <small>{c.hint}</small>}</span>
              {c.odds && <em>{pct(ps[0])}</em>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
export function ResultCard({ s, act }: { s: G; act: Act }) {
  const r = s.result!;
  return (
    <div className="paper result" key={r.title + r.text.length}>
      <div className="paper-top"><span>{TAG[r.tag] || 'What happened'}</span><span>Age {s.p.age}</span></div>
      <h2>{r.title}</h2>
      <p>{r.text}</p>
      <Chips deltas={r.deltas} />
      <Btn kind="paper" onClick={() => act((g) => E.continueResult(g))}>Continue</Btn>
    </div>
  );
}

// ───────────── season report ─────────────
function Spark({ track, n }: { track: number[]; n: number }) {
  if (track.length < 2) return null;
  const W = 300; const H = 70;
  const pts = track.map((v, i) => `${(i / (track.length - 1)) * W},${4 + ((v - 1) / Math.max(1, n - 1)) * (H - 8)}`).join(' ');
  return (
    <svg className="spark" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="League position by matchday">
      <line x1="0" x2={W} y1="4" y2="4" /><line x1="0" x2={W} y1={H - 4} y2={H - 4} />
      <polyline points={pts} />
    </svg>
  );
}
export function Season({ s, act }: { s: G; act: Act }) {
  const r = s.report!; const p = s.p; const c = s.clubs[r.club]; const L = LEAGUES[r.league]; const m = r.money;
  const [full, setFull] = useState(false);
  const back = GRP[p.pos] === 'GK' || GRP[p.pos] === 'DEF';
  const mine = r.table.findIndex((x) => x.id === r.club);
  const rows = full ? r.table.map((x, i) => ({ x, i })) : r.table.map((x, i) => ({ x, i })).filter(({ i }) => i < 4 || Math.abs(i - mine) <= 1 || i >= r.table.length - 1);
  const relFrom = L.tier === 1 && L.pair ? r.table.length - (L.swap || 3) : 999;
  const d = r.ovr1 - r.ovr0;
  return (
    <div className="screen">
      <div className="kicker">Season review · {season(r.year)}</div>
      <h2 className="h big">{ord(r.pos)}<small> <LeagueLogo slug={r.league} size={22} /> {L.name}</small></h2>
      <div className="row mid"><Badge club={c} id={r.club} size={36} /><span className="muted">{c.n} · pre-season odds: title {pct(r.odds.title)}{L.tier === 1 && L.pair ? `, relegation ${pct(r.odds.releg)}` : ''}</span></div>
      <Spark track={r.track} n={r.table.length} />
      <div className="tiles">
        <div><b>{r.apps}</b><span>Games</span></div>
        <div><b>{back ? r.cs : r.goals}</b><span>{back ? 'Clean sheets' : 'Goals'}</span></div>
        <div><b>{back ? r.goals + r.ast : r.ast}</b><span>{back ? 'Goals + assists' : 'Assists'}</span></div>
        <div><b>{r.rating ? r.rating.toFixed(2) : '–'}</b><span>Avg rating</span></div>
      </div>
      {r.story ? <div className="paper story"><div className="paper-top"><span>The season in words</span><span>{season(r.year)}</span></div><p>{r.story}</p></div> : r.story === undefined ? <p className="fine">Your biographer is writing up the season…</p> : null}
      {r.honours.length > 0 && <div className="honours">{r.honours.map((h, i) => <span key={i}>★ {h}</span>)}</div>}
      <ul className="lines">
        <li>{r.cup}</li>{r.cont && <li>{r.cont}</li>}{r.moved && <li className="hl">{r.moved}</li>}
        {r.lines.map((l, i) => <li key={i}>{l}</li>)}
      </ul>
      <div className="duo">
        <div><span>Overall</span><b>{r.ovr0} → {r.ovr1} <i className={d >= 0 ? 'up' : 'down'}>{d >= 0 ? '+' : ''}{d}</i></b></div>
        <div><span>Market value</span><b>{money(r.val0)} → {money(r.val1)}</b></div>
      </div>
      <details className="fold" open>
        <summary>Money this season <b className={m.net >= 0 ? 'up' : 'down'}>{money(m.net)}</b></summary>
        <table className="ledger"><tbody>
          <tr><td>Wages (gross)</td><td>{money(m.gross)}</td></tr>
          <tr><td>Income tax ({Math.round(L.tax * 100)}%)</td><td>{money(-m.tax)}</td></tr>
          <tr><td>Agent ({AGENTS[p.agent].name})</td><td>{money(-m.agent)}</td></tr>
          {m.sponsor > 0 && <tr><td>Sponsors, after tax</td><td>{money(m.sponsor)}</td></tr>}
          {m.bonus > 0 && <tr><td>Bonuses, after tax</td><td>{money(m.bonus)}</td></tr>}
          <tr><td>Lifestyle ({LIFESTYLES[p.life].name})</td><td>{money(-m.living)}</td></tr>
          {m.gamble > 0 && <tr className="down"><td>Gambling losses</td><td>{money(-m.gamble)}</td></tr>}
          {m.invest !== 0 && <tr><td>Investments</td><td>{money(m.invest)}</td></tr>}
          {m.other !== 0 && <tr className="down"><td>Debt interest</td><td>{money(m.other)}</td></tr>}
        </tbody></table>
      </details>
      <div className="fold">
        <table className="table"><thead><tr><th>#</th><th>Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr></thead>
          <tbody>
            {rows.map(({ x, i }) => (
              <tr key={x.id} className={(x.id === r.club ? 'me ' : '') + (i < Math.max(1, L.slots) && L.tier === 1 ? 'eu ' : '') + (i >= relFrom ? 'rel' : '')}>
                <td>{i + 1}</td><td>{s.clubs[x.id].n}</td><td>{x.p}</td><td>{x.w}</td><td>{x.d}</td><td>{x.l}</td><td>{x.gf - x.ga > 0 ? '+' : ''}{x.gf - x.ga}</td><td><b>{x.pts}</b></td>
              </tr>
            ))}
          </tbody></table>
        <button className="link" onClick={() => setFull(!full)}>{full ? 'Show less' : 'Full table'}</button>
      </div>
      <Btn onClick={() => act((g) => E.continueSeason(g))}>{p.flags.tourney ? 'To the summer tournament' : `On to summer ${s.year + 1}`}</Btn>
    </div>
  );
}

// ───────────── life after football ─────────────
function PathList({ s, onPick, current }: { s: G; onPick: (id: string) => void; current?: string }) {
  return (
    <div className="stack">
      {E.availablePaths(s).map(({ path, lock, apt }) => (
        <button key={path.id} className={'path ' + (lock ? 'locked' : '') + (current === path.id ? ' sel' : '')} disabled={!!lock} onClick={() => onPick(path.id)}>
          <Icon name={path.icon} />
          <div>
            <b>{path.name}</b><span>{lock || path.desc}</span>
            {!lock && <div className="apt"><div className="meter-bar"><i className={apt > 0.5 ? 'lime' : apt > 0.3 ? 'amber' : 'red'} style={{ width: apt * 100 + '%' }} /></div><em>Aptitude {pct(apt)} · tops out as {path.levels[path.levels.length - 1].t.toLowerCase()}</em></div>}
          </div>
        </button>
      ))}
    </div>
  );
}
export function PostPick({ s, act }: { s: G; act: Act }) {
  const T = E.careerTotals(s);
  return (
    <div className="screen">
      <div className="kicker">Full time · Age {s.p.age}</div>
      <h2 className="h">What now?</h2>
      <p className="lead">{s.windowText}</p>
      <div className="tiles"><div><b>{T.apps}</b><span>Games</span></div><div><b>{T.goals}</b><span>Goals</span></div><div><b>{s.p.trophies.filter((t) => t.kind !== 'award' && t.kind !== 'minor').length}</b><span>Trophies</span></div><div><b className="long">{money(netWorth(s.p))}</b><span>Net worth</span></div></div>
      <label className="lab">Choose your second act. You can change direction later.</label>
      <PathList s={s} onPick={(id) => act((g) => E.pickPath(g, id))} />
    </div>
  );
}
export function PostHub({ s, act }: { s: G; act: Act }) {
  const post = s.post!; const P = PATH_BY_ID[post.path]; const [sw, setSw] = useState(false);
  return (
    <div className="screen">
      <div className="kicker">Life after football · {s.year}</div>
      <h2 className="h">{P.levels[post.level].t}</h2>
      <p className="lead">Age {s.p.age}. {P.name}, step {post.level + 1} of {P.levels.length}. Net worth {money(netWorth(s.p))}.</p>
      <div className="ladder">{P.levels.map((l, i) => <span key={i} className={i === post.level ? 'on' : i < post.level ? 'done' : ''}>{l.t}</span>)}</div>
      <Btn onClick={() => act((g) => E.postContinue(g))}>Live the next five years</Btn>
      <Btn kind="ghost" onClick={() => setSw(!sw)}>{sw ? 'Keep going as you are' : 'Change direction'}</Btn>
      {sw && <PathList s={s} current={post.path} onPick={(id) => act((g) => E.postSwitch(g, id))} />}
    </div>
  );
}

// ───────────── ending ─────────────
export function End({ s, onNew, onSubmit, submitted }: { s: G; onNew: () => void; onSubmit: () => void; submitted: string }) {
  const e = s.ending!; const p = s.p; const T = E.careerTotals(s);
  const max = Math.max(...e.parts.map((x) => Math.abs(x.v)), 1);
  const share = async () => {
    const cv = document.createElement('canvas'); cv.width = 1080; cv.height = 1350; const x = cv.getContext('2d')!;
    x.fillStyle = '#f3c9b8'; x.fillRect(0, 0, 1080, 1350); x.fillStyle = '#17130f';
    x.font = '600 34px "JetBrains Mono", monospace'; x.fillText('TERZO TEMPO · FINAL EDITION', 70, 110);
    x.fillRect(70, 135, 940, 6);
    x.font = '170px Anton, Impact, sans-serif'; const words = e.title.toUpperCase().split(' '); let line = ''; let y = 330;
    for (const w of words) { if (x.measureText(line + w).width > 940) { x.fillText(line, 70, y); y += 170; line = ''; } line += w + ' '; }
    x.fillText(line, 70, y);
    x.font = '600 46px "Instrument Sans", sans-serif'; x.fillText(`${p.name} · ${nation(p.nat).name} · ${p.pos}`, 70, y + 110);
    const stats: [string, string][] = [['LEGACY', String(e.legacy)], ['PEAK', String(p.peak)], ['GAMES', String(T.apps)], ['GOALS', String(T.goals)], ['CAPS', String(p.caps)], ['ESTATE', money(e.worth)]];
    stats.forEach(([k, v], i) => { const cx = 70 + (i % 3) * 320; const cy = y + 260 + Math.floor(i / 3) * 220; x.font = '110px Anton, Impact, sans-serif'; x.fillText(v, cx, cy); x.font = '600 28px "JetBrains Mono", monospace'; x.fillText(k, cx, cy + 46); });
    x.font = '32px "Instrument Sans", sans-serif'; x.fillText(e.blurb.slice(0, 64), 70, 1270);
    cv.toBlob(async (b) => {
      if (!b) return;
      const file = new File([b], 'terzo-tempo.png', { type: 'image/png' });
      try { if (navigator.canShare?.({ files: [file] })) { await navigator.share({ files: [file], title: 'Terzo Tempo' }); return; } } catch { /* fall through to download */ }
      const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'terzo-tempo.png'; a.click();
    });
  };
  return (
    <div className="screen">
      <div className="paper end">
        <div className="paper-top"><span>Final edition</span><span>{s.year}</span></div>
        <h2 className="huge">{e.title}</h2>
        <p className="blurb">{e.blurb}</p>
        <div className="legacy"><b>{e.legacy.toLocaleString('en-GB')}</b><span>Legacy score</span></div>
        <div className="parts">
          {e.parts.filter((x) => x.v !== 0).map((x) => (
            <div key={x.k}><span>{x.k}</span><div className="pbar"><i className={x.v < 0 ? 'neg' : ''} style={{ width: (Math.abs(x.v) / max) * 100 + '%' }} /></div><b>{x.v}</b></div>
          ))}
        </div>
        {e.bio && <><h3>The life</h3>{e.bio.split(/\n+/).map((x, i) => <p key={i}>{x}</p>)}</>}
        <h3>Obituary</h3>
        {e.obit.map((o, i) => <p key={i}>{o}</p>)}
      </div>
      <Btn onClick={onSubmit} disabled={!!submitted}>{submitted || 'Post to the global leaderboard'}</Btn>
      <Btn kind="ghost" onClick={share}>Share career card</Btn>
      <Btn kind="ghost" onClick={onNew}>Live another life</Btn>
    </div>
  );
}
export { ovrOf, valueOf };
