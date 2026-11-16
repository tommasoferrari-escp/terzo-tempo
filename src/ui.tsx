import { useState } from 'react';
import type { ReactNode } from 'react';
import { LEAGUES } from './game/data';
import type { Club, Delta, G } from './game/types';

export function lum(c: string): number {
  if (!c.startsWith('#') || c.length < 7) return 0.3;
  const n = parseInt(c.slice(1, 7), 16);
  return (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}
const LEAGUE_LOGO: Record<string, [number, boolean]> = { 'eng.1': [23, true], 'eng.2': [24, true], 'esp.1': [15, true], 'esp.2': [107, false], 'ita.1': [12, true], 'ita.2': [99, false], 'ger.1': [10, true], 'ger.2': [97, false],
  'fra.1': [9, true], 'fra.2': [96, true], 'por.1': [14, true], 'ned.1': [11, true], 'bel.1': [6, true], 'sco.1': [45, true], 'tur.1': [18, true], 'arg.1': [1, true], 'bra.1': [85, true], 'usa.1': [19, true], 'ksa.1': [2488, true], 'mex.1': [22, true] };
/** Real club crest, with the coloured initials as a fallback. */
export function Badge({ club, id, size = 40 }: { club: Club | null | undefined; id?: string | null; size?: number }) {
  const [bad, setBad] = useState('');
  if (!club) return <span className="badge none" style={{ width: size, height: size, fontSize: size * 0.3 }}>FA</span>;
  const tid = id ? id.split(':')[1] : '';
  if (tid && bad !== tid) return <img className="crest" src={`https://a.espncdn.com/i/teamlogos/soccer/500/${tid}.png`} width={size} height={size} alt="" loading="lazy" onError={() => setBad(tid)} />;
  const light = lum(club.c) > 0.62;
  return (
    <span className="badge" style={{ width: size, height: size, background: club.c, color: light ? '#17130f' : '#fff', fontSize: size * (club.a.length > 3 ? 0.24 : 0.3) }}>
      {club.a.slice(0, 4)}
    </span>
  );
}
/** Real league logo; falls back to the country flag. */
export function LeagueLogo({ slug, size = 18 }: { slug: string; size?: number }) {
  const [bad, setBad] = useState(false); const l = LEAGUE_LOGO[slug];
  if (!l || bad) return <span>{LEAGUES[slug]?.flag}</span>;
  return <img className="llogo" src={`https://a.espncdn.com/i/leaguelogos/soccer/${l[1] ? '500-dark' : '500'}/${l[0]}.png`} width={size} height={size} alt="" loading="lazy" onError={() => setBad(true)} />;
}
export function Meter({ label, v, bad, max = 100 }: { label: string; v: number; bad?: boolean; max?: number }) {
  const pct = Math.max(0, Math.min(100, (v / max) * 100));
  const tone = bad ? (v >= 60 ? 'red' : v >= 30 ? 'amber' : 'dim') : v < 35 ? 'red' : v < 55 ? 'amber' : 'lime';
  return (
    <div className="meter">
      <div className="meter-top"><span>{label}</span><b>{Math.round(v)}</b></div>
      <div className="meter-bar"><i className={tone} style={{ width: pct + '%' }} /></div>
    </div>
  );
}
export function Chips({ deltas }: { deltas: Delta[] }) {
  if (!deltas.length) return null;
  return (
    <div className="chips">
      {deltas.map((d, i) => (
        <span key={i} className={'chip ' + (d.good ? 'good' : 'bad')} style={{ animationDelay: 120 + i * 70 + 'ms' }}>
          {d.k}{d.v ? ` ${d.v > 0 ? '+' : ''}${d.v}` : ''}
        </span>
      ))}
    </div>
  );
}
export function Btn({ children, onClick, kind = 'primary', disabled }: { children: ReactNode; onClick: () => void; kind?: 'primary' | 'ghost' | 'paper' | 'danger'; disabled?: boolean }) {
  return (
    <button className={'btn ' + kind} disabled={disabled} onClick={() => { try { navigator.vibrate?.(8); } catch { /* no haptics */ } onClick(); }}>
      {children}
    </button>
  );
}
export const leagueLabel = (s: G, clubId: string) => { const L = LEAGUES[s.clubs[clubId].l]; return `${L.flag} ${L.name}`; };
export const season = (y: number) => `${y}/${String((y + 1) % 100).padStart(2, '0')}`;

const ICONS: Record<string, string> = {
  play: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4 3.5 2.5-1.3 4h-4.4l-1.3-4L12 7Z',
  career: 'M4 19V5m0 14h16M8 16v-5m4 5V8m4 8v-3',
  life: 'M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z',
  world: 'M4 6h16M4 12h16M4 18h16M8 6v12',
  ranks: 'M7 4h10v5a5 5 0 0 1-10 0V4Zm5 10v4m-4 2h8M7 6H4v1a3 3 0 0 0 3 3m10-4h3v1a3 3 0 0 1-3 3',
  whistle: 'M3 10h10a5 5 0 1 1-4.6 7H7l-4-4v-3Zm10 0V6h4', mic: 'M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Zm-6 8a6 6 0 0 0 12 0m-6 6v4',
  phone: 'M8 3h8v18H8V3Zm3 15h2', building: 'M5 21V5l7-2v18m0-12h7v12M8 8h1m-1 4h1m-1 4h1m6-4h1m-1 4h1',
  chart: 'M4 19h16M6 15l4-5 3 3 5-7', flag: 'M5 21V4m0 0h12l-2 4 2 4H5', video: 'M4 7h11v10H4V7Zm11 3 5-3v10l-5-3',
  dice: 'M5 5h14v14H5V5Zm4 4h.01M15 9h.01M12 12h.01M9 15h.01M15 15h.01', mask: 'M4 8c5-3 11-3 16 0-1 7-4 10-8 10S5 15 4 8Zm4 3h2m4 0h2',
  home: 'M4 11 12 4l8 7v9h-5v-6H9v6H4v-9Z', wrench: 'M14 6a4 4 0 0 0 5 5l-9 9-3-3 9-9-2-2Z',
};
export function Icon({ name, size = 22 }: { name: string; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={ICONS[name] || ICONS.play} />
    </svg>
  );
}
