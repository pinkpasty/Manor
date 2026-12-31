// Manor: game rules only. No drawing here. All times are game seconds (S.now).
(function (root) {
const T = ['h', 'r', 's'];
const TN = { h: 'Heavies', r: 'Riders', s: 'Shooters' };
const BEATS = { h: 'r', r: 's', s: 'h' };
const COLS = 4, ROWS = 6;
const RANKS = [
  { n: 'Street gang', d: 0, hq: 1, resp: 0, perk: 'A lock-up and thirteen people' },
  { n: 'Firm', d: 3, hq: 3, resp: 400, perk: 'Second building job at once, better work' },
  { n: 'Outfit', d: 6, hq: 5, resp: 3500, perk: 'One more move every night' },
  { n: 'Syndicate', d: 10, hq: 7, resp: 11000, perk: 'Another move every night, and all income up 15%' },
  { n: 'Mafia family', d: 14, hq: 9, resp: 26000, perk: 'All crew 15% stronger' },
];
const B = {
  hq:   { n: 'Headquarters', d: 'Sets the limit for every other building and adds room for crew.', c: 420, s: 60, t: 16, g: 2.2, gt: 1.72 },
  wash: { n: 'Car wash', d: 'Clean money, every night.', c: 160, s: 15, t: 8 },
  ware: { n: 'Warehouse', d: 'Brings in supplies every night, and has room for goods you buy.', c: 170, s: 0, t: 8 },
  gym:  { n: 'Boxing gym', d: 'Trains more crew each night before the price climbs, and makes everyone hit harder.', c: 220, s: 40, t: 10 },
  safe: { n: 'Safe house', d: 'Room for more crew, and patches up the injured faster.', c: 200, s: 35, t: 10 },
  sol:  { n: 'Solicitor', d: 'Cools police heat faster and limits what a raid can take.', c: 260, s: 20, t: 10 },
  vault:{ n: 'Vault', d: 'Hides cash from raids and rivals. Longer earnings while you are away.', c: 240, s: 50, t: 10 },
  count:{ n: 'Counting house', d: 'Businesses hold more before they are full, and collection rounds pay better. From level 4 a bagman collects for you.', c: 260, s: 30, t: 10 },
  office:{ n: 'Back office', d: 'Runs your research. Higher levels unlock more and work faster.', c: 280, s: 40, t: 12 },
};
const MAXB = 10;
const R = {
  h: { n: 'Heavy hitters', d: 'Heavies 10% stronger', o: 1 },
  r: { n: 'Quick wheels', d: 'Riders 10% stronger', o: 1 },
  s: { n: 'Steady hands', d: 'Shooters 10% stronger', o: 1 },
  cash: { n: 'Creative accounts', d: 'Cash income up 8%', o: 1 },
  sup: { n: 'Haulage contacts', d: 'Supplies income up 10%', o: 2 },
  train: { n: 'Recruiters', d: 'Training costs 7% less', o: 2 },
  march: { n: 'Back routes', d: 'Jobs raise 6% less alarm', o: 3 },
  heal: { n: 'Friendly doctor', d: 'More of the injured pull through', o: 3 },
  loot: { n: 'Bigger vans', d: 'Take 15% more from every hit', o: 4 },
  fort: { n: 'Lookouts', d: 'Your turf defends 6% better', o: 4 },
};
const MAXR = 5;
const KIND = {
  estate: { n: 'Estate', cash: 30, sup: 5, crew: 12, d: 'Room for 12 more crew' },
  terrace: { n: 'Terraces', cash: 45, sup: 6, crew: 5, d: 'Steady money, room for 5 crew' },
  shops: { n: 'Shops', cash: 85, sup: 4, crew: 0, d: 'Good cash' },
  docks: { n: 'Docks', cash: 35, sup: 26, crew: 0, d: 'Plenty of supplies' },
  works: { n: 'Industrial', cash: 40, sup: 20, crew: 0, d: 'Supplies and some cash' },
  night: { n: 'Nightlife', cash: 110, sup: 2, crew: 0, d: 'Big cash, draws a little heat' },
  centre: { n: 'City centre', cash: 190, sup: 8, crew: 0, d: 'The best money in the city' },
};
const D = [
  ['Larkhill Flats','terrace'],['Tanners Row','works'],['Northfield','estate'],['Beacon Estate','estate'],
  ['Chapel Street','terrace'],['Cinder Lane','works'],['Theatre Row','night'],['The Sidings','works'],
  ['Canal Side','docks'],['High Street','shops'],['The Exchange','centre'],['Station Road','shops'],
  ['Albion Wharf','docks'],['Customs House','shops'],['Market Cross','shops'],['Kiln Yard','works'],
  ['Fish Dock','docks'],['Rope Walk','terrace'],['Albert Park','terrace'],['Foundry Road','works'],
  ['Saltings','docks'],['Dog Track','night'],['Gallows Hill','estate'],['South Parade','shops'],
].map(([n, k], i) => ({ n, k, c: i % COLS, r: Math.floor(i / COLS) }));
const HOME = 22, CROSS = 14, BRIDGES = [1, 3];
function adj(i) {
  const { c, r } = D[i], o = [];
  if (c > 0) o.push(i - 1); if (c < COLS - 1) o.push(i + 1);
  if (r > 0 && !(r === 3 && !BRIDGES.includes(c))) o.push(i - COLS);
  if (r < ROWS - 1 && !(r === 2 && !BRIDGES.includes(c))) o.push(i + COLS);
  return o;
}
const F = {
  croft: { n: 'The Crofts', boss: 'Lee Croft', col: '#c8453a', st: [3, 7], ag: 1.3, gr: 1, mix: [.6, .25, .15], d: 'Violent, impatient, quick to take offence. Mostly heavies.' },
  ash: { n: 'The Ashdowns', boss: 'Victor Ashdown', col: '#8d78c4', st: [9, 10], ag: .6, gr: 1.25, mix: [.2, .2, .6], d: 'Old money in the city centre. Slow to anger, hard to shift. Mostly shooters.' },
  pike: { n: 'The Pikes', boss: 'Maureen Pike', col: '#4f8fc4', st: [12, 16], ag: .95, gr: 1.05, mix: [.45, .1, .45], d: 'Run the docks. Maureen never forgets a slight.' },
  thorne: { n: 'The Thornes', boss: 'Sylvia Thorne', col: '#c4668c', st: [0, 4], ag: .8, gr: 1.05, mix: [.15, .65, .2], d: 'Smiles at you until the day she does not need you. Mostly riders.' },
};
const LT = {
  dougie: { n: 'Dougie Marsh', t: 'h', c: 0, rank: 0, pk: 'loyal', p: 'Learns 25% faster', b: 'Came up with you. Did four years and never said a word.' },
  nell: { n: 'Nell Carraway', t: 'r', c: 900, rank: 0, pk: 'fast', p: 'Riders move further in a fight', b: 'Drove getaway at nineteen. Never been caught.' },
  finch: { n: 'Ray Finch', t: 's', c: 2600, rank: 1, pk: 'loot', p: 'Takes 40% more cash', b: 'Washed money for a bank until the bank noticed.' },
  carla: { n: 'Carla Voss', t: 's', c: 5200, rank: 1, pk: 'care', p: 'Loses 25% fewer crew', b: 'Never raises her voice. People listen harder.' },
  stan: { n: 'Stan Pruitt', t: 'h', c: 12000, rank: 2, pk: 'breach', p: 'Ignores half of any lookouts', b: 'Nobody has kept a door shut on him yet.' },
  jude: { n: 'Jude Amory', t: 'r', c: 16000, rank: 2, pk: 'quiet', p: 'Hits bring no heat, jobs run quieter', b: 'You will not know he was there until Monday.' },
  ada: { n: 'Ada Lomax', t: 's', c: 38000, rank: 3, pk: 'edge', p: 'Bonus against the crew she beats is larger', b: 'Ran a crew of her own. They are all inside now. She is not.' },
  gov: { n: 'The Governor', t: 'h', c: 90000, rank: 4, pk: 'boss', p: 'Everyone he leads is 20% stronger', b: 'Ran this city in the eighties. Wants to see it done properly.' },
};
const JOBS = [
  { id: 'debt', n: 'Collect a debt', d: 'A bookmaker is three weeks late. Remind him who he owes.', crew: 3, t: 12, cash: 90, sup: 0, heat: 2, resp: 4, risk: .05, rank: 0 },
  { id: 'boot', n: 'Move stolen stock', d: 'Pallets with no paperwork. Gone by morning, cash only.', crew: 4, t: 25, cash: 130, sup: 18, heat: 2, resp: 5, risk: .06, rank: 0 },
  { id: 'cards', n: 'Back-room card game', d: 'High stakes, locked door. The house takes ten per cent.', crew: 6, t: 60, cash: 380, sup: 0, heat: 4, resp: 9, risk: .1, rank: 0 },
  { id: 'lorry', n: 'Lorry hijack', d: 'The driver has been paid to look the other way.', crew: 10, t: 80, cash: 220, sup: 130, heat: 9, resp: 16, risk: .16, rank: 1 },
  { id: 'door', n: 'Run the doors', d: 'Your people on every club in the strip. Nothing gets in without you knowing.', crew: 14, t: 180, cash: 1300, sup: 0, heat: 7, resp: 24, risk: .1, rank: 1 },
  { id: 'fight', n: 'Unlicensed fight night', d: 'Bare knuckle, sixty quid a head, and you hold the book.', crew: 20, t: 240, cash: 2100, sup: 60, heat: 11, resp: 40, risk: .15, rank: 2 },
  { id: 'port', n: 'Container job', d: 'One container disappears between the ship and the gate.', crew: 30, t: 300, cash: 1500, sup: 700, heat: 14, resp: 55, risk: .2, rank: 2 },
  { id: 'casino', n: 'Casino weekend', d: 'Rich men losing money all weekend, most of it to you.', crew: 40, t: 480, cash: 6200, sup: 0, heat: 13, resp: 90, risk: .18, rank: 3 },
  { id: 'gold', n: 'The bullion van', d: 'Years of planning. If it goes wrong, everyone goes down for it.', crew: 70, t: 720, cash: 14500, sup: 500, heat: 28, resp: 220, risk: .3, rank: 4 },
];
// The campaign. Each objective: [id, text, done?, reward, where to go]
const CAMP = [
  { n: 'The Beginning', t: 'You have a rented lock-up in Gallows Hill and thirteen people who trust you. A local crew thinks the estate is theirs. Correct them, then start earning.', o: [
    ['debt', 'Complete your first debt collection', s => s.st.debts >= 1, { cash: 200 }, 'jobs'],
    ['flip', 'Buy something cheap and sell it for a profit', s => (s.st.flips || 0) >= 1, { cash: 250, fav: 1 }, 'jobs'],
    ['home', 'Take control of Gallows Hill', s => s.d[HOME].o === 'me', { cash: 300, sup: 60, fav: 1 }, 'turf'],
    ['crew', 'Recruit your first crew: train 10', s => s.st.trained >= 10, { sup: 80, fav: 1 }, 'crew'],
    ['thou', 'Make your first £1,000', s => s.st.earned >= 1000, { cash: 400 }, 'jobs'],
    ['est', 'Establish your headquarters: reach level 2', s => s.b.hq >= 2, { cash: 400, fav: 1 }, 'hq']] },
  { n: 'Expanding Business', t: 'Gallows Hill is yours and people have noticed. There is money in the shops at Market Cross. There is also Maureen Pike, who runs the docks and does not like new neighbours.', u: 'Businesses in your districts, the safe house, solicitor, vault and counting house. Specialists will come looking for work, and there is a jeweller’s worth planning for', o: [
    ['biz', 'Open a second business', s => s.d.filter(d => d.o === 'me' && d.biz).length >= 2, { cash: 500, sup: 80 }, 'turf'],
    ['spec', 'Recruit a specialist lieutenant', s => Object.keys(s.lt).length >= 2, { cash: 500, fav: 2 }, 'crew'],
    ['cross', 'Capture Market Cross', s => s.d[CROSS].o === 'me', { cash: 1200, sup: 150, fav: 1 }, 'turf'],
    ['round', 'Collect from three businesses in one round', s => s.st.round >= 3, { cash: 900 }, 'turf'],
    ['safe', 'Open the safe house', s => s.b.safe >= 1, { sup: 150, fav: 1 }, 'hq'],
    ['pike', 'Settle things with the Pikes: agree a truce, see them off, or take their turf', s => s.st.held >= 1 || s.st.truce >= 1 || s.st.famTaken >= 1, { cash: 1500, fav: 2 }, 'fam'],
    ['firm', 'Become a Firm', s => s.rank >= 1, { cash: 1500, sup: 200, fav: 2 }, 'hq']] },
  { n: 'City Underworld', t: 'You are no longer a local problem. The Crofts, the Thornes and the Ashdowns all know your name, and none of them intends to share. From here every family will come for you.', u: 'The back office and its four research trees. All four families are now in play', o: [
    ['fam3', 'Take three districts from rival families', s => s.st.famTaken >= 3, { cash: 3000, sup: 400, fav: 2 }, 'turf'],
    ['res3', 'Finish three levels of research', s => s.st.res >= 3, { cash: 2500, fav: 2 }, 'hq'],
    ['outfit', 'Become an Outfit', s => s.rank >= 2, { cash: 5000, sup: 600, fav: 3 }, 'hq'],
    ['bag', 'Put a bagman on the payroll: counting house level 4', s => s.b.count >= 4, { cash: 4000 }, 'hq'],
    ['score', 'Plan and pull off a big score', s => (s.st.scores || 0) >= 1, { cash: 5000, fav: 3 }, 'jobs'],
    ['lt5', 'Get a lieutenant to level 5', s => Object.values(s.lt).some(l => l.lv >= 5), { cash: 3000, fav: 2 }, 'crew'],
    ['ten', 'Control 10 districts', s => own(s).length >= 10, { cash: 8000, sup: 900, fav: 3 }, 'turf'],
    ['synd', 'Become a Syndicate', s => s.rank >= 3, { cash: 15000, sup: 1500, fav: 4 }, 'hq']] },
  { n: 'King of the City', t: 'One family has sat at the top for forty years. Victor Ashdown has invited you to lunch, which is how he tells people their time is up. Decline.', u: 'The final territories', o: [
    ['exch', 'Take The Exchange', s => s.d[10].o === 'me', { cash: 15000, fav: 5 }, 'turf'],
    ['ash', 'Finish the Ashdowns', s => !s.fam.ash.alive, { cash: 20000, fav: 5 }, 'turf'],
    ['mafia', 'Become a Mafia family', s => s.rank >= 4, { cash: 40000, sup: 3000, fav: 5 }, 'hq'],
    ['king', 'Control 18 districts', s => own(s).length >= 18, { cash: 50000, fav: 10 }, 'turf']] },
];
// ---- after the campaign: chapters without end. Each has four targets measured from the night it began
const fm = n => '£' + Math.round(n).toLocaleString('en-GB'), nice = n => { const p = Math.pow(10, Math.max(1, Math.floor(Math.log10(n)) - 1)); return Math.round(n / p) * p; };
const KINDS = {
  take: { v: s => s.st.famTaken, n: (s, r) => Math.min(8, 2 + Math.floor(r / 2)), t: n => `Take ${n} districts from rival families`, go: 'turf' },
  held: { v: s => s.st.held, n: (s, r) => Math.min(6, 2 + Math.floor(r / 3)), t: n => `See off ${n} attacks`, go: 'turf' },
  score: { v: s => s.st.scores || 0, n: (s, r) => Math.min(3, 1 + Math.floor(r / 3)), t: n => `Pull off ${n > 1 ? n + ' big scores' : 'a big score'}`, go: 'jobs' },
  flip: { v: s => s.st.flipCash || 0, n: s => nice(G.PLAY.W(s) * 3), t: n => `Make ${fm(n)} profit from deals`, go: 'jobs', m: 1 },
  coll: { v: s => s.st.collected, n: s => nice(till(s).rate * 24 + 2000), t: n => `Collect ${fm(n)} from your businesses`, go: 'turf', m: 1 },
  jobs: { v: s => s.st.jobs, n: (s, r) => 6 + Math.min(10, r), t: n => `Finish ${n} jobs or debts`, go: 'jobs' },
  hq: { v: s => s.b.hq, ok: s => bCost(s, 'hq').cash + supCost(s, bCost(s, 'hq').sup) < (income(s).cash + till(s).rate) * 24, n: () => 1, t: (n, b) => `Raise your headquarters to level ${b + n}`, go: 'hq' },
  res: { v: s => s.st.res, n: (s, r) => 2 + Math.floor(r / 4), t: n => `Finish ${n} levels of research`, go: 'hq' },
  circ: { v: s => s.circ || 0, n: () => 3, t: n => `Win ${n} fights on the Circuit`, go: 'jobs' },
  gear: { v: s => s.st.gear || 0, n: () => 2, t: n => `Win ${n} pieces of equipment`, go: 'jobs' },
  rat: { v: s => s.st.rats || 0, n: () => 1, t: () => 'Find the next informant', go: 'crew' },
};
const NAMES = ['Heavy Is the Head', 'Old Debts', 'New Money', 'The Long Winter', 'Knives Out', 'A Seat at the Table', 'Blood and Business', 'No Friends Here', 'The Price of Peace', 'Everyone Wants the Crown'];
const PERK = {
  cash: { n: 'Deeper pockets', d: 'All income up 6%' }, wage: { n: 'Loyalty', d: 'Nightly costs down 6%' }, hard: { n: 'Hard reputation', d: 'All crew 6% stronger' }, deal: { n: 'Silver tongue', d: 'Buyers pay 5% more' },
  cool: { n: 'Friends in the force', d: 'Heat drops 10% faster' }, quiet: { n: 'Light feet', d: 'Jobs raise 6% less alarm' }, room: { n: 'More beds', d: 'Room for 20 more crew' },
};
const pk = (s, k) => (s.perk && s.perk[k]) || 0;
function reign(s) { // set up the next endless chapter, and bring somebody back to spoil it
  const r = s.ch - CAMP.length, all = Object.keys(KINDS).filter(k => (!KINDS[k].ok || KINDS[k].ok(s)) && (k !== 'res' || Object.keys(R).some(q => (s.res[q] || 0) < root.G.maxOf(s, q)))).sort(() => rnd() - .5), ks = ['take', ...all.filter(k => k !== 'take').slice(0, 3)];
  s.gen = ks.map(k => ({ k, n: KINDS[k].n(s, r), b: KINDS[k].v(s) })); s.reign = r;
  const back = comeback(s, r < 3 ? 1 : 2);
  s.back = back || 'The families that are left have been spending. Expect them to be stronger than you remember.'; s.calm = Math.max(s.calm, s.now + 360);
}
function outsiders(s) { // once you are on top, somebody always wants a piece of it
  if (s.ch < 3 || s.inc.length || s.now < s.calm || rnd() > .42) return; const edge = own(s).filter(i => i !== HOME), live = Object.keys(F).filter(o => !(s.fam[o].truce > s.now)), o = live[Math.floor(rnd() * live.length)]; if (!edge.length || !o) return;
  const n = Math.max(famBase(s, o) * .9, crewAll(s) * .42) * (.75 + rnd() * .5), i = edge[Math.floor(rnd() * edge.length)]; s.inc.push({ o, d: i, f: mix(o, n), end: s.now + 70 + rnd() * 105 }); s.calm = s.now + 360; log(s, F[o].n + ' are heading for ' + D[i].n, 'bad');
}
function comeback(s, want) { // beaten families do not stay beaten
  const back = [], pool = Object.keys(F).filter(o => !s.fam[o].alive).sort(() => rnd() - .5).slice(0, want), free = own(s).filter(i => i !== HOME).sort((a, b) => D[a].r - D[b].r || rnd() - .5);
  pool.forEach(o => { const f = s.fam[o]; f.alive = true; f.rel = -30; f.truce = 0; f.next = s.now + 60; const got = free.splice(0, 3); got.forEach(i => { setOwner(s, i, o); s.d[i].seen = -1; }); const size = Math.max(famBase(s, o) * .8, crewAll(s) * .34); f.army = size * 1.5; got.forEach(i => { s.d[i].g = mix(o, size * (.85 + rnd() * .3)); s.d[i].f = 1 + Math.floor(rnd() * 2); }); back.push([o, got]); });
  return back.map(([o, g]) => `${F[o].boss} is back, with new money behind ${o === 'pike' || o === 'thorne' ? 'her' : 'him'}, and has taken ${g.map(i => D[i].n).join(', ')}.`).join(' ');
}
const chapter = (s, n = s.ch, part = n === s.ch ? s.part || 0 : 0) => { if (n <= CAMP.length) { const C = CAMP[n - 1], P = part && (C.parts || [])[part - 1], q = P || C; return { n: P ? P.n : C.n, t: q.t + (P && s.news ? ' ' + s.news : ''), u: P ? '' : C.u, part: part + 1, of: 1 + (C.parts || []).length, ch: C.n, o: (n === 1 && !part && n === s.ch && root.G.origGoal && root.G.origGoal(s) ? [root.G.origGoal(s), ...q.o] : q.o).map(o => typeof o[3] === 'function' ? Object.assign(o.slice(), { 3: o[3](s) }) : o) }; } const r = n - CAMP.length; return { n: NAMES[(r - 1) % NAMES.length], t: `You run the city. That is when it gets expensive. ${s.back || ''}`, u: 'Every chapter from here pays more and pushes harder. Buildings, businesses and research can go higher than before', o: (s.gen || []).map((g, i) => { const K = KINDS[g.k]; return [`g${n}-${i}`, K.t(g.n, g.b), q => K.v(q) - g.b >= g.n, { cash: nice(G.PLAY.W(s) * 1.5), fav: 2 }, K.go, q => [Math.max(0, Math.min(g.n, K.v(q) - g.b)), g.n, K.m]]; }) }; };
const maxB = s => s.won ? 40 : [4, 6, 8, 12][s.ch - 1] || MAXB, maxR = s => s.won ? 15 : s.ch > 3 ? 8 : MAXR, maxBiz = s => s.won ? 12 : s.ch > 3 ? 8 : MAXBIZ, maxKit = s => s.won ? 25 : 10;
// ---- what it costs to keep all this going, every night
const PAY = [4, 7, 12, 20, 32];
function bill(s) { const w = PAY[s.rank] * (1 + .12 * (s.reign || 0)), k = ((s.way || 0) >= 5 ? .94 : 1) * Math.pow(.94, pk(s, 'wage')) * Math.pow(.97, lvl(s, 'wage')), crew = crewAll(s) * w * k, lts = Object.values(s.lt).reduce((a, l) => a + l.lv, 0) * w * 2.2 * k, pros = (s.pros || []).reduce((a, p) => a + p.sk, 0) * w * 3 * k, keep = own(s).reduce((a, i) => a + (s.d[i].biz || 0) * KIND[D[i].k].cash * .32 + s.d[i].f * w * 2, 0) * k; return { crew: Math.round(crew), lts: Math.round(lts), pros: Math.round(pros), keep: Math.round(keep), all: Math.round(crew + lts + pros + keep) }; }
// ---- the city has weeks of its own: something is on for three nights in every seven
const CITY = {
  derby: { n: 'Race week', d: 'Money everywhere. Buyers pay 25% more.' }, crack: { n: 'Police crackdown', d: 'Jobs pay 40% more, and alarms climb faster.' }, payday: { n: 'Bonus week', d: 'Debts are worth half as much again.' },
  glut: { n: 'Dock surplus', d: 'Supplies are half price.' }, war: { n: 'Open season', d: 'Invading costs half and earns double respect.' }, fight: { n: 'Fight week', d: 'The Circuit always pays out equipment.' },
};
const on = (s, k) => !!(s.city && s.city.k === k && s.night >= s.city.from && s.night < s.city.from + 3);
// ---- equipment for lieutenants
const SLOT = { arm: ['Baseball bat', 'Length of chain', 'Cricket bat', 'Silver knuckles', 'Old service revolver'], coat: ['Donkey jacket', 'Sheepskin coat', 'Leather trench', 'Savile Row overcoat', 'The Governor’s crombie'], car: ['Rusty Transit', 'Tuned saloon', 'Big German estate', 'Armoured Jaguar', 'Black Phantom'] }, TIER = ['Worn', 'Decent', 'Fine', 'Rare', 'Legendary'];
const STAT = { all: ['all crew stronger', 1], own: ['stronger with their own type', 1.8], care: ['fewer losses', 2], quiet: ['quieter jobs', 2] };
const gearOf = (s, id) => (s.gear || []).filter(g => g.on === id), worn = (s, id, k) => Math.min(k === 'care' ? 70 : k === 'quiet' ? 60 : 999, gearOf(s, id).reduce((a, g) => a + (g.st === k ? g.v : 0), 0));
function makeGear(s, stage, boss) { const r = rnd() + stage * .006 + (boss ? .22 : 0), t = r > 1.22 ? 4 : r > .98 ? 3 : r > .7 ? 2 : r > .38 ? 1 : 0, slot = ['arm', 'coat', 'car'][Math.floor(rnd() * 3)], st = Object.keys(STAT)[Math.floor(rnd() * 4)], v = Math.round((2 + t * 2.2 + Math.min(12, stage * .08)) * STAT[st][1] * (.85 + rnd() * .3)); s.uid++; return { id: s.uid, slot, t, n: SLOT[slot][t], st, v: st === 'quiet' || st === 'care' ? Math.min(35, v) : v, on: null }; }
const gearWorth = (s, g) => Math.round(G.PLAY.W(s) * (.12 + g.t * .16) / 10) * 10;
const tuneCost = g => ({ p: Math.round((4 + 3 * g.t) * Math.pow(1.25, g.up || 0)) }), stripFor = g => 4 + 5 * g.t + 2 * (g.up || 0);
const supCost = (s, n) => Math.ceil((1 - root.G.bon(s, 'buy') / 100) * (on(s, 'glut') ? .5 : 1) * n * (5 + s.rank) * (1 + .08 * (s.reign || 0)));
const hitCost = (s, f) => Math.round((on(s, 'war') ? .5 : 1) * sum(f) * PAY[s.rank] * 1.25 * (1 + .12 * (s.reign || 0)));
const OPENS = { safe: 2, sol: 2, vault: 2, count: 2, office: 3 };
const BIZ = { estate: 'Corner shop', terrace: 'Bookmaker', shops: 'Restaurant', docks: 'Cash and carry', works: 'Scrapyard', night: 'Nightclub', centre: 'Private members’ club' };
const MAXBIZ = 5, RANKAT = [[1, 0], [2, 3], [3, 2], [3, 4], [4, 4]], rankOk = (s, r) => { const [c, p] = RANKAT[r]; return s.ch > c || (s.ch === c && (s.part || 0) >= p); }, rankAt = r => `chapter ${RANKAT[r][0]}, part ${RANKAT[r][1] + 1}`;
// ---- helpers
const lvl = (s, k) => s.res[k] || 0, setOn = (s, k) => !!(s.sets && s.sets[k]);
const boost = (s, o) => { const z = { p: 'parts', f: 'files', m: 'medal' }, w = { p: .1, f: .15, m: .15 }, r = {}; Object.keys(o).forEach(k => { const x = o[k] * (1 + w[k] * lvl(s, z[k]) + root.G.bon(s, k) / 100); r[k] = Math.floor(x) + (Math.random() < x % 1 ? 1 : 0); }); return r; };
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const sum = f => T.reduce((a, t) => a + (f[t] || 0), 0);
const own = (s, o = 'me') => s.d.map((x, i) => x.o === o ? i : -1).filter(i => i >= 0);
const rnd = () => Math.random();
const pick = a => a[Math.floor(rnd() * a.length)];
const money = n => '£' + Math.round(n).toLocaleString('en-GB');
const MODE = { easy: .7, normal: 1, hard: 1.2 };
const out = s => { const f = { h: 0, r: 0, s: 0 }; s.q.forEach(q => { if (q.k === 'job' || q.k === 'march') T.forEach(t => f[t] += q.f[t]); }); return f; };
const crewAll = s => sum(s.crew) + sum(s.hurt) + sum(s.tired || {}) + sum(out(s)) + root.G.lnCrew(s);
const crewCap = s => 20 + root.G.moreCrew(s) + 6 * lvl(s, 'beds') + 20 * pk(s, 'room') + s.b.hq * 10 + s.b.safe * 16 + own(s).reduce((a, i) => a + KIND[D[i].k].crew + 3, 0);
const sc = s => 1 + .22 * (s.b.hq - 1);
function income(s) {
  const p = (setOn(s, 'signs') ? 1.05 : 1) * (1 + .03 * starOf(s, 'earn')) * (s.rank >= 3 ? 1.15 : 1) * (1 + .06 * pk(s, 'cash')); let c = 55 * Math.pow(s.b.wash, 1.45), u = 14 * Math.pow(s.b.ware, 1.4) + root.G.moreSup(s); c += root.G.moreCash(s);
  own(s).forEach(i => { const k = KIND[D[i].k]; c += k.cash * .65 * (1 + s.b.hq * .1); u += k.sup * (1 + s.b.hq * .1); });
  return { cash: c * p * (1 + .08 * (s.res.cash || 0)) * (1 + root.G.bon(s, 'cash') / 100), sup: u * p * (1 + .1 * (s.res.sup || 0)) * (1 + root.G.bon(s, 'sup') / 100) };
}
// Hybrid money: the car wash and turf pay straight in; businesses fill a till that has to be collected.
const pay3 = s => (1 + .03 * starOf(s, 'earn')) * (s.rank >= 3 ? 1.15 : 1) * (1 + .06 * pk(s, 'cash')) * (1 + .08 * (s.res.cash || 0));
const bizRate = (s, i, lv = s.d[i].biz || 0) => lv ? KIND[D[i].k].cash * (.75 + .45 * (lv - 1)) * (1 + s.b.hq * .1) * pay3(s) * (1 + .06 * lvl(s, 'till')) * (s.d[i].line ? 1.5 : 1) * root.G.bizK(s, i) : 0;
const tillMins = s => 12 + (s.b.count || 0) * 3;
const tillMax = (s, i) => bizRate(s, i) * tillMins(s) * root.G.bizCap(s, i);
const bizCost = (s, i) => { const L = s.d[i].biz || 0; return { cash: Math.round(KIND[D[i].k].cash * 9 * Math.pow(2.45, L) / 10) * 10, sup: Math.round(35 * Math.pow(1.8, L)) }; };
const till = s => { const l = own(s).filter(i => s.d[i].till >= 1); return { l, sum: l.reduce((a, i) => a + s.d[i].till, 0), max: own(s).reduce((a, i) => a + tillMax(s, i), 0), rate: own(s).reduce((a, i) => a + bizRate(s, i), 0), bonus: Math.min(.3, Math.max(0, l.length - 1) * .04) + (s.b.count || 0) * .02 + (setOn(s, 'lost') ? .05 : 0) + root.G.bon(s, 'round') / 100 }; };
const cool = s => (2 + s.b.sol * .5) * (1 + .1 * pk(s, 'cool')) * (1 + .08 * lvl(s, 'cool')) * (setOn(s, 'photos') ? 1.15 : 1) * (1 + root.G.bon(s, 'cool') / 100);
const nightHeat = s => own(s).filter(i => D[i].k === 'night').length * .4;
const safeCash = s => s.b.vault ? 600 * Math.pow(1.75, s.b.vault) * (lvl(s, 'kC') ? 3 : 1) * (1 + root.G.bon(s, 'safe') / 100) : 200;
const awayCap = s => (4 + s.b.vault) * 3600;
const bCost = (s, k) => { const L = s.b[k]; return { cash: Math.round(B[k].c * Math.pow(B[k].g || 1.98, L) / 10) * 10, sup: Math.round(B[k].s * Math.pow(1.7, L)), p: L < 3 ? 0 : Math.round((k === 'hq' ? 9 : 4) * Math.pow(1.32, L - 3)), t: Math.min(900, Math.round(B[k].t * Math.pow(B[k].gt || 1.62, L))) }; };
const rCost = (s, k) => { const L = s.res[k] || 0; return { cash: Math.round(450 * R[k].o * Math.pow(2.3, L) * (1 - root.G.bon(s, 'study') / 100)), sup: Math.round(70 * R[k].o * Math.pow(1.85, L)), f: Math.round((2 + R[k].o) * Math.pow(1.4, L)), t: Math.round(35 * R[k].o * Math.pow(1.7, L) / (1 + .08 * s.b.office)), }; };
// Training is straight away and costs money. The gym handles so many a night at a fair price, then every extra one costs more
const perNight = s => Math.round(4 + 2.5 * s.b.gym);
const tDone = s => (s.tn && s.tn.tr) || 0;
const tCost = (s, n) => { const g = perNight(s), t = tDone(s), over = x => { const o = Math.max(0, x - g); return o + o * o / (2 * g); }, base = Math.min(t + n, g) - Math.min(t, g) + over(t + n) - over(t); return { cash: Math.round(30 * (1 + .25 * s.rank) * Math.pow(.93, s.res.train || 0) * base), sup: 5 * n }; };
const enlist = (s, t, n) => { s.crew[t] += n; s.st.trained += n; s.resp += n / 3; if (s.tn) { s.tn.join = s.tn.join || {}; s.tn.join[t] = (s.tn.join[t] || 0) + n; } };
const fCost = (s, i) => ({ cash: Math.round(300 * Math.pow(1.9, s.d[i].f)), sup: Math.round(60 * Math.pow(1.7, s.d[i].f)) });
const kitCost = l => ({ sup: Math.round(80 * Math.pow(1.7, l.kit)), cash: Math.round(200 * Math.pow(1.7, l.kit)) });
const maxLv = l => 5 + 5 * (l.st || 0), MAXST = 5, promCost = (s, l) => ({ cash: Math.round(root.G.PLAY.W(s) * (3 + 2 * (l.st || 0)) / 100) * 100, m: Math.round(6 * Math.pow(1.75, l.st || 0)) });
const starOf = (s, k) => Object.values(s.lt).reduce((a, l) => a + (l.sp === k ? l.st || 0 : 0), 0);
const xpNeed = l => Math.round(40 * Math.pow(1.45, l.lv - 1));
const slots = s => ({ build: s.rank >= 3 ? 3 : s.rank >= 1 ? 2 : 1, train: 1, res: s.b.office >= 5 ? 2 : 1, job: s.rank >= 2 ? 3 : 2, march: s.rank >= 2 ? 2 : 1 });
const inQ = (s, k) => s.q.filter(q => q.k === k);
const can = (s, c) => s.cash >= (c.cash || 0) && s.sup >= (c.sup || 0) && s.fav >= (c.fav || 0) && ['p', 'f', 'm'].every(k => ((s.mat || {})[k] || 0) >= (c[k] || 0));
const pay = (s, c) => { s.cash -= c.cash || 0; s.sup -= c.sup || 0; s.fav -= c.fav || 0; ['p', 'f', 'm'].forEach(k => { if (c[k]) s.mat[k] -= c[k]; }); };
const stash = (s, o) => { s.mat = s.mat || { p: 0, f: 0, m: 0 }; Object.keys(o).forEach(k => { s.mat[k] += o[k]; }); };
const give = (s, g) => { s.cash += g.cash || 0; if (g.cash > 0) s.st.earned += g.cash; s.sup += g.sup || 0; s.fav += g.fav || 0; if (g.p || g.f || g.m) stash(s, { p: g.p || 0, f: g.f || 0, m: g.m || 0 }); s.resp += g.resp || 0; };
function log(s, m, k = '') { s.log.unshift({ m, k, t: s.now, a: s.auto ? 1 : 0, c: G.PLAY && s.nend ? G.PLAY.clock(s) : '' }); s.log.length = Math.min(s.log.length, 40); s.ping = (s.ping || 0) + 1; }
// ---- fighting
function mods(s, lead) {
  const m = { h: 1, r: 1, s: 1 }, l = lead && s.lt[lead];
  T.forEach(t => m[t] = (1 + .1 * (s.res[t] || 0)) * (1 + .06 * s.b.gym) * (s.rank >= 4 ? 1.15 : 1) * (1 + .06 * pk(s, 'hard')) * (setOn(s, 'gloves') ? 1.04 : 1) * (1 + root.G.bon(s, 'str') / 100) * (root.G.kitMul ? root.G.kitMul(s, t) : 1));
  if (l) { T.forEach(t => m[t] *= 1 + .03 * l.lv + .02 * l.kit + (LT[lead].pk === 'boss' ? .2 : 0) + (l.sp === 'fight' ? .05 * l.st : 0) + (root.G.loyK ? root.G.loyK(s, lead) : 0)); m[LT[lead].t] *= 1.1 + .02 * l.lv + .03 * l.kit; T.forEach(t => m[t] *= 1 + worn(s, lead, 'all') / 100); m[LT[lead].t] *= 1 + worn(s, lead, 'own') / 100; }
  return m;
}
function power(f, foe, m, edge = .5) {
  const n = sum(foe) || 1; let p = 0;
  T.forEach(t => { const good = (foe[BEATS[t]] || 0) / n, bad = T.reduce((a, u) => a + (BEATS[u] === t ? (foe[u] || 0) / n : 0), 0); p += (f[t] || 0) * m[t] * (1 + edge * good - .25 * bad); });
  return p * 10;
}
const one = { h: 1, r: 1, s: 1 };
const famMod = (s, o) => { const m = o === 'none' ? 1 : 1.05 + Math.min(1.1, s.fnow / 60 * .009) + .13 * (s.reign || 0); return { h: m, r: m, s: m }; };
function odds(s, i, f, lead) {
  const d = s.d[i], edge = lead && LT[lead].pk === 'edge' ? .75 : .5;
  const fort = d.f * (lead && LT[lead].pk === 'breach' ? .5 : 1);
  const a = power(f, d.g, mods(s, lead), edge), b = Math.max(1, power(d.g, f, famMod(s, d.o)) * (1 + .15 * fort));
  return { a, b, r: a / b };
}
function chance(r) { return clamp(.5 + (r - 1) * 2.4, .02, .98); }
function clash(a, b) {
  const r = Math.max(.01, a * (.9 + rnd() * .2) / Math.max(1, b * (.9 + rnd() * .2))), win = r > 1, q = win ? r : 1 / r;
  const w = clamp(.42 * Math.pow(q, -1.6), .02, .42), l = clamp(.45 + .25 * (q - 1), .45, .9);
  return { win, la: win ? w : l, lb: win ? l : w };
}
function hit(f, p) { const o = {}; T.forEach(t => { o[t] = Math.min(f[t] || 0, Math.round((f[t] || 0) * p * (.85 + rnd() * .3))); }); return o; }
function wound(s, loss) { const keep = Math.min(.95, .6 + .05 * (s.res.heal || 0)); T.forEach(t => s.hurt[t] += Math.round(loss[t] * keep)); }
function xp(s, id, n) { const l = s.lt[id]; if (!l) return; l.xp += Math.round(n * (1 + root.G.bon(s, 'xp') / 100) * (LT[id].pk === 'loyal' ? 1.25 : 1)); if (l.lv >= maxLv(l)) l.xp = Math.min(l.xp, xpNeed(l)); while (l.xp >= xpNeed(l) && l.lv < maxLv(l)) { l.xp -= xpNeed(l); l.lv++; log(s, LT[id].n + ' is now level ' + l.lv, 'good'); } }
function marchTime(s, i, lead) {
  const near = i === HOME ? 0 : Math.min(...own(s).map(j => Math.abs(D[i].c - D[j].c) + Math.abs(D[i].r - D[j].r)));
  return Math.round((16 + 6 * near + D[i].r * -1 + 6) * (1 - .08 * (s.res.march || 0)) * (lead && LT[lead].pk === 'fast' ? .7 : 1));
}
const turfCap = s => Math.min(s.won ? 24 : [4, 9, 14, 24][s.ch - 1] || 24, s.b.hq >= MAXB ? 24 : 1 + s.b.hq * 2);
const reach = (s, i) => s.d[i].o !== 'me' && (i === HOME || adj(i).some(j => s.d[j].o === 'me'));
function rel(s, o, n) { if (s.fam[o]) s.fam[o].rel = clamp(s.fam[o].rel + n, -100, 100); }
function setOwner(s, i, o) {
  const was = s.d[i].o; s.d[i].o = o; s.d[i].f = 0; s.d[i].line = 0; if (was === 'me' && o !== 'me') { s.d[i].fit = []; s.d[i].ty = 0; } if (was === 'me') s.d[i].till = 0; if (o === 'me' && i === HOME && !s.d[i].biz) s.d[i].biz = 1;
  if (F[was] && !own(s, was).length && s.fam[was].alive) { s.fam[was].alive = false; log(s, F[was].n + ' are finished in this city', 'good'); if (o === 'me') { s.st.wiped++; give(s, { resp: 300, cash: 5000 }); } }
}
const rest = (s, f) => { s.tired = s.tired || { h: 0, r: 0, s: 0 }; T.forEach(t => { const up = lvl(s, 'kM') ? Math.floor(f[t] / 2) : 0; s.crew[t] += up; s.tired[t] += f[t] - up; }); }; // whoever fights is done for the night
function resolveMarch(s, q) {
  const d = s.d[q.d], from = d.o;
  if (from === 'me') { T.forEach(t => s.crew[t] += q.f[t]); return; }
  const o = odds(s, q.d, q.f, q.lead); const c = q.res || clash(o.a, o.b), pk = LT[q.lead].pk;
  const la = q.res ? c.la : hit(q.f, c.la * (pk === 'care' ? .75 : 1) * (s.kitOn && s.kitOn.vests ? (s.kitOn.vests === 2 ? .88 : .75) : 1)), lb = q.res ? c.lb : hit(d.g, c.lb), foe = { ...d.g }; wound(s, la);
  rest(s, { h: q.f.h - la.h, r: q.f.r - la.r, s: q.f.s - la.s }); T.forEach(t => { d.g[t] -= lb[t]; });
  if (pk !== 'quiet') s.heat = clamp(s.heat + (from === 'none' ? 3 : 6), 0, 100);
  const rep = { type: 'att', d: q.d, from, win: c.win, a: o.a, b: o.b, f: q.f, foe, la, lb, lead: q.lead, why: c.why };
  if (F[from]) { rel(s, from, from === 'pike' ? -35 : -22); s.fam[from].truce = 0; Object.keys(F).forEach(k => { if (k !== from && s.fam[k].hate === from) rel(s, k, 8); }); }
  if (c.win) {
    const loot = Math.round((120 + sum(foe) * 14) * (1 + .15 * (s.res.loot || 0)) * ((s.way || 0) <= -5 ? 1.12 : 1) * (pk === 'loot' ? 1.4 : 1) * (F[from] ? 1.8 : 1)), resp = (20 + Math.round(sum(foe) * 1.6)) * (on(s, 'war') ? 2 : 1);
    give(s, { cash: loot, resp }); rep.loot = loot; rep.resp = resp; s.st.taken++; if (F[from]) { s.st.famTaken++; s.fam[from].army *= .85; } if (root.G.find) root.G.find(s, 'signs');
    if (own(s).length >= turfCap(s)) { const x = Math.round(loot * .8); give(s, { cash: x }); rep.loot += x; rep.raid = 1; stash(s, { f: 2 + s.ch }); setOwner(s, q.d, 'none'); d.g = mix('none', 4 + sum(foe) * .3); log(s, `You cleared ${D[q.d].n} out and left it empty`, 'good'); } // more than you can run: hit it, empty it, leave it
    else { d.g = { h: 0, r: 0, s: 0 }; setOwner(s, q.d, 'me'); log(s, 'You took ' + D[q.d].n, 'good'); }
  } else log(s, 'The hit on ' + D[q.d].n + ' failed', 'bad');
  d.seen = s.now; xp(s, q.lead, 12 + sum(foe) * (c.win ? .9 : .4)); s.reps.push(rep);
}
function homeForce(s) { return s.crew; }
function bestLead(s) { const busy = s.q.filter(q => q.lead).map(q => q.lead); return Object.keys(s.lt).filter(k => !busy.includes(k)).sort((a, b) => s.lt[b].lv - s.lt[a].lv)[0]; }
function defence(s, i, foe) { return power(homeForce(s), foe, mods(s, bestLead(s))) * (1 + .15 * s.d[i].f) * (1 + .06 * (s.res.fort || 0)) * root.G.defAt(s, i) * .6 + 40 + s.b.hq * 15; }
function resolveIncoming(s, a) {
  const i = a.d; if (s.d[i].o !== 'me') return;
  const lead = bestLead(s), df = { ...s.crew }, pa = power(a.f, df, famMod(s, a.o)), pb = defence(s, i, a.f), c = a.res || clash(pa, pb);
  const lb = a.res ? c.lb : hit(df, c.lb * .6), la = a.res ? c.la : hit(a.f, c.la); wound(s, lb); T.forEach(t => s.crew[t] -= lb[t]);
  const rep = { type: 'def', d: i, from: a.o, win: !c.win, a: pb, b: pa, f: c.df || df, foe: a.f, la: lb, lb: la, lead, why: c.why };
  s.fam[a.o].army += sum(a.f) - sum(la);
  if (c.win) {
    const take = Math.round(Math.max(0, s.cash - safeCash(s)) * .18); s.cash -= take; rep.loot = -take;
    rep.till = Math.round(s.d[i].till || 0); if (i !== HOME) { setOwner(s, i, a.o); s.fam[a.o].alive = true; const g = Math.max(5, Math.round((sum(a.f) - sum(la)) * .5)); s.fam[a.o].army = Math.max(0, s.fam[a.o].army - g); s.d[i].g = mix(a.o, g); log(s, F[a.o].n + ' took ' + D[i].n + ' off you', 'bad'); }
    else log(s, F[a.o].n + ' turned over your headquarters', 'bad');
    s.fam[a.o].rel = Math.min(100, s.fam[a.o].rel + 12);
  } else { const r = 15 + Math.round(sum(a.f)); s.resp += r; rep.resp = r; s.st.held++; if (lead) xp(s, lead, sum(a.f) * .7); log(s, 'You held ' + D[i].n + ' against ' + F[a.o].n, 'good'); }
  s.reps.push(rep);
}
function mix(o, n) { const m = F[o] ? F[o].mix : [.4, .3, .3], f = {}; T.forEach((t, k) => f[t] = Math.max(0, Math.round(n * m[k]))); return f; }
// ---- rival families
const famBase = (s, o) => (24 + Math.min(300, s.fnow / 95) * .8) * F[o].gr * MODE[s.mode] * (1 + .1 * (s.reign || 0));
function famTurn(s, o) {
  const f = s.fam[o], P = F[o], mine = own(s, o), g = MODE[s.mode]; if (!f.alive) return;
  f.next = s.now + 45 + rnd() * 35;
  f.army += (2 + mine.length * 1.3) * P.gr * g * (1 + s.fnow / 60 * .018);
  const base = famBase(s, o);
  f.army = Math.min(f.army, base * (1.5 + mine.length * .25));
  mine.forEach(i => { const d = s.d[i], cap = base * (i === 10 ? 1.4 : 1); if (sum(d.g) < cap) { const t = T[weigh(P.mix)]; d.g[t] += 1 + Math.floor(cap / 18); } if (rnd() < .02 && d.f < 3) d.f++; });
  if (f.rel < 0) f.rel += .4;
  const tg = new Set(); mine.forEach(i => adj(i).forEach(j => { if (s.d[j].o !== o) tg.add(j); }));
  if (rnd() > .35 * P.ag + .1) return;
  let best = null, bv = 0;
  tg.forEach(j => {
    const w = s.d[j].o; let need, v = KIND[D[j].k].cash / 60;
    if (w === 'me') {
      if (s.ch < 2 || (s.ch === 2 && o !== 'pike') || s.fnow < 420 || s.now < s.calm || f.truce > s.now || f.rel > 35 || s.inc.length) return;
      need = defence(s, j, mix(o, 20)) / (10 * famMod(s, o).h) * (.8 + rnd() * .35); v *= 1 + (-f.rel / 60);
    } else { if (w !== 'none' && mine.length >= 7) return; if (w === 'ash' && own(s, 'ash').length <= 2) return; if (j === HOME) return; if (w === 'none' && mine.length >= 6) return; need = sum(s.d[j].g) * (1 + .15 * s.d[j].f) * 1.25 + 2; if (w === f.hate) v *= 1.5; if (w !== 'none') v *= .6; }
    if (f.army > need && v > bv) { bv = v; best = { j, w, need }; }
  });
  if (!best) return;
  const n = Math.min(f.army, best.need * 1.25), force = mix(o, n);
  if (best.w === 'me') { f.army -= sum(force); s.inc.push({ o, d: best.j, f: force, end: s.nend + 70 + rnd() * 105 }); s.calm = s.nend + 330 + rnd() * 420; log(s, F[o].n + ' are heading for ' + D[best.j].n, 'bad'); s.alarm = (s.alarm || 0) + 1; return; }
  f.army -= n * .6;
  if (rnd() < .75) { const w = best.w; setOwner(s, best.j, o); s.d[best.j].g = mix(o, Math.max(4, n * .5)); log(s, F[o].n + ' took ' + D[best.j].n + (F[w] ? ' from ' + F[w].n : '')); if (F[w]) s.fam[w].hate = o; }
  else s.d[best.j].g = hit3(s.d[best.j].g);
}
const hit3 = g => { const o = {}; T.forEach(t => o[t] = Math.ceil(g[t] * .6)); return o; };
const weigh = m => { let r = rnd(); for (let i = 0; i < 3; i++) if ((r -= m[i]) < 0) return i; return 2; };
// ---- events. Each option: [label, effect(s, o) => what happened, allowed?(s)]
const amt = s => Math.round((150 + income(s).cash * 2.4) / 10) * 10;
const EV = {
  needles: { ok: s => (s.st.drugs || 0) > 1 || own(s).some(i => s.d[i].line), n: 'A mother from the flats', p: s => `She has found needles in the stairwell where her kids play. She is not frightened of you. She wants ${money(amt(s) * .8)} spent putting it right, and none of it sold on her landing again.`, o: [
    ['Pay, and keep it off the estate', s => { s.cash -= amt(s) * .8; s.resp += 60; s.heat = clamp(s.heat - 12, 0, 100); own(s).forEach(i => { if (KIND[D[i].k] === KIND.estate) s.d[i].line = 0; }); return 'New lights, new doors, clean stairs. She does not thank you. She does nod.'; }, s => s.cash >= amt(s) * .8],
    ['Shut the door on her', s => { s.resp = Math.max(0, s.resp - 45); s.heat = clamp(s.heat + 12, 0, 100); return 'By the morning she has told the whole estate, and somebody has told the police.'; }]] },
  pikes: { fam: 1, once: 1, n: 'Maureen Pike', p: s => `“The docks are mine. The road to the docks is mine. You pay ${money(amt(s) * 1.3)} and we stay strangers.”`, o: [
    ['Pay her', s => { s.cash -= amt(s) * 1.3; rel(s, 'pike', 30); return 'She counts it herself, slowly. You could ask her for a proper truce now.'; }, s => s.cash >= amt(s) * 1.3],
    ['Tell her the road is yours', s => { rel(s, 'pike', -25); s.resp += 40; return 'She smiles and puts her coat on. Post lookouts and keep people at home.'; }]] },
  copper: { n: 'A word from the station', p: s => `A detective sergeant wants ${money(amt(s))}. In return, a case file goes missing.`, o: [
    ['Pay up', s => { s.cash -= amt(s); s.heat = clamp(s.heat - 35, 0, 100); return 'The file is gone. He will be back for more.'; }, s => s.cash >= amt(s)],
    ['Tell him where to go', s => { s.heat = clamp(s.heat + 12, 0, 100); s.resp += 15; return 'He is making it personal. Your crew respect you for it.'; }]] },
  nephew: { n: 'New blood', p: () => 'A lad off the estate wants in. He has five others with him and none of them has a record.', o: [
    ['Take them on', s => { const n = Math.min(6, Math.max(0, crewCap(s) - crewAll(s))); s.crew.r += n; return n ? `${n} new riders. They have something to prove.` : 'No room for them. Build the safe house up.'; }],
    ['Turn them away', s => { s.resp += 25; return 'His mother stopped you in the street to thank you. Word gets round.'; }]] },
  van: { n: 'A van with no driver', p: () => 'Engine running, back doors open, nobody on the street.', o: [
    ['Take it', s => { if (rnd() < .6) { const g = Math.round(60 + income(s).sup * 2); s.sup += g; s.heat += 5; return `${g} supplies. Nobody came looking.`; } s.heat = clamp(s.heat + 18, 0, 100); return 'It was bait. They have your number plate now.'; }],
    ['Leave it', s => { s.heat = clamp(s.heat - 6, 0, 100); return 'Two minutes later the street was full of police.'; }]] },
  grass: { n: 'An informant', p: () => 'The police knew about last week before it happened. Someone in the crew has a second phone.', o: [
    ['Send him away for good', s => { T.some(t => s.crew[t] > 0 && (s.crew[t]--, 1)); s.heat = clamp(s.heat - 15, 0, 100); return 'He was on a train by midnight. The leak has stopped.'; }],
    ['Feed him false information', s => { if (rnd() < .55) { s.heat = clamp(s.heat - 28, 0, 100); s.resp += 20; return 'Forty officers raided an empty unit.'; } s.heat = clamp(s.heat + 14, 0, 100); return 'He worked it out, and told them that too.'; }]] },
  pub: { n: 'The Lamb is closing', p: s => `The landlord needs ${money(amt(s) * 1.5)} by Friday or the bank takes it.`, o: [
    ['Save the pub', s => { s.cash -= amt(s) * 1.5; s.resp += 80; s.fav += 1; return 'Half the estate drinks there. They know who paid.'; }, s => s.cash >= amt(s) * 1.5],
    ['Not our problem', s => { s.resp = Math.max(0, s.resp - 10); return 'People noticed.'; }]] },
  bet: { n: 'A sure thing', p: s => `The fight on Saturday is fixed, or so you are told. You could put ${money(amt(s))} on it.`, o: [
    ['Put it on', s => { const a = amt(s); if (rnd() < .45) { s.cash += a * 1.5; return `It came in. You clear ${money(a * 1.5)}.`; } s.cash -= a; return 'Nobody told the other fighter.'; }, s => s.cash >= amt(s)],
    ['Keep it in your pocket', () => 'You hear later the fix fell through.']] },
  demand: { fam: 1, n: 'A visit from the family', p: (s, o) => `${F[o].boss} wants ${money(amt(s) * 1.3)} a visit, for peace.`, o: [
    ['Pay it', (s, o) => { s.cash -= amt(s) * 1.3; s.fam[o].army += 3; rel(s, o, 30); return 'They took it without counting. For now, it holds.'; }, s => s.cash >= amt(s) * 1.3],
    ['Refuse', (s, o) => { rel(s, o, -20); s.resp += 25; return F[o].n + ' left without another word.'; }]] },
  tipoff: { fam: 1, n: 'An offer to swap', p: (s, o) => `${F[o].boss} will trade 150 of your supplies for a good price.`, o: [
    ['Do the deal', (s, o) => { s.sup -= 150; const g = amt(s) * 1.4; s.cash += g; rel(s, o, 15); return `${money(g)}, in used notes.`; }, s => s.sup >= 150],
    ['No deal', (s, o) => { rel(s, o, -5); return 'Another time, maybe.'; }]] },
};
// ---- clock
function collect(s, cut = 1) { const t = till(s), n = Math.round(t.sum * (cut < 1 ? cut : 1 + t.bonus)); if (n < 1) return 0; t.l.forEach(i => { s.d[i].till = 0; }); give(s, { cash: n }); s.st.collected += n; s.st.round = Math.max(s.st.round, t.l.length); if (cut < 1) log(s, 'The bagman brought in ' + money(n), 'good'); return n; }
function finish(s, q) {
  if (q.k === 'build') { s.b[q.id]++; s.resp += 6 + s.b[q.id] * 5; log(s, B[q.id].n + ' is now level ' + s.b[q.id], 'good'); }
  else if (q.k === 'train') { const n = Math.min(q.n, q.now || 1), one = 180 / perNight(s); s.crew[q.t] += n; s.st.trained += n; s.resp += n / 3; if (s.tn) { s.tn.join = s.tn.join || {}; s.tn.join[q.t] = (s.tn.join[q.t] || 0) + n; } if (q.n > n) s.q.push({ ...q, now: 0, n: q.n - n, end: q.now ? s.now + one : q.end + one, dur: one }); else log(s, `All ${q.all || n} ${TN[q.t].toLowerCase()} are trained`, 'good'); }
  else if (q.k === 'res') { s.res[q.id] = (s.res[q.id] || 0) + 1; s.st.res++; s.resp += 25; log(s, R[q.id].n + ' researched', 'good'); }
  else if (q.k === 'job') {
    const j = JOBS.find(x => x.id === q.id), bad = rnd() < j.risk; let loss = { h: 0, r: 0, s: 0 };
    if (bad) { loss = hit(q.f, .3); T.forEach(t => s.hurt[t] += loss[t]); }
    T.forEach(t => s.crew[t] += q.f[t] - loss[t]); s.st.jobs++; if (q.id === 'debt') s.st.debts++;
    const k = (bad ? .35 : 1) * q.sc, c = Math.round(j.cash * k), u = Math.round(j.sup * k);
    give(s, { cash: c, sup: u, resp: bad ? 0 : j.resp }); s.heat = clamp(s.heat + j.heat * (bad ? 1.6 : 1), 0, 100);
    log(s, `${j.n}: ${bad ? 'went wrong, only ' : ''}${money(c)}${u ? ' and ' + u + ' supplies' : ''}`, bad ? 'bad' : 'good');
  } else if (q.k === 'march') resolveMarch(s, q);
}
function advance(s, dt, away) {
  const inc = income(s); s.now += dt; if (!away) s.fnow += dt;
  s.cash += inc.cash * dt / 60; s.st.earned += inc.cash * dt / 60;
  own(s).forEach(i => { const m = tillMax(s, i), d = s.d[i]; if (m) d.till = Math.max(d.till || 0, Math.min(m, (d.till || 0) + bizRate(s, i) * dt / 60)); });
  if (s.b.count >= 4) { const t = till(s); if (t.sum > t.max * .5 && t.sum > 1) collect(s, .85); } s.sup += inc.sup * dt / 60;
  s.heat = clamp(s.heat - (cool(s) - (away ? 0 : nightHeat(s))) * dt / 60, 0, 100);
  s.healp = (s.healp || 0) + dt / 60 * (3 + s.b.safe * 2.5) * (1 + root.G.bon(s, 'heal') / 100);
  while (s.healp >= 1) { const t = T.find(t => s.hurt[t] > 0); if (!t) { s.healp = 0; break; } s.hurt[t]--; s.crew[t]++; s.healp--; }
  let q; while ((q = s.q.filter(x => x.end <= s.now).sort((a, b) => a.end - b.end)[0])) { s.q.splice(s.q.indexOf(q), 1); finish(s, q); }
}
function tick(s, dt) {
  if (!s.started) return;
  advance(s, dt);
  s.inc.filter(a => a.end <= s.now).forEach(a => { s.inc.splice(s.inc.indexOf(a), 1); resolveIncoming(s, a); });
  Object.keys(F).forEach(o => { if (s.now >= s.fam[o].next) famTurn(s, o); });
  if (s.now >= s.nextRaid) {
    s.nextRaid = s.now + 180;
    if (s.heat > 60 && rnd() < (s.heat - 55) / 90) {
      const k = Math.max(.1, (1 - .06 * s.b.sol) * (1 - root.G.bon(s, 'raid') / 100)), c = Math.round(Math.max(0, s.cash - safeCash(s)) * .2 * k), u = Math.round(s.sup * .15 * k), l = hit(s.crew, .06 * k);
      s.cash -= c; s.sup -= u; T.forEach(t => s.crew[t] -= l[t]); s.heat = clamp(s.heat - 40, 0, 100); s.st.raids++;
      const dr = (s.goods || []).filter(g => g.drug); if (dr.length) { s.goods = s.goods.filter(g => !g.drug); s.tab = s.tab.filter(o => o.t !== 'buy' || s.goods.some(g => g.id === o.id)); } own(s).forEach(i => { s.d[i].line = 0; }); const ar = root.G.raidArms ? root.G.raidArms(s) : 0;
      s.reps.push({ type: 'raid', arms: ar, cash: c, sup: u, crew: sum(l), drugs: dr.map(g => g.n) }); log(s, 'Police raid. They took ' + money(c), 'bad');
    }
  }
  if (s.now >= s.nextEv && !s.ev) {
    const fams = Object.keys(F).filter(o => s.fam[o].alive && !(s.fam[o].truce > s.now) && (s.ch > 2 || o === 'pike')); let id = pick(Object.keys(EV).filter(k => k !== s.lastEv && !EV[k].once && (!EV[k].ok || EV[k].ok(s)) && (!EV[k].fam || (fams.length && s.ch > 1))));
    s.ev = { id, o: EV[id].fam ? pick(fams) : null }; s.lastEv = id; s.nextEv = s.now + 270 + rnd() * 270;
  }
}
function awayFor(s, secs) {
  if (!s.started || secs < 5) return null;
  const n = Math.min(secs, awayCap(s)), c = s.cash, u = s.sup, freeze = [...s.inc];
  // Rivals and police wait while you are away; timers and income carry on.
  let left = n; while (left > 0) { const st = Math.min(30, left); advance(s, st, true); left -= st; }
  freeze.forEach(a => a.end += n); s.calm += n; s.nextEv += n; s.nextRaid += n; Object.values(s.fam).forEach(f => { f.next += n; if (f.truce) f.truce += n; });
  return { secs, n, cash: Math.round(s.cash - c), sup: Math.round(s.sup - u) };
}
// ---- things the player can do. Each returns '' when done, or why not.
const A = {
  build(s, k) {
    if (OPENS[k] > s.ch && !s.b[k]) return 'Opens in chapter ' + OPENS[k];
    if (s.b[k] >= maxB(s)) return s.won || s.ch > 3 ? 'Already at the top level' : 'As high as it goes until the next chapter'; if (k !== 'hq' && s.b[k] >= s.b.hq) return 'Needs a bigger headquarters first';
    if (inQ(s, 'build').some(q => q.id === k)) return 'Already being worked on'; if (inQ(s, 'build').length >= slots(s).build) return 'The builders are busy';
    const c = bCost(s, k); if (!can(s, c)) return 'You cannot afford that'; pay(s, c); s.q.push({ k: 'build', id: k, end: s.now + c.t, dur: c.t }); return '';
  },
  train(s, t, n) {
    n = Math.floor(n); if (!(n > 0)) return 'Pick how many'; if (crewAll(s) + n > crewCap(s)) return 'No room. Build the safe house or take more turf';
    const c = tCost(s, n); if (!can(s, c)) return 'You cannot afford that'; pay(s, c); if (s.tn) s.tn.tr = tDone(s) + n; enlist(s, t, n); return '';
  },
  callin(s, t) { const n = Math.min(perNight(s), crewCap(s) - crewAll(s)); if (s.fav < 1) return 'Needs 1 favour'; if (n < 1) return 'No room. Build the safe house or take more turf'; s.fav--; enlist(s, t, n); return ''; },
  research(s, k) {
    if ((s.res[k] || 0) >= root.G.maxOf(s, k)) return 'Fully improved'; if (root.G.locked(s, k)) return `Needs ${root.G.locked(s, k)} more level${root.G.locked(s, k) > 1 ? 's' : ''} in this tree first`; if (s.b.office < R[k].o + Math.floor((s.res[k] || 0) / 2)) return 'Needs back office level ' + (R[k].o + Math.floor((s.res[k] || 0) / 2));
    if (inQ(s, 'res').some(q => q.id === k)) return 'Already being worked on'; if (inQ(s, 'res').length >= slots(s).res) return 'The office is busy'; const c = rCost(s, k); if (!can(s, c)) return 'You cannot afford that'; pay(s, c); s.q.push({ k: 'res', id: k, end: s.now + c.t, dur: c.t }); return '';
  },
  job(s, id) {
    const j = JOBS.find(x => x.id === id); if (s.rank < j.rank) return 'You need to be ' + RANKS[j.rank].n; if (inQ(s, 'job').length >= slots(s).job) return 'No one free to run it';
    if (inQ(s, 'job').some(q => q.id === id)) return 'Already on it'; if (sum(s.crew) < j.crew) return `Needs ${j.crew} free crew`;
    const f = { h: 0, r: 0, s: 0 }; for (let n = 0; n < j.crew; n++) { const t = T.slice().sort((a, b) => (s.crew[b] - f[b]) - (s.crew[a] - f[a]))[0]; f[t]++; }
    T.forEach(t => s.crew[t] -= f[t]); s.q.push({ k: 'job', id, f, sc: sc(s), end: s.now + j.t, dur: j.t }); return '';
  },
  march(s, i, f, lead) {
    if (!reach(s, i)) return 'Too far from your turf'; if (!sum(f)) return 'Send somebody'; if (!s.lt[lead]) return 'Pick a lieutenant'; if (s.q.some(q => q.lead === lead)) return LT[lead].n + ' is out already';
    if (own(s).length + inQ(s, 'march').length >= turfCap(s)) return `You can only run ${turfCap(s)} districts for now. A bigger headquarters or the next chapter raises it`;
    if (inQ(s, 'march').length >= slots(s).march) return 'A hit is already under way'; if (s.q.some(q => q.k === 'march' && q.d === i)) return 'Already on the way there'; if (T.some(t => f[t] > s.crew[t] || f[t] < 0)) return 'Not that many free';
    if (F[s.d[i].o] && s.fam[s.d[i].o].truce > s.now) { s.resp = Math.max(0, s.resp - 40); log(s, 'You broke a truce. People will remember', 'bad'); Object.keys(F).forEach(o => rel(s, o, -12)); }
    const dur = marchTime(s, i, lead); T.forEach(t => s.crew[t] -= f[t]); s.q.push({ k: 'march', d: i, f: { ...f }, lead, end: s.now + dur, dur }); return '';
  },
  biz(s, i) { const d = s.d[i], L = d.biz || 0; if (d.o !== 'me') return 'Not your district'; if (!L && s.ch < 2) return 'Opens in chapter 2'; if (L >= maxBiz(s)) return 'Already at the top level'; const c = bizCost(s, i); if (!can(s, c)) return 'You cannot afford that'; pay(s, c); d.biz = L + 1; s.resp += 8; log(s, `${root.G.bizName(s, i)} in ${D[i].n} is ${L ? 'now level ' + d.biz : 'open'}`, 'good'); return ''; },
  line(s, i) { const d = s.d[i]; if (d.o !== 'me' || !d.biz) return 'Open a business here first'; if (s.ch < 2) return 'Opens in chapter 2'; d.line = d.line ? 0 : 1; if (d.line) { s.heat = clamp(s.heat + 2, 0, 100); log(s, `You are dealing out of the ${root.G.bizName(s, i).toLowerCase()} in ${D[i].n}`); } return ''; },
  collect(s) { const n = collect(s); if (!n) return 'Nothing to collect yet'; log(s, 'Collected ' + money(n), 'good'); return ''; },
  scout(s, i) { const c = { cash: Math.round(40 * sc(s)) }; if (!can(s, c)) return 'You cannot afford that'; pay(s, c); s.d[i].seen = s.now; return ''; },
  fort(s, i) { if (s.d[i].f >= 5) return 'As many as it needs'; const c = fCost(s, i); if (!can(s, c)) return 'You cannot afford that'; pay(s, c); s.d[i].f++; s.st.fort++; return ''; },
  wear(s, x) { const [id, lt] = x.split('|'), g = s.gear.find(g => g.id === +id); if (!g || !s.lt[lt]) return 'Gone'; if (g.on === lt) { g.on = null; return ''; } gearOf(s, lt).forEach(o => { if (o.slot === g.slot) o.on = null; }); g.on = lt; return ''; },
  promote(s, x) { const [id, sp] = x.split('|'), l = s.lt[id]; if (!l) return 'Gone'; if ((l.st || 0) >= MAXST) return 'Nobody ranks higher'; if (l.lv < maxLv(l)) return `Needs to be level ${maxLv(l)} first`; if (!l.sp && !sp) return 'Pick what they will be known for'; const c = promCost(s, l); if (!can(s, c)) return 'You need more medals or cash'; pay(s, c); l.sp = l.sp || sp; l.st = (l.st || 0) + 1; s.resp += 60; log(s, LT[id].n + ' has been promoted', 'good'); return ''; },
  tune(s, id) { const g = s.gear.find(g => g.id === +id); if (!g) return 'Gone'; if ((g.up || 0) >= 10) return 'As good as it gets'; const c = tuneCost(g); if (!can(s, c)) return 'Not enough parts'; pay(s, c); g.v0 = g.v0 || g.v; g.up = (g.up || 0) + 1; g.v = Math.round(g.v0 * (1 + .1 * g.up)); if (g.st === 'quiet' || g.st === 'care') g.v = Math.min(45, g.v); return ''; },
  strip(s, id) { const i = s.gear.findIndex(g => g.id === +id); if (i < 0) return 'Gone'; stash(s, { p: stripFor(s.gear[i]) }); s.gear.splice(i, 1); return ''; },
  sellGear(s, id) { const i = s.gear.findIndex(g => g.id === +id); if (i < 0) return 'Gone'; s.cash += gearWorth(s, s.gear[i]); s.gear.splice(i, 1); return ''; },
  swap(s, id) { const i = +id.split('-')[1]; if (!s.gen || !s.gen[i] || s.got[id]) return 'Cannot change that one'; if (s.fav < 3) return 'Needs 3 favours'; const have = s.gen.map(g => g.k), k = Object.keys(KINDS).filter(k => !have.includes(k) && (!KINDS[k].ok || KINDS[k].ok(s))).sort(() => rnd() - .5)[0]; if (!k) return 'Nothing to change it for'; s.fav -= 3; s.gen[i] = { k, n: KINDS[k].n(s, s.reign), b: KINDS[k].v(s) }; return ''; },
  supply(s, n) { n = Math.ceil(n); const c = supCost(s, n); if (!(n > 0)) return 'Nothing needed'; if (s.cash < c) return 'You cannot afford that'; s.cash -= c; s.sup += n; return ''; },
  perk(s, k) { if (!s.pick || !s.pick.includes(k)) return 'Already chosen'; s.perk = s.perk || {}; s.perk[k] = pk(s, k) + 1; s.pick = null; log(s, PERK[k].n + ': ' + PERK[k].d.toLowerCase(), 'good'); return ''; },
  leave(s, i) { if (i === HOME || s.d[i].o !== 'me') return 'You cannot walk away from that'; setOwner(s, i, 'none'); s.d[i].g = { h: 4, r: 4, s: 4 }; return ''; },
  hire(s, id) { const l = LT[id]; if (s.rank < l.rank) return 'You need to be ' + RANKS[l.rank].n; if (!can(s, { cash: l.c })) return 'You cannot afford that'; s.cash -= l.c; s.lt[id] = { lv: 1 + l.rank, xp: 0, kit: 0 }; log(s, l.n + ' has joined', 'good'); return ''; },
  kit(s, id) { const l = s.lt[id]; if (l.kit >= maxKit(s)) return 'Fully equipped'; const c = kitCost(l); if (!can(s, c)) return 'You cannot afford that'; pay(s, c); l.kit++; return ''; },
  cool(s) { const c = { cash: Math.round(120 * sc(s) + income(s).cash * .5) }; if (s.heat < 5) return 'Nobody is looking'; if (!can(s, c)) return 'You cannot afford that'; pay(s, c); s.heat = clamp(s.heat - 25, 0, 100); return ''; },
  rush(s, q) { const c = q.k === 'train' ? 1 : Math.ceil((q.end - s.now) / 180); if (s.fav < c) return `Needs ${c} favour${c > 1 ? 's' : ''}`; s.fav -= c; s.q.splice(s.q.indexOf(q), 1); if (q.k === 'train') { q.now = perNight(s); } q.end = s.now; finish(s, q); return ''; },
  gift(s, o) { const c = { cash: giftCost(s) }; if (!can(s, c)) return 'You cannot afford that'; pay(s, c); rel(s, o, 18); return ''; },
  truce(s, o) { const f = s.fam[o]; if (f.truce > s.now) return 'Already at peace'; if (f.rel < -10) return 'They will not sit down with you'; const c = { cash: giftCost(s) * 2 }; if (!can(s, c)) return 'You cannot afford that'; pay(s, c); f.truce = s.now + 900; s.st.truce++; log(s, 'Truce agreed with ' + F[o].n, 'good'); return ''; },
  lean(s, o) {
    const f = s.fam[o]; if (f.lean > s.now) return 'Too soon to try again'; f.lean = s.now + 300; const strong = crewAll(s) / (sum(own(s, o).reduce((a, i) => { T.forEach(t => a[t] += s.d[i].g[t]); return a; }, { h: 0, r: 0, s: 0 })) + f.army + 1);
    if (rnd() < clamp(strong * .45, .05, .8)) { const g = Math.round(giftCost(s) * 1.6); s.cash += g; rel(s, o, -12); s.resp += 20; log(s, `${F[o].n} paid you ${money(g)}`, 'good'); return ''; }
    rel(s, o, -20); log(s, F[o].boss + ' refused, and will remember it', 'bad'); return F[o].boss + ' refused, and will remember it';
  },
  claim(s, id) {
    const C = chapter(s), m = C.o.find(o => o[0] === id); if (!m || s.got[id] || !m[2](s)) return 'Not done yet'; give(s, m[3]); s.got[id] = 1; if (id === 'x1') root.G.origDone(s);
    if (C.o.every(o => s.got[o[0]])) {
      if (s.ch <= CAMP.length && (s.part || 0) < (CAMP[s.ch - 1].parts || []).length) { s.part = (s.part || 0) + 1; s.pb = root.G.partVals(s); s.reps.push({ type: 'ch', ch: s.ch, part: s.part }); if (s.ch > 2 && !(s.ch === 4 && s.part === 4)) { const bk = comeback(s, 1); if (bk) { s.news = bk; log(s, bk, 'bad'); s.calm = Math.max(s.calm, s.now + 240); } else s.news = ''; } else s.news = ''; log(s, chapter(s).n, 'good'); root.G.sceneAt(s, s.ch, s.part); return ''; }
      s.part = 0; s.news = ''; s.pb = root.G.partVals(s);
      if (s.ch > CAMP.length) s.pick = Object.keys(PERK).sort(() => rnd() - .5).slice(0, 3);
      if (s.ch < CAMP.length) { s.ch++; s.reps.push({ type: 'ch', ch: s.ch }); log(s, `Chapter ${s.ch}: ${CAMP[s.ch - 1].n}`, 'good'); root.G.sceneAt(s, s.ch, 0); if (s.ch === 2) { s.ev = { id: 'pikes', o: 'pike' }; s.calm = Math.max(s.calm, s.now + 240); } if (s.ch === 3) s.calm = Math.max(s.calm, s.now + 240); }
      else { if (!s.won) { s.won = s.now || 1; root.G.scene(s, 'vic2'); log(s, 'The city is yours', 'good'); } Object.keys(s.got).forEach(k => { if (k[0] === 'g' && k.includes('-')) delete s.got[k]; }); s.ch++; reign(s); s.reps.push({ type: 'ch', ch: s.ch }); }
    } return '';
  },
  rankup(s) { const r = RANKS[s.rank + 1]; if (!r) return 'Nothing above you'; if (!rankOk(s, s.rank + 1)) return `Opens in ${rankAt(s.rank + 1)}`; if (own(s).length < r.d || s.b.hq < r.hq || s.resp < r.resp) return 'Not there yet'; s.rank++; s.fav += 2; log(s, 'You are now a ' + r.n, 'good'); s.reps.push({ type: 'rank', r: s.rank }); return ''; },
  answer(s, n) { const e = s.ev, o = EV[e.id].o[n]; if (o[2] && !o[2](s)) return null; const m = o[1](s, e.o); s.ev = null; s.heat = clamp(s.heat, 0, 100); log(s, m); return m; },
};
const giftCost = s => Math.round((200 + income(s).cash * 1.2) * Math.pow(.93, lvl(s, 'soft')) * (1 - root.G.bon(s, 'gift') / 100) / 10) * 10;
function fresh(name = 'The Gallows Hill Mob', col = '#e3b04b', mode = 'normal') {
  const s = { v: 1, name, col, mode, started: true, now: 0, fnow: 0, cash: 500, sup: 120, fav: 3, resp: 0, heat: 5, rank: 0,
    b: { hq: 1, wash: 1, ware: 1, gym: 1, safe: 0, sol: 0, vault: 0, count: 0, office: 0 }, ch: 1, got: {}, crew: { h: 6, r: 4, s: 3 }, hurt: { h: 0, r: 0, s: 0 }, res: {}, lt: { dougie: { lv: 1, xp: 0, kit: 0 } },
    q: [], inc: [], d: D.map((x, i) => { const far = Math.abs(x.r - 5) + Math.abs(x.c - 2), n = 4 + far * 5.6; const g = { h: 0, r: 0, s: 0 }, a = T[i % 3], b = T[(i + 1) % 3]; g[a] = Math.round(n * .7); g[b] = Math.round(n * .3); return { o: 'none', g, f: 0, seen: -1 }; }),
    fam: {}, log: [], reps: [{ type: 'ch', ch: 1 }], st: { jobs: 0, debts: 0, earned: 0, collected: 0, round: 0, trained: 0, taken: 0, famTaken: 0, res: 0, fort: 0, held: 0, truce: 0, wiped: 0, raids: 0 }, ev: null, nextEv: 300, nextRaid: 60, calm: 0, won: 0 };
  Object.keys(F).forEach((o, k) => { s.fam[o] = { rel: o === 'thorne' ? 15 : o === 'croft' ? -10 : 0, army: 5, truce: 0, lean: 0, next: 50 + k * 12, alive: true, hate: null }; F[o].st.forEach(i => { s.d[i] = { o, g: mix(o, i === 10 ? 45 : 26), f: i === 10 ? 3 : 1, seen: -1 }; }); });
  s.d[HOME] = { o: 'none', g: { h: 3, r: 2, s: 0 }, f: 0, seen: -1 }; s.d[CROSS].g = { h: 9, r: 6, s: 4 };
  return s;
}
function migrate(s) { // saves from before the campaign, or that finished it before there was anything after
  if (s.ch) { if (s.won && s.ch === CAMP.length) { s.ch++; reign(s); s.reps.push({ type: 'ch', ch: s.ch }); } return s; } s.ch = [1, 2, 3, 3, 4][s.rank]; s.got = {}; s.b.count = 0; Object.assign(s.st, { debts: s.st.jobs ? 1 : 0, earned: s.st.jobs ? 1000 : 0, collected: 0, round: 0 }); s.d[HOME].biz = 1; s.reps.push({ type: 'ch', ch: s.ch }); return s;
}
root.G = { can, pay, log, boost, lvl, setOn, slots, inQ, give, stash, maxLv, MAXST, promCost, tuneCost, stripFor, tDone, enlist, T, TN, BEATS, COLS, ROWS, RANKS, B, MAXB, R, MAXR, KIND, D, HOME, BRIDGES, adj, F, LT, JOBS, perNight, rest, CAMP, CITY, on, STAT, TIER, SLOT, gearOf, worn, makeGear, gearWorth, wound, supCost, comeback, outsiders, chapter, PERK, pk, bill, hitCost, maxB, maxR, maxBiz, maxKit, OPENS, rankOk, rankAt, BIZ, MAXBIZ, bizRate, tillMins, tillMax, bizCost, till, migrate, CROSS, EV, A, turfCap, own, sum, crewAll, crewCap, sc, income, cool, safeCash, awayCap, bCost, rCost, tCost, fCost, kitCost, xpNeed, slots, inQ, can, odds, chance, marchTime, reach, defence, power, famMod, giftCost, money, tick, resolveMarch, resolveIncoming, xp, log, clash, awayFor, fresh, bestLead, out, mods };
})(typeof window === 'undefined' ? globalThis : window);
