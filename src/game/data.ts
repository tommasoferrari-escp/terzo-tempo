// Static world data: league metadata, club reputations, nations, name pools.

export interface LeagueMeta {
  name: string; short: string; country: string; flag: string; tier: 1 | 2;
  base: number;      // reputation of an average club (0-100)
  money: number;     // wage multiplier
  tax: number;       // income tax on wages
  pair?: string;     // promotion/relegation partner league
  swap?: number;     // clubs promoted/relegated
  conf: 'UEFA' | 'CONMEBOL' | 'CONCACAF' | 'AFC';
  slots: number;     // continental places
  city: string;      // flavour: where nights out happen
}

export const LEAGUES: Record<string, LeagueMeta> = {
  'eng.1': { name: 'Premier League', short: 'PL', country: 'ENG', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', tier: 1, base: 72, money: 1.5, tax: 0.45, pair: 'eng.2', swap: 3, conf: 'UEFA', slots: 4, city: 'London' },
  'eng.2': { name: 'Championship', short: 'EFL', country: 'ENG', flag: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', tier: 2, base: 48, money: 1.1, tax: 0.45, pair: 'eng.1', swap: 3, conf: 'UEFA', slots: 0, city: 'Manchester' },
  'esp.1': { name: 'LALIGA', short: 'LL', country: 'ESP', flag: '🇪🇸', tier: 1, base: 66, money: 1.1, tax: 0.47, pair: 'esp.2', swap: 3, conf: 'UEFA', slots: 4, city: 'Madrid' },
  'esp.2': { name: 'LALIGA 2', short: 'LL2', country: 'ESP', flag: '🇪🇸', tier: 2, base: 40, money: 0.8, tax: 0.47, pair: 'esp.1', swap: 3, conf: 'UEFA', slots: 0, city: 'Marbella' },
  'ita.1': { name: 'Serie A', short: 'SA', country: 'ITA', flag: '🇮🇹', tier: 1, base: 65, money: 1.05, tax: 0.43, pair: 'ita.2', swap: 3, conf: 'UEFA', slots: 4, city: 'Milan' },
  'ita.2': { name: 'Serie B', short: 'SB', country: 'ITA', flag: '🇮🇹', tier: 2, base: 40, money: 0.75, tax: 0.43, pair: 'ita.1', swap: 3, conf: 'UEFA', slots: 0, city: 'Rimini' },
  'ger.1': { name: 'Bundesliga', short: 'BL', country: 'GER', flag: '🇩🇪', tier: 1, base: 65, money: 1.1, tax: 0.45, pair: 'ger.2', swap: 2, conf: 'UEFA', slots: 4, city: 'Berlin' },
  'ger.2': { name: '2. Bundesliga', short: 'BL2', country: 'GER', flag: '🇩🇪', tier: 2, base: 42, money: 0.8, tax: 0.45, pair: 'ger.1', swap: 2, conf: 'UEFA', slots: 0, city: 'Hamburg' },
  'fra.1': { name: 'Ligue 1', short: 'L1', country: 'FRA', flag: '🇫🇷', tier: 1, base: 60, money: 1.0, tax: 0.45, pair: 'fra.2', swap: 2, conf: 'UEFA', slots: 3, city: 'Paris' },
  'fra.2': { name: 'Ligue 2', short: 'L2', country: 'FRA', flag: '🇫🇷', tier: 2, base: 36, money: 0.7, tax: 0.45, pair: 'fra.1', swap: 2, conf: 'UEFA', slots: 0, city: 'Marseille' },
  'por.1': { name: 'Primeira Liga', short: 'POR', country: 'POR', flag: '🇵🇹', tier: 1, base: 50, money: 0.8, tax: 0.40, conf: 'UEFA', slots: 2, city: 'Lisbon' },
  'ned.1': { name: 'Eredivisie', short: 'NED', country: 'NED', flag: '🇳🇱', tier: 1, base: 50, money: 0.8, tax: 0.42, conf: 'UEFA', slots: 2, city: 'Amsterdam' },
  'bel.1': { name: 'Belgian Pro League', short: 'BEL', country: 'BEL', flag: '🇧🇪', tier: 1, base: 45, money: 0.75, tax: 0.45, conf: 'UEFA', slots: 1, city: 'Antwerp' },
  'sco.1': { name: 'Scottish Premiership', short: 'SCO', country: 'SCO', flag: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', tier: 1, base: 38, money: 0.7, tax: 0.45, conf: 'UEFA', slots: 1, city: 'Glasgow' },
  'tur.1': { name: 'Süper Lig', short: 'TUR', country: 'TUR', flag: '🇹🇷', tier: 1, base: 48, money: 1.0, tax: 0.20, conf: 'UEFA', slots: 1, city: 'Istanbul' },
  'arg.1': { name: 'Liga Profesional', short: 'ARG', country: 'ARG', flag: '🇦🇷', tier: 1, base: 46, money: 0.45, tax: 0.35, conf: 'CONMEBOL', slots: 6, city: 'Buenos Aires' },
  'bra.1': { name: 'Brasileirão', short: 'BRA', country: 'BRA', flag: '🇧🇷', tier: 1, base: 54, money: 0.75, tax: 0.275, conf: 'CONMEBOL', slots: 6, city: 'Rio' },
  'usa.1': { name: 'MLS', short: 'MLS', country: 'USA', flag: '🇺🇸', tier: 1, base: 46, money: 1.0, tax: 0.37, conf: 'CONCACAF', slots: 4, city: 'Miami' },
  'ksa.1': { name: 'Saudi Pro League', short: 'KSA', country: 'KSA', flag: '🇸🇦', tier: 1, base: 50, money: 2.6, tax: 0.0, conf: 'AFC', slots: 3, city: 'Riyadh' },
  'mex.1': { name: 'Liga MX', short: 'MEX', country: 'MEX', flag: '🇲🇽', tier: 1, base: 46, money: 0.8, tax: 0.35, conf: 'CONCACAF', slots: 4, city: 'Mexico City' },
};

export const CONT_CUP: Record<string, string> = {
  UEFA: 'Champions League', CONMEBOL: 'Copa Libertadores', CONCACAF: 'CONCACAF Champions Cup', AFC: 'AFC Champions League',
};
export const DOM_CUP: Record<string, string> = {
  ENG: 'FA Cup', ESP: 'Copa del Rey', ITA: 'Coppa Italia', GER: 'DFB-Pokal', FRA: 'Coupe de France', POR: 'Taça de Portugal',
  NED: 'KNVB Cup', BEL: 'Belgian Cup', SCO: 'Scottish Cup', TUR: 'Turkish Cup', ARG: 'Copa Argentina', BRA: 'Copa do Brasil',
  USA: 'U.S. Open Cup', KSA: "King's Cup", MEX: 'Leagues Cup',
};

// Reputation overrides by club name (as the live feed spells it). Everything else derives from its league.
export const REP: Record<string, number> = {
  'Real Madrid': 97, Barcelona: 94, 'Manchester City': 93, 'Bayern Munich': 94, Liverpool: 92, 'Paris Saint-Germain': 93, Arsenal: 92,
  Internazionale: 89, Chelsea: 87, 'Atlético Madrid': 86, 'Manchester United': 85, Juventus: 85, 'AC Milan': 84, Napoli: 84,
  'Borussia Dortmund': 84, 'Bayer Leverkusen': 83, 'Tottenham Hotspur': 82, 'Newcastle United': 81, 'Aston Villa': 80, 'RB Leipzig': 80,
  'AS Roma': 79, Atalanta: 79, Lazio: 76, Benfica: 78, 'Sporting CP': 78, 'FC Porto': 77, 'PSV Eindhoven': 75, 'Ajax Amsterdam': 73,
  'Feyenoord Rotterdam': 73, Marseille: 77, 'AS Monaco': 76, Lyon: 74, Lille: 74, Nice: 70, Lens: 69, 'Stade Rennais': 69, Strasbourg: 68,
  'Athletic Club': 77, Villarreal: 77, 'Real Sociedad': 75, 'Real Betis': 75, Sevilla: 73, Valencia: 70, 'Celta Vigo': 69, Girona: 62, Mallorca: 58,
  'Brighton & Hove Albion': 76, 'Nottingham Forest': 74, 'Crystal Palace': 74, 'AFC Bournemouth': 73, Fulham: 72, Brentford: 72, Everton: 72,
  'West Ham United': 68, 'Leeds United': 68, Sunderland: 67, 'Wolverhampton Wanderers': 64, Southampton: 60, Burnley: 58, 'Sheffield United': 57,
  Fiorentina: 74, Bologna: 74, Como: 70, Torino: 68, Genoa: 64, Udinese: 64, Sampdoria: 50, Palermo: 54,
  'Eintracht Frankfurt': 76, 'VfB Stuttgart': 76, 'SC Freiburg': 72, 'Borussia Mönchengladbach': 67, 'Werder Bremen': 67, 'TSG Hoffenheim': 68,
  Mainz: 68, 'VfL Wolfsburg': 62, 'Hamburg SV': 64, 'Schalke 04': 62, 'FC Cologne': 62, 'Hertha Berlin': 52,
  Galatasaray: 76, Fenerbahce: 75, Besiktas: 70, Trabzonspor: 64, Celtic: 68, Rangers: 65, 'Club Brugge': 68, 'Union St.-Gilloise': 66,
  Anderlecht: 61, 'Racing Genk': 61, Braga: 68, 'Vitória de Guimaraes': 57, 'AZ Alkmaar': 64, 'FC Twente': 62, 'FC Utrecht': 60,
  Flamengo: 75, Palmeiras: 75, Botafogo: 66, Cruzeiro: 65, 'São Paulo': 65, Corinthians: 65, Fluminense: 64, 'Atlético-MG': 64, Grêmio: 62,
  Internacional: 62, Bahia: 61, Santos: 59, 'River Plate': 68, 'Boca Juniors': 67, 'Racing Club': 60, 'Estudiantes de La Plata': 58,
  Independiente: 57, 'Vélez Sarsfield': 56, 'San Lorenzo': 54, 'Rosario Central': 55,
  'Al Hilal': 75, 'Al Nassr': 71, 'Al Ittihad': 71, 'Al Ahli': 71, 'Al Qadsiah': 60, 'Neom SC': 58,
  'Inter Miami CF': 62, LAFC: 60, 'LA Galaxy': 55, 'Seattle Sounders FC': 54, 'Columbus Crew': 54, 'FC Cincinnati': 54,
  América: 62, Monterrey: 62, 'Tigres UANL': 61, 'Cruz Azul': 60, Guadalajara: 58, Toluca: 58,
  'Saint-Étienne': 55, Nantes: 54, Montpellier: 50, 'Stade de Reims': 52, Metz: 48,
};

export interface Nation { code: string; name: string; flag: string; str: number; conf: string; home: string[]; pool: string }
const N = (code: string, name: string, flag: string, str: number, conf: string, home: string[], pool: string): Nation => ({ code, name, flag, str, conf, home, pool });
const EUR_MINOR = ['bel.1', 'ned.1', 'ita.2', 'ger.2'];
export const NATIONS: Nation[] = [
  N('ARG', 'Argentina', '🇦🇷', 90, 'CONMEBOL', ['arg.1'], 'es'), N('BRA', 'Brazil', '🇧🇷', 89, 'CONMEBOL', ['bra.1'], 'pt'),
  N('URU', 'Uruguay', '🇺🇾', 80, 'CONMEBOL', ['arg.1'], 'es'), N('COL', 'Colombia', '🇨🇴', 79, 'CONMEBOL', ['arg.1', 'mex.1'], 'es'),
  N('ECU', 'Ecuador', '🇪🇨', 75, 'CONMEBOL', ['arg.1', 'bra.1'], 'es'), N('CHI', 'Chile', '🇨🇱', 69, 'CONMEBOL', ['arg.1'], 'es'),
  N('PAR', 'Paraguay', '🇵🇾', 70, 'CONMEBOL', ['arg.1'], 'es'), N('PER', 'Peru', '🇵🇪', 65, 'CONMEBOL', ['arg.1'], 'es'),
  N('VEN', 'Venezuela', '🇻🇪', 65, 'CONMEBOL', ['arg.1', 'usa.1'], 'es'), N('BOL', 'Bolivia', '🇧🇴', 58, 'CONMEBOL', ['arg.1'], 'es'),
  N('ESP', 'Spain', '🇪🇸', 92, 'UEFA', ['esp.1', 'esp.2'], 'es'), N('FRA', 'France', '🇫🇷', 91, 'UEFA', ['fra.1', 'fra.2'], 'fr'),
  N('ENG', 'England', '🏴󠁧󠁢󠁥󠁮󠁧󠁿', 90, 'UEFA', ['eng.1', 'eng.2'], 'en'), N('POR', 'Portugal', '🇵🇹', 88, 'UEFA', ['por.1'], 'pt'),
  N('GER', 'Germany', '🇩🇪', 87, 'UEFA', ['ger.1', 'ger.2'], 'de'), N('NED', 'Netherlands', '🇳🇱', 86, 'UEFA', ['ned.1'], 'nl'),
  N('ITA', 'Italy', '🇮🇹', 85, 'UEFA', ['ita.1', 'ita.2'], 'it'), N('BEL', 'Belgium', '🇧🇪', 82, 'UEFA', ['bel.1'], 'nl'),
  N('CRO', 'Croatia', '🇭🇷', 81, 'UEFA', EUR_MINOR, 'sl'), N('NOR', 'Norway', '🇳🇴', 79, 'UEFA', EUR_MINOR, 'sc'),
  N('SUI', 'Switzerland', '🇨🇭', 78, 'UEFA', ['ger.2', 'fra.2'], 'de'), N('DEN', 'Denmark', '🇩🇰', 78, 'UEFA', EUR_MINOR, 'sc'),
  N('TUR', 'Türkiye', '🇹🇷', 78, 'UEFA', ['tur.1'], 'tr'), N('AUT', 'Austria', '🇦🇹', 76, 'UEFA', ['ger.2'], 'de'),
  N('SWE', 'Sweden', '🇸🇪', 74, 'UEFA', EUR_MINOR, 'sc'), N('UKR', 'Ukraine', '🇺🇦', 74, 'UEFA', EUR_MINOR, 'sl'),
  N('POL', 'Poland', '🇵🇱', 73, 'UEFA', ['ger.2', 'ita.2'], 'sl'), N('SRB', 'Serbia', '🇷🇸', 73, 'UEFA', EUR_MINOR, 'sl'),
  N('CZE', 'Czechia', '🇨🇿', 73, 'UEFA', ['ger.2'], 'sl'), N('SCO', 'Scotland', '🏴󠁧󠁢󠁳󠁣󠁴󠁿', 72, 'UEFA', ['sco.1'], 'en'),
  N('GRE', 'Greece', '🇬🇷', 72, 'UEFA', ['ita.2', 'tur.1'], 'sl'), N('WAL', 'Wales', '🏴󠁧󠁢󠁷󠁬󠁳󠁿', 70, 'UEFA', ['eng.2'], 'en'),
  N('IRL', 'Ireland', '🇮🇪', 68, 'UEFA', ['eng.2', 'sco.1'], 'en'), N('RUS', 'Russia', '🇷🇺', 70, 'UEFA', ['tur.1'], 'sl'),
  N('USA', 'United States', '🇺🇸', 77, 'CONCACAF', ['usa.1'], 'en'), N('MEX', 'Mexico', '🇲🇽', 76, 'CONCACAF', ['mex.1'], 'es'),
  N('CAN', 'Canada', '🇨🇦', 74, 'CONCACAF', ['usa.1'], 'en'),
  N('MAR', 'Morocco', '🇲🇦', 82, 'CAF', ['fra.2', 'bel.1'], 'ar'), N('SEN', 'Senegal', '🇸🇳', 79, 'CAF', ['fra.2', 'bel.1'], 'af'),
  N('NGA', 'Nigeria', '🇳🇬', 76, 'CAF', ['bel.1', 'eng.2'], 'af'), N('CIV', 'Ivory Coast', '🇨🇮', 76, 'CAF', ['fra.2', 'bel.1'], 'af'),
  N('EGY', 'Egypt', '🇪🇬', 75, 'CAF', ['ksa.1', 'tur.1'], 'ar'), N('ALG', 'Algeria', '🇩🇿', 75, 'CAF', ['fra.2'], 'ar'),
  N('GHA', 'Ghana', '🇬🇭', 72, 'CAF', ['bel.1', 'eng.2'], 'af'), N('CMR', 'Cameroon', '🇨🇲', 72, 'CAF', ['fra.2'], 'af'),
  N('JPN', 'Japan', '🇯🇵', 80, 'AFC', ['bel.1', 'ned.1'], 'jp'), N('KOR', 'South Korea', '🇰🇷', 77, 'AFC', ['bel.1', 'ger.2'], 'kr'),
  N('IRN', 'Iran', '🇮🇷', 72, 'AFC', ['tur.1', 'ksa.1'], 'ar'), N('AUS', 'Australia', '🇦🇺', 70, 'AFC', ['sco.1', 'eng.2'], 'en'),
  N('KSA', 'Saudi Arabia', '🇸🇦', 64, 'AFC', ['ksa.1'], 'ar'),
];
export const nation = (code: string) => NATIONS.find((n) => n.code === code) || NATIONS[0];
export const CONT_TOURNEY: Record<string, string> = { UEFA: 'European Championship', CONMEBOL: 'Copa América', CONCACAF: 'Gold Cup', CAF: 'Africa Cup of Nations', AFC: 'Asian Cup' };

// Fictional people only. Any resemblance to a real person is a coincidence.
export const NAMES: Record<string, { m: string[]; f: string[]; l: string[] }> = {
  it: { m: ['Luca', 'Matteo', 'Davide', 'Simone', 'Alessio', 'Riccardo', 'Nico', 'Tommy'], f: ['Giulia', 'Chiara', 'Martina', 'Sara', 'Elena', 'Bianca'], l: ['Bellandi', 'Carraro', 'Ferrante', 'Moretto', 'Sartori', 'Valeri', 'Zanetta', 'Lodi', 'Pavan', 'Ruggeri'] },
  es: { m: ['Iker', 'Mateo', 'Thiago', 'Joaquín', 'Nico', 'Álvaro', 'Dani', 'Facu'], f: ['Lucía', 'Valentina', 'Carla', 'Sofía', 'Camila', 'Noa'], l: ['Aranda', 'Benítez', 'Cuesta', 'Fontán', 'Ledesma', 'Maidana', 'Olmedo', 'Quiroga', 'Salcedo', 'Vera'] },
  pt: { m: ['Rafa', 'Tiago', 'Caio', 'Duarte', 'Wesley', 'Gui', 'Léo', 'Vitinho'], f: ['Beatriz', 'Larissa', 'Inês', 'Júlia', 'Marina', 'Yasmin'], l: ['Barreto', 'Caldeira', 'Faria', 'Lacerda', 'Moura', 'Pacheco', 'Sampaio', 'Teles', 'Viana', 'Xavier'] },
  en: { m: ['Jack', 'Callum', 'Reece', 'Tyler', 'Ollie', 'Kai', 'Jordan', 'Deano'], f: ['Chloe', 'Megan', 'Ellie', 'Jade', 'Sophie', 'Maya'], l: ['Ashcroft', 'Bramley', 'Corrigan', 'Dunmore', 'Holloway', 'Marlow', 'Penhale', 'Radcliffe', 'Stanway', 'Whitlock'] },
  de: { m: ['Jonas', 'Lukas', 'Felix', 'Nils', 'Timo', 'Leon', 'Basti', 'Kevin'], f: ['Lena', 'Hannah', 'Mia', 'Jana', 'Lea', 'Nele'], l: ['Albrecht', 'Brandner', 'Eckert', 'Hartwig', 'Kessler', 'Lorenz', 'Neuhaus', 'Reuter', 'Stadler', 'Wendt'] },
  fr: { m: ['Enzo', 'Mathis', 'Yanis', 'Hugo', 'Kylian', 'Théo', 'Momo', 'Rayan'], f: ['Léa', 'Manon', 'Inès', 'Camille', 'Jade', 'Louna'], l: ['Aubert', 'Bastien', 'Cordier', 'Delmas', 'Faure', 'Gilbert', 'Lacombe', 'Marchal', 'Perrot', 'Vasseur'] },
  nl: { m: ['Daan', 'Sem', 'Bram', 'Jesse', 'Ruben', 'Thijs', 'Milan', 'Stijn'], f: ['Emma', 'Sanne', 'Lotte', 'Fleur', 'Noor', 'Eva'], l: ['Bakkers', 'Dekkerman', 'Hoekstra', 'Kuipers', 'Meijerink', 'Postma', 'Schouten', 'Veenstra', 'Wouters', 'Zijlmans'] },
  sc: { m: ['Erik', 'Magnus', 'Sander', 'Oskar', 'Emil', 'Viktor', 'Jens', 'Mads'], f: ['Ingrid', 'Freja', 'Astrid', 'Maja', 'Linnea', 'Saga'], l: ['Aasen', 'Bergstrand', 'Dahlin', 'Egeland', 'Holmqvist', 'Lindahl', 'Nygaard', 'Sandvik', 'Thorsen', 'Wiklund'] },
  sl: { m: ['Luka', 'Marko', 'Nikola', 'Filip', 'Dario', 'Stefan', 'Ante', 'Jakub'], f: ['Ana', 'Mila', 'Petra', 'Ivana', 'Lana', 'Nika'], l: ['Babić', 'Dragović', 'Horvatić', 'Jurčević', 'Kowalik', 'Marković', 'Novaković', 'Petrenko', 'Stanić', 'Zoric'] },
  tr: { m: ['Emre', 'Burak', 'Kerem', 'Arda', 'Mert', 'Yusuf', 'Ozan', 'Can'], f: ['Elif', 'Zeynep', 'Defne', 'Selin', 'Ece', 'Derya'], l: ['Akın', 'Bayrak', 'Çetin', 'Doğan', 'Erdem', 'Karaca', 'Özbek', 'Sezer', 'Tekin', 'Yavuz'] },
  ar: { m: ['Youssef', 'Karim', 'Amine', 'Omar', 'Samir', 'Bilal', 'Hamza', 'Tariq'], f: ['Leila', 'Nour', 'Salma', 'Yasmine', 'Amira', 'Dina'], l: ['Amrani', 'Belkacem', 'Chaoui', 'Haddadi', 'Idrissi', 'Mansouri', 'Najjar', 'Rahmani', 'Saidi', 'Ziani'] },
  af: { m: ['Kwame', 'Ibrahima', 'Chidi', 'Moussa', 'Sékou', 'Emeka', 'Kofi', 'Pape'], f: ['Aminata', 'Adaeze', 'Fatou', 'Abena', 'Mariam', 'Ngozi'], l: ['Adeyemi', 'Bamba', 'Diakité', 'Essien', 'Koné', 'Mensah', 'Ndiaye', 'Okafor', 'Sarr', 'Touré'] },
  jp: { m: ['Haruto', 'Sota', 'Ren', 'Kaito', 'Yuto', 'Riku', 'Daichi', 'Shun'], f: ['Yui', 'Hina', 'Aoi', 'Sakura', 'Mio', 'Rin'], l: ['Aoyama', 'Fujimori', 'Hayasaka', 'Ishikura', 'Kurosawa', 'Matsuda', 'Nagase', 'Onodera', 'Shimizu', 'Tachibana'] },
  kr: { m: ['Min-jun', 'Ji-ho', 'Seo-jun', 'Do-yun', 'Tae-yang', 'Hyun-woo', 'Jae-won', 'Sung-min'], f: ['Seo-yeon', 'Ji-woo', 'Ha-eun', 'Su-ah', 'Min-seo', 'Yu-na'], l: ['Bae', 'Cho', 'Hwang', 'Jang', 'Kwon', 'Moon', 'Noh', 'Seong', 'Shin', 'Yoon'] },
};
export const POOL_BY_COUNTRY: Record<string, string> = { ENG: 'en', ESP: 'es', ITA: 'it', GER: 'de', FRA: 'fr', POR: 'pt', NED: 'nl', BEL: 'nl', SCO: 'en', TUR: 'tr', ARG: 'es', BRA: 'pt', USA: 'en', KSA: 'ar', MEX: 'es' };

export const POSITIONS = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LM', 'RM', 'LW', 'RW', 'ST'] as const;
export type Pos = (typeof POSITIONS)[number];
export type Grp = 'GK' | 'DEF' | 'MID' | 'ATT';
export const GRP: Record<Pos, Grp> = { GK: 'GK', CB: 'DEF', LB: 'DEF', RB: 'DEF', CDM: 'MID', CM: 'MID', CAM: 'MID', LM: 'MID', RM: 'MID', LW: 'ATT', RW: 'ATT', ST: 'ATT' };
export const ATTRS = ['pac', 'sho', 'pas', 'dri', 'def', 'phy'] as const;
export type Attr = (typeof ATTRS)[number];
export const ATTR_LABEL: Record<Attr, string> = { pac: 'Pace', sho: 'Shooting', pas: 'Passing', dri: 'Dribbling', def: 'Defending', phy: 'Physical' };
export const GK_LABEL: Record<Attr, string> = { pac: 'Diving', sho: 'Handling', pas: 'Kicking', dri: 'Reflexes', def: 'Positioning', phy: 'Command' };
const W = (pac: number, sho: number, pas: number, dri: number, def: number, phy: number): Record<Attr, number> => ({ pac, sho, pas, dri, def, phy });
export const WEIGHTS: Record<Pos, Record<Attr, number>> = {
  GK: W(0.2, 0.2, 0.08, 0.24, 0.2, 0.08), CB: W(0.14, 0.02, 0.1, 0.04, 0.42, 0.28), LB: W(0.26, 0.02, 0.16, 0.14, 0.28, 0.14), RB: W(0.26, 0.02, 0.16, 0.14, 0.28, 0.14),
  CDM: W(0.08, 0.05, 0.25, 0.08, 0.32, 0.22), CM: W(0.1, 0.1, 0.3, 0.18, 0.17, 0.15), CAM: W(0.12, 0.2, 0.3, 0.28, 0.05, 0.05),
  LM: W(0.24, 0.14, 0.24, 0.26, 0.06, 0.06), RM: W(0.24, 0.14, 0.24, 0.26, 0.06, 0.06), LW: W(0.28, 0.2, 0.16, 0.28, 0.03, 0.05), RW: W(0.28, 0.2, 0.16, 0.28, 0.03, 0.05),
  ST: W(0.2, 0.3, 0.1, 0.2, 0.05, 0.15),
};
export const GOAL_RATE: Record<Pos, number> = { GK: 0, CB: 0.05, LB: 0.04, RB: 0.04, CDM: 0.06, CM: 0.12, CAM: 0.26, LM: 0.18, RM: 0.18, LW: 0.3, RW: 0.3, ST: 0.5 };
export const AST_RATE: Record<Pos, number> = { GK: 0.005, CB: 0.02, LB: 0.12, RB: 0.12, CDM: 0.08, CM: 0.17, CAM: 0.3, LM: 0.23, RM: 0.23, LW: 0.26, RW: 0.26, ST: 0.14 };

export const LIFESTYLES = [
  { name: 'Monk', desc: 'Early nights, meal prep, a used hatchback.', cost: 0.2, floor: 8000 },
  { name: 'Comfortable', desc: 'Nice flat, holidays, dinners out.', cost: 0.4, floor: 20000 },
  { name: 'Lavish', desc: 'Cars, watches, tables in the right clubs.', cost: 0.7, floor: 80000 },
  { name: 'Excess', desc: 'Private jets, entourage, no questions asked.', cost: 1.05, floor: 300000 },
];
export const AGENTS = [
  { name: 'Family member', cut: 0.03, skill: 0 },
  { name: 'Local agent', cut: 0.05, skill: 1 },
  { name: 'Super-agent', cut: 0.1, skill: 2 },
];
export const ORIGINS = [
  { id: 'street', name: 'Street footballer', desc: 'Concrete pitches, tricks, a family that needs the money.', fx: '+Dribbling · −Professionalism · family pressure' },
  { id: 'academy', name: 'Academy kid', desc: 'In a club system since you were eight. Drilled and polite.', fx: '+Passing · +Professionalism' },
  { id: 'late', name: 'Late bloomer', desc: 'Nobody rated you at fifteen. Your ceiling is a mystery.', fx: '−Start level · +Potential' },
  { id: 'dynasty', name: 'Famous surname', desc: 'Your father played 300 top-flight games. Everyone watches.', fx: '+Fame · +Cash · pressure' },
] as const;
