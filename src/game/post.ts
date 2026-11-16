import { GRP } from './data';
import { em, has, maxVice, netWorth } from './core';
import type { Fx } from './core';
import type { Ev } from './events';
import type { G } from './types';

export interface Path {
  id: string; name: string; icon: string; desc: string;
  lock?: (s: G) => string | null;      // reason it is unavailable
  apt: (s: G) => number;               // 0..1 chance driver
  levels: { t: string; inc: number }[]; // yearly income at each level
  up: string[]; same: string[]; down: string[]; peak: string; risk?: 'crime' | 'money';
}
const apps = (s: G) => s.p.hist.reduce((t, r) => t + r.apps, 0);
const maxClubApps = (s: G) => { const m: Record<string, number> = {}; s.p.hist.forEach((r) => (m[r.club] = (m[r.club] || 0) + r.apps)); return Math.max(0, ...Object.values(m)); };
const f = (s: G, k: string, v: number) => (has(s, k) ? v : 0);

export const PATHS: Path[] = [
  { id: 'coach', name: 'Coaching', icon: 'whistle', desc: 'Badges, bibs and cones. Start at the bottom, again.',
    apt: (s) => 0.2 + s.p.pro / 250 + s.p.squad / 400 + (s.p.captain ? 0.1 : 0) + f(s, 'mentor', 0.08) + f(s, 'protector', 0.04) - maxVice(s.p) / 250,
    levels: [{ t: 'Academy coach', inc: 45000 }, { t: 'Assistant manager', inc: 180000 }, { t: 'Lower-league manager', inc: 350000 }, { t: 'Top-flight manager', inc: 2200000 }, { t: 'Elite manager', inc: 9000000 }],
    up: ['Your under-17s win the national title playing football people travel to watch. The phone rings.', 'A promotion nobody predicted. You are carried off the pitch by people twice your age.', 'A mid-season rescue job turns into a cup run and a contract.'],
    same: ['A decent, forgettable few years. Mid-table, respectable, employed.', 'You are learning that managing people is harder than marking them.', 'Two near-misses in the play-offs. The chairman is "patient, for now".'],
    down: ['Seven defeats in a row. The chairman thanks you for your service by text message.', 'You lose the dressing room in October and your job in November.', 'Sacked on a Tuesday morning. You find out from a journalist.'],
    peak: 'You win the league as a manager. In the same stadium where you once sat on the bench as a teenager, they sing your name again.' },
  { id: 'pundit', name: 'Television', icon: 'mic', desc: 'A sofa, a touchscreen and opinions.',
    lock: (s) => (s.p.fame < 25 ? 'Not famous enough' : null),
    apt: (s) => 0.15 + s.p.fame / 140 + f(s, 'political', 0.05) + f(s, 'streamer', 0.08) - s.p.scandals * 0.03,
    levels: [{ t: 'Local radio co-commentator', inc: 30000 }, { t: 'TV studio guest', inc: 140000 }, { t: 'Lead pundit', inc: 700000 }, { t: 'Face of the network', inc: 3000000 }],
    up: ['One furious, perfect rant about defending goes viral. The network doubles your days.', 'Your chemistry with the host becomes the reason people tune in.', 'A rival broadcaster makes an offer. Your own one matches it and adds a show.'],
    same: ['You say "for me" and "at this level" a great deal. It pays the bills.', 'Solid, professional and rarely clipped.', 'A few good seasons on the sofa.'],
    down: ['A hot microphone catches what you really think of the home team\'s fans.', 'The network "goes in a younger direction".', 'You criticise a former teammate once too often. Doors close.'],
    peak: 'You present the World Cup final broadcast. A billion people watch you get the first question wrong and laugh at yourself.' },
  { id: 'agent', name: 'Player agent', icon: 'phone', desc: 'Two phones, no sleep, ten percent.',
    apt: (s) => 0.2 + s.p.squad / 220 + s.p.fame / 350 + (s.p.agent === 2 ? 0.1 : 0) - f(s, 'snitch', 0.05),
    levels: [{ t: 'Scout for an agency', inc: 45000 }, { t: 'Licensed agent', inc: 250000 }, { t: 'Agency partner', inc: 1400000 }, { t: 'Super-agent', inc: 7000000 }],
    up: ['You sign a 15-year-old nobody rated. Three years later he moves for a record fee.', 'Three of your players move in one window. The commission is obscene.', 'You poach a star client from your own former agent. He sends a fruit basket with a rude card.'],
    same: ['A steady list of solid professionals. No superstars, no disasters.', 'You spend four years in airport lounges.', 'Deals fall through at medicals. It is that kind of business.'],
    down: ['Your best client leaves for a bigger agency the week before his big move.', 'A deal collapses and takes your reputation with it.', 'A federation suspends your licence over a paperwork "irregularity".'],
    peak: 'You broker the biggest transfer in history. On the boat afterwards, you finally understand your old agent.' },
  { id: 'director', name: 'Club boardroom', icon: 'building', desc: 'A suit, a lanyard and a seat in the directors\' box.',
    lock: (s) => (maxClubApps(s) < 120 && s.p.fans < 65 ? 'You need to be a club icon (120+ games for one club or loved by fans)' : null),
    apt: (s) => 0.2 + s.p.pro / 220 + s.p.fans / 260 + f(s, 'business_exp', 0.08) - f(s, 'board_enemy', 0.1),
    levels: [{ t: 'Club ambassador', inc: 90000 }, { t: 'Sporting director', inc: 450000 }, { t: 'Chief executive', inc: 1300000 }, { t: 'Club president', inc: 3000000 }],
    up: ['Your first three signings are all hits. The fans start trusting the badge on your blazer.', 'You find a new owner when the old one runs out of money. The club survives because of you.', 'The academy you rebuilt produces three internationals.'],
    same: ['Budgets, agents, press releases. It is a job.', 'Some signings work. Some are still on the payroll.', 'You keep the club exactly where it was. Depending on who you ask, that is fine.'],
    down: ['You sack a popular manager. The banner at the next match is about you.', 'An expensive striker scores twice in two years. That one is on you.', 'A boardroom coup. You are "moving upstairs", which means out.'],
    peak: 'As president you lift the trophy you never won as a player, and build the new stadium. They name the main stand after you while you are still alive to sit in it.' },
  { id: 'business', name: 'Business', icon: 'chart', desc: 'Turn the money into more money. Or into none.',
    lock: (s) => (netWorth(s.p) < 400000 * em(s) ? 'You need capital' : null),
    apt: (s) => 0.22 + s.p.pro / 400 + f(s, 'business_exp', 0.15) + f(s, 'adviser_firm', 0.12) + f(s, 'bar_good', 0.08) - s.p.gambling / 160 - f(s, 'adviser_ponzi', 0.05),
    levels: [{ t: 'Investor', inc: 0 }, { t: 'Entrepreneur', inc: 0 }, { t: 'Business owner', inc: 0 }, { t: 'Mogul', inc: 0 }],
    up: ['A padel-court chain you backed early expands to six countries.', 'Your sports-nutrition brand lands a supermarket deal.', 'A property bet near a new stadium pays off spectacularly.'],
    same: ['Some things work, some do not. On balance you are ahead.', 'The portfolio grows at the speed of a sensible person\'s.', 'Restaurants are hard. Everyone told you restaurants are hard.'],
    down: ['Your partner was running two sets of books.', 'You expand at exactly the wrong moment.', 'A product recall. Lawyers. A very bad year.'],
    peak: 'A business magazine puts you on the cover: "From the pitch to the boardroom". You are worth more than you ever earned playing.', risk: 'money' },
  { id: 'politics', name: 'Politics', icon: 'flag', desc: 'They loved you in a shirt. Will they love you in a suit?',
    lock: (s) => (s.p.fame < 50 ? 'Not famous enough' : s.p.scandals > 3 ? 'Too many scandals' : null),
    apt: (s) => 0.1 + s.p.fans / 230 + s.p.fame / 320 + f(s, 'political', 0.1) + f(s, 'foundation', 0.1) + f(s, 'good_heart', 0.05) - s.p.scandals * 0.06,
    levels: [{ t: 'City councillor', inc: 40000 }, { t: 'Member of parliament', inc: 120000 }, { t: 'Minister for sport', inc: 200000 }, { t: 'Head of state', inc: 300000 }],
    up: ['You win your district by a landslide. Turns out people vote for the man who scored in the derby.', 'A speech about the neighbourhood you grew up in makes the evening news.', 'The party needs a clean, famous face. You are the cleanest one they have.'],
    same: ['Committees. So many committees.', 'You learn to say nothing for four minutes at a time.', 'Re-elected with a reduced majority.'],
    down: ['A rival digs up an old photograph of you on a nightclub table.', 'You lose your seat to a 29-year-old with a podcast.', 'Your flagship stadium bill dies in committee.'],
    peak: 'Election night. The count comes in from your home town first, and it is not close. You are sworn in wearing your first-ever club tie.' },
  { id: 'creator', name: 'Media company', icon: 'video', desc: 'A podcast, a channel, a brand.',
    lock: (s) => (s.year < 2008 ? 'The internet is not ready yet' : null),
    apt: (s) => 0.18 + s.p.fame / 200 + f(s, 'streamer', 0.2) - s.p.age / 400,
    levels: [{ t: 'Podcast host', inc: 70000 }, { t: 'Online star', inc: 600000 }, { t: 'Media company owner', inc: 3500000 }],
    up: ['An old teammate tells a story on your podcast that makes headlines for a week.', 'A million subscribers. The plaque arrives slightly cracked.', 'A broadcaster buys a stake in the company.'],
    same: ['Steady numbers. The algorithm gives and the algorithm takes away.', 'You interview every player you ever shared a pitch with, twice.', 'It pays better than you expected.'],
    down: ['A sponsor pulls out after an episode goes badly wrong.', 'The audience drifts to someone younger and louder.', 'A lawsuit over something a guest said.'],
    peak: 'Your company buys the rights to a league. You started with a microphone in a spare room.' },
  { id: 'poker', name: 'Professional gambler', icon: 'dice', desc: 'You tell people it is a skill game.',
    lock: (s) => (s.p.gambling < 20 ? 'You have never been a gambler' : null),
    apt: (s) => 0.12 + s.p.pro / 500 + (s.p.gambling > 60 ? -0.08 : 0.04),
    levels: [{ t: 'Casino regular', inc: -60000 }, { t: 'Poker pro', inc: 200000 }, { t: 'High-roller', inc: 900000 }, { t: 'World champion', inc: 3000000 }],
    up: ['A deep run in Las Vegas. Your face is on the poker channels now.', 'You read a billionaire like a newspaper and take him for seven figures.', 'Sponsorship from a poker site. Of course.'],
    same: ['Up one month, down the next. The house sends a car regardless.', 'You grind. It is less glamorous than the films.', 'Roughly break-even, which you describe to your family as "winning".'],
    down: ['One night in Macau undoes three years.', 'You start playing games you do not understand against people who do.', 'The cards go cold and you do not stop.'],
    peak: 'You win the Main Event bracelet. Final hand: a bluff, with nothing. You always were good under pressure.', risk: 'money' },
  { id: 'underworld', name: 'The grey economy', icon: 'mask', desc: 'Betting syndicates, "import-export", men with no surnames.',
    lock: (s) => (s.p.heat < 25 && !has(s, 'fixer') && !has(s, 'mob_debt') && !has(s, 'ultras_link') && !has(s, 'bettor') ? 'You do not know the right (wrong) people' : null),
    apt: () => 0.4,
    levels: [{ t: 'Front man', inc: 350000 }, { t: 'Fixer', inc: 1000000 }, { t: 'Syndicate boss', inc: 4000000 }, { t: 'Untouchable', inc: 9000000 }],
    up: ['Your name opens dressing-room doors in nine countries. The syndicate has never had results like it.', 'A rival crew is arrested, all at once. You had nothing to do with it, officially.', 'You wash the money through a football academy. The under-12s have the best kit in the country.'],
    same: ['The money comes in bags. You sleep with one eye open.', 'Quiet years. Quiet is good in this business.', 'You pay the right people and nothing happens.'],
    down: ['A wiretap. Your voice, your nickname, a number.', 'Someone inside is talking.', 'A shipment goes missing and everyone looks at you.'],
    peak: 'Nobody can touch you. Judges take your calls. You watch football from a box with no name on the door and know most of the results in advance.', risk: 'crime' },
  { id: 'quiet', name: 'A quiet life', icon: 'home', desc: 'School runs, a dog, Sunday league on a sloping pitch.',
    apt: (s) => 0.3 + s.p.family / 180 + (s.p.partner ? 0.15 : 0) - maxVice(s.p) / 200,
    levels: [{ t: 'Full-time parent', inc: 0 }, { t: 'Sunday league coach', inc: 5000 }, { t: 'Village legend', inc: 15000 }, { t: 'Patriarch', inc: 20000 }],
    up: ['Your Sunday team, plumbers and students, wins the county cup. You celebrate harder than you did as a pro.', 'You learn to cook, properly. The family notices.', 'The town names the youth tournament after you.'],
    same: ['Dog walks. Garden. The occasional charity golf day.', 'Nothing happens, beautifully.', 'You watch your old club from the sofa and shout at the television.'],
    down: ['The days are long and there is no whistle to end them.', 'You miss the noise more than you admit.', 'Too much time, too little structure.'],
    peak: 'A long table in the garden, three generations around it, arguing about football. You say very little. You have never been happier.' },
  { id: 'odd', name: 'Whatever pays', icon: 'wrench', desc: 'Not everyone leaves the game rich. Most do not.',
    apt: (s) => 0.35 + s.p.pro / 300 - maxVice(s.p) / 200,
    levels: [{ t: 'Delivery driver', inc: 24000 }, { t: 'Pub landlord', inc: 42000 }, { t: 'Car dealership frontman', inc: 80000 }, { t: 'Local businessman', inc: 150000 }],
    up: ['Regulars come for the stories and stay for the beer.', 'Your name still sells cars within a thirty-kilometre radius.', 'A second premises. Then a third.'],
    same: ['People in the van queue recognise you sometimes. You sign the delivery slip like an autograph.', 'It is honest work. Your knees hate it.', 'You get by.'],
    down: ['The pub\'s best customer is the landlord.', 'The lease goes up. The takings do not.', 'Back to the classifieds.'],
    peak: 'It is not the life anyone predicted at eighteen. It is yours, it is paid for, and nobody can transfer-list you.' },
];
export const PATH_BY_ID: Record<string, Path> = Object.fromEntries(PATHS.map((p) => [p.id, p]));

const o = (p: number | ((s: G) => number) | undefined, text: string, fx?: Fx) => ({ p, text, fx });
const age = (s: G) => s.p.age;

export const POST_EVENTS: Ev[] = [
  { id: 'p_memoir', tag: 'media', w: 9, title: 'The book', text: 'A publisher offers a serious advance for your autobiography. The ghostwriter asks one question: "How honest are we being?"',
    choices: [
      { label: 'Everything. Names, nights, envelopes', out: [o(0.6, 'A bestseller. Half your old teammates stop calling. The other half ask why they were not in it.', { worth: 0.1, cash: 400000, fame: 12, squad: -20, legacy: 15 }), o(undefined, 'A bestseller, and two libel suits.', { cash: 150000, fame: 12, squad: -25, scandal: 1 })] },
      { label: 'The polite version', out: [o(1, 'It sells respectably at airports.', { cash: 120000, fame: 3 })] },
      { label: 'Some things stay in the dressing room', out: [o(1, 'The lads hear you turned it down. A crate of wine arrives, unsigned.', { squad: 10, mor: 4 })] },
    ] },
  { id: 'p_legends', tag: 'health', w: 8, title: 'Legends match', text: 'A charity game at your old ground. Sixty thousand tickets sold. Your knees have opinions about this.',
    choices: [
      { label: 'Play ninety minutes', out: [o(0.55, 'You score from the edge of the box and for four seconds you are 24 again.', { mor: 14, fans: 10, fit: -4, legacy: 8 }), o(undefined, 'You pull a hamstring waving to the crowd during the warm-up.', { mor: -4, fit: -10, fans: 4 })] },
      { label: 'A ceremonial ten minutes', out: [o(1, 'One nutmeg, one standing ovation, off before anything snaps.', { mor: 8, fans: 6 })] },
    ] },
  { id: 'p_knee', tag: 'health', w: 9, when: (s) => s.p.fit < 70 || age(s) >= 45, title: 'The bill for all those injections', text: 'You cannot kneel to tie a child\'s shoelace. The specialist shows you the scan: bone on bone.',
    choices: [
      { label: 'Replace both knees', out: [o(0.85, 'A rough year. Then you walk up a hill without thinking about it.', { fit: 12, mor: 6, cash: -40000 }), o(undefined, 'An infection. Three operations instead of one.', { fit: -10, mor: -10, cash: -90000, pills: 10 })] },
      { label: 'Manage it with painkillers', out: [o(1, 'It works. The dose creeps up.', { pills: 18, fit: -6 })] },
    ] },
  { id: 'p_mate_loan', tag: 'money', w: 8, title: 'An old friend', text: '{mate} looks twenty years older than he is. The money went, the wife went, the house is next. He asks for a loan without looking at you.',
    choices: [
      { label: 'Give it. Do not call it a loan', out: [o(0.5, 'He gets back on his feet. He turns up to everything for the rest of your life.', { worth: -0.06, mor: 6, squad: 8, legacy: 6 }), o(undefined, 'It is gone in a month. He does not answer his phone.', { worth: -0.06, mor: -5 })] },
      { label: 'Pay for a clinic, not for cash', out: [o(1, 'He is angry, then he goes. A year later he sends a photo: one year sober.', { worth: -0.02, mor: 6, squad: 5, legacy: 6 })] },
      { label: 'You cannot help', out: [o(1, 'You read about him in the paper eighteen months later. A small paragraph.', { mor: -10 })] },
    ] },
  { id: 'p_club_trouble', tag: 'money', w: 7, when: (s) => netWorth(s.p) > 1500000 * em(s), title: 'Save our club', text: 'The first club you ever played for is days from liquidation. Fans are rattling buckets outside the ground. They want you to lead a takeover.',
    choices: [
      { label: 'Buy it', out: [o(0.5, 'You clear the debts. The fans sing your name at a fourth-tier match in the rain. It is the best money you ever spent.', { worth: -0.35, fans: 25, mor: 12, legacy: 40, flag: 'owner' }), o(undefined, 'The hole is deeper than anyone admitted. You save it, barely, at ruinous cost.', { worth: -0.6, fans: 20, mor: -4, legacy: 30, flag: 'owner' })] },
      { label: 'Donate, and lend your name', out: [o(1, 'It buys them a season. Somebody else will have to find the next one.', { worth: -0.05, fans: 10, legacy: 8 })] },
      { label: 'Stay out of it', out: [o(1, 'The ground is flats now. There is a small plaque.', { fans: -10, mor: -4 })] },
    ] },
  { id: 'p_kid_talent', tag: 'family', w: 9, when: (s) => s.p.kids >= 1, title: 'Like father', text: 'Your eldest is fourteen and the best player in the region. Scouts are at every match. So are parents who whisper your surname.',
    choices: [
      { label: 'Coach them yourself, hard', out: [o(0.4, 'They make it. On debut they wear your old number. You cannot see for crying.', { family: 6, mor: 15, legacy: 30, log: 'Your child made a professional debut wearing your number.' }), o(undefined, 'At seventeen they quit. "I never wanted this. You did."', { family: -20, mor: -10 })] },
      { label: 'Let them find their own way', out: [o(0.3, 'They make it anyway, their own way, at a club you never played for.', { family: 15, mor: 12, legacy: 25 }), o(undefined, 'They become an architect. A happy one. They still play five-a-side.', { family: 15, mor: 8 })] },
    ] },
  { id: 'p_kid_trouble', tag: 'family', w: 7, when: (s) => s.p.kids >= 1 && age(s) >= 42, title: 'A call from a police station', text: 'Your nineteen-year-old has been arrested with a car that is not theirs and a bag that is. They grew up with everything, and with you mostly absent.',
    choices: [
      { label: 'The best lawyer money can buy', out: [o(1, 'The charges shrink. So does whatever lesson there was.', { cash: -80000, family: 4 })] },
      { label: 'Let them face it, and be there every day', out: [o(0.7, 'Community service. Long talks. It is the closest you have ever been.', { family: 15, mor: 5 }), o(undefined, 'They do six months. They do not want visitors.', { family: -15, mor: -10 })] },
    ] },
  { id: 'p_relapse', tag: 'vice', w: 12, when: (s) => has(s, 'rehab') || maxVice(s.p) >= 30, title: 'Reunion', text: 'Twenty years since the title. The whole squad in one hotel bar, older, louder. Someone puts a glass in your hand. Someone else nods toward the bathroom.',
    choices: [
      { label: 'Just tonight', out: [o(0.35, 'Just tonight, astonishingly, is just tonight.', { mor: 4, alcohol: 5 }), o(undefined, 'Tonight lasts about eight months.', { alcohol: 22, drugs: 15, mor: -8, family: -10, bond: -15 })] },
      { label: 'Sparkling water, home by eleven', out: [o(1, 'You hug everyone and leave before it turns. In the car you are proud of yourself.', { mor: 6, pro: 4, alcohol: -5 })] },
    ] },
  { id: 'p_fund', tag: 'money', w: 8, when: (s) => !has(s, 'adviser_firm') && netWorth(s.p) > 300000 * em(s), title: 'An ex-pro with a fund', text: 'A former international you once marked has "an exclusive investment vehicle for people like us". Returns of 18% a year. The brochure is very glossy.',
    choices: [
      { label: 'Put a big slice in', out: [o(0.2, 'Incredibly, it is real. You double it.', { worth: 0.4 }), o(undefined, 'It was a Ponzi scheme. He is in Dubai. Your money is nowhere.', { worth: -0.4, mor: -12 })] },
      { label: 'Ask to see audited accounts', out: [o(1, 'He stops returning your calls. That tells you everything.', { pro: 3, flag: 'adviser_firm' })] },
    ] },
  { id: 'p_tax_past', tag: 'crime', w: 14, when: (s) => has(s, 'offshore'), title: 'The past, with interest', text: 'A leak of offshore files. Your name, your old image-rights company, eleven years of unpaid tax.',
    choices: [
      { label: 'Pay it all', out: [o(1, 'It takes most of a decade\'s savings.', { worth: -0.4, scandal: 1, unflag: 'offshore' })] },
      { label: 'Fight', out: [o(0.25, 'Statute of limitations. You walk.', { cash: -100000, unflag: 'offshore' }), o(undefined, 'Convicted. Eighteen months.', { worth: -0.5, prison: 1.5, scandal: 2, unflag: 'offshore' })] },
    ] },
  { id: 'p_expose', tag: 'crime', w: 14, when: (s) => has(s, 'fixer') || has(s, 'bettor'), title: 'Investigative journalists', text: 'A documentary team has found the polite man from the car park. He is old, ill and talking. They want your side before broadcast.',
    choices: [
      { label: 'Confess on camera', out: [o(1, 'It is the hardest hour of your life. Some forgive you. Records are annulled. You sleep properly for the first time in years.', { scandal: 2, fans: -20, mor: 8, legacy: -30, unflag: ['fixer', 'bettor'] })] },
      { label: 'Deny, and sue', out: [o(0.3, 'The broadcast is pulled. The rumour never quite dies.', { cash: -150000, fans: -5 }), o(undefined, 'They broadcast the video. Your statue is removed at night.', { scandal: 3, fans: -40, cash: -400000, legacy: -60, mor: -15, unflag: ['fixer', 'bettor'] })] },
    ] },
  { id: 'p_heart', tag: 'health', w: 9, when: (s) => age(s) >= 48, title: 'A tightness in the chest', text: 'You are carrying shopping when your left arm goes numb. The cardiologist is your age and far fitter. "You were an athlete. What happened?"',
    choices: [
      { label: 'Change everything', out: [o(1, 'Walking, then cycling, then a veterans\' five-a-side. The weight comes off.', { fit: 15, alcohol: -15, mor: 6, flag: 'healthy' })] },
      { label: 'Take the pills, change nothing', out: [o(1, 'The pills are very good. They are not that good.', { fit: -8 })] },
    ] },
  { id: 'p_cte', tag: 'health', w: 7, when: (s) => age(s) >= 55 && GRP[s.p.pos] !== 'GK', title: 'Where are the keys', text: 'You forget your grandchild\'s name for a moment. Then a route you have driven a thousand times. The neurologist asks how many headers you think you made in your life.',
    choices: [
      { label: 'Go public and campaign', out: [o(1, 'Your interview changes the rules on heading in youth football. It may be the most important thing you ever did.', { fame: 8, fans: 12, mor: 4, legacy: 35, log: 'Campaigned for research into dementia in football.' })] },
      { label: 'Keep it private', out: [o(1, 'Your family closes ranks around you. The good days are still good.', { family: 10 })] },
    ] },
  { id: 'p_statue', tag: 'media', w: 9, when: (s) => s.p.fans >= 65 && s.p.scandals <= 3, title: 'Bronze', text: 'Your old club wants to put a statue of you outside the ground. The sculptor\'s first model looks like someone else entirely.',
    choices: [
      { label: 'Accept, gratefully', out: [o(1, 'Unveiling day. Pigeons use it within the hour. You have never been prouder.', { fans: 8, mor: 12, legacy: 30, log: 'A statue was unveiled outside your old stadium.' })] },
      { label: 'Ask them to build a youth pitch instead', out: [o(1, 'Kids play on it every evening under lights. Better than bronze.', { fans: 15, mor: 12, legacy: 35, flag: 'good_heart' })] },
    ] },
  { id: 'p_late_love', tag: 'love', w: 9, when: (s) => !s.p.partner, title: 'Not too late', text: 'A dinner party you nearly skipped. She has never watched a football match and asks what you "used to do".',
    choices: [
      { label: 'Ask for her number', out: [o(1, 'You are terrible at dating and she finds that charming.', { partner: 'late', mor: 12, family: 4 })] },
      { label: 'Go home alone', out: [o(1, 'The house is quiet. You put the highlights on.', { mor: -4 })] },
    ] },
  { id: 'p_reality', from: 2000, tag: 'media', w: 8, when: (s) => s.p.fame >= 35, title: 'Celebrity something', text: 'A producer offers a large fee for you to dance, or eat insects, or both, on prime-time television.',
    choices: [
      { label: 'Do it', out: [o(0.6, 'You are unexpectedly lovable in sequins. You finish third.', { cash: 350000, fame: 10, fans: 5, mor: 5 }), o(undefined, 'You are voted off first and cry on camera.', { cash: 200000, fame: 4, mor: -6 })] },
      { label: 'Dignity is not for sale', out: [o(1, 'Your bank manager sighs.', { mor: 2 })] },
    ] },
  { id: 'p_broke', tag: 'money', w: 30, cd: 2, when: (s) => netWorth(s.p) < 20000 * em(s), title: 'Final demand', text: 'The cards are declined. The bank wants the house. Somewhere in the attic is a box of medals.',
    choices: [
      { label: 'Auction the medals', out: [o(1, 'A collector in another country pays well. You do not watch the auction.', { cash: 250000, mor: -15, legacy: -10, log: 'Sold your medals at auction to pay debts.' })] },
      { label: 'Ask the old club for a testimonial match', out: [o((s) => s.p.fans / 100, 'Forty thousand turn up. The gate receipts clear everything. You are speechless at the microphone.', { cash: 600000, mor: 10, fans: 5 }), o(undefined, 'The club "will look into it". They do not.', { mor: -10 })] },
      { label: 'Declare bankruptcy', out: [o(1, 'A line in the papers: "Former star declared bankrupt". Then, a clean sheet.', { cash: 30000, scandal: 1, mor: -8 })] },
    ] },
  { id: 'p_reconcile', tag: 'family', w: 9, when: (s) => s.p.family < 45, title: 'A wedding invitation', text: 'Your sister\'s daughter is getting married. You have not spoken to most of the family in years, since the argument about money.',
    choices: [
      { label: 'Go, and apologise first', out: [o(0.8, 'Your mother holds your face in both hands. Nobody mentions the money.', { family: 30, mor: 12 }), o(undefined, 'Your brother leaves when you arrive. Everyone else stays.', { family: 12, mor: 2 })] },
      { label: 'Send a gift', out: [o(1, 'An expensive one. It is returned.', { family: -5, mor: -5 })] },
    ] },
  { id: 'p_ex_book', tag: 'love', w: 8, when: (s) => s.p.exes >= 1, title: 'Her side', text: 'Your ex has written a memoir. Chapter nine is called "The Footballer". Advance copies are with the newspapers.',
    choices: [
      { label: 'Say nothing', out: [o(1, 'A week of jokes at your expense. Then nothing.', { mor: -5, fame: 3 })] },
      { label: 'Send flowers and a note: "All true"', out: [o(1, 'She posts the note. The internet decides you have grown.', { fame: 4, fans: 6, mor: 3 })] },
      { label: 'Injunction', out: [o(1, 'The injunction triples the sales.', { cash: -60000, scandal: 1, fame: 5 })] },
    ] },
  { id: 'p_mob_call', tag: 'crime', w: 14, when: (s) => has(s, 'mob_debt'), title: 'The favour comes due', text: 'A car you do not recognise. A voice you do. "Your restaurants, your academy, your foundation. We would like to move some money through them. You will be looked after."',
    choices: [
      { label: 'Agree', out: [o(0.55, 'Envelopes arrive monthly. You stop reading your own accounts.', { cash: 800000, heat: 25, flag: 'launderer' }), o(undefined, 'The financial police arrive within two years. You are the name on every document.', { prison: 3, scandal: 3, worth: -0.5, fans: -25, unflag: 'mob_debt' })] },
      { label: 'Refuse, and tell them you have written it all down with a lawyer', out: [o(0.6, 'A long silence. Then: "Clever boy." They never call again.', { mor: 6, unflag: 'mob_debt' }), o(undefined, 'Your car burns. Then your restaurant. Then they stop, satisfied.', { worth: -0.2, mor: -10, unflag: 'mob_debt' })] },
    ] },
  { id: 'p_hof', tag: 'media', w: 10, when: (s) => s.p.peak >= 82, title: 'Hall of Fame', text: 'Black tie, a short film of your goals, and a microphone. Your old manager, your rival and your ex are all in the room.',
    choices: [
      { label: 'Thank everyone, especially the kit man', out: [o(1, 'Not a dry eye. The speech is replayed for years.', { fans: 8, mor: 10, legacy: 20 })] },
      { label: 'Settle every score', out: [o(1, 'Eleven minutes, six enemies named. The clip is legendary; the invitations stop.', { fame: 8, squad: -15, mor: 6, legacy: 5 })] },
      { label: 'Have a few first', if: (s) => s.p.alcohol >= 25, out: [o(1, 'You fall off the stage. It is the only thing anyone remembers.', { scandal: 1, alcohol: 8, mor: -8, legacy: -5 })] },
    ] },
  { id: 'p_scan', tag: 'health', w: 8, when: (s) => age(s) >= 58, title: 'A shadow on the scan', text: 'A routine check finds something. The oncologist says "early" and "treatable" and you hear neither.',
    choices: [
      { label: 'Start treatment immediately', out: [o(0.85, 'A hard six months. You ring the bell at the end of the ward.', { fit: -8, mor: 4, family: 10 }), o(undefined, 'It has spread further than they thought.', { fit: -30, mor: -10, family: 10 })] },
      { label: 'Ignore it for a while', out: [o(0.4, 'You are lucky. It grows slowly.', { fit: -10 }), o(undefined, 'By the time you go back, the conversation is different.', { fit: -40, mor: -15 })] },
    ] },
  { id: 'p_foundation', tag: 'money', w: 9, when: (s) => has(s, 'foundation'), title: 'Your name on the gate', text: 'Twenty years on, your foundation runs eleven pitches. The auditor has found that the director you hired has been paying himself twice.',
    choices: [
      { label: 'Report him, repay it yourself, stay on', out: [o(1, 'Painful and public. The pitches stay open.', { worth: -0.05, fans: 6, legacy: 20 })] },
      { label: 'Handle it quietly', out: [o(0.5, 'He resigns "for family reasons".', { legacy: 8 }), o(undefined, 'A newspaper gets the story first: "STAR\'S CHARITY MILLIONS MISSING".', { scandal: 1, fans: -12, legacy: -10 })] },
    ] },
  { id: 'p_wisdom', tag: 'club', w: 8, title: 'A message from a stranger', text: 'A seventeen-year-old at your old academy writes. First professional contract, first agent, first offers. "What do you wish someone had told you?"',
    choices: [
      { label: 'Write a long, honest reply', out: [o(1, 'He keeps it in his kit bag. Years later he reads it out at an awards night.', { mor: 8, legacy: 10 })] },
      { label: 'Invite him for coffee', out: [o(1, 'It becomes a monthly thing, then a small group, then something like a programme.', { mor: 10, legacy: 15, flag: 'mentor' })] },
      { label: 'Leave it unread', out: [o(1, 'There are a lot of messages.', {})] },
    ] },
];
export const POST_BY_ID: Record<string, Ev> = Object.fromEntries(POST_EVENTS.map((e) => [e.id, e]));
export const totalApps = apps;
