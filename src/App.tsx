import { useCallback, useEffect, useRef, useState } from 'react';
import bundled from './data/snapshot.json';
import { LEAGUES, nation } from './game/data';
import { money, netWorth, ovrOf, valueOf } from './game/core';
import * as E from './game/engine';
import { setPeople } from './game/people';
import type { G } from './game/types';
import { Career, Life, Ranks, World } from './panels';
import type { Entry } from './panels';
import { Create, End, EventCard, Plan, PostHub, PostPick, ResultCard, Season, Start, Window } from './screens';
import { Badge, Icon, Meter, season } from './ui';

const SAVE = 'tt.save.v2'; const HALL = 'tt.hall.v1';
const load = <T,>(k: string, d: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : d; } catch { return d; } };
const store = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* storage full or blocked */ } };

function entryOf(s: G): Entry {
  const T = E.careerTotals(s); const e = s.ending!;
  return { id: s.id, name: s.p.name, nat: s.p.nat, pos: s.p.pos, title: e.title, legacy: e.legacy, peak: s.p.peak, apps: T.apps, goals: T.goals, trophies: s.p.trophies.filter((t) => t.kind !== 'award' && t.kind !== 'minor').length, worth: e.worth, age: s.p.age, date: new Date().toISOString().slice(0, 10) };
}

export default function App() {
  const [g, setG] = useState<G | null>(() => { const s = load<G | null>(SAVE, null); return s && s.v === 2 ? s : null; });
  const [view, setView] = useState<'start' | 'create' | 'game'>('start');
  const [tab, setTab] = useState('play');
  const [snap, setSnap] = useState<E.Snapshot>(bundled as unknown as E.Snapshot); const [live, setLive] = useState(false);
  const [hall, setHall] = useState<Entry[]>(() => load<Entry[]>(HALL, []));
  const [submitted, setSubmitted] = useState('');
  const [, setPeopleOn] = useState(false);
  useEffect(() => { import('./data/people.json').then((m) => { setPeople(m.default as never); setPeopleOn(true); }).catch(() => { /* fictional names stay */ }); }, []);

  useEffect(() => {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 7000);
    fetch('/api/live', { signal: ctl.signal }).then((r) => (r.ok ? r.json() : Promise.reject()))
      .then((d: E.Snapshot) => { if (d && d.leagues && Object.keys(d.leagues).length >= 10) { setSnap(d); setLive(true); } })
      .catch(() => { /* bundled snapshot stays */ }).finally(() => clearTimeout(t));
    return () => { ctl.abort(); clearTimeout(t); };
  }, []);

  const act = useCallback((fn: (s: G) => void) => {
    setG((cur) => {
      if (!cur) return cur;
      const next = structuredClone(cur);
      fn(next);
      store(SAVE, next);
      return next;
    });
    setTab('play');
    window.scrollTo({ top: 0 });
  }, []);

  // record a finished life once
  useEffect(() => {
    if (g?.step === 'end' && g.ending && !hall.some((h) => h.id === g.id)) { const next = [entryOf(g), ...hall].slice(0, 50); setHall(next); store(HALL, next); }
  }, [g, hall]);

  // AI biographer: one chapter per season and a long-form life at the end. Facts come from the game; the model only writes.
  const asked = useRef(new Set<string>());
  useEffect(() => {
    if (!g) return;
    const season = g.step === 'season' && g.report && g.report.story === undefined; const life = g.step === 'end' && g.ending && g.ending.bio === undefined;
    if (!season && !life) return;
    const key = `${g.id}:${season ? g.report!.year : 'life'}`;
    if (asked.current.has(key)) return;
    asked.current.add(key);
    const year = season ? g.report!.year : 0; const age = g.p.age;
    fetch('/api/story', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(season ? E.seasonFacts(g) : E.lifeFacts(g)) })
      .then((r) => (r.ok ? r.json() : Promise.reject())).then((d: { text?: string }) => {
        if (!d.text) return;
        setG((cur) => {
          if (!cur || cur.id !== g.id) return cur;
          const next = structuredClone(cur);
          if (season) { (next.p.chron ||= []).push({ year, age, text: d.text! }); if (next.report && next.report.year === year) next.report.story = d.text; }
          else if (next.ending) next.ending.bio = d.text;
          store(SAVE, next);
          return next;
        });
      }).catch(() => {
        // no writer reachable: keep a plain chronicle instead
        setG((cur) => {
          if (!cur || cur.id !== g.id) return cur;
          const next = structuredClone(cur);
          if (season && next.report && next.report.year === year) { next.report.story = ''; (next.p.chron ||= []).push({ year, age, text: E.seasonProse(next) }); }
          else if (!season && next.ending) next.ending.bio = '';
          store(SAVE, next);
          return next;
        });
      });
  }, [g]);

  const start = (o: E.NewOpts) => { const s = E.newGame(o, snap, live); store(SAVE, s); setG(s); setSubmitted(''); setTab('play'); setView('game'); window.scrollTo({ top: 0 }); };
  const submit = async () => {
    if (!g?.ending) return;
    setSubmitted('Posting…');
    try {
      const r = await fetch('/api/leaderboard', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(entryOf(g)) });
      const d = await r.json();
      setSubmitted(r.ok ? `Posted · global rank ${d.rank}` : 'Could not post. Try again later');
      if (!r.ok) setTimeout(() => setSubmitted(''), 2500);
    } catch { setSubmitted(''); }
  };

  if (view === 'start' || !g) {
    if (view === 'create') return <div className="app"><Create onStart={start} onBack={() => setView('start')} /></div>;
    return (
      <div className="app">
        {tab === 'ranks' ? <><Ranks hall={hall} /><div className="pad"><button className="link" onClick={() => setTab('play')}>← Back</button></div></>
          : tab === 'world' ? <><World snap={snap} live={live} s={null} /><div className="pad"><button className="link" onClick={() => setTab('play')}>← Back</button></div></>
          : <>
            <Start hasSave={!!g && g.step !== 'end'} live={live} liveAt={snap.fetchedAt} onContinue={() => setView('game')} onNew={() => setView('create')} />
            <div className="start-links"><button className="link" onClick={() => setTab('ranks')}>Hall of fame</button><button className="link" onClick={() => setTab('world')}>Real tables today</button></div>
          </>}
      </div>
    );
  }
  if (view === 'create') return <div className="app"><Create onStart={start} onBack={() => setView('game')} /></div>;

  const p = g.p; const c = p.club ? g.clubs[p.club] : null; const o = ovrOf(p); const nat = nation(p.nat);
  const sub = g.post ? `Age ${p.age} · Retired · ${g.year}` : `Age ${p.age} · ${p.pos} · ${c ? c.n : 'Free agent'}`;
  return (
    <div className="app game">
      <header className="hud">
        <div className="hud-row">
          <Badge club={g.post ? null : c} id={p.club} size={46} />
          <div className="hud-id">
            <b>{nat.flag} {p.name} <small>#{p.num}</small></b>
            <span>{sub}</span>
          </div>
          <div className="ovr"><b>{o}</b><span>OVR</span></div>
        </div>
        <div className="hud-meters">
          <Meter label="Fitness" v={p.fit} /><Meter label="Morale" v={p.mor} /><Meter label="Discipline" v={p.pro} /><Meter label="Fame" v={p.fame} />
        </div>
        <div className="hud-money">
          <span><em>Bank</em>{money(p.cash)}</span>
          {g.post ? <span><em>Net worth</em>{money(netWorth(p))}</span> : <span><em>Wage</em>{money(p.contract.wage)}/wk</span>}
          {g.post ? <span><em>Year</em>{g.year}</span> : <span><em>Value</em>{money(valueOf(p))}</span>}
          {!g.post && <span>{season(g.year)}</span>}
        </div>
      </header>
      <main>
        {tab === 'play' && (
          g.step === 'window' ? <Window s={g} act={act} />
          : g.step === 'plan' ? <Plan s={g} act={act} />
          : g.step === 'event' ? <EventCard s={g} act={act} />
          : g.step === 'result' ? <ResultCard s={g} act={act} />
          : g.step === 'season' ? <Season s={g} act={act} />
          : g.step === 'postPick' ? <PostPick s={g} act={act} />
          : g.step === 'post' ? <PostHub s={g} act={act} />
          : g.step === 'end' ? <End s={g} onNew={() => setView('create')} onSubmit={submit} submitted={submitted} />
          : null)}
        {tab === 'career' && <Career s={g} />}
        {tab === 'life' && <Life s={g} />}
        {tab === 'world' && <World snap={snap} live={live} s={g} />}
        {tab === 'ranks' && <Ranks hall={hall} />}
        {tab === 'play' && <div className="pad"><button className="link" onClick={() => { setView('start'); }}>Main menu</button></div>}
      </main>
      <nav className="tabs">
        {[['play', 'Play'], ['career', 'Career'], ['life', 'Life'], ['world', 'World'], ['ranks', 'Ranks']].map(([k, l]) => (
          <button key={k} className={tab === k ? 'sel' : ''} onClick={() => { setTab(k); window.scrollTo({ top: 0 }); }}><Icon name={k} /><span>{l}</span></button>
        ))}
      </nav>
    </div>
  );
}
