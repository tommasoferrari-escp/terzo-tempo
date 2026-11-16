// The real football world, 1976–2025, written from memory: good enough for a game, not a reference work.
// From 2026 onwards the live data (rosters, managers, tables) takes over.
export const LIVE_YEAR = 2026;
export const mod = (a: number, n: number) => ((a % n) + n) % n;

type Anchors = [number, number][];
export function at(a: Anchors, year: number): number {
  if (year <= a[0][0]) return a[0][1];
  for (let i = 1; i < a.length; i++) if (year <= a[i][0]) { const [x0, y0] = a[i - 1], [x1, y1] = a[i]; return y0 + ((y1 - y0) * (year - x0)) / (x1 - x0); }
  return a[a.length - 1][1];
}

/** Football money relative to 2026 = 1. Applied to wages, values, prices and prize money. */
const MONEY: Anchors = [[1970, 0.015], [1976, 0.02], [1980, 0.025], [1985, 0.035], [1990, 0.06], [1995, 0.1], [2000, 0.22], [2005, 0.35], [2010, 0.48], [2015, 0.66], [2020, 0.85], [2026, 1], [2060, 1.9]];
export const eraM = (year: number) => at(MONEY, year);

/** League quality shift by era, added to the league's base reputation. */
const LEAGUE_ERA: Record<string, Anchors> = {
  'eng.1': [[1976, -3], [1985, -9], [1991, -8], [1998, -3], [2006, 0]], 'eng.2': [[1976, -2], [2000, 0]],
  'ita.1': [[1976, 3], [1985, 9], [1999, 9], [2006, 3], [2012, -2], [2021, 0]], 'ita.2': [[1976, 3], [2000, 3], [2012, 0]],
  'esp.1': [[1976, -3], [1996, 2], [2009, 6], [2018, 4], [2024, 0]], 'ger.1': [[1976, 4], [1990, 1], [2005, -2], [2013, 1], [2020, 0]],
  'fra.1': [[1976, -6], [1990, -2], [2000, -3], [2015, 0]], 'por.1': [[1976, 4], [2004, 5], [2016, 0]], 'ned.1': [[1976, 8], [1996, 6], [2005, 2], [2016, 0]],
  'bel.1': [[1976, 10], [1990, 5], [2000, 0]], 'sco.1': [[1976, 12], [1995, 8], [2008, 4], [2013, 0]], 'tur.1': [[1976, -12], [1996, -3], [2002, 0]],
  'arg.1': [[1976, 14], [1995, 9], [2008, 3], [2016, 0]], 'bra.1': [[1976, 12], [1995, 7], [2008, 2], [2016, 0]],
  'usa.1': [[1976, -6], [1983, -8], [1985, -40], [1995, -40], [1996, -14], [2007, -8], [2018, -2], [2024, 0]],
  'ksa.1': [[1976, -30], [2000, -24], [2022, -20], [2023, -3], [2025, 0]], 'mex.1': [[1976, -4], [1995, 0]],
};
export const leagueShift = (slug: string, year: number) => (year >= LIVE_YEAR || !LEAGUE_ERA[slug] ? 0 : at(LEAGUE_ERA[slug], year));
/** League wage level multiplier by era. */
const LEAGUE_MONEY: Record<string, Anchors> = {
  'ita.1': [[1976, 1.2], [1986, 1.5], [2001, 1.45], [2008, 1.05], [2026, 1]], 'eng.1': [[1976, 0.6], [1991, 0.62], [1996, 0.8], [2004, 1], [2026, 1]],
  'ksa.1': [[1976, 0.25], [2022, 0.3], [2023, 1]], 'usa.1': [[1976, 1.3], [1983, 1], [1996, 0.4], [2007, 0.6], [2020, 0.9], [2026, 1]], 'esp.1': [[1976, 0.9], [2000, 1.15], [2015, 1.1], [2026, 1]],
};
export const leagueMoney = (slug: string, year: number) => (year >= LIVE_YEAR || !LEAGUE_MONEY[slug] ? 1 : at(LEAGUE_MONEY[slug], year));
export const leagueOpen = (slug: string, year: number) => !(slug === 'usa.1' && year >= 1984 && year < 1996);

/** Club reputation through history. The last anchor is replaced by live data from 2026. */
const R = (s: string): Anchors => s.split(' ').map((x) => x.split(':').map(Number) as [number, number]);
export const REP_HIST: Record<string, Anchors> = {
  'AC Milan': R('1976:78 1982:62 1987:86 1989:97 1995:94 1998:82 2003:94 2007:93 2012:82 2015:72 2021:85'), Juventus: R('1976:93 1985:96 1990:86 1996:97 2003:94 2006:72 2009:80 2013:93 2018:94 2022:84'),
  Internazionale: R('1976:86 1989:93 1994:82 1998:90 2005:90 2010:97 2013:78 2019:86 2021:90'), Napoli: R('1976:74 1984:76 1987:94 1990:92 1994:72 2000:52 2004:30 2008:68 2012:84 2018:88 2023:91'),
  'AS Roma': R('1976:72 1983:90 1990:78 2001:92 2008:86 2013:82 2020:79'), Lazio: R('1976:68 1985:48 1993:78 2000:93 2004:74 2015:77'), Fiorentina: R('1976:74 1982:84 1990:76 1999:86 2002:35 2006:78 2015:76'),
  Atalanta: R('1976:52 1988:66 2000:60 2010:58 2016:68 2019:84'), Bologna: R('1976:68 1990:55 2000:68 2015:60 2023:76'), Como: R('1976:45 1985:58 2003:50 2010:20 2023:60'),
  Parma: R('1976:35 1990:68 1994:88 1999:89 2004:68 2012:62 2015:25 2019:60'), Sampdoria: R('1976:55 1986:78 1991:92 1996:74 2003:62 2010:70 2020:58'), Torino: R('1976:88 1985:76 1992:78 2000:55 2015:68'),
  'Real Madrid': R('1976:92 1988:93 1994:86 2000:96 2003:97 2008:92 2014:97 2018:97'), Barcelona: R('1976:86 1986:86 1992:96 1997:92 2003:84 2006:96 2011:99 2016:96 2021:86 2025:93'),
  'Atlético Madrid': R('1976:84 1990:78 1996:86 2000:60 2005:72 2012:86 2014:92 2020:88'), Valencia: R('1976:78 1986:58 1995:76 2001:92 2004:92 2010:84 2016:72'), Deportivo: R('1976:40 1993:84 2000:91 2004:88 2011:60 2018:45'),
  Sevilla: R('1976:66 2000:55 2006:88 2015:86 2021:82'), 'Athletic Club': R('1976:80 1984:90 1995:74 2015:78'), Villarreal: R('1976:25 1998:50 2005:86 2012:60 2021:82'), 'Real Sociedad': R('1976:70 1982:90 1995:68 2003:82 2010:60 2021:78'),
  'Manchester United': R('1976:80 1986:76 1993:92 1999:97 2003:93 2008:97 2013:92 2016:86 2022:82'), Liverpool: R('1976:95 1984:97 1990:92 1994:82 2001:86 2005:90 2011:78 2014:84 2019:96 2022:93'),
  Arsenal: R('1976:80 1989:88 1995:80 1998:92 2004:96 2010:86 2016:84 2019:78 2023:92'), Chelsea: R('1976:58 1983:45 1990:62 1997:78 2003:88 2005:96 2012:93 2017:92 2021:93 2024:82'),
  'Manchester City': R('1976:76 1984:55 1992:64 1998:38 2002:60 2008:72 2010:86 2012:93 2018:98 2023:98'), 'Tottenham Hotspur': R('1976:66 1982:84 1987:84 1995:72 2004:68 2010:82 2017:90 2022:84'),
  'Nottingham Forest': R('1976:55 1978:93 1980:95 1989:84 1995:78 1999:55 2005:35 2020:50 2023:70'), 'Leeds United': R('1976:84 1982:55 1990:72 1992:90 1996:72 2001:90 2004:55 2008:38 2020:70'),
  'Aston Villa': R('1976:76 1981:92 1987:56 1990:84 1996:80 2009:80 2016:52 2020:70 2024:82'), Everton: R('1976:76 1985:95 1990:80 1997:62 2005:76 2014:78 2022:66'), 'Newcastle United': R('1976:66 1990:48 1996:92 2003:86 2009:55 2012:74 2018:66 2023:83'),
  'West Ham United': R('1976:70 1986:82 1995:66 1999:78 2012:64 2021:80'), 'Blackburn Rovers': R('1976:45 1991:58 1995:92 1999:60 2006:72 2012:48'), 'Ipswich Town': R('1976:82 1981:92 1986:58 2001:74 2010:45'),
  'Derby County': R('1976:84 1980:60 1997:66 2008:45'), Southampton: R('1976:62 1984:86 1995:66 2003:74 2009:38 2015:78 2023:58'), Sunderland: R('1976:60 1999:76 2006:60 2018:38'), 'Wolverhampton Wanderers': R('1976:68 1986:25 2003:55 2019:78'),
  'Bayern Munich': R('1976:96 1980:92 1987:93 1992:80 1996:90 2001:96 2008:90 2013:99 2020:98'), 'Borussia Dortmund': R('1976:50 1986:62 1992:84 1997:96 2002:90 2005:66 2011:92 2013:94 2019:88'),
  'Hamburg SV': R('1976:88 1983:96 1990:76 2006:80 2014:60 2018:50'), 'Borussia Mönchengladbach': R('1976:95 1980:86 1990:70 1999:45 2012:74 2020:76'), 'Bayer Leverkusen': R('1976:35 1988:78 1997:84 2002:93 2010:82 2020:82 2024:92'),
  'Werder Bremen': R('1976:66 1988:88 1993:88 2004:90 2010:80 2021:50'), 'VfB Stuttgart': R('1976:60 1984:86 1992:88 2007:86 2016:55 2024:82'), 'Schalke 04': R('1976:76 1988:50 1997:84 2001:88 2011:86 2021:50'),
  'FC Cologne': R('1976:86 1978:92 1990:84 1998:50 2017:68'), 'RB Leipzig': R('1976:10 2009:15 2014:45 2016:74 2017:86'), 'TSG Hoffenheim': R('1976:10 2000:20 2008:68'), 'VfL Wolfsburg': R('1976:30 1997:60 2009:88 2015:86 2021:76'), 'Eintracht Frankfurt': R('1976:80 1992:86 2001:50 2019:80'),
  'Paris Saint-Germain': R('1976:56 1986:78 1994:90 1998:76 2008:58 2011:78 2013:92 2020:96'), Marseille: R('1976:68 1981:40 1989:92 1993:96 1995:45 1999:84 2010:86 2016:74'), Lyon: R('1976:60 1990:55 2000:82 2005:92 2010:86 2019:80'),
  'AS Monaco': R('1976:68 1988:86 1997:86 2004:88 2012:45 2017:90 2020:76'), 'Saint-Étienne': R('1976:93 1981:88 1985:50 2014:70 2022:48'), Nantes: R('1976:84 1983:86 1995:86 2001:84 2008:50 2020:58'), Bordeaux: R('1976:60 1985:90 1999:84 2009:86'), Lille: R('1976:55 2001:74 2011:86 2021:86'),
  'Ajax Amsterdam': R('1976:90 1980:84 1987:86 1995:96 1999:76 2004:80 2012:76 2019:88 2023:72'), 'PSV Eindhoven': R('1976:82 1988:93 1997:82 2005:88 2012:72 2016:78'), 'Feyenoord Rotterdam': R('1976:84 1984:80 1993:76 2002:82 2009:60 2017:76 2023:78'),
  Benfica: R('1976:88 1983:88 1990:88 2000:66 2005:78 2014:84'), 'FC Porto': R('1976:68 1987:90 1995:82 2004:93 2011:88 2018:82'), 'Sporting CP': R('1976:80 1990:72 2002:78 2012:66 2021:80'),
  Celtic: R('1976:84 1988:76 1995:62 2003:84 2012:72'), Rangers: R('1976:82 1987:82 1993:88 2000:80 2008:76 2012:25 2016:55 2021:70'), Aberdeen: R('1976:62 1983:88 1990:66 2000:40'), 'Dundee United': R('1976:55 1984:82 1987:82 1995:45'),
  Anderlecht: R('1976:90 1983:88 1990:82 2001:76 2012:70 2020:60'), 'Club Brugge': R('1976:84 1978:88 1990:76 2005:68 2018:72'), 'Standard Liege': R('1976:76 1982:84 2009:74 2020:52'), 'KV Mechelen': R('1976:40 1988:84 1992:66 2000:40'),
  Galatasaray: R('1976:55 1989:72 2000:88 2006:74 2013:82'), Fenerbahce: R('1976:55 1996:70 2008:82 2015:76'), Besiktas: R('1976:50 1990:68 2003:74 2017:78'),
  'Boca Juniors': R('1976:86 1984:66 1992:76 2000:90 2007:88 2012:78 2020:72'), 'River Plate': R('1976:86 1986:92 1996:90 2004:80 2011:50 2015:86 2019:84'), Independiente: R('1976:90 1984:90 1995:76 2005:66 2014:55'),
  'Racing Club': R('1976:70 1985:45 2001:68 2019:66'), 'Estudiantes de La Plata': R('1976:72 1983:80 2009:82 2016:62'), "Newell's Old Boys": R('1976:66 1988:82 1992:84 2004:68 2013:72 2020:50'), 'Vélez Sarsfield': R('1976:64 1994:90 2000:74 2012:76'), 'Argentinos Juniors': R('1976:60 1985:86 1995:55'),
  Flamengo: R('1976:82 1981:94 1990:80 2000:72 2009:76 2019:90'), 'São Paulo': R('1976:80 1986:84 1992:94 2005:92 2010:80 2018:70'), Santos: R('1976:80 1990:60 2002:80 2011:86 2018:66'), Palmeiras: R('1976:84 1985:62 1994:88 1999:90 2005:60 2016:82 2021:92'),
  Corinthians: R('1976:80 1990:78 1999:88 2007:55 2012:92 2017:78'), Grêmio: R('1976:74 1983:90 1995:88 2005:55 2017:86'), Internacional: R('1976:90 1985:70 2006:90 2010:86 2017:55'), Cruzeiro: R('1976:88 1990:74 1997:86 2003:90 2014:86 2020:45'),
  'Atlético-MG': R('1976:78 1990:70 2005:50 2013:88 2021:86'), 'Vasco da Gama': R('1976:80 1989:84 1998:90 2008:55'), Fluminense: R('1976:82 1984:86 1996:45 2010:82 2023:84'), Botafogo: R('1976:76 1995:82 2003:50 2024:86'),
  'Inter Miami CF': R('1976:10 2019:10 2020:40 2023:62'), 'LA Galaxy': R('1976:10 1995:10 1996:44 2007:54 2014:58 2020:50'), 'Al Nassr': R('1976:35 2022:48 2023:70'), 'Al Hilal': R('1976:40 2019:55 2023:74'), 'Al Ittihad': R('1976:36 2005:50 2023:70'), 'Al Ahli': R('1976:36 2023:68'),
  América: R('1976:66 1985:74 2002:66'), Guadalajara: R('1976:64 1987:70 2006:66'), 'Cruz Azul': R('1976:72 1990:60 2021:62'),
};

/** Real people at clubs. "Club: Name|pos|nat|from-to; ..." with pos G/D/M/F and season-start years. */
const LEG_SRC = `
AC Milan: Franco Baresi|D|ITA|1977-1996; Paolo Maldini|D|ITA|1984-2008; Ruud Gullit|M|NED|1987-1992; Marco van Basten|F|NED|1987-1992; Frank Rijkaard|M|NED|1988-1992; Roberto Donadoni|M|ITA|1986-1995; Alessandro Costacurta|D|ITA|1987-2006; Dejan Savićević|M||1992-1997; Zvonimir Boban|M|CRO|1992-2000; George Weah|F||1995-1999; Andriy Shevchenko|F|UKR|1999-2005; Gennaro Gattuso|M|ITA|1999-2011; Andrea Pirlo|M|ITA|2001-2010; Filippo Inzaghi|F|ITA|2001-2011; Clarence Seedorf|M|NED|2002-2011; Alessandro Nesta|D|ITA|2002-2011; Kaká|M|BRA|2003-2008; Zlatan Ibrahimović|F|SWE|2010-2011; Thiago Silva|D|BRA|2009-2011; Gianluigi Donnarumma|G|ITA|2015-2020; Theo Hernández|D|FRA|2019-2024; Rafael Leão|F|POR|2019-2025; Olivier Giroud|F|FRA|2021-2023; Mike Maignan|G|FRA|2021-2025
Juventus: Dino Zoff|G|ITA|1972-1982; Gaetano Scirea|D|ITA|1974-1987; Claudio Gentile|D|ITA|1973-1983; Marco Tardelli|M|ITA|1975-1984; Roberto Bettega|F|ITA|1970-1982; Antonio Cabrini|D|ITA|1976-1988; Paolo Rossi|F|ITA|1981-1984; Michel Platini|M|FRA|1982-1986; Zbigniew Boniek|F|POL|1982-1984; Roberto Baggio|F|ITA|1990-1994; Gianluca Vialli|F|ITA|1992-1995; Alessandro Del Piero|F|ITA|1993-2011; Didier Deschamps|M|FRA|1994-1998; Zinedine Zidane|M|FRA|1996-2000; Edgar Davids|M|NED|1997-2003; David Trezeguet|F|FRA|2000-2009; Gianluigi Buffon|G|ITA|2001-2017; Pavel Nedvěd|M|CZE|2001-2008; Lilian Thuram|D|FRA|2001-2005; Fabio Cannavaro|D|ITA|2004-2005; Giorgio Chiellini|D|ITA|2005-2021; Leonardo Bonucci|D|ITA|2010-2022; Andrea Pirlo|M|ITA|2011-2014; Arturo Vidal|M|CHI|2011-2014; Paul Pogba|M|FRA|2012-2015; Carlos Tevez|F|ARG|2013-2014; Paulo Dybala|F|ARG|2015-2021; Cristiano Ronaldo|F|POR|2018-2020; Federico Chiesa|F|ITA|2020-2023; Dušan Vlahović|F|SRB|2021-2025
Internazionale: Alessandro Altobelli|F|ITA|1977-1987; Giuseppe Bergomi|D|ITA|1979-1998; Walter Zenga|G|ITA|1982-1993; Lothar Matthäus|M|GER|1988-1991; Andreas Brehme|D|GER|1988-1991; Jürgen Klinsmann|F|GER|1989-1991; Javier Zanetti|D|ARG|1995-2013; Ronaldo|F|BRA|1997-2001; Álvaro Recoba|F|URU|1997-2007; Christian Vieri|F|ITA|1999-2004; Marco Materazzi|D|ITA|2001-2010; Esteban Cambiasso|M|ARG|2004-2013; Adriano|F|BRA|2004-2008; Júlio César|G|BRA|2005-2011; Zlatan Ibrahimović|F|SWE|2006-2008; Maicon|D|BRA|2006-2011; Wesley Sneijder|M|NED|2009-2012; Diego Milito|F|ARG|2009-2013; Samuel Eto'o|F|CMR|2009-2010; Samir Handanović|G||2012-2022; Mauro Icardi|F|ARG|2013-2018; Lautaro Martínez|F|ARG|2018-2025; Romelu Lukaku|F|BEL|2019-2020; Nicolò Barella|M|ITA|2019-2025; Alessandro Bastoni|D|ITA|2019-2025; Hakan Çalhanoğlu|M|TUR|2021-2025
Napoli: Diego Maradona|M|ARG|1984-1990; Ciro Ferrara|D|ITA|1984-1993; Careca|F|BRA|1987-1992; Gianfranco Zola|F|ITA|1989-1992; Marek Hamšík|M||2007-2018; Ezequiel Lavezzi|F|ARG|2007-2011; Edinson Cavani|F|URU|2010-2012; Lorenzo Insigne|F|ITA|2012-2021; Gonzalo Higuaín|F|ARG|2013-2015; Dries Mertens|F|BEL|2013-2021; Kalidou Koulibaly|D|SEN|2014-2021; Giovanni Di Lorenzo|D|ITA|2019-2025; Victor Osimhen|F|NGA|2020-2023; Khvicha Kvaratskhelia|F||2022-2024
AS Roma: Bruno Conti|M|ITA|1973-1990; Roberto Pruzzo|F|ITA|1978-1987; Falcão|M|BRA|1980-1984; Giuseppe Giannini|M|ITA|1981-1995; Rudi Völler|F|GER|1987-1991; Aldair|D|BRA|1990-2002; Francesco Totti|F|ITA|1992-2016; Cafu|D|BRA|1997-2002; Vincenzo Montella|F|ITA|1999-2008; Gabriel Batistuta|F|ARG|2000-2002; Daniele De Rossi|M|ITA|2001-2018; Edin Džeko|F||2015-2020; Mohamed Salah|F|EGY|2015-2016; Lorenzo Pellegrini|M|ITA|2017-2025; Paulo Dybala|F|ARG|2022-2025
Lazio: Giuseppe Signori|F|ITA|1992-1997; Alessandro Nesta|D|ITA|1993-2001; Pavel Nedvěd|M|CZE|1996-2000; Siniša Mihajlović|D|SRB|1998-2003; Juan Sebastián Verón|M|ARG|1999-2000; Hernán Crespo|F|ARG|2000-2001; Miroslav Klose|F|GER|2011-2015; Sergej Milinković-Savić|M|SRB|2015-2022; Ciro Immobile|F|ITA|2016-2023
Fiorentina: Giancarlo Antognoni|M|ITA|1972-1986; Roberto Baggio|F|ITA|1985-1989; Gabriel Batistuta|F|ARG|1991-1999; Rui Costa|M|POR|1994-2000; Luca Toni|F|ITA|2005-2006
Parma: Gianfranco Zola|F|ITA|1993-1996; Gianluigi Buffon|G|ITA|1995-2000; Fabio Cannavaro|D|ITA|1995-2001; Lilian Thuram|D|FRA|1996-2000; Hernán Crespo|F|ARG|1996-1999
Sampdoria: Roberto Mancini|F|ITA|1982-1996; Pietro Vierchowod|D|ITA|1983-1994; Gianluca Vialli|F|ITA|1984-1991
Udinese: Zico|M|BRA|1983-1984; Antonio Di Natale|F|ITA|2004-2015
Torino: Paolo Pulici|F|ITA|1967-1981; Francesco Graziani|F|ITA|1973-1980; Andrea Belotti|F|ITA|2015-2021
Real Madrid: Santillana|F|ESP|1971-1987; Juanito|F|ESP|1977-1986; Míchel|M|ESP|1982-1995; Emilio Butragueño|F|ESP|1984-1994; Hugo Sánchez|F|MEX|1985-1991; Fernando Hierro|D|ESP|1989-2002; Raúl|F|ESP|1994-2009; Fernando Redondo|M|ARG|1994-1999; Roberto Carlos|D|BRA|1996-2006; Iker Casillas|G|ESP|1999-2014; Luís Figo|M|POR|2000-2004; Zinedine Zidane|M|FRA|2001-2005; Ronaldo|F|BRA|2002-2006; David Beckham|M|ENG|2003-2006; Sergio Ramos|D|ESP|2005-2020; Marcelo|D|BRA|2007-2021; Cristiano Ronaldo|F|POR|2009-2017; Karim Benzema|F|FRA|2009-2022; Xabi Alonso|M|ESP|2009-2013; Luka Modrić|M|CRO|2012-2024; Gareth Bale|F|WAL|2013-2021; Toni Kroos|M|GER|2014-2023; Thibaut Courtois|G|BEL|2018-2025; Vinícius Júnior|F|BRA|2018-2025; Jude Bellingham|M|ENG|2023-2025; Kylian Mbappé|F|FRA|2024-2025
Barcelona: Johan Cruyff|F|NED|1973-1977; Bernd Schuster|M|GER|1980-1987; Diego Maradona|M|ARG|1982-1983; Gary Lineker|F|ENG|1986-1988; Ronald Koeman|D|NED|1989-1994; Michael Laudrup|M|DEN|1989-1993; Pep Guardiola|M|ESP|1990-2000; Hristo Stoichkov|F||1990-1997; Romário|F|BRA|1993-1994; Luís Figo|M|POR|1995-1999; Ronaldo|F|BRA|1996-1996; Rivaldo|F|BRA|1997-2001; Patrick Kluivert|F|NED|1998-2003; Xavi|M|ESP|1998-2014; Carles Puyol|D|ESP|1999-2013; Andrés Iniesta|M|ESP|2002-2017; Ronaldinho|F|BRA|2003-2007; Samuel Eto'o|F|CMR|2004-2008; Lionel Messi|F|ARG|2004-2020; Thierry Henry|F|FRA|2007-2009; Gerard Piqué|D|ESP|2008-2022; Sergio Busquets|M|ESP|2008-2022; David Villa|F|ESP|2010-2012; Neymar|F|BRA|2013-2016; Luis Suárez|F|URU|2014-2019; Marc-André ter Stegen|G|GER|2014-2025; Pedri|M|ESP|2020-2025; Robert Lewandowski|F|POL|2022-2025; Lamine Yamal|F|ESP|2023-2025
Atlético Madrid: Paulo Futre|F|POR|1987-1992; Diego Simeone|M|ARG|1994-1996; Fernando Torres|F|ESP|2000-2006; Sergio Agüero|F|ARG|2006-2010; Diego Forlán|F|URU|2007-2010; Diego Godín|D|URU|2010-2018; Radamel Falcao|F|COL|2011-2012; Koke|M|ESP|2011-2025; Antoine Griezmann|F|FRA|2014-2018; Jan Oblak|G||2014-2025; Antoine Griezmann|F|FRA|2021-2025
Valencia: Mario Kempes|F|ARG|1976-1983; Gaizka Mendieta|M|ESP|1993-2000; David Silva|M|ESP|2004-2009; David Villa|F|ESP|2005-2009
Deportivo: Bebeto|F|BRA|1992-1995; Roy Makaay|F|NED|1999-2002; Juan Carlos Valerón|M|ESP|2000-2012
Sevilla: Davor Šuker|F|CRO|1991-1995; Jesús Navas|M|ESP|2003-2012; Ivan Rakitić|M|CRO|2010-2013; Jesús Navas|D|ESP|2017-2024
Athletic Club: Andoni Zubizarreta|G|ESP|1981-1985; Julen Guerrero|M|ESP|1992-2005; Aritz Aduriz|F|ESP|2012-2019; Iñaki Williams|F||2014-2025
Villarreal: Juan Román Riquelme|M|ARG|2003-2006; Diego Forlán|F|URU|2004-2006
Real Sociedad: Luis Arconada|G|ESP|1974-1988; Xabi Alonso|M|ESP|1999-2003; Antoine Griezmann|F|FRA|2009-2013
Manchester United: Bryan Robson|M|ENG|1981-1993; Mark Hughes|F|WAL|1988-1994; Ryan Giggs|M|WAL|1990-2013; Peter Schmeichel|G|DEN|1991-1998; Eric Cantona|F|FRA|1992-1996; Gary Neville|D|ENG|1992-2010; Roy Keane|M|IRL|1993-2005; Paul Scholes|M|ENG|1994-2012; David Beckham|M|ENG|1995-2002; Ruud van Nistelrooy|F|NED|2001-2005; Rio Ferdinand|D|ENG|2002-2013; Cristiano Ronaldo|F|POR|2003-2008; Wayne Rooney|F|ENG|2004-2016; Nemanja Vidić|D|SRB|2005-2013; Edwin van der Sar|G|NED|2005-2010; David de Gea|G|ESP|2011-2022; Marcus Rashford|F|ENG|2015-2024; Bruno Fernandes|M|POR|2019-2025
Liverpool: Ray Clemence|G|ENG|1967-1980; Phil Neal|D|ENG|1974-1985; Kevin Keegan|F|ENG|1971-1976; Kenny Dalglish|F|SCO|1977-1989; Graeme Souness|M|SCO|1977-1983; Alan Hansen|D|SCO|1977-1989; Ian Rush|F|WAL|1980-1986; Bruce Grobbelaar|G||1981-1993; John Barnes|M|ENG|1987-1996; Ian Rush|F|WAL|1988-1995; Steve McManaman|M|ENG|1990-1998; Robbie Fowler|F|ENG|1993-2001; Jamie Carragher|D|ENG|1996-2012; Michael Owen|F|ENG|1997-2003; Steven Gerrard|M|ENG|1998-2014; Xabi Alonso|M|ESP|2004-2008; Fernando Torres|F|ESP|2007-2010; Luis Suárez|F|URU|2010-2013; Sadio Mané|F|SEN|2016-2021; Trent Alexander-Arnold|D|ENG|2016-2024; Mohamed Salah|F|EGY|2017-2025; Virgil van Dijk|D|NED|2017-2025; Alisson|G|BRA|2018-2025
Arsenal: Liam Brady|M|IRL|1973-1979; Tony Adams|D|ENG|1983-2001; David Seaman|G|ENG|1990-2002; Ian Wright|F|ENG|1991-1997; Dennis Bergkamp|F|NED|1995-2005; Patrick Vieira|M|FRA|1996-2004; Thierry Henry|F|FRA|1999-2006; Robert Pirès|M|FRA|2000-2005; Cesc Fàbregas|M|ESP|2003-2010; Robin van Persie|F|NED|2004-2011; Bukayo Saka|F|ENG|2018-2025; Martin Ødegaard|M|NOR|2020-2025; Declan Rice|M|ENG|2023-2025
Chelsea: Gianfranco Zola|F|ITA|1996-2002; John Terry|D|ENG|1998-2016; Frank Lampard|M|ENG|2001-2013; Didier Drogba|F|CIV|2004-2011; Petr Čech|G|CZE|2004-2014; Michael Essien|M|GHA|2005-2013; Eden Hazard|F|BEL|2012-2018; N'Golo Kanté|M|FRA|2016-2022; Cole Palmer|M|ENG|2023-2025
Manchester City: Colin Bell|M|ENG|1966-1978; Vincent Kompany|D|BEL|2008-2018; David Silva|M|ESP|2010-2019; Yaya Touré|M|CIV|2010-2017; Sergio Agüero|F|ARG|2011-2020; Kevin De Bruyne|M|BEL|2015-2024; Raheem Sterling|F|ENG|2015-2021; Phil Foden|M|ENG|2017-2025; Rodri|M|ESP|2019-2025; Erling Haaland|F|NOR|2022-2025
Tottenham Hotspur: Glenn Hoddle|M|ENG|1975-1986; Osvaldo Ardiles|M|ARG|1978-1987; Paul Gascoigne|M|ENG|1988-1991; Gary Lineker|F|ENG|1989-1991; Teddy Sheringham|F|ENG|1992-1996; Ledley King|D|ENG|1999-2011; Gareth Bale|F|WAL|2007-2012; Luka Modrić|M|CRO|2008-2011; Harry Kane|F|ENG|2013-2022; Son Heung-min|F|KOR|2015-2024
Nottingham Forest: John Robertson|M|SCO|1970-1982; Peter Shilton|G|ENG|1977-1981; Trevor Francis|F|ENG|1978-1981; Stuart Pearce|D|ENG|1985-1996; Roy Keane|M|IRL|1990-1992
Newcastle United: Kevin Keegan|F|ENG|1982-1983; Peter Beardsley|F|ENG|1983-1986; Alan Shearer|F|ENG|1996-2005
Leeds United: Gordon Strachan|M|SCO|1988-1994; Harry Kewell|M|AUS|1996-2002; Mark Viduka|F|AUS|2000-2003
Aston Villa: Gordon Cowans|M|ENG|1976-1984; Peter Withe|F|ENG|1980-1984; Paul McGrath|D|IRL|1989-1996; Jack Grealish|M|ENG|2013-2020; Ollie Watkins|F|ENG|2020-2025
Everton: Neville Southall|G|WAL|1981-1997; Gary Lineker|F|ENG|1985-1985; Wayne Rooney|F|ENG|2002-2003; Tim Cahill|M|AUS|2004-2011
West Ham United: Trevor Brooking|M|ENG|1967-1983; Paolo Di Canio|F|ITA|1998-2002; Declan Rice|M|ENG|2017-2022
Blackburn Rovers: Alan Shearer|F|ENG|1992-1995
Southampton: Kevin Keegan|F|ENG|1980-1981; Matt Le Tissier|M|ENG|1986-2001
Bayern Munich: Sepp Maier|G|GER|1962-1979; Gerd Müller|F|GER|1964-1978; Franz Beckenbauer|D|GER|1964-1976; Karl-Heinz Rummenigge|F|GER|1974-1983; Klaus Augenthaler|D|GER|1976-1990; Paul Breitner|M|GER|1978-1982; Lothar Matthäus|M|GER|1984-1987; Lothar Matthäus|D|GER|1992-1999; Oliver Kahn|G|GER|1994-2007; Giovane Élber|F|BRA|1997-2002; Bixente Lizarazu|D|FRA|1997-2005; Stefan Effenberg|M|GER|1998-2001; Michael Ballack|M|GER|2002-2005; Bastian Schweinsteiger|M|GER|2002-2014; Philipp Lahm|D|GER|2005-2016; Franck Ribéry|F|FRA|2007-2018; Thomas Müller|F|GER|2008-2024; Arjen Robben|F|NED|2009-2018; Manuel Neuer|G|GER|2011-2025; Robert Lewandowski|F|POL|2014-2021; Joshua Kimmich|M|GER|2015-2025; Jamal Musiala|M|GER|2020-2025; Harry Kane|F|ENG|2023-2025
Borussia Dortmund: Matthias Sammer|D|GER|1993-1997; Andreas Möller|M|GER|1994-1999; Jürgen Kohler|D|GER|1995-2001; Tomáš Rosický|M|CZE|2001-2005; Mats Hummels|D|GER|2008-2015; Mario Götze|M|GER|2009-2012; Robert Lewandowski|F|POL|2010-2013; Marco Reus|F|GER|2012-2023; Erling Haaland|F|NOR|2019-2021; Jude Bellingham|M|ENG|2020-2022
Hamburg SV: Felix Magath|M|GER|1976-1985; Kevin Keegan|F|ENG|1977-1979; Horst Hrubesch|F|GER|1978-1982
Borussia Mönchengladbach: Berti Vogts|D|GER|1965-1978; Jupp Heynckes|F|GER|1970-1977; Allan Simonsen|F|DEN|1972-1978; Lothar Matthäus|M|GER|1979-1983
Bayer Leverkusen: Michael Ballack|M|GER|1999-2001; Florian Wirtz|M|GER|2020-2024; Granit Xhaka|M|SUI|2023-2024
Werder Bremen: Rudi Völler|F|GER|1982-1986; Miroslav Klose|F|GER|2004-2006; Diego|M|BRA|2006-2008
Schalke 04: Manuel Neuer|G|GER|2006-2010; Raúl|F|ESP|2010-2011
VfB Stuttgart: Jürgen Klinsmann|F|GER|1984-1988
FC Cologne: Harald Schumacher|G|GER|1972-1986; Pierre Littbarski|M|GER|1978-1985
Paris Saint-Germain: Safet Sušić|M||1982-1990; David Ginola|F|FRA|1991-1994; George Weah|F||1992-1994; Raí|M|BRA|1993-1997; Jay-Jay Okocha|M|NGA|1998-2001; Ronaldinho|F|BRA|2001-2002; Pauleta|F|POR|2003-2007; Zlatan Ibrahimović|F|SWE|2012-2015; Thiago Silva|D|BRA|2012-2019; Marco Verratti|M|ITA|2012-2022; Edinson Cavani|F|URU|2013-2019; Marquinhos|D|BRA|2013-2025; Neymar|F|BRA|2017-2022; Kylian Mbappé|F|FRA|2017-2023; Lionel Messi|F|ARG|2021-2022; Achraf Hakimi|D|MAR|2021-2025; Ousmane Dembélé|F|FRA|2023-2025
Marseille: Jean-Pierre Papin|F|FRA|1986-1991; Abedi Pelé|M|GHA|1987-1992; Chris Waddle|M|ENG|1989-1991; Didier Deschamps|M|FRA|1989-1993; Basile Boli|D|FRA|1990-1993; Marcel Desailly|D|FRA|1992-1993; Fabien Barthez|G|FRA|1992-1994; Didier Drogba|F|CIV|2003-2003; Franck Ribéry|F|FRA|2005-2006; Steve Mandanda|G|FRA|2007-2021; Dimitri Payet|M|FRA|2013-2022
Lyon: Grégory Coupet|G|FRA|1997-2007; Juninho|M|BRA|2001-2008; Karim Benzema|F|FRA|2004-2008; Alexandre Lacazette|F|FRA|2010-2016; Alexandre Lacazette|F|FRA|2022-2024
Saint-Étienne: Dominique Rocheteau|F|FRA|1972-1979; Michel Platini|M|FRA|1979-1981
AS Monaco: Thierry Henry|F|FRA|1994-1998; Radamel Falcao|F|COL|2013-2018; Kylian Mbappé|F|FRA|2015-2016
Ajax Amsterdam: Frank Rijkaard|M|NED|1980-1987; Marco van Basten|F|NED|1981-1986; Dennis Bergkamp|F|NED|1986-1992; Frank de Boer|D|NED|1988-1998; Edwin van der Sar|G|NED|1990-1998; Jari Litmanen|M||1992-1998; Clarence Seedorf|M|NED|1992-1994; Patrick Kluivert|F|NED|1994-1996; Zlatan Ibrahimović|F|SWE|2001-2003; Wesley Sneijder|M|NED|2002-2006; Luis Suárez|F|URU|2007-2010; Christian Eriksen|M|DEN|2009-2012; Matthijs de Ligt|D|NED|2016-2018; Frenkie de Jong|M|NED|2016-2018; Dušan Tadić|F|SRB|2018-2022
PSV Eindhoven: Ruud Gullit|M|NED|1985-1986; Ronald Koeman|D|NED|1986-1988; Romário|F|BRA|1988-1992; Ronaldo|F|BRA|1994-1995; Ruud van Nistelrooy|F|NED|1998-2000; Arjen Robben|F|NED|2002-2003; Luuk de Jong|F|NED|2019-2025
Feyenoord Rotterdam: Ruud Gullit|M|NED|1982-1984; Johan Cruyff|F|NED|1983-1983; Robin van Persie|F|NED|2001-2003
FC Porto: Paulo Futre|F|POR|1984-1986; Vítor Baía|G|POR|1988-1995; Ricardo Carvalho|D|POR|1997-2003; Deco|M|POR|1999-2003; Vítor Baía|G|POR|1999-2006; Hulk|F|BRA|2008-2011; Radamel Falcao|F|COL|2009-2010; Pepe|D|POR|2019-2023
Benfica: Rui Costa|M|POR|1990-1993; Nuno Gomes|F|POR|2002-2010; Luisão|D|BRA|2003-2017; Óscar Cardozo|F|PAR|2007-2013; Ángel Di María|F|ARG|2007-2009; Ángel Di María|F|ARG|2023-2024
Sporting CP: Luís Figo|M|POR|1989-1994; Cristiano Ronaldo|F|POR|2002-2002; Bruno Fernandes|M|POR|2017-2019; Viktor Gyökeres|F|SWE|2023-2024
Celtic: Kenny Dalglish|F|SCO|1971-1976; Paul McStay|M|SCO|1981-1996; Henrik Larsson|F|SWE|1997-2003; Scott Brown|M|SCO|2007-2020
Rangers: Ally McCoist|F|SCO|1983-1997; Brian Laudrup|F|DEN|1994-1997; Paul Gascoigne|M|ENG|1995-1997; Barry Ferguson|M|SCO|1996-2002
Anderlecht: Rob Rensenbrink|F|NED|1971-1979; Enzo Scifo|M|BEL|1983-1986; Vincent Kompany|D|BEL|2003-2005; Romelu Lukaku|F|BEL|2009-2010
Galatasaray: Hakan Şükür|F|TUR|1992-1999; Gheorghe Hagi|M||1996-2000; Didier Drogba|F|CIV|2012-2013; Wesley Sneijder|M|NED|2012-2016; Mauro Icardi|F|ARG|2022-2025
Boca Juniors: Diego Maradona|M|ARG|1981-1981; Diego Maradona|M|ARG|1995-1997; Juan Román Riquelme|M|ARG|1996-2001; Martín Palermo|F|ARG|1997-2000; Carlos Tevez|F|ARG|2001-2004; Martín Palermo|F|ARG|2004-2010; Juan Román Riquelme|M|ARG|2007-2013; Carlos Tevez|F|ARG|2015-2020
River Plate: Daniel Passarella|D|ARG|1974-1981; Enzo Francescoli|F|URU|1983-1985; Ariel Ortega|M|ARG|1991-1996; Hernán Crespo|F|ARG|1993-1995; Marcelo Gallardo|M|ARG|1993-1998; Enzo Francescoli|F|URU|1994-1997; Javier Saviola|F|ARG|1998-2000; Radamel Falcao|F|COL|2005-2008; Julián Álvarez|F|ARG|2018-2021
Argentinos Juniors: Diego Maradona|M|ARG|1976-1980
Flamengo: Zico|M|BRA|1971-1982; Júnior|D|BRA|1974-1984; Zico|M|BRA|1985-1989; Romário|F|BRA|1995-1999; Gabriel Barbosa|F|BRA|2019-2024
Santos: Robinho|F|BRA|2002-2004; Neymar|F|BRA|2009-2012
São Paulo: Raí|M|BRA|1987-1992; Cafu|D|BRA|1989-1994; Rogério Ceni|G|BRA|1992-2015; Kaká|M|BRA|2001-2002
Corinthians: Sócrates|M|BRA|1978-1983
Inter Miami CF: Lionel Messi|F|ARG|2023-2025; Sergio Busquets|M|ESP|2023-2025; Luis Suárez|F|URU|2024-2025
LA Galaxy: Landon Donovan|F|USA|2005-2014; David Beckham|M|ENG|2007-2012; Zlatan Ibrahimović|F|SWE|2018-2019
Al Nassr: Cristiano Ronaldo|F|POR|2022-2025
Al Hilal: Neymar|F|BRA|2023-2024
Al Ittihad: Karim Benzema|F|FRA|2023-2025
`;
export interface Legend { n: string; pos: string; nat: string; from: number; to: number; club: string }
export const LEGENDS: Legend[] = [];
for (const line of LEG_SRC.trim().split('\n')) {
  const i = line.indexOf(':'); const clubName = line.slice(0, i).trim();
  for (const e of line.slice(i + 1).split(';')) { const [n, pos, nat, yrs] = e.trim().split('|'); const [a, b] = yrs.split('-').map(Number); LEGENDS.push({ n, pos, nat, from: a, to: b, club: clubName }); }
}

/** Managers by club: "year Name" from that season on; an empty name ends the known run. */
const MGR_SRC = `
Manchester United: 1972 Tommy Docherty, 1977 Dave Sexton, 1981 Ron Atkinson, 1986 Alex Ferguson, 2013 David Moyes, 2014 Louis van Gaal, 2016 José Mourinho, 2018 Ole Gunnar Solskjær, 2022 Erik ten Hag, 2024 Ruben Amorim
Liverpool: 1974 Bob Paisley, 1983 Joe Fagan, 1985 Kenny Dalglish, 1991 Graeme Souness, 1994 Roy Evans, 1998 Gérard Houllier, 2004 Rafael Benítez, 2010 Roy Hodgson, 2011 Kenny Dalglish, 2012 Brendan Rodgers, 2015 Jürgen Klopp, 2024 Arne Slot
Arsenal: 1976 Terry Neill, 1983 Don Howe, 1986 George Graham, 1995 Bruce Rioch, 1996 Arsène Wenger, 2018 Unai Emery, 2019 Mikel Arteta
Chelsea: 1993 Glenn Hoddle, 1996 Ruud Gullit, 1998 Gianluca Vialli, 2000 Claudio Ranieri, 2004 José Mourinho, 2007 Avram Grant, 2008 Luiz Felipe Scolari, 2009 Carlo Ancelotti, 2011 André Villas-Boas, 2012 Roberto Di Matteo, 2013 José Mourinho, 2016 Antonio Conte, 2018 Maurizio Sarri, 2019 Frank Lampard, 2021 Thomas Tuchel, 2022 Graham Potter, 2023 Mauricio Pochettino, 2024 Enzo Maresca
Manchester City: 1998 Joe Royle, 2001 Kevin Keegan, 2005 Stuart Pearce, 2007 Sven-Göran Eriksson, 2008 Mark Hughes, 2009 Roberto Mancini, 2013 Manuel Pellegrini, 2016 Pep Guardiola
Tottenham Hotspur: 1976 Keith Burkinshaw, 1984 Peter Shreeves, 1987 Terry Venables, 1993 Osvaldo Ardiles, 1994 Gerry Francis, 1998 George Graham, 2001 Glenn Hoddle, 2004 Martin Jol, 2008 Harry Redknapp, 2012 André Villas-Boas, 2014 Mauricio Pochettino, 2019 José Mourinho, 2021 Antonio Conte, 2023 Ange Postecoglou, 2025 Thomas Frank
Nottingham Forest: 1975 Brian Clough, 1993 Frank Clark, 1997
Newcastle United: 1992 Kevin Keegan, 1997 Kenny Dalglish, 1999 Bobby Robson, 2004 Graeme Souness, 2006 , 2021 Eddie Howe
Leeds United: 1988 Howard Wilkinson, 1996 George Graham, 1998 David O'Leary, 2002 , 2018 Marcelo Bielsa, 2022
Everton: 1981 Howard Kendall, 1987 Colin Harvey, 1990 , 2002 David Moyes, 2013 Roberto Martínez, 2016
Aston Villa: 1974 Ron Saunders, 1982 Tony Barton, 1984 , 2018 Dean Smith, 2022 Unai Emery
Ipswich Town: 1969 Bobby Robson, 1982
AC Milan: 1984 Nils Liedholm, 1987 Arrigo Sacchi, 1991 Fabio Capello, 1996 Óscar Tabárez, 1997 Fabio Capello, 1998 Alberto Zaccheroni, 2001 Carlo Ancelotti, 2009 Leonardo, 2010 Massimiliano Allegri, 2014 Filippo Inzaghi, 2015 Siniša Mihajlović, 2016 Vincenzo Montella, 2017 Gennaro Gattuso, 2019 Stefano Pioli, 2024 Paulo Fonseca, 2025 Massimiliano Allegri
Juventus: 1976 Giovanni Trapattoni, 1986 Rino Marchesi, 1988 Dino Zoff, 1990 Luigi Maifredi, 1991 Giovanni Trapattoni, 1994 Marcello Lippi, 1999 Carlo Ancelotti, 2001 Marcello Lippi, 2004 Fabio Capello, 2006 Didier Deschamps, 2007 Claudio Ranieri, 2009 Ciro Ferrara, 2010 Luigi Delneri, 2011 Antonio Conte, 2014 Massimiliano Allegri, 2019 Maurizio Sarri, 2020 Andrea Pirlo, 2021 Massimiliano Allegri, 2024 Thiago Motta, 2025 Igor Tudor
Internazionale: 1977 Eugenio Bersellini, 1982 , 1986 Giovanni Trapattoni, 1991 Corrado Orrico, 1992 Osvaldo Bagnoli, 1995 Roy Hodgson, 1997 Luigi Simoni, 1999 Marcello Lippi, 2000 Marco Tardelli, 2001 Héctor Cúper, 2003 Alberto Zaccheroni, 2004 Roberto Mancini, 2008 José Mourinho, 2010 Rafael Benítez, 2011 Claudio Ranieri, 2012 Andrea Stramaccioni, 2013 Walter Mazzarri, 2014 Roberto Mancini, 2016 Stefano Pioli, 2017 Luciano Spalletti, 2019 Antonio Conte, 2021 Simone Inzaghi, 2025 Cristian Chivu
Napoli: 1985 Ottavio Bianchi, 1989 Alberto Bigon, 1991 , 2009 Walter Mazzarri, 2013 Rafael Benítez, 2015 Maurizio Sarri, 2018 Carlo Ancelotti, 2019 Gennaro Gattuso, 2021 Luciano Spalletti, 2023 Rudi Garcia, 2024 Antonio Conte
AS Roma: 1979 Nils Liedholm, 1984 Sven-Göran Eriksson, 1987 , 1997 Zdeněk Zeman, 1999 Fabio Capello, 2005 Luciano Spalletti, 2009 Claudio Ranieri, 2011 Luis Enrique, 2012 Zdeněk Zeman, 2013 Rudi Garcia, 2016 Luciano Spalletti, 2017 Eusebio Di Francesco, 2019 Paulo Fonseca, 2021 José Mourinho, 2024 Daniele De Rossi, 2025 Gian Piero Gasperini
Lazio: 1994 Zdeněk Zeman, 1997 Sven-Göran Eriksson, 2001 Alberto Zaccheroni, 2002 Roberto Mancini, 2004 , 2016 Simone Inzaghi, 2021 Maurizio Sarri, 2024 Marco Baroni
Atalanta: 2016 Gian Piero Gasperini, 2025
Sampdoria: 1986 Vujadin Boškov, 1992 Sven-Göran Eriksson, 1997
Parma: 1989 Nevio Scala, 1996 Carlo Ancelotti, 1998 Alberto Malesani, 2001
Real Madrid: 1974 Miljan Miljanić, 1979 Vujadin Boškov, 1982 Alfredo Di Stéfano, 1984 Amancio Amaro, 1986 Leo Beenhakker, 1989 John Toshack, 1991 Radomir Antić, 1992 Benito Floro, 1994 Jorge Valdano, 1996 Fabio Capello, 1997 Jupp Heynckes, 1998 Guus Hiddink, 1999 Vicente del Bosque, 2003 Carlos Queiroz, 2004 José Antonio Camacho, 2005 Vanderlei Luxemburgo, 2006 Fabio Capello, 2007 Bernd Schuster, 2009 Manuel Pellegrini, 2010 José Mourinho, 2013 Carlo Ancelotti, 2015 Zinedine Zidane, 2018 Julen Lopetegui, 2019 Zinedine Zidane, 2021 Carlo Ancelotti, 2025 Xabi Alonso
Barcelona: 1976 Rinus Michels, 1978 Lucien Muller, 1981 Udo Lattek, 1983 César Luis Menotti, 1984 Terry Venables, 1988 Johan Cruyff, 1996 Bobby Robson, 1997 Louis van Gaal, 2000 Lorenzo Serra Ferrer, 2001 Carles Rexach, 2002 Louis van Gaal, 2003 Frank Rijkaard, 2008 Pep Guardiola, 2012 Tito Vilanova, 2013 Gerardo Martino, 2014 Luis Enrique, 2017 Ernesto Valverde, 2020 Ronald Koeman, 2021 Xavi, 2024 Hansi Flick
Atlético Madrid: 1995 Radomir Antić, 1998 , 2011 Diego Simeone
Valencia: 1999 Héctor Cúper, 2001 Rafael Benítez, 2004 Claudio Ranieri, 2005 Quique Sánchez Flores, 2007
Bayern Munich: 1975 Dettmar Cramer, 1978 Pál Csernai, 1983 Udo Lattek, 1987 Jupp Heynckes, 1991 Erich Ribbeck, 1994 Giovanni Trapattoni, 1995 Otto Rehhagel, 1996 Giovanni Trapattoni, 1998 Ottmar Hitzfeld, 2004 Felix Magath, 2007 Ottmar Hitzfeld, 2008 Jürgen Klinsmann, 2009 Louis van Gaal, 2011 Jupp Heynckes, 2013 Pep Guardiola, 2016 Carlo Ancelotti, 2017 Jupp Heynckes, 2018 Niko Kovač, 2019 Hansi Flick, 2021 Julian Nagelsmann, 2023 Thomas Tuchel, 2024 Vincent Kompany
Borussia Dortmund: 1991 Ottmar Hitzfeld, 1997 Nevio Scala, 1998 Michael Skibbe, 2000 Matthias Sammer, 2004 Bert van Marwijk, 2007 Thomas Doll, 2008 Jürgen Klopp, 2015 Thomas Tuchel, 2017 Peter Bosz, 2018 Lucien Favre, 2021 Marco Rose, 2022 Edin Terzić, 2024 Nuri Şahin, 2025 Niko Kovač
Hamburg SV: 1978 Branko Zebec, 1981 Ernst Happel, 1987
Borussia Mönchengladbach: 1975 Udo Lattek, 1979 Jupp Heynckes, 1987
Bayer Leverkusen: 1996 Christoph Daum, 2001 Klaus Toppmöller, 2003 , 2022 Xabi Alonso, 2025 Erik ten Hag
Werder Bremen: 1981 Otto Rehhagel, 1995 , 1999 Thomas Schaaf, 2013
Paris Saint-Germain: 1991 Artur Jorge, 1994 Luis Fernandez, 1996 , 2011 Carlo Ancelotti, 2013 Laurent Blanc, 2016 Unai Emery, 2018 Thomas Tuchel, 2020 Mauricio Pochettino, 2022 Christophe Galtier, 2023 Luis Enrique
Marseille: 1990 Raymond Goethals, 1993 , 2015 Rudi Garcia, 2019 André Villas-Boas, 2021 Jorge Sampaoli, 2022 Igor Tudor, 2023 , 2024 Roberto De Zerbi
Lyon: 2000 Jacques Santini, 2002 Paul Le Guen, 2005 Gérard Houllier, 2007 Alain Perrin, 2008 Claude Puel, 2011
AS Monaco: 1987 Arsène Wenger, 1994 , 1995 Jean Tigana, 1999 Claude Puel, 2001 Didier Deschamps, 2005 , 2014 Leonardo Jardim, 2019
Ajax Amsterdam: 1985 Johan Cruyff, 1988 , 1991 Louis van Gaal, 1997 Morten Olsen, 1999 , 2001 Ronald Koeman, 2005 , 2010 Frank de Boer, 2016 Peter Bosz, 2017 Erik ten Hag, 2022
PSV Eindhoven: 1987 Guus Hiddink, 1990 Bobby Robson, 1992 , 2002 Guus Hiddink, 2006 Ronald Koeman, 2007 , 2013 Phillip Cocu, 2018 Mark van Bommel, 2020 Roger Schmidt, 2022 Ruud van Nistelrooy, 2023 Peter Bosz
FC Porto: 1984 Artur Jorge, 1987 Tomislav Ivić, 1988 , 1994 Bobby Robson, 1996 António Oliveira, 1998 , 2002 José Mourinho, 2004 , 2010 André Villas-Boas, 2011 Vítor Pereira, 2013 , 2017 Sérgio Conceição, 2024
Benfica: 1982 Sven-Göran Eriksson, 1984 , 1989 Sven-Göran Eriksson, 1992 , 2009 Jorge Jesus, 2015 Rui Vitória, 2019 Bruno Lage, 2020 Jorge Jesus, 2022 Roger Schmidt, 2024 Bruno Lage
Sporting CP: 2020 Ruben Amorim, 2024
Celtic: 1978 Billy McNeill, 1983 David Hay, 1987 Billy McNeill, 1991 , 2000 Martin O'Neill, 2005 Gordon Strachan, 2009 , 2010 Neil Lennon, 2014 Ronny Deila, 2016 Brendan Rodgers, 2019 Neil Lennon, 2021 Ange Postecoglou, 2023 Brendan Rodgers
Rangers: 1986 Graeme Souness, 1991 Walter Smith, 1998 Dick Advocaat, 2002 Alex McLeish, 2006 , 2007 Walter Smith, 2011 Ally McCoist, 2015 , 2018 Steven Gerrard, 2021 Giovanni van Bronckhorst, 2023 Philippe Clement
Aberdeen: 1978 Alex Ferguson, 1986
Galatasaray: 1996 Fatih Terim, 2000 Mircea Lucescu, 2002 Fatih Terim, 2004 , 2011 Fatih Terim, 2013 Roberto Mancini, 2014 , 2017 Fatih Terim, 2022 Okan Buruk
Boca Juniors: 1998 Carlos Bianchi, 2002 Óscar Tabárez, 2003 Carlos Bianchi, 2005 Alfio Basile, 2007
River Plate: 1996 Ramón Díaz, 2000 , 2014 Marcelo Gallardo, 2023 Martín Demichelis, 2024 Marcelo Gallardo
São Paulo: 1990 Telê Santana, 1996
Flamengo: 2019 Jorge Jesus, 2020
`;
export const MANAGERS: Record<string, [number, string][]> = {};
for (const line of MGR_SRC.trim().split('\n')) { const i = line.indexOf(':'); MANAGERS[line.slice(0, i).trim()] = line.slice(i + 1).split(',').map((x) => { const t = x.trim(); return [Number(t.slice(0, 4)), t.slice(5).trim()] as [number, string]; }); }
export function managerIn(clubName: string, year: number): string {
  const m = MANAGERS[clubName]; if (!m) return '';
  let out = ''; for (const [y, n] of m) if (y <= year) out = n;
  return out;
}

/** Presidents and owners people actually dealt with: [from, to, name]. */
export const OWNERS: Record<string, [number, number, string][]> = {
  'AC Milan': [[1986, 2016, 'Silvio Berlusconi']], Internazionale: [[1984, 1994, 'Ernesto Pellegrini'], [1995, 2012, 'Massimo Moratti'], [2018, 2023, 'Steven Zhang']],
  Juventus: [[1971, 1989, 'Giampiero Boniperti'], [2010, 2022, 'Andrea Agnelli']], Napoli: [[1969, 1999, 'Corrado Ferlaino'], [2004, 2025, 'Aurelio De Laurentiis']],
  'AS Roma': [[1979, 1990, 'Dino Viola'], [1993, 2007, 'Franco Sensi'], [2008, 2010, 'Rosella Sensi'], [2020, 2025, 'Dan Friedkin']], Lazio: [[1992, 2002, 'Sergio Cragnotti'], [2004, 2025, 'Claudio Lotito']],
  Fiorentina: [[1990, 2001, 'Vittorio Cecchi Gori'], [2002, 2018, 'Diego Della Valle'], [2019, 2025, 'Rocco Commisso']], Sampdoria: [[1979, 1993, 'Paolo Mantovani']], Parma: [[1990, 2003, 'Calisto Tanzi']], Palermo: [[2002, 2017, 'Maurizio Zamparini']],
  'Real Madrid': [[1943, 1977, 'Santiago Bernabéu'], [1978, 1984, 'Luis de Carlos'], [1985, 1994, 'Ramón Mendoza'], [1995, 1999, 'Lorenzo Sanz'], [2000, 2005, 'Florentino Pérez'], [2006, 2008, 'Ramón Calderón'], [2009, 2025, 'Florentino Pérez']],
  Barcelona: [[1978, 1999, 'Josep Lluís Núñez'], [2000, 2002, 'Joan Gaspart'], [2003, 2009, 'Joan Laporta'], [2010, 2013, 'Sandro Rosell'], [2014, 2019, 'Josep Maria Bartomeu'], [2021, 2025, 'Joan Laporta']],
  'Atlético Madrid': [[1987, 2002, 'Jesús Gil'], [2003, 2025, 'Enrique Cerezo']], Chelsea: [[1982, 2002, 'Ken Bates'], [2003, 2021, 'Roman Abramovich'], [2022, 2025, 'Todd Boehly']],
  'Manchester City': [[1973, 1993, 'Peter Swales'], [1994, 1997, 'Francis Lee'], [2008, 2025, 'Khaldoon Al Mubarak']], 'Manchester United': [[1980, 2001, 'Martin Edwards']], Liverpool: [[1973, 1989, 'John Smith'], [1991, 2006, 'David Moores'], [2010, 2025, 'John W. Henry']],
  Arsenal: [[1983, 2006, 'David Dein']], 'Tottenham Hotspur': [[1982, 1990, 'Irving Scholar'], [1991, 2000, 'Alan Sugar'], [2001, 2024, 'Daniel Levy']], 'Newcastle United': [[1992, 1997, 'John Hall'], [2007, 2020, 'Mike Ashley']],
  'Blackburn Rovers': [[1991, 1999, 'Jack Walker']], 'Leeds United': [[1997, 2002, 'Peter Ridsdale']], Marseille: [[1986, 1993, 'Bernard Tapie']], Lyon: [[1987, 2022, 'Jean-Michel Aulas']], 'Paris Saint-Germain': [[2011, 2025, 'Nasser Al-Khelaïfi']],
  'Bayern Munich': [[1994, 2008, 'Franz Beckenbauer'], [2009, 2018, 'Uli Hoeneß']], 'FC Porto': [[1982, 2023, 'Jorge Nuno Pinto da Costa']], Benfica: [[2003, 2020, 'Luís Filipe Vieira']], 'Boca Juniors': [[1995, 2007, 'Mauricio Macri'], [2019, 2025, 'Juan Román Riquelme']],
};
export function ownerIn(clubName: string, year: number): string { return (OWNERS[clubName] || []).find(([a, b]) => year >= a && year <= b)?.[2] || ''; }

/** Ballon d'Or by the year it was awarded (the season ending that year). */
export const BALLON: Record<number, string> = {
  1977: 'Allan Simonsen', 1978: 'Kevin Keegan', 1979: 'Kevin Keegan', 1980: 'Karl-Heinz Rummenigge', 1981: 'Karl-Heinz Rummenigge', 1982: 'Paolo Rossi', 1983: 'Michel Platini', 1984: 'Michel Platini', 1985: 'Michel Platini',
  1986: 'Igor Belanov', 1987: 'Ruud Gullit', 1988: 'Marco van Basten', 1989: 'Marco van Basten', 1990: 'Lothar Matthäus', 1991: 'Jean-Pierre Papin', 1992: 'Marco van Basten', 1993: 'Roberto Baggio', 1994: 'Hristo Stoichkov',
  1995: 'George Weah', 1996: 'Matthias Sammer', 1997: 'Ronaldo', 1998: 'Zinedine Zidane', 1999: 'Rivaldo', 2000: 'Luís Figo', 2001: 'Michael Owen', 2002: 'Ronaldo', 2003: 'Pavel Nedvěd', 2004: 'Andriy Shevchenko', 2005: 'Ronaldinho',
  2006: 'Fabio Cannavaro', 2007: 'Kaká', 2008: 'Cristiano Ronaldo', 2009: 'Lionel Messi', 2010: 'Lionel Messi', 2011: 'Lionel Messi', 2012: 'Lionel Messi', 2013: 'Cristiano Ronaldo', 2014: 'Cristiano Ronaldo', 2015: 'Lionel Messi',
  2016: 'Cristiano Ronaldo', 2017: 'Cristiano Ronaldo', 2018: 'Luka Modrić', 2019: 'Lionel Messi', 2021: 'Lionel Messi', 2022: 'Karim Benzema', 2023: 'Lionel Messi', 2024: 'Rodri', 2025: 'Ousmane Dembélé',
};
/** European Cup / Champions League winners by final year. */
export const EURO_CUP: Record<number, string> = {
  1977: 'Liverpool', 1978: 'Liverpool', 1979: 'Nottingham Forest', 1980: 'Nottingham Forest', 1981: 'Liverpool', 1982: 'Aston Villa', 1983: 'Hamburg', 1984: 'Liverpool', 1985: 'Juventus', 1986: 'Steaua Bucharest', 1987: 'Porto',
  1988: 'PSV Eindhoven', 1989: 'AC Milan', 1990: 'AC Milan', 1991: 'Red Star Belgrade', 1992: 'Barcelona', 1993: 'Marseille', 1994: 'AC Milan', 1995: 'Ajax', 1996: 'Juventus', 1997: 'Borussia Dortmund', 1998: 'Real Madrid',
  1999: 'Manchester United', 2000: 'Real Madrid', 2001: 'Bayern Munich', 2002: 'Real Madrid', 2003: 'AC Milan', 2004: 'Porto', 2005: 'Liverpool', 2006: 'Barcelona', 2007: 'AC Milan', 2008: 'Manchester United', 2009: 'Barcelona',
  2010: 'Inter', 2011: 'Barcelona', 2012: 'Chelsea', 2013: 'Bayern Munich', 2014: 'Real Madrid', 2015: 'Barcelona', 2016: 'Real Madrid', 2017: 'Real Madrid', 2018: 'Real Madrid', 2019: 'Liverpool', 2020: 'Bayern Munich',
  2021: 'Chelsea', 2022: 'Real Madrid', 2023: 'Manchester City', 2024: 'Real Madrid', 2025: 'Paris Saint-Germain',
};
/** World Cups: [host, winner code, winner name]. */
export const WORLD_CUP: Record<number, [string, string, string]> = {
  1978: ['Argentina', 'ARG', 'Argentina'], 1982: ['Spain', 'ITA', 'Italy'], 1986: ['Mexico', 'ARG', 'Argentina'], 1990: ['Italy', 'GER', 'West Germany'], 1994: ['the United States', 'BRA', 'Brazil'], 1998: ['France', 'FRA', 'France'],
  2002: ['Korea and Japan', 'BRA', 'Brazil'], 2006: ['Germany', 'ITA', 'Italy'], 2010: ['South Africa', 'ESP', 'Spain'], 2014: ['Brazil', 'GER', 'Germany'], 2018: ['Russia', 'FRA', 'France'], 2022: ['Qatar', 'ARG', 'Argentina'],
  2026: ['the United States, Canada and Mexico', '', ''], 2030: ['Spain, Portugal and Morocco', '', ''], 2034: ['Saudi Arabia', '', ''],
};
export const EUROS: Record<number, [string, string, string]> = {
  1980: ['Italy', 'GER', 'West Germany'], 1984: ['France', 'FRA', 'France'], 1988: ['West Germany', 'NED', 'the Netherlands'], 1992: ['Sweden', 'DEN', 'Denmark'], 1996: ['England', 'GER', 'Germany'], 2000: ['Belgium and the Netherlands', 'FRA', 'France'],
  2004: ['Portugal', 'GRE', 'Greece'], 2008: ['Austria and Switzerland', 'ESP', 'Spain'], 2012: ['Poland and Ukraine', 'ESP', 'Spain'], 2016: ['France', 'POR', 'Portugal'], 2020: ['eleven cities across Europe', 'ITA', 'Italy'], 2024: ['Germany', 'ESP', 'Spain'],
};
/** National team strength through history (others keep today's level). */
const NAT_ERA: Record<string, Anchors> = {
  ITA: R('1976:84 1982:91 1990:90 1994:89 2000:89 2006:92 2010:80 2016:82 2021:88 2024:83'), GER: R('1976:93 1982:91 1990:94 1996:90 2000:80 2006:86 2014:94 2018:84 2024:86'),
  BRA: R('1976:90 1982:93 1990:86 1994:92 2002:95 2006:92 2014:88 2022:90'), ARG: R('1976:88 1978:91 1986:93 1990:88 1998:88 2006:90 2014:91 2018:84 2022:93'),
  FRA: R('1976:76 1982:88 1986:90 1990:78 1994:80 1998:93 2000:95 2004:86 2006:90 2010:78 2016:90 2018:94 2022:93'), ESP: R('1976:78 1984:84 1994:82 2002:84 2008:95 2012:96 2014:86 2020:86 2024:93'),
  NED: R('1976:92 1980:82 1984:74 1988:93 1994:86 1998:91 2002:80 2010:91 2014:90 2016:78 2022:86'), ENG: R('1976:78 1982:82 1986:86 1990:88 1994:78 1998:86 2006:87 2010:82 2014:78 2018:88 2024:90'),
  POR: R('1976:70 1984:82 1990:72 1996:84 2000:89 2006:89 2010:84 2016:89 2022:88'), BEL: R('1976:76 1980:86 1986:86 1994:80 2002:76 2008:70 2014:88 2018:92 2022:84'),
  DEN: R('1976:66 1984:86 1986:88 1992:88 1998:84 2004:80 2012:76 2021:82'), CRO: R('1976:0 1991:0 1992:76 1998:88 2006:78 2018:88 2022:86'), URU: R('1976:78 1990:80 2002:74 2010:86 2018:84'),
  COL: R('1976:62 1990:82 1994:84 2002:72 2014:86 2022:78'), SWE: R('1976:78 1994:86 2004:82 2018:80 2024:74'), POL: R('1976:86 1982:88 1990:70 2016:78'), SCO: R('1976:82 1986:78 1998:74 2006:66 2021:72'),
  USA: R('1976:48 1990:60 1994:68 2002:78 2014:76'), MEX: R('1976:66 1986:78 1998:78 2014:78'), JPN: R('1976:42 1993:60 1998:68 2002:74 2010:76 2022:80'), KOR: R('1976:52 1986:60 2002:78 2010:76'),
  MAR: R('1976:64 1986:74 1998:74 2010:66 2018:74 2022:83'), NGA: R('1976:58 1994:80 1998:80 2010:72'), CMR: R('1976:58 1982:70 1990:80 2002:78 2014:70'), SEN: R('1976:50 2002:80 2010:68 2019:80'),
  CIV: R('1976:55 1992:72 2006:82 2014:82 2020:76'), GHA: R('1976:62 1992:74 2006:78 2010:82 2018:72'), EGY: R('1976:60 1990:70 2008:80 2018:76'), TUR: R('1976:55 1996:72 2002:84 2008:82 2016:76 2024:80'),
  KSA: R('1976:45 1994:68 2002:62'), AUS: R('1976:52 2006:74 2014:70'), SRB: R('1976:82 1990:86 2000:80 2010:76'), RUS: R('1976:86 1988:88 1994:76 2008:82 2018:76'), CZE: R('1976:86 1990:80 1996:86 2004:88 2012:76'),
  UKR: R('1976:0 1991:0 1992:66 2006:80 2012:76'), NOR: R('1976:58 1994:80 1998:82 2006:66 2022:78'), SUI: R('1976:66 1994:76 2006:78 2014:80'), AUT: R('1976:76 1982:78 1998:72 2008:62 2016:76'),
  GRE: R('1976:56 1994:68 2004:84 2012:78 2018:70'), IRL: R('1976:66 1988:80 1994:82 2002:80 2012:72 2020:66'), WAL: R('1976:72 1986:72 2000:62 2016:82 2022:74'),
};
export const natStr = (code: string, year: number, now: number) => (year >= LIVE_YEAR || !NAT_ERA[code] ? now : Math.max(40, at(NAT_ERA[code], year)));

/** Real market years (return as a fraction). Other years are random. */
export const INDEX_RET: Record<number, number> = { 1977: -0.1, 1981: -0.08, 1987: 0.02, 1990: -0.06, 1995: 0.34, 1997: 0.3, 1998: 0.26, 1999: 0.2, 2000: -0.1, 2001: -0.13, 2002: -0.23, 2003: 0.26, 2008: -0.38, 2009: 0.24, 2013: 0.3, 2018: -0.06, 2019: 0.29, 2020: 0.16, 2021: 0.27, 2022: -0.19, 2023: 0.24, 2024: 0.23 };
export const CRYPTO_RET: Record<number, number> = { 2011: 1.5, 2012: 1.5, 2013: 1.5, 2014: -0.6, 2015: 0.35, 2016: 1.2, 2017: 1.5, 2018: -0.73, 2019: 0.9, 2020: 1.5, 2021: 0.6, 2022: -0.65, 2023: 1.5, 2024: 1.2 };
export const VENTURE_RET: Record<number, number> = { 1998: 0.8, 1999: 1.0, 2000: -0.6, 2001: -0.45, 2008: -0.4, 2021: 0.6, 2022: -0.4 };
export const CRYPTO_FROM = 2011;

export function eraBlurb(start: number): string {
  if (start < 1980) return 'Muddy pitches, short shorts, two points for a win. Liverpool rule Europe and nobody is rich.';
  if (start < 1986) return 'Platini, Zico and a teenager called Maradona. Italy is the centre of the world. English clubs are about to be banned from Europe.';
  if (start < 1992) return 'Sacchi\'s Milan, Maradona\'s Napoli, Italia 90. Serie A is the richest league on earth and foreigners are limited to three per team.';
  if (start < 1996) return 'The Premier League and the Champions League are brand new. The back-pass has just been banned. Bosman is about to change everything.';
  if (start < 2003) return 'Bosman has freed the players and the money has exploded. Zidane, Ronaldo, the Galácticos. Agents are the new kings.';
  if (start < 2009) return 'Abramovich\'s Chelsea, Ronaldinho\'s smile, Calciopoli. Then two kids called Messi and Cristiano take over.';
  if (start < 2016) return 'Tiki-taka, Mourinho against Guardiola, state-owned clubs, social media. Every mistake is a video within a minute.';
  if (start < 2023) return 'Pressing machines, VAR, a pandemic that empties the stadiums, a World Cup in winter.';
  if (start < LIVE_YEAR) return 'Saudi money, Haaland and Mbappé, a 36-team Champions League. The calendar never stops.';
  return 'Today\'s football: real squads, real managers and this week\'s real league tables. After that, the future is yours to write.';
}
