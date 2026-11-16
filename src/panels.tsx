import { useEffect, useState } from 'react';
import { AGENTS, ATTRS, ATTR_LABEL, GK_LABEL, LEAGUES, LIFESTYLES, nation } from './game/data';
import { hash, money, netWorth, ovrOf, valueOf } from './game/core';
import * as E from './game/engine';
import type { G } from './game/types';
import { Badge, LeagueLogo, Meter, season } from './ui';

export function Career({ s }: { s: G }) {
  const p = s.p; const T = E.careerTotals(s); const h = p.hist;
  const W = 320; const H = 90; const lo = 45; const hi = 99;
  const pts = h.map((r, i) => `${h.length < 2 ? W / 2 : (i / (h.length - 1)) * W},${H - ((r.ovr - lo) / (hi - lo)) * H}`).join(' ');
  const majors = p.trophies.filter((t) => t.kind !== 'award' && t.kind !== 'minor');
  return (
    <div className="screen">
      <div className="kicker">Career</div>
      <div className="tiles"><div><b>{T.apps}</b><span>Games</span></div><div><b>{T.goals}</b><span>Goals</span></div><div><b>{T.ast}</b><span>Assists</span></div><div><b>{p.caps}</b><span>Caps</span></div></div>
      {h.length > 1 && (<><label className="lab">Overall rating by age · peak {p.peak}</label><svg className="spark tall" viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none"><polyline points={pts} /></svg></>)}
      <label className="lab">Honours · {majors.length} major</label>
      {p.trophies.length ? <div className="honours">{p.trophies.map((t, i) => <span key={i} className={t.kind}>★ {t.name} {t.year}</span>)}</div> : <p className="fine">Nothing in the cabinet yet.</p>}
      <label className="lab">Season by season</label>
      <div className="fold scroll">
        <table className="table"><thead><tr><th>Age</th><th>Club</th><th>OVR</th><th>Gms</th><th>G</th><th>A</th><th>Rtg</th><th>Pos</th></tr></thead>
          <tbody>
            {h.length === 0 && <tr><td colSpan={8}>Your first season is ahead of you.</td></tr>}
            {[...h].reverse().map((r, i) => (
              <tr key={i}>
                <td>{r.age}</td>
                <td>{r.club ? <span className="clubcell"><Badge club={s.clubs[r.club]} id={r.club} size={20} />{s.clubs[r.club].n}{r.loan ? ' (loan)' : ''}</span> : <i>{r.note}</i>}</td>
                <td>{r.ovr}</td><td>{r.apps}</td><td>{r.goals}</td><td>{r.ast}</td><td>{r.rating ? r.rating.toFixed(1) : '–'}</td><td>{r.pos || '–'}</td>
              </tr>
            ))}
          </tbody></table>
      </div>
    </div>
  );
}

export function Life({ s }: { s: G }) {
  const p = s.p; const lab = p.pos === 'GK' ? GK_LABEL : ATTR_LABEL; const k = Math.abs(hash(s.id)) % 3;
  const potLo = Math.max(ovrOf(p), p.pot - 2 - k); const potHi = Math.min(99, p.pot + 1 + k);
  const vices = ([['Alcohol', p.alcohol], ['Gambling', p.gambling], ['Drugs', p.drugs], ['Painkillers', p.pills], ['Police heat', p.heat]] as [string, number][]).filter(([, v]) => v >= 5);
  const c = p.club ? s.clubs[p.club] : null;
  return (
    <div className="screen">
      <div className="kicker">Life</div>
      <label className="lab">Ability {p.age < 30 && !s.post ? `· scouts see potential ${potLo}–${potHi}` : ''}</label>
      <div className="grid2">{ATTRS.map((a) => <Meter key={a} label={lab[a]} v={p.attrs[a]} />)}</div>
      <label className="lab">People</label>
      <div className="grid2">
        {!s.post && <Meter label={`Coach ${p.coachName}`} v={p.coach} />}
        {!s.post && <Meter label="Dressing room" v={p.squad} />}
        <Meter label="Fans" v={p.fans} /><Meter label="Family" v={p.family} />
        {p.partner && <Meter label={`${p.partner.name.split(' ')[0]} (${p.partner.married ? 'wife' : p.partner.kind})`} v={p.partner.bond} />}
      </div>
      <p className="fine">
        {p.partner ? `${p.partner.married ? 'Married to' : 'Seeing'} ${p.partner.name}${p.partner.married ? (p.partner.prenup ? ', with a prenup' : ', no prenup') : ''}. ` : 'Single. '}
        {p.kids ? `${p.kids} child${p.kids > 1 ? 'ren' : ''}. ` : ''}{!s.post && `Best mate: ${p.mate}. Rival: ${p.rival}.`}
      </p>
      {vices.length > 0 && (<><label className="lab">Habits</label><div className="grid2">{vices.map(([n, v]) => <Meter key={n} label={n} v={v} bad />)}</div><p className="fine">Above 30 a habit feeds itself. Above 60 it is an addiction and starts costing fitness, discipline and people.</p></>)}
      <label className="lab">Money · net worth {money(netWorth(p))}</label>
      <table className="ledger"><tbody>
        <tr><td>Cash</td><td>{money(p.cash)}</td></tr>
        <tr><td>Index fund</td><td>{money(p.inv.index)}</td></tr><tr><td>Property</td><td>{money(p.inv.property)}</td></tr>
        <tr><td>Start-ups</td><td>{money(p.inv.venture)}</td></tr><tr><td>Crypto</td><td>{money(p.inv.crypto)}</td></tr>
        {!s.post && c && <><tr><td>Contract</td><td>{money(p.contract.wage)}/wk · {p.contract.years} yr left</td></tr>
          <tr><td>Release clause</td><td>{money(p.contract.clause)}</td></tr>
          <tr><td>Market value</td><td>{money(valueOf(p))}</td></tr>
          <tr><td>Tax rate ({LEAGUES[c.l].country})</td><td>{Math.round(LEAGUES[c.l].tax * 100)}%</td></tr>
          <tr><td>Agent</td><td>{AGENTS[p.agent].name} · {Math.round(AGENTS[p.agent].cut * 100)}%</td></tr>
          <tr><td>Lifestyle</td><td>{LIFESTYLES[p.life].name}</td></tr></>}
        {p.sponsor > 0 && <tr><td>Sponsor deals</td><td>{money(p.sponsor)}/yr</td></tr>}
      </tbody></table>
      {p.chron && p.chron.length > 0 && <><label className="lab">Your biography</label>{[...p.chron].reverse().map((c, i) => <div key={i} className="chapter"><b>{c.year}/{String((c.year + 1) % 100).padStart(2, '0')} · age {c.age}</b><p>{c.text}</p></div>)}</>}
      <label className="lab">Timeline</label>
      <ol className="story">{[...p.log].reverse().map((l, i) => <li key={i} className={l.tag}><b>{l.year}</b><span>{l.text}</span></li>)}</ol>
    </div>
  );
}

interface LiveClub { id: string; name: string; abbr: string; color: string | null; p: number; w: number; d: number; l: number; gd: number; pts: number }
export function World({ snap, live, s }: { snap: E.Snapshot; live: boolean; s: G | null }) {
  const slugs = Object.keys(snap.leagues).filter((k) => LEAGUES[k]);
  const mine = s?.p.club ? s.clubs[s.p.club].l : slugs[0];
  const [slug, setSlug] = useState(slugs.includes(mine) ? mine : slugs[0]); const [mode, setMode] = useState<'real' | 'game'>(s ? 'game' : 'real');
  const rows = (snap.leagues[slug].clubs as unknown as LiveClub[]);
  const L = LEAGUES[slug];
  const gameRows = s ? [...(s.leagues[slug] || [])].sort((a, b) => s.clubs[b].r - s.clubs[a].r) : [];
  return (
    <div className="screen">
      <div className="kicker">World</div>
      {s && <div className="seg"><button className={mode === 'game' ? 'sel' : ''} onClick={() => setMode('game')}>Your world · {season(s.year)}</button><button className={mode === 'real' ? 'sel' : ''} onClick={() => setMode('real')}>Real table today</button></div>}
      <div className="pills">{slugs.map((k) => <button key={k} className={slug === k ? 'sel' : ''} onClick={() => setSlug(k)}><LeagueLogo slug={k} size={18} /> {LEAGUES[k].short}</button>)}</div>
      <h2 className="h withlogo"><LeagueLogo slug={slug} size={40} />{L.name}</h2>
      {mode === 'real' || !s ? (
        <>
          <p className="fine"><i className={'dot ' + (live ? 'on' : '')} /> Real standings, {live ? 'live' : 'saved'} {new Date(snap.fetchedAt).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}. Every new career starts from this table: clubs in form begin a little stronger.</p>
          <div className="fold"><table className="table"><thead><tr><th>#</th><th>Club</th><th>P</th><th>W</th><th>D</th><th>L</th><th>GD</th><th>Pts</th></tr></thead>
            <tbody>{rows.map((c, i) => <tr key={c.id}><td>{i + 1}</td><td>{c.name}</td><td>{c.p}</td><td>{c.w}</td><td>{c.d}</td><td>{c.l}</td><td>{c.gd > 0 ? '+' : ''}{c.gd}</td><td><b>{c.pts}</b></td></tr>)}</tbody></table></div>
        </>
      ) : (
        <>
          <p className="fine">Club strength in your career right now. Results move it every season; promotion and relegation are real.</p>
          <div className="fold"><table className="table"><thead><tr><th>#</th><th>Club</th><th>Strength</th><th>Wage level</th></tr></thead>
            <tbody>{gameRows.map((id, i) => <tr key={id} className={id === s.p.club ? 'me' : ''}><td>{i + 1}</td><td><span className="clubcell"><Badge club={s.clubs[id]} id={id} size={20} />{s.clubs[id].n}{s.cont.includes(id) ? ' ★' : ''}</span></td><td>{Math.round(s.clubs[id].r)}</td><td>{money(400 * Math.pow(1.17, 45 + s.clubs[id].r * 0.42 - 50) * L.money * (0.6 + s.clubs[id].r / 125))}/wk</td></tr>)}</tbody></table></div>
          <p className="fine">★ plays continental football this season. Wage level is what a typical first-team player earns there.</p>
        </>
      )}
    </div>
  );
}

export interface Entry { id: string; name: string; nat: string; pos: string; title: string; legacy: number; peak: number; apps: number; goals: number; trophies: number; worth: number; age: number; date: string }
export function Ranks({ hall }: { hall: Entry[] }) {
  const [tab, setTab] = useState<'global' | 'mine'>('global'); const [rows, setRows] = useState<Entry[] | null>(null); const [err, setErr] = useState('');
  useEffect(() => {
    let on = true;
    fetch('/api/leaderboard').then((r) => (r.ok ? r.json() : Promise.reject())).then((d) => on && setRows(d.entries || [])).catch(() => on && setErr('The global table is unreachable right now.'));
    return () => { on = false; };
  }, []);
  const list = tab === 'global' ? rows || [] : [...hall].sort((a, b) => b.legacy - a.legacy);
  return (
    <div className="screen">
      <div className="kicker">Hall of fame</div>
      <div className="seg"><button className={tab === 'global' ? 'sel' : ''} onClick={() => setTab('global')}>Global</button><button className={tab === 'mine' ? 'sel' : ''} onClick={() => setTab('mine')}>Your lives</button></div>
      {tab === 'global' && !rows && !err && <p className="fine">Loading…</p>}
      {tab === 'global' && err && <p className="fine">{err}</p>}
      {list.length === 0 && (tab === 'mine' || rows) && <p className="fine">{tab === 'mine' ? 'Finish a life to see it here.' : 'Nobody has posted a life yet. Be the first.'}</p>}
      <ol className="ranks">
        {list.map((e, i) => (
          <li key={e.id + i}>
            <b className="rk">{i + 1}</b>
            <div><b>{nation(e.nat).flag} {e.name} <small>{e.pos}</small></b><span>{e.title} · peak {e.peak} · {e.apps} games, {e.goals} goals · {e.trophies} trophies · died at {e.age}</span></div>
            <b className="sc">{e.legacy.toLocaleString('en-GB')}</b>
          </li>
        ))}
      </ol>
    </div>
  );
}
