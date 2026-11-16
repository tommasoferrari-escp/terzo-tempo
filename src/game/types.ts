import type { Attr, Pos } from './data';

export interface Club { n: string; a: string; c: string; l: string; r: number; b: number }
export interface Contract { wage: number; years: number; clause: number; role: string }
export interface Row { year: number; age: number; club: string; league: string; ovr: number; apps: number; goals: number; ast: number; cs: number; rating: number; pos: number; n: number; loan?: boolean; note?: string }
export interface Trophy { name: string; year: number; kind: 'league' | 'cup' | 'cont' | 'intl' | 'award' | 'minor' }
export interface LogItem { year: number; age: number; text: string; tag: string }
export interface Partner { name: string; bond: number; married: boolean; prenup: boolean; kind: string }

export interface Offer {
  id: number; club: string; kind: 'academy' | 'transfer' | 'free' | 'loan' | 'renew' | 'stay';
  wage: number; years: number; bonus: number; clause: number; fee: number; role: string; share: number;
  title: number; top: number; releg: number; cont: boolean; final?: boolean; nego?: number; note?: string;
}

export interface TableRow { id: string; p: number; w: number; d: number; l: number; gf: number; ga: number; pts: number }
export interface Money { gross: number; tax: number; agent: number; sponsor: number; bonus: number; living: number; invest: number; gamble: number; other: number; net: number }
export interface Report {
  year: number; club: string; league: string; table: TableRow[]; track: number[]; pos: number;
  apps: number; goals: number; ast: number; cs: number; rating: number; share: number;
  cup: string; cont: string; lines: string[]; honours: string[]; ovr0: number; ovr1: number; val0: number; val1: number;
  money: Money; odds: { title: number; top: number; releg: number }; intl?: string; moved?: string; story?: string;
}

export interface Delta { k: string; v: number; good: boolean }
export interface Result { title: string; text: string; deltas: Delta[]; tag: string }

export interface Player {
  name: string; nat: string; pos: Pos; foot: string; num: number; origin: string;
  age: number; attrs: Record<Attr, number>; pot: number; peak: number;
  fit: number; mor: number; pro: number; fame: number;
  cash: number; inv: { index: number; property: number; venture: number; crypto: number }; sponsor: number;
  life: number; focus: Attr | 'bal' | 'rest'; agent: number;
  club: string | null; loanFrom: string | null; contract: Contract;
  coach: number; squad: number; fans: number; family: number;
  partner: Partner | null; kids: number; exes: number;
  mate: string; rival: string; coachName: string;
  alcohol: number; gambling: number; drugs: number; pills: number; heat: number;
  flags: Record<string, number>;
  captain: boolean; inj: number; ban: number;
  caps: number; natGoals: number;
  trophies: Trophy[]; hist: Row[]; log: LogItem[];
  prison: number; scandals: number; lastRating: number; lastShare: number; em: number; born: number; chron: { year: number; age: number; text: string }[];
}

export interface Post { path: string; level: number; chapters: number; best: Record<string, number>; income: number; legacy: number }

export type Step = 'window' | 'plan' | 'event' | 'result' | 'season' | 'retire' | 'postPick' | 'post' | 'end';

export interface G {
  v: number; id: string; seed: number; year: number; step: Step; pace: number;
  p: Player; clubs: Record<string, Club>; leagues: Record<string, string[]>; cont: string[];
  offers: Offer[]; windowText: string; eventId: string | null; eventsLeft: number; queue: string[];
  result: Result | null; report: Report | null; after: string | null;
  post: Post | null; dead: string | null; live: boolean; liveAt: string; notes: string[];
  ending?: Ending;
}
export interface Ending { bio?: string; title: string; blurb: string; legacy: number; parts: { k: string; v: number }[]; worth: number; obit: string[] }
