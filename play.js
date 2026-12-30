// Manor: the part you play. Nights, the people who turn up, haggling, jobs, hits and the informant.
(function (root) {
const { T, D, F, LT, KIND, A, own, sum, money, income, till, HOME } = G;
const NIGHT = 180, rnd = Math.random, rr = (a, b) => a + rnd() * (b - a), ri = (a, b) => Math.floor(rr(a, b + 1)), pick = a => a[Math.floor(rnd() * a.length)], clamp = (x, a, b) => Math.max(a, Math.min(b, x)), r10 = n => Math.max(10, Math.round(n / 10) * 10);
const log = (s, m, k = '') => { s.log.unshift({ m, k, t: s.now }); s.log.length = Math.min(s.log.length, 60); };
const earn = (s, n) => { s.cash += n; if (n > 0) { s.st.earned += n; s.tn.made += n; } else s.tn.spent -= n; };
// A night is a number of moves. Nothing happens until you make one, and the times are only for the police report
const HRS = { sell: 1, debt: 1, heist: 1, watch: 1, big: 2, hit: 2, circ: 1 };
const span = s => (s.H || 10) / 2, left = s => Math.floor(span(s) * (1 - (s.nt || 0) / NIGHT) + 1e-6), short = (s, n) => `That takes ${n} move${n > 1 ? 's' : ''} and you have ${left(s) || 'none'} left tonight`;
const at = (s, f) => { const H = s.H || 10, m = Math.round((30 - H + H * f) * 60) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`; }, clock = s => at(s, (s.nt || 0) / NIGHT);
function pass(s, h) { // let time go by, up to the end of the night. Returns the people who turned up or left
  const to = Math.min(NIGHT, (s.nt || 0) + h / span(s) * NIGHT), before = new Set(here(s).map(o => o.id2)); s.auto = 1; while (s.nt < to - 1e-6) { const d = Math.min(1, to - s.nt); G.tick(s, d); s.nt += d; } s.auto = 0; if (s.nt > NIGHT - 1e-6) s.nt = NIGHT;
  const f = s.nt / NIGHT; s.tab = s.tab.filter(o => !(o.exp <= s.night && o.go && f > o.go)); return here(s).filter(o => !before.has(o.id2));
}
const here = s => s.tab.filter(o => !o.from || o.from <= (s.nt || 0) / NIGHT + 1e-6);
const W = s => 170 + Math.pow(income(s).cash + till(s).rate * .6, .94) * 1.7; // what an evening's work is worth to someone your size
// Everyone you deal with: a face, names that suit it, what they do, and any speciality
const PEOPLE = {
  m1: { n: ['Marcus', 'Dean', 'Leon'], j: 'Fits kitchens, badly', r: 'wire' }, m2: { n: ['Imran', 'Raj', 'Yusuf'], j: 'Drives a cab', r: 'wheel' }, m3: { n: ['Ronnie', 'Terry', 'Mickey'], j: 'Used to box', r: 'safe' },
  m4: { n: ['Olu', 'Jermaine', 'Curtis'], j: 'Sells conservatories', r: 'front' }, m5: { n: ['Sami', 'Tony', 'George'], j: 'Has a corner shop' }, m6: { n: ['Frank', 'Colin', 'Roy'], j: 'Cuts keys for a living', r: 'safe' },
  w1: { n: ['Karen', 'Trish', 'Lorraine'], j: 'Has the lease on a pub' }, w2: { n: ['Grace', 'Joanne', 'Sonia'], j: 'Runs a hair salon' }, w3: { n: ['Keeley', 'Beth', 'Gemma'], j: 'Rewires houses, slowly', r: 'wire' },
  w4: { n: ['Priti', 'Anita', 'Meera'], j: 'Drives deliveries', r: 'wheel' }, w5: { n: ['Simone', 'Natalie', 'Lena'], j: 'Runs a letting agency', r: 'front' }, w6: { n: ['Bernie', 'Sandra', 'Gail'], j: 'Has a stall on the market' },
  m7: { n: ['Alfie', 'Len', 'Vince'], j: 'Drives the last bus', r: 'wheel' }, m8: { n: ['Geoff', 'Walter', 'Ken'], j: 'Retired, officially', r: 'safe' }, m9: { n: ['Gary', 'Wayne', 'Scott'], j: 'Clears gutters, and lofts', r: 'front' },
  w7: { n: ['Nicola', 'Dawn', 'Leanne'], j: 'Walks other people’s dogs', r: 'safe' }, w8: { n: ['Jess', 'Hannah', 'Ellie'], j: 'Mends phones', r: 'wire' }, w9: { n: ['Maggie', 'Helen', 'Ruth'], j: 'Does the books for a church', r: 'front' },
}, LAST = ['Pell', 'Garvey', 'Stott', 'Amis', 'Lyle', 'Hobbs', 'Rudd', 'Sweeting', 'Bale', 'Crewe', 'Mundy', 'Fenn', 'Tully', 'Marlow', 'Shaw', 'Kerr', 'Dacre', 'Nunn', 'Vickers'];
const HELD = ['w1', 'w4']; // Rita and DS Holloway
function person(s, from = Object.keys(PEOPLE).filter(k => !HELD.includes(k))) { // whoever is seen least at the moment, so faces do not double up
  const seen = [...s.tab.map(o => o.who), ...s.pros.map(p => p.who), ...(s.rat && !s.rat.done ? s.rat.who : [])].filter(Boolean), n = f => seen.filter(w => w.f === f).length, f = from.slice().sort((a, b) => n(a) - n(b) || rnd() - .5)[0]; let nm; do nm = pick(PEOPLE[f].n); while (seen.some(w => w.f === f && w.n.startsWith(nm)) && rnd() < .9); return { n: nm + ' ' + pick(LAST), f };
}
// ---- goods. v: worth against an evening's work. real / fake: what a close look tells you
const GOODS = {
  malt: { n: 'Single malt', q: ['12 cases of single malt', '30 cases of single malt', 'A pallet of cask-strength malt'], v: 1.1, real: 'You open one. It is the real thing, and old.', fake: 'You open one. Cold tea would be kinder.' },
  watch: { n: 'Swiss watches', q: ['A roll of six Swiss watches', 'Nine watches, no boxes', 'One very good watch'], v: 1.6, real: 'Sapphire glass, sweeping hand, numbers match.', fake: 'It ticks. It should not tick.' },
  phone: { n: 'Phones', q: ['60 sealed handsets', 'A crate of new phones', '110 phones, foreign boxes'], v: 1.2, real: 'Sealed, and the serial numbers check out.', fake: 'Half the boxes have a tile in them for the weight.' },
  smoke: { n: 'Cigarettes', q: ['400 cartons of cigarettes', 'A van load of cigarettes'], v: .9, real: 'Proper stamps, proper tobacco.', fake: 'They smell like a burning carpet.' },
  suit: { n: 'Designer suits', q: ['Forty Italian suits', 'A rail of designer coats'], v: 1, real: 'Hand-stitched lining. Somebody is missing these.', fake: 'The label says Milan. The stitching says otherwise.' },
  tool: { n: 'Power tools', q: ['A van of power tools', 'Eighty boxed drills'], v: .85, real: 'All new, all boxed.', fake: 'Boxes are new. What is inside is not.' },
  art: { n: 'Paintings', q: ['A small oil painting', 'Two paintings in a blanket'], v: 2.3, real: 'There is a gallery stamp on the back that nobody would bother to fake.', fake: 'The canvas is older than the paint. Someone has been clever.' },
  car: { n: 'Classic cars', q: ['A sixties roadster with no logbook', 'A barn-find coupe under a sheet', 'A works rally car, supposedly'], v: 2.6, real: 'Chassis and engine numbers match. You try not to smile.', fake: 'The chassis plate has been on another car.' },
  weed: { n: 'Cannabis', drug: 1, ch: 1, q: ['Five kilos of cannabis', 'A van load of cannabis', 'Two suitcases of cannabis'], v: 1.05, real: 'You can smell it from the street. Good stuff, and plenty of it.', fake: 'Old, dry and mostly stalk. Somebody is having a laugh.' },
  speed: { n: 'Speed', drug: 1, ch: 1, q: ['Two kilos of speed', 'A holdall of speed'], v: 1.1, real: 'Your lad who knows about these things nods once.', fake: 'Your lad who knows about these things laughs out loud.' },
  pills: { n: 'Ecstasy', drug: 1, ch: 2, q: ['3,000 ecstasy pills', 'A biscuit tin of ecstasy pills'], v: 1.4, real: 'All the same size, same stamp, same batch. Professional.', fake: 'Four different colours and half of them crumbling. Nobody knows what is in these.' },
  ket: { n: 'Ketamine', drug: 1, ch: 2, q: ['A kilo of ketamine', 'A crate of ketamine, vet’s labels on it'], v: 1.6, real: 'Sealed, labelled, and stolen from somewhere with standards.', fake: 'The seals have been opened and closed again. Badly.' },
  coke: { n: 'Cocaine', drug: 1, ch: 2, q: ['Half a kilo of cocaine', 'Two kilos of cocaine', 'A brick of cocaine with a scorpion stamped on it'], v: 2.4, real: 'Your lad goes quiet. “That has not been touched since it left the boat.”', fake: 'Your lad shakes his head. “There is more flour in this than a bakery.”' },
  smack: { n: 'Heroin', drug: 1, ch: 3, q: ['A kilo of heroin', 'Three kilos of heroin in a spare tyre'], v: 3, real: 'It is what they say it is. Nobody in the room looks pleased about it.', fake: 'It has been cut to nothing, with who knows what. This would kill people.' },
  ring: { n: 'Jewellery', q: ['A pouch of loose stones', 'A dead woman’s jewellery box'], v: 1.9, real: 'They scratch glass and hold no fog.', fake: 'Pretty. Glass, but pretty.' },
};
// How you check each sort of goods, and what they say when you ask where it came from: clean, then wanted
const FROM = {
  malt: ['Open a bottle', '“A hotel shut down. The cellar did not get counted.”', '“A bonded lorry. It was on the news. You might not want to have it long.”'],
  watch: ['Look closely', '“A man owed me. He had nice wrists.”', '“Hatton Garden, Tuesday. Keep them in a drawer for a bit.”'],
  phone: ['Open a box', '“Warehouse clearance. The warehouse just does not know yet.”', '“They came off a lorry on the M6. The driver has been talking.”'],
  smoke: ['Open a carton', '“Ferry. Back and forth, back and forth. Nobody looks in the spare wheel.”', '“Customs had these. Then they didn’t. They would like them back.”'],
  suit: ['Check the stitching', '“Fashion week. They leave the doors open. It is a very trusting industry.”', '“Department store window. They have me on camera with a mannequin.”'],
  tool: ['Open a box', '“Building firm went under. I was owed wages.”', '“Six vans in one night. The builders have started a group about it.”'],
  art: ['Look at the back', '“House clearance. The family wanted it gone by Friday.”', '“It was on a wall in a museum. It is not on a wall in a museum now.”'],
  car: ['Check the numbers', '“It was under a sheet in a barn for thirty years. So was the owner, more or less.”', '“A collector in Surrey thinks it is still in his garage.”'],
  weed: ['Open a bag', '“Grown local. A farmhouse with very warm floors. Nobody has touched it but me.”', '“The house got raided this morning. This went out the back while they came in the front.”'],
  speed: ['Have it checked', '“Same people as always. They only make it when the rent is due.”', '“They have picked up the lad who brought it. He has my number in his phone.”'],
  pills: ['Have them checked', '“Came over from Holland in a coach full of pensioners. Not one of them knew.”', '“Somebody was taken ill on these last weekend. The police are asking who has more.”'],
  ket: ['Check the seals', '“A vet with a gambling problem. He signs for it himself.”', '“Break-in at an animal hospital. It made the local paper.”'],
  coke: ['Have it checked', '“Off a boat at Albion Wharf, in with the bananas. One pair of hands since then. Mine.”', '“It is part of something bigger, and the something bigger got stopped at the port.”'],
  smack: ['Have it checked', '“I drive it. I do not ask, and I do not sleep much.”', '“Two forces have been following this for a month. I think I lost them.”'],
  ring: ['Look closely', '“A divorce. She wanted cash and he wanted her not to have it.”', '“A big house, over Christmas. They have offered a reward.”'],
};
const TEMPER = { calm: { n: 'Unhurried', p: 5, d: 'Sits back. Has all night.' }, sharp: { n: 'Sharp', p: 3, d: 'Checks the time twice while you sit down.' }, nervy: { n: 'Nervous', p: 3, d: 'Keeps looking at the door.' }, proud: { n: 'Proud', p: 4, d: 'Very clean shoes. Does not like being laughed at.' }, chatty: { n: 'Talkative', p: 5, d: 'Has told you about the traffic already.' } };
const room = s => 2 + s.b.ware + G.moreRoom(s);
// ---- tonight's table
function seller(s, easy) {
  const drug = !easy && rnd() < .5, list = Object.keys(GOODS).filter(k => !!GOODS[k].drug === drug && (GOODS[k].ch || 1) <= s.ch && GOODS[k].v < 1.2 + s.rank * .5 + rnd()), k = easy ? 'malt' : pick(list.length ? list : ['weed']), g = GOODS[k], tm = easy ? 'nervy' : pick(Object.keys(TEMPER)), big = Math.max(1, .8 + s.rank * .12), fake = !easy && rnd() < .24, hot = !easy && rnd() < .22;
  const look = r10(W(s) * g.v * big * rr(.8, 1.3)), val = fake ? r10(look * .22) : r10(look * rr(.85, 1.35)), ask = r10(look * rr(.62, .95) * (hot ? .82 : 1) * (fake ? .9 : 1));
  return { t: 'sell', who: person(s), g: { k, n: pick(g.q), drug: g.drug || 0, val, look, fake, hot }, ask, floor: ask * (easy ? .6 : rr(.58, .88) * (tm === 'nervy' ? .92 : 1)), tm, exp: s.night + ri(0, 2) };
}
function buyer(s, g) {
  const tm = pick(Object.keys(TEMPER)), top = g.val * rr(.88, 1.3) * (1 + .05 * G.pk(s, 'deal')) * (1 + .04 * G.lvl(s, 'deal')) * G.moreDeal(s) * (G.setOn(s, 'notes') ? 1.05 : 1) * (G.on(s, 'derby') ? 1.25 : 1) * (g.hot ? .85 : 1); return { t: 'buy', who: person(s), id: g.id, tm, top, open: r10(top * rr(.55, .8)), exp: s.night + 1 };
}
function debtor(s, easy) {
  const truth = easy ? 'has' : pick(['has', 'has', 'part', 'part', 'broke']), owes = r10(W(s) * rr(.9, 1.6) * (G.on(s, 'payday') ? 1.5 : 1));
  const C = { has: ['There is a new television, still in the plastic.', 'A receipt on the side: two nights in Marbella.', 'There is a brand new car on the drive.', 'You say a number and they do not blink at it.', 'They offer you a drink. It is not a cheap bottle.', 'There is a holiday brochure with a page turned down.', 'The watch goes up the sleeve a second too late.'], part: ['There is a jar of notes on the shelf, half full.', 'They say “I can do something”, then look at a drawer.', 'Payday is written on the calendar. It was yesterday.', 'The shop is quiet, but it is open.', 'They ask if you would take something on account.', 'There is a wage slip on the fridge, dated Friday.', 'They have sold the sofa. The new curtains stayed.'], broke: ['The meter is on emergency credit.', 'Final demands, unopened, in a neat pile.', 'Three coats by the door, all children’s.', 'They offer you tea, then remember there is no tea.', 'The phone has been cut off. So has the gas.', 'They have already pawned the ring. You can see the mark.', 'The fridge is open. There is a light in it, and milk.'] };
  const cl = C[truth].slice().sort(() => rnd() - .5).slice(0, 3); if (!easy && rnd() < .3) cl[2] = pick(C[pick(Object.keys(C).filter(x => x !== truth))]);
  const w = person(s); return { t: 'debt', id: easy || rnd() < .14 ? 0 : pickTale(s, 'DEBT'), who: w, job: PEOPLE[w.f].j, owes, truth, cl, exp: s.night + ri(0, 2) };
}
// Small jobs turn up on the table. Big scores are planned: see SCORES
const PLACES = {
  lock: { n: 'Lock-ups behind the flats', d: 'Six garages, five padlocks. Somebody is keeping more than a car in there.', pic: 'lockup', ch: 1, v: .75, n0: 4 },
  yard: { n: 'Builder’s yard', d: 'Copper pipe and new tools, one chain-link fence, one very old dog.', pic: 'yard', ch: 1, v: .85, n0: 4 },
  shop: { n: 'Back of the cash and carry', d: 'The night manager leaves the loading door on the latch when he smokes. He smokes a lot.', pic: 'ware', ch: 1, v: .8, n0: 4 },
  lorry: { n: 'Lorry at the services', d: 'The driver stops for forty minutes. He has stopped there every Thursday for six years.', pic: 'lorry', ch: 2, v: 1.05, n0: 5 },
  ware: { n: 'Bonded warehouse', d: 'One guard, one gate, and a delivery that will not be counted until Monday.', pic: 'ware', ch: 2, v: 1.15, n0: 6 },
  bets: { n: 'Betting shop after hours', d: 'Shut at ten, but the screens never go off. The manager keeps the float in a tin marked “TEA”.', pic: 'bets', ch: 2, v: 1.1, n0: 5 },
  club: { n: 'Nightclub on a Monday', d: 'Saturday’s takings, Monday’s security. The owner will not say a word to the police, and you know why.', pic: 'club', ch: 3, v: 1.25, n0: 6 },
  casino: { n: 'Casino delivery bay', d: 'Forty vans a night go in the back. Nobody has ever counted them out again.', pic: 'casino', ch: 3, v: 1.35, n0: 6 },
  // kept so that a job already under way in an old save can finish
  jew: { n: 'Jeweller on the high street', d: '', pic: 'count', ch: 9, v: 1, n0: 6 }, office: { n: 'Counting room', d: '', pic: 'office', ch: 9, v: 1, n0: 6 }, dep: { n: 'Safe deposit boxes', d: '', pic: 'vault', ch: 9, v: 1, n0: 6 },
};
const heist = s => { const k = pick(Object.keys(PLACES).filter(k => PLACES[k].ch <= s.ch && (s.ch < 3 || PLACES[k].ch > 1))); return { t: 'heist', k, pay: r10(W(s) * PLACES[k].v * rr(.9, 1.2) * (G.on(s, 'crack') ? 1.4 : 1)), exp: s.night + ri(0, 1) }; };
// ---- specialists: people you hire for the big scores
const ROLE = { safe: ['Safecracker', 'Opens what is locked'], wire: ['Alarm hand', 'Keeps the bells quiet'], wheel: ['Driver', 'Gets you home'], front: ['Front', 'Talks their way in'] };
const QUIRK = {
  steady: { n: 'Steady', d: 'Nothing rattles them. Less alarm all night.', tell: '“Fourteen jobs with the same crew. Never ran once.”', cut: 0 },
  greedy: { n: 'Greedy', d: 'Finds more, wants more.', tell: '“They said I took too long. I said, look what I found.”', cut: 4 },
  drink: { n: 'Drinks', d: 'Cheap. One room in four, they slip.', tell: 'They laugh about the last job. You can smell why it was the last one.', cut: -5 },
  loyal: { n: 'Loyal', d: 'If it goes wrong, they are never the one who gets caught.', tell: '“Did two years rather than give them a name. Ask anyone.”', cut: 1 },
};
const INTRO = { safe: '“If it has a door, it wants to open. People forget that.”', wire: '“Everyone looks at the lock. Nobody looks at the grey box above it.”', wheel: '“I don’t need to be fast. I need to be boring until I need to be fast.”', front: '“Give me a clipboard and a lanyard and I’ll be in the building before you’ve parked.”' };
function pro(s) { const have = r => s.pros.filter(p => p.role === r).length, role = Object.keys(ROLE).sort((a, b) => have(a) - have(b) || rnd() - .5)[0], sk = clamp(ri(1, 2) + (s.ch > 2 ? ri(0, 1) : 0), 1, 3), q = pick(Object.keys(QUIRK)); return { t: 'pro', who: person(s, Object.keys(PEOPLE).filter(k => PEOPLE[k].r === role && !HELD.includes(k))), role, sk, q, cut: 6 + sk * 2 + QUIRK[q].cut, fee: r10(W(s) * (.25 + sk * .25)), exp: s.night + ri(1, 2) }; }
// ---- big scores. Each room: [scene, [way without help], [other way], whose room it is]. {x} is that person's name
const SCORES = {
  jew: { n: 'Hartnell and Sons, jewellers', ch: 2, v: 4.6, pic: 'jew', need: ['wire', 'safe', 'wheel'], d: 'Third generation. The good stock goes in a floor safe at six, and the alarm engineer drinks in The Lamb.', done: 'the jeweller’s',
    case: ['The shutters are for show. The alarm is not: there is a second line, straight to the station.', 'Old Hartnell comes back on Fridays for his glasses. Not a Friday, then.', 'The floor safe is under the rug in the back room. It is older than the shop.'],
    rooms: [
      ['The alley behind the shop. A grey box, a red light, and two wires that both look important.', ['Smash it and move fast', 0, 22, 38, 'The light goes out. So does the one across the street, which is somebody noticing.'], ['{x} opens the box', 0, 14, 26, '“Which one is it?” you ask. “Neither,” says {x}, and the light goes out by itself.'], 'wire'],
      ['The shop floor. Glass cases in the dark, and a street light right through the front window.', ['Crawl. Take the end case only', .14, 4, 12, 'Rings, mostly. Your knees will never be the same.'], ['Clear the window display', .3, 16, 32, 'A bus goes past. Forty people do not look up from their phones.']],
      ['The back room. The rug, the boards, and an iron door the size of a paving slab.', ['Drill it yourself', .22, 24, 42, 'It takes an age and sounds like a dentist. It opens, eventually.'], ['{x} kneels down and listens', .42, 12, 26, '{x} shuts both eyes for three minutes. Then the handle turns like it was never locked.'], 'safe'],
      ['Inside the safe there is a second box, with a label: Not ours. Please hold for Mr Ashdown.', ['Leave it shut. Leave it there', .06, 2, 8, 'Some things you put back. You put it back.'], ['Take it', .4, 12, 26, 'It is heavier than it should be. Victor Ashdown will be asking who.']],
      ['A key in the front door. It is Hartnell, back for his glasses.', ['Everybody flat, nobody breathe', .02, 8, 20, 'He finds them on his head. He laughs at himself, and locks up again.'], ['Out through the skylight with the lot', .16, 16, 30, 'You are on the roof before he finds the switch.']],
      ['The alley again, with bags. A police car is parked across the end of it, eating chips.', ['Walk past and say good evening', .02, 14, 32, '“Evening.” “Evening.” Longest forty yards of your life.'], ['{x} brings the car round the other way', .06, 8, 20, '{x} has a taxi light on the roof. Nobody has ever looked twice at a taxi.'], 'wheel'],
    ] },
  office: { n: 'The Croft counting room', ch: 3, v: 6, pic: 'salon', need: ['front', 'wire', 'wheel'], d: 'Every bookmaker Lee Croft owns, counted by hand on a Sunday night above a tanning salon. He thinks nobody would dare.', done: 'the counting room',
    case: ['Two on the door, one inside. The one inside is somebody’s cousin and sleeps.', 'They let the cleaner in at nine without looking at her face.', 'The money leaves at eleven in a blue van. You want to be gone by half ten.'],
    rooms: [
      ['Two big lads on the door and a camera above them.', ['Go round and up the drainpipe', 0, 20, 34, 'Third floor, in the rain. You are too old for this.'], ['{x} walks up with a mop bucket', 0, 10, 24, '“You’re late,” says one of the lads. “You’re ugly,” says {x}, and goes straight in.'], 'front'],
      ['The stairs. A television upstairs, turned up loud. Football.', ['Wait for a goal', .02, 4, 12, 'Somebody scores. You take twelve stairs in one roar.'], ['Lift the week’s ledger off the landing', .14, 12, 24, 'Names, numbers, dates. That is worth money to somebody.']],
      ['A steel door with a buzzer. The camera screen is on the other side of it.', ['Buzz and hope', 0, 24, 40, '“Pizza.” A pause. It opens. You cannot believe it opens.'], ['{x} loops the camera first', .04, 12, 24, 'On their screen it is ten minutes ago, and will be for the rest of the night.'], 'wire'],
      ['The table. More cash than you have seen in one room, and a man asleep with his face on some of it.', ['Take what is not under him', .4, 10, 22, 'He mutters something about the three-thirty at Kempton.'], ['Take all of it', .62, 22, 40, 'You lift his head, slide out four thousand, and put him back on a cushion.']],
      ['His phone rings. The screen says LEE.', ['Let it ring', .02, 8, 22, 'It rings out. A text arrives: “where r u”.'], ['Answer it and grunt', .12, 14, 28, '“Everything all right?” Grunt. “Good lad.” He hangs up.']],
      ['Out the back. The blue van has come early and it is blocking the lane.', ['Leave your car and run', 0, 16, 32, 'You take the bags across four gardens and one trampoline.'], ['{x} takes the blue van', .2, 10, 24, 'Keys in it, engine warm. {x} waves at the lads on the door on the way past.'], 'wheel'],
    ] },
  dep: { n: 'Exchange Safe Deposit', ch: 4, v: 9, pic: 'boxes', need: ['front', 'wire', 'safe', 'wheel'], d: 'A long weekend, a lift shaft, and four hundred little steel doors. Half of them belong to people who can never report it.', done: 'the vault',
    case: ['The heat sensors go off if the vault gets above nineteen degrees. Bring as few as you can.', 'The guard walks round at midnight and at four. He counts his steps out loud.', 'Box 212 belongs to Victor Ashdown.'],
    rooms: [
      ['Friday, ten to five. The bank is closing and you need to be inside when it does.', ['Hide in the toilets', 0, 20, 34, 'Six hours on a cistern. You leave with a limp.'], ['{x} has an appointment', 0, 10, 22, '{x} opens an account, asks about mortgages, and is never seen leaving.'], 'front'],
      ['The lift shaft. Forty feet, one ladder, and a motion sensor blinking halfway down.', ['Climb very, very slowly', 0, 20, 36, 'One rung a minute. Somebody’s stomach rumbles and everybody hates them.'], ['{x} goes down first', 0, 10, 24, '“Give me a minute.” It is four. The blinking stops.'], 'wire'],
      ['The vault door. Two feet of steel, made in 1931 by people who took pride in it.', ['Go through the wall instead', .06, 26, 44, 'Three hours of dust. The hole is just about man-shaped.'], ['{x} sets out the tools', .1, 12, 26, '{x} talks to it the whole time. You do not catch all of it. It opens at ten past two.'], 'safe'],
      ['Four hundred little doors. The temperature reads eighteen and a half.', ['Work with the lights off, take your time', .3, 10, 22, 'Bonds, stones, somebody’s teeth.'], ['Everyone in, both sides at once', .6, 24, 42, 'Eighteen point nine. You can hear people sweating.']],
      ['Box 212. Ashdown. It is the only one with a second lock.', ['Walk past it', .04, 2, 8, 'You nod at it on the way by.'], ['Open it', .5, 16, 32, 'Gold, and a photograph of every judge in the city having dinner. You keep both.']],
      ['Four in the morning. The guard is counting his steps, and the van is outside on a double yellow.', ['Wait until he goes round', .02, 12, 28, '“Three hundred and eleven, three hundred and twelve.” Gone.'], ['{x} makes a phone call', .1, 8, 20, 'A car alarm goes off two streets away. The guard goes to look. {x} is already holding the doors open.'], 'wheel'],
    ] },
};
const NEXTN = { jew: ['Hartnell and Sons, jewellers', 'Hartnell and Sons, restocked', 'Hartnell and Sons, new alarm'], office: ['The Croft counting room', 'The Croft counting room, moved', 'The Croft counting room, moved again'], dep: ['Exchange Safe Deposit', 'Harbour Safe Deposit', 'The old bank vault'] };
const score = (s, k) => s.big[k] || (s.big[k] = { cs: 0, crew: {}, n: 0, at: 0, pay: r10(W(s) * SCORES[k].v) });
const scores = s => Object.keys(SCORES).filter(k => SCORES[k].ch <= s.ch && score(s, k).at <= s.night);
const crewOf = (s, k) => SCORES[k].need.map(r => s.pros.find(p => p.role === r && p.id === score(s, k).crew[r]) || null);
const cuts = (s, k) => crewOf(s, k).reduce((a, p) => a + (p ? p.cut : 0), 0);
function scout2(s, k) { const b = score(s, k); if (s.sc) return 'Finish what you are doing'; if (b.cs >= 3) return 'You know the place by heart'; if (left(s) < HRS.watch) return short(s, HRS.watch); s.sc = { t: 'watch', hrs: HRS.watch }; b.cs++; s.resp += 3; return done(s, 'You watched it all evening', SCORES[k].case[b.cs - 1] + ' Every visit makes the night itself quieter.', 1); }
function pickPro(s, x) { const [k, r, id] = x.split('|'); const b = score(s, k); b.crew[r] = b.crew[r] === +id ? null : +id; return ''; }
function big(s, k) {
  const S0 = SCORES[k], b = score(s, k), cr = crewOf(s, k); if (s.sc) return 'Finish what you are doing'; if (cr.some(p => !p)) return 'You need someone in every role'; if (b.cs < 1) return 'Watch the place at least once first'; if (left(s) < HRS.big) return short(s, HRS.big); if (sum(s.crew) < 8) return 'Needs 8 free crew';
  const pay = b.pay = Math.max(b.pay, r10(W(s) * S0.v)); s.sc = { t: 'heist', hrs: HRS.big, big: k, alt: [0, 1, 2, 3, 4, 5].map(() => b.n ? (b.n === 1 ? 1 : ri(0, 1)) : 0), o: { k, pay }, alarm: 5 + (s.rat && !s.rat.done ? 12 : 0), haul: 0, step: 0, used: [], lead: G.bestLead(s), msg: s.rat && !s.rat.done ? 'There is a patrol car two streets away that should not be there. Somebody talks too much.' : '' }; return '';
}
function hire(s) { const c = s.sc, o = c.o; if (s.cash < o.fee) return 'You cannot afford that'; if (s.pros.length >= 8) return 'You have enough people on the books. Let one go first'; earn(s, -o.fee); const id = ++s.uid; Object.keys(SCORES).forEach(k => { const c = score(s, k).crew; if (!s.pros.some(p => p.id === c[o.role])) c[o.role] = id; }); s.pros.push({ id, who: o.who, role: o.role, sk: o.sk, q: o.q, cut: o.cut }); return done(s, `${o.who.n} is in`, `${ROLE[o.role][0]}, ${o.cut}% of any big score they work on. ${QUIRK[o.q].d}`, 1); }
const ask = s => { s.sc.asked = 1; s.sc.say = QUIRK[s.sc.o.q].tell; return ''; };
const letgo = (s, id) => { s.pros = s.pros.filter(p => p.id !== +id); return ''; };
function table(s) {
  s.tab = s.tab.filter(o => o.exp >= s.night && (o.t !== 'buy' || s.goods.some(g => g.id === o.id)));
  const add = o => { o.id2 = ++s.uid; s.tab.push(o); };
  if (s.night === 1) { add(debtor(s, true)); add(seller(s, true)); add(heist(s)); return; }
  s.goods.forEach(g => { if (!s.tab.some(o => o.t === 'buy' && o.id === g.id) && rnd() < (s.st.flips ? .55 : 1)) add(buyer(s, g)); });
  if (s.ch > 1 && s.pros.length < 7 && !s.tab.some(o => o.t === 'pro') && rnd() < (s.pros.length < 4 ? .85 : .3)) add(pro(s));
  const want = span(s), n = () => s.tab.filter(o => o.t !== 'buy' && o.t !== 'pro').length; let guard = 0;
  while (n() < want && guard++ < 20) { const c = t => s.tab.filter(o => o.t === t).length, w = [['sell', 3 - c('sell')], ['debt', 2.4 - c('debt') * 1.5], ['heist', 2.4 - c('heist') * 1.5]].map(x => [x[0], Math.max(.08, x[1])]); let r = rnd() * w.reduce((a, x) => a + x[1], 0), t = w[0][0]; for (const x of w) if ((r -= x[1]) < 0) { t = x[0]; break; } add({ sell: seller, debt: debtor, heist }[t](s)); }
}
// ---- starting something. Costs a move, except selling what you already have
function start(s, id) {
  const o = s.tab.find(x => x.id2 === id); if (!o) return 'They have gone'; if (s.sc) return 'Finish what you are doing'; const free = o.t === 'buy' || o.t === 'pro'; if (!free && left(s) < HRS[o.t]) return short(s, HRS[o.t]); if (o.t === 'heist' && sum(s.crew) < 4) return 'Needs 4 free crew';
  if (o.t === 'sell' && s.goods.length >= room(s)) return `No room. Your warehouse holds ${room(s)} loads`; s.tab.splice(s.tab.indexOf(o), 1);
  if (o.t === 'sell') s.sc = { t: 'sell', o, lk: G.lvl(s, 'look') + G.bon(s, 'look'), cur: o.ask, pat: TEMPER[o.tm].p, looks: 2, seen: {}, say: pick(['“You didn’t see me, and I didn’t see you. Here it is.”', '“I was told you pay cash and don’t ask twice.”', '“I could take this to the Pikes. I came to you first.”']) };
  if (o.t === 'buy') s.sc = { t: 'buy', o, cur: o.open, pat: TEMPER[o.tm].p, say: pick(['“I heard you had something I might like.”', '“Let’s not mess about. I’ve got cash in the car.”', '“My last fella let me down. Show me.”']) };
  if (o.t === 'pro') s.sc = { t: 'pro', o, say: INTRO[o.role] };
  if (o.t === 'debt' && o.id) s.sc = { t: 'tale', id: o.id, o };
  else if (o.t === 'debt') s.sc = { t: 'debt', o, seen: 1, say: pick(['“I was going to call you. Honest.”', '“Is it the end of the month already?”', '“Not here. Come in, come in, shut the door.”']) };
  if (o.t === 'heist') s.sc = { t: 'heist', o, alarm: (s.rat && !s.rat.done ? 12 : 0), haul: 0, step: 0, used: [], lead: G.bestLead(s), msg: s.rat && !s.rat.done ? 'There is a patrol car two streets away that should not be there. Somebody talks too much.' : '' }, beat(s);
  if (s.sc && !free) s.sc.hrs = HRS[o.t]; return '';
}
// What the police wrote down. The end of the night is told from their side of the street
const act = (s, m) => { s.tn.acts = s.tn.acts || []; s.tn.acts.push({ c: clock(s), m }); };
function seen(s, good) {
  const c = s.sc; if (!c || !c.o) return; const w = c.o.who && c.o.who.n; if (c.t === 'sell') act(s, good ? `Subject met ${w}. A van left heavier than it arrived. Believed to be ${GOODS[c.o.g.k].n.toLowerCase()}.` : `Subject met ${w}. No exchange seen.`);
  if (c.t === 'buy') act(s, `${w} visited the premises. ${good ? 'Left with a load. Cash changed hands.' : 'Left soon after. Did not look happy.'}`); if (c.t === 'tale' && c.round) act(s, `Incident at ${D[c.at].n} during the round. ${good ? 'Settled without fuss.' : 'Did not go the subject’s way.'}`); if (c.t === 'debt' || (c.t === 'tale' && !c.round)) act(s, `Subject called on ${w}. ${good ? 'Door closed quietly. No complaint made.' : 'Raised voices reported by a neighbour.'}`);
  if (c.t === 'heist') act(s, `Break-in reported: ${(c.big ? SCORES[c.big] : PLACES[c.o.k]).n.toLowerCase().replace(/^the croft/, 'the Croft').replace(/^hartnell and sons/, 'Hartnell and Sons').replace(/^exchange/, 'Exchange')}. ${good ? 'No usable witnesses. No prints.' : 'Officers attended. Suspects ran.'}`); if (c.t === 'pro') act(s, `Subject seen talking to ${w}, a known ${ROLE[c.o.role][0].toLowerCase()}.`);
}
const done = (s, title, text, good, num) => { seen(s, good); s.sc = { t: 'end', title, text, good, num, hrs: s.sc ? s.sc.hrs : 0 }; return ''; };
// ---- haggling, both ways
const est = (sc) => { const g = sc.o.g; const t = Math.min(.9, .08 * (sc.lk || 0)); let lo = g.look * (.2 + .6 * t), hi = g.look * (1.4 - .3 * t); if (sc.seen.open) { if (g.fake) { lo = g.val * .8; hi = g.val * 1.4; } else { lo = g.val * .85; hi = g.val * 1.18; } } return [r10(lo), r10(hi)]; };
function look(s, what) {
  const c = s.sc, g = c.o.g; if (c.looks < 1 || c.seen[what]) return 'They will not wait while you do that'; c.looks--; c.seen[what] = 1;
  c.say = what === 'open' ? GOODS[g.k][g.fake ? 'fake' : 'real'] : what === 'where' ? FROM[g.k][g.hot ? 2 : 1] + (g.hot ? ' The police are looking for this. Selling it could bring heat.' : ' You believe it. Nobody is looking for this.') : c.o.floor < c.o.ask * .72 ? '“It has to go tonight.” There is a lot of room in that price.' : '“I’ve two others coming to see it.” You think that might even be true.'; return '';
}
function haggle(s, n) { // n is your offer when buying, your price when selling
  const c = s.sc, o = c.o, buy = c.t === 'sell'; n = Math.round(n); if (buy && n > s.cash) return 'You do not have that on you';
  const lim = buy ? o.floor : o.top, ok = buy ? n >= c.cur : n <= c.cur, inside = buy ? n >= lim : n <= lim, gap = Math.abs(n - c.cur) / Math.max(1, Math.abs(lim - c.cur) || 1);
  if (ok || (inside && rnd() < 1.05 - gap * .75 - (c.pat > 3 ? .12 : 0))) return shake(s, ok ? c.cur : n);
  const rude = buy ? n < lim * .72 : n > lim * 1.45; c.pat -= rude ? 2 : 1;
  if (c.pat <= 0) { if (rude || rnd() < .45) return done(s, 'They walked', o.tm === 'proud' ? 'They button their coat without a word. You pushed too hard.' : pick(['“We’re done here.” The door goes. You pushed too hard.', '“Forget I came.” You hear the van start.']), 0); c.last = 1; c.cur = r10(c.cur + (lim - c.cur) * .35); c.say = `“${money(c.cur)}. That’s it. Yes or no.”`; return ''; }
  c.cur = r10(c.cur + (Math.abs(lim - c.cur) < 1 ? 0 : (lim - c.cur)) * rr(.18, .42) * (rude ? .3 : 1));
  c.say = rude ? pick(['“Are you taking the mick?”', 'A long silence. “Try that again.”', '“I’ve been insulted by better.”']) : inside ? pick([`“You’re close. ${money(c.cur)}.”`, `They look at the ceiling. “${money(c.cur)} and we shake.”`]) : pick([`“No. ${money(c.cur)}.”`, `“I can’t do that. ${money(c.cur)} I can do.”`, `“Meet me nearer. ${money(c.cur)}.”`]); return '';
}
function shake(s, n) {
  const c = s.sc, o = c.o; n = Math.round(n);
  if (c.t === 'sell') { if (n > s.cash) return 'You do not have that on you'; earn(s, -n); const g = { ...o.g, id: ++s.uid, paid: n, known: !!c.seen.open }; s.goods.push(g); if (g.fake) { s.fl = s.fl || {}; s.fl.fake = 1; } s.st.bought++; return done(s, 'You shook on ' + money(n), `${g.n}, in the warehouse before it gets light. ${c.seen.open ? `You reckon it is worth about ${money(g.val)}.` : 'You did not check it. You will find out when somebody else does.'} A buyer should turn up soon.`, 1, n); }
  const g = s.goods.find(g => g.id === o.id); s.goods.splice(s.goods.indexOf(g), 1); let got = n, x = ''; if (g.hot && rnd() < .4) { s.heat = clamp(s.heat + 12, 0, 100); x = ' The load was being looked for. Police heat is up.'; }
  if (g.drug) { s.st.drugs = (s.st.drugs || 0) + 1; s.heat = clamp(s.heat + ({ weed: 3, speed: 4, pills: 5, ket: 5, coke: 8, smack: 12 }[g.k] || 4), 0, 100); if (g.k === 'smack') s.resp = Math.max(0, s.resp - 15); x += g.k === 'smack' ? ' People talk about who is selling that. Respect is down and heat is up.' : ' Drugs bring heat.'; }
  earn(s, got); const p = got - g.paid; if (p > 0) { G.find(s, 'notes'); s.st.flips++; s.st.flipCash = (s.st.flipCash || 0) + p; s.resp += 6 + Math.round(p / W(s) * 14); } s.st.best = Math.max(s.st.best || 0, p); return done(s, p > 0 ? `${money(p)} profit` : `You lost ${money(-p)}`, `${g.n}: in for ${money(g.paid)}, out for ${money(got)}.${x}`, p > 0 ? 1 : 0, p);
}
function walk(s) { const c = s.sc; if (c.t === 'pro') { return done(s, 'Not this time', 'They finish their drink and leave a number on the coaster.', 0); } if (c.t === 'buy') { return done(s, 'No deal', 'They leave. Someone else will want it.', 0); } return done(s, 'You walked away', c.o.g && c.o.g.fake ? 'You hear later that the load was rubbish. Good instincts.' : 'Maybe it was good, maybe not. You will never know.', 0); }
// ---- debts: read the person before you decide
function debt(s, a) {
  const c = s.sc, o = c.o; if (a === 'look') { if (c.seen >= 3) return 'You have seen all there is'; c.seen++; c.say = pick(['“What are you looking at?”', '“I just need a bit more time.”', '“My brother-in-law owes me, that’s the problem.”']); return ''; }
  s.st.debts++; s.st.jobs++; G.stash(s, { f: 1 }); const w = o.who.n.split(' ')[0];
  if (a === 'lean') { if (o.truth === 'has') { earn(s, o.owes); s.resp += 14; s.heat = clamp(s.heat + 2, 0, 100); return done(s, 'Paid in full', `You say nothing and wait. ${w} goes upstairs and comes back with ${money(o.owes)}. You read that right.`, 1, o.owes); }
    if (o.truth === 'part') { const n = r10(o.owes * .4); earn(s, n); s.heat = clamp(s.heat + 7, 0, 100); return done(s, 'Less than there was', `${w} panics, hands over ${money(n)} and calls the police an hour later. There was a better way to do that.`, 0, n); }
    s.heat = clamp(s.heat + 12, 0, 100); s.resp = Math.max(0, s.resp - 12); return done(s, 'There was nothing there', `${w} had nothing, and now the whole street knows how you treat people with nothing.`, 0); }
  if (a === 'half') { const n = r10(o.owes * (o.truth === 'has' ? .5 : o.truth === 'part' ? .75 : .1)); earn(s, n); s.resp += o.truth === 'part' ? 14 : 3; return done(s, o.truth === 'part' ? 'Everything they had' : o.truth === 'has' ? 'They got off lightly' : 'Loose change', o.truth === 'part' ? `${w} opens the drawer. ${money(n)}, and the rest is forgotten. You read that right.` : o.truth === 'has' ? `${w} pays ${money(n)} far too quickly. There was more in that house.` : `${w} scrapes together ${money(n)}. You both know it was the shopping.`, o.truth === 'part' ? 1 : 0, n); }
  if (o.truth === 'broke') { const n = r10(o.owes * 1.35); s.later.push({ at: s.night + ri(2, 4), n, m: `${o.who.n} paid you back ${money(n)}, with interest` }); s.resp += 24; return done(s, 'You gave them time', `${w} did not expect that. People remember who was decent when it counted. You read that right, and you will see that money.`, 1); }
  return done(s, 'They thanked you', `${w} thanked you a bit too much. ${o.truth === 'has' ? 'By the weekend the house is empty and the car is gone.' : 'You will not see that money.'}`, 0);
}
// ---- encounters: each has its own story. Some options are settled by a D20, with bonuses from how you have built things up
const SKILL = {
  talk: ['your name', s => s.rank + (s.pros.some(p => p.role === 'front') ? 2 : 0)], lean: ['your muscle', s => Math.min(5, Math.floor(s.crew.h / 15)) + (s.rank > 1 ? 1 : 0)], eye: ['your sharp eyes', s => Math.min(4, Math.floor((s.b.office + s.b.count) / 3)) + (s.lt.finch ? 2 : 0) + (s.lt.ada ? 1 : 0)],
  run: ['your riders', s => Math.min(4, Math.floor(s.crew.r / 15)) + (s.lt.nell ? 2 : 0)], luck: ['', () => 0],
};
const skill = (s, by) => SKILL[by][1](s) + Math.floor(G.lvl(s, 'eye') / 2);
const bookOf = c => TALES[c.round ? 'ROUND' : 'DEBT'][c.id];
function pickTale(s, book) { const all = Object.keys(TALES[book]).filter(k => (TALES[book][k].ch || 1) <= s.ch); s.told = s.told || {}; const low = Math.min(...all.map(k => s.told[k] || 0)), k = pick(all.filter(k => (s.told[k] || 0) === low)); s.told[k] = low + 1; return k; } // hear every story once before any comes round again
function check(s, i) { const q = bookOf(s.sc).o[i][1]; if (!q.roll) return null; const [n0, f] = SKILL[q.by], b = f(s) + Math.floor(G.lvl(s, 'eye') / 2), n = n0 || 'reading people'; return { dc: q.roll, mod: b, p: b ? [[b, n]] : [], need: clamp(q.roll - b, 2, 20) }; }
const fill = (c, t) => t.replaceAll('{w}', c.o.who.n.split(' ')[0]).replaceAll('{n}', money(c.o.owes)).replaceAll('{h}', money(c.o.owes / 2));
function choose(s, i, d) { // d is what the die showed, if this option had one
  const c = s.sc, q = bookOf(c).o[i][1], k = check(s, i), e = k ? (d === 20 || (d > 1 && d + k.mod >= k.dc) ? q.ok : q.bad) : q, n = r10(Math.abs(c.o.owes * (e.p || 0)) * (e.p > 0 && !c.round && G.setOn(s, 'kind') ? 1.1 : 1)) * Math.sign(e.p || 0); let nf = 0, x = fill(c, e.x), num = n; s.fl = s.fl || {}; s.fl[c.id + i] = 1; if (k && d === 20) s.fl.n20 = 1; if (k && d === 1) s.fl.n1 = 1; if (!c.round) { s.st.debts++; if (e.g) { nf = G.boost(s, { f: 1 + Math.ceil(s.ch / 2) }).f; G.stash(s, { f: nf }); } G.find(s, 'kind'); } s.st.jobs++;
  if (e.p) earn(s, n < 0 ? -Math.min(-n, Math.max(0, s.cash)) : n); if (e.r) s.resp = Math.max(0, s.resp + Math.round(e.r * (1 + s.rank * .5))); if (e.h) s.heat = clamp(s.heat + e.h, 0, 100); if (e.fav) s.fav += e.fav; if (e.rel && s.fam[e.rel[0]]) s.fam[e.rel[0]].rel = clamp(s.fam[e.rel[0]].rel + e.rel[1], -100, 100);
  if (e.late) s.later.push({ at: s.night + e.late[1], n: r10(c.o.owes * e.late[0]), m: e.late[2] }); if (e.crew) { const m = Math.max(0, Math.min(e.crew[1] + s.rank * 2, G.crewCap(s) - G.crewAll(s))); s.crew[e.crew[0]] += m; if (!m) x += ' There is no room for them yet, so they go home.'; }
  if (e.hurt) for (let j = 0; j < e.hurt; j++) { const t = T.slice().sort((a, b) => s.crew[b] - s.crew[a])[0]; if (s.crew[t] > 0) { s.crew[t]--; s.hurt[t]++; } }
  if (e.load !== undefined) { const o = seller(s).g; o.fake = e.load === 0; o.val = r10(c.o.owes * [.25, .7 + rnd() * .9, 1.7][e.load]); o.look = o.val; if (s.goods.length < room(s) + 1) { s.goods.push({ ...o, id: ++s.uid, paid: 0, known: e.load === 2 }); x += ` You have ${o.n.toLowerCase()} in the warehouse.`; } else { earn(s, r10(o.val * .5)); x += ' There was no room for it, so it went to a man with a van, cheap.'; } }
  if (e.spy) { const f = pick(Object.keys(F).filter(o => own(s, o).length)) || 'croft'; own(s, f).forEach(j => { s.d[j].seen = s.now; }); x += ` It is ${F[f].n}.`; }
  const bits = [n > 0 && money(n), n < 0 && 'cost ' + money(-n), e.r && `${Math.abs(Math.round(e.r * (1 + s.rank * .5)))} respect ${e.r > 0 ? 'gained' : 'lost'}`, e.h && `heat up ${e.h}`, e.fav && `${e.fav} favour${e.fav > 1 ? 's' : ''}`, e.hurt && `${e.hurt} hurt`, e.late && 'money to come', nf && `${nf} files`].filter(Boolean); done(s, fill(c, e.t), x, e.g, num); s.sc.bits = bits; return '';
}
function rounds(s) { // walk the round yourself: what each place gave you, and now and then something happens
  const t = till(s), rows = t.l.map(i => ({ i, n: s.d[i].till, q: pick(G.bizQuips(s, i) || TALES.QUIP[D[i].k]) })), e = G.A.collect(s); if (e) return { e }; const tot = t.sum * (1 + t.bonus); act(s, `Subject walked the round. ${rows.length} premises visited. Carried a bag out of each.`);
  G.find(s, 'lost'); const go = s.rn !== s.night && rows.length > 1 && rnd() < .55 && !s.sc; if (go) { s.rn = s.night; const w = rows[Math.floor(rnd() * rows.length)]; s.sc = { t: 'tale', round: 1, id: pickTale(s, 'ROUND'), at: w.i, o: { who: person(s), owes: r10(W(s) * .8) } }; } return { rows, bonus: t.bonus, tot, go };
}
// ---- jobs: how long do you stay? [scene, [label, take, risk low, risk high, what happened] x2]
const BEATS = [
  ['The side door has a new lock. It was not on the drawing.', ['Take your time with it', .12, 4, 12, 'It gives. Quietly.'], ['Put a shoulder through it', .2, 14, 30, 'It gives. Not quietly.']],
  ['A guard’s radio crackles round the corner. His tea is still steaming.', ['Wait until he moves', .1, 5, 13, 'He goes for a smoke. You breathe out.'], ['Go past while he is on the radio', .26, 14, 34, 'Six people walk behind one man. Nobody says a word.']],
  ['The good stuff is in a cage at the back. The rest is by the door.', ['Load what is by the door', .22, 6, 14, 'Fast and tidy.'], ['Cut the cage', .46, 16, 36, 'Sparks everywhere. Worth it.']],
  ['The padlock on the last door is brand new. The other doors are not.', ['Stick to the easy ones', .22, 5, 13, 'Fishing rods, a pram, and a very good set of spanners.'], ['Bolt cutters', .48, 16, 34, 'Now you know why it had a new padlock.']],
  ['The dog wakes up. It is the size of a sofa.', ['Give it your sandwich', .1, 3, 11, 'You have made a friend. It follows you round.'], ['Work faster', .3, 14, 32, 'It barks once, thinks about it, and goes back to sleep.']],
  ['A light goes on in the flat opposite. Somebody is standing at the window.', ['Everyone still', .08, 3, 12, 'The curtain closes. Two minutes gone.'], ['Keep working', .3, 14, 36, 'You do not look up again.']],
  ['One of yours has found something not on the list. He is grinning.', ['Tell him to put it back', .1, 3, 9, 'He puts it back. Mostly.'], ['Bag it', .4, 14, 30, 'It is heavier than it looks.']],
  ['The van will not start first time.', ['Push it off the slope', .1, 5, 14, 'It catches at the bottom of the hill.'], ['Load more while they fix it', .34, 16, 34, 'Four more boxes. The engine turns.']],
  ['There is a cleaner. She has seen you. She is about sixty and not frightened.', ['Give her a nod and a wink', .1, 3, 11, '“I never saw a thing, love. I never do.”'], ['Lock her in the kitchen', .24, 14, 32, 'She calls you something you have not heard since school.']],
  ['The last shelf is full. So is the van.', ['Shut the doors', .1, 3, 8, 'Never be greedy with a full van.'], ['Make it fit', .38, 16, 34, 'The back axle complains all the way home.']],
];
const room2 = c => c.big ? (c.alt && c.alt[c.step] ? G.ALT[c.big] : SCORES[c.big].rooms)[c.step] : typeof c.b === 'string' ? BREAK[c.b.split('|')[0]][+c.b.split('|')[1]] : BEATS[c.b], last = c => c.big ? 6 : PLACES[c.o.k].n0;
function beat(s) { const c = s.sc; c.bark = c.lead && rnd() < .65 ? G.bark(s, c.lead) : ''; if (c.big) return; // each place has its own rooms, and you see them all before one comes round again
  s.seen = s.seen || {}; const own = (BREAK[c.o.k] || []).map((_, i) => c.o.k + '|' + i), all = (own.length ? own : BEATS.map((_, i) => i)).filter(i => !c.used.includes(i)), low = Math.min(...all.map(i => s.seen[i] || 0)), i = pick(all.filter(i => (s.seen[i] || 0) === low)); s.seen[i] = low + 1; c.used.push(i); c.b = i; }
function opt(s, n) { // the two choices in this room, with whoever's speciality it is
  const c = s.sc, b = room2(c), o = b[1 + n], p = c.big && n === 1 && b[3] ? crewOf(s, c.big).find(p => p && p.role === b[3]) : null, nm = p ? p.who.n.split(' ')[0] : ''; return { o: o.map(x => typeof x === 'string' ? x.replaceAll('{x}', nm) : x), p };
}
function risk(s, o, p) { const c = s.sc, q = c.big ? crewOf(s, c.big) : [], f = (p ? [1, 1, .78, .56][p.sk] : 1) * (c.big ? 1.18 * (1 - .07 * score(s, c.big).cs) * (q.some(z => z && z.q === 'steady') ? .88 : 1) : 1), a = risk0(s, o); return a.map(z => Math.round(z * f)); }
function risk0(s, o) { const k = s.sc.lead && LT[s.sc.lead], sl = s.sc.lead && s.lt[s.sc.lead], m = (sl && sl.sp === 'plan' ? 1 - .06 * sl.st : 1) * (k && k.pk === 'quiet' ? .75 : 1) * (1 - .012 * (s.sc.lead ? s.lt[s.sc.lead].lv : 0)) * (1 + s.heat / 400) * (G.on(s, 'crack') ? 1.15 : 1) * (1 - (s.sc.lead ? G.worn(s, s.sc.lead, 'quiet') : 0) / 100) * Math.pow(.94, (s.res.march || 0) + G.pk(s, 'quiet')) * (G.setOn(s, 'keys') ? .95 : 1) * (1 - G.bon(s, 'alarm') / 100) * (s.sc.big ? Math.pow(.95, G.lvl(s, 'watch')) : 1); return [Math.round(o[2] * m), Math.round(o[3] * m)]; }
function job(s, n) {
  const c = s.sc, pay = c.o.pay; if (n === 2) return away(s);
  const { o, p } = opt(s, n), k = risk(s, o, p); let slip = 0; if (p && p.q === 'drink' && rnd() < .25) slip = ri(12, 22); const al = Math.round(rr(k[0], k[1])), loud = o[5] && al > (k[0] + k[1]) / 2, ex = !loud && o[6]; if (ex) { if (ex.sup) s.sup += ex.sup; if (ex.fav) s.fav += ex.fav; } c.alarm += al + slip; c.haul += Math.round(pay * o[1] * (1 + .05 * G.lvl(s, 'haul')) * rr(.85, 1.2) * (c.big && crewOf(s, c.big).some(z => z && z.q === 'greedy') ? 1.15 : 1)); c.step++; c.msg = (loud ? o[5] : o[4]) + (ex ? (ex.sup ? ` ${ex.sup} supplies as well.` : ' Word gets round, and somebody owes you a favour.') : '') + (slip ? ` ${p.who.n.split(' ')[0]} drops something on the way out. It is loud.` : '');
  if (c.alarm >= 100) { s.fl = s.fl || {}; s.fl.bust = 1; const keep = Math.round(c.haul * (G.lvl(s, 'kN') ? .6 : .2)), l = { h: 0, r: 0, s: 0 }; for (let i = 0; i < Math.max(2, Math.round(sum(s.crew) * .08)); i++) { const t = T.slice().sort((a, b) => s.crew[b] - s.crew[a])[0]; if (s.crew[t]) { s.crew[t]--; s.hurt[t]++; l[t]++; } } earn(s, keep); s.st.jobs++; s.heat = clamp(s.heat + (c.big ? 24 : 16), 0, 100); let gone = ''; if (c.big) { const p = pick(crewOf(s, c.big).filter(p => p && p.q !== 'loyal').concat(null)); if (p) { s.pros = s.pros.filter(z => z !== p); gone = ` ${p.who.n} did not get away, and will not be back for some years.`; } wrap(s, c.big, 6); } const lost = c.haul - keep; done(s, 'Blue lights', `You stayed too long. You drop almost everything and run. ${money(keep)} kept, ${money(c.haul - keep)} left on the floor, ${sum(l)} of yours hurt.${gone}`, 0, keep); if (lost > W(s) * .05) s.sc.lost = lost; return ''; }
  if (c.step >= last(c)) return away(s, 1); beat(s); return '';
}
function wrap(s, k, wait) { const b = s.big[k]; s.big[k] = { cs: 0, crew: b.crew, n: b.n + 1, at: s.night + wait, pay: 0 }; }
function away(s, all) {
  const c = s.sc, k = c.big, gross = Math.round(c.haul * (all ? 1.25 : 1)), cut = k ? cuts(s, k) : 0, n = Math.round(gross * (1 - cut / 100)); earn(s, n); s.st.jobs++; if (!k && all) s.st.full = (s.st.full || 0) + 1; const mt = G.boost(s, k ? { p: 12 + 6 * s.ch, f: 4 + 2 * s.ch, m: 0 } : { p: all ? 4 + s.ch * 3 : c.step, f: 0, m: 0 }); if (c.step) G.stash(s, mt); s.fl = s.fl || {}; if (c.alarm >= 90) s.fl.close = 1; if (k ? c.step >= 3 : all) G.find(s, k ? 'photos' : 'keys'); s.resp += 6 + c.step * (k ? 14 : 5); s.heat = clamp(s.heat + (k ? 8 : 3) + c.alarm * .07, 0, 100); if (c.lead) G.xp(s, c.lead, 6 + c.step * 3); s.st.clean = Math.max(s.st.clean || 0, n);
  if (k && c.step >= 3) { s.st.scores = (s.st.scores || 0) + 1; s.fav += 2; log(s, `You did ${SCORES[k].done} for ${money(gross)}`, 'good'); if (k === 'office' && s.fam.croft.alive) s.fam.croft.rel = clamp(s.fam.croft.rel - 25, -100, 100); if (k === 'dep' && s.fam.ash.alive) s.fam.ash.rel = clamp(s.fam.ash.rel - 25, -100, 100); } if (k) wrap(s, k, 9);
  const got = c.step ? ` ${mt.p} parts${mt.f ? ` and ${mt.f} files` : ''} for the stores.` : ''; return done(s, all ? (k ? 'They will talk about this one' : 'Cleaned out') : 'Away clean', `${k ? `${money(gross)}, less ${cut}% for your specialists. You keep ${money(n)}.` : money(n) + '.'} ${all ? 'Every last thing, and a quarter extra for doing it properly.' : c.alarm > 80 ? 'Another minute and you would have been caught.' : c.alarm < 35 ? 'You could have stayed a while longer.' : 'About the right time to go.'}${got}`, 1, n);
}
// ---- the informant: four suspects, three facts, one of them is on the phone
const TR = [['smokes', 'does not smoke', 'The phone box stank of cigarettes.', 'Whoever it is hates smoke. They asked the detective to put his out.'], ['drives', 'takes the bus', 'They were dropped nowhere. They parked round the corner and walked.', 'They missed one meeting because the last bus had gone.'], ['left-handed', 'right-handed', 'The note was smudged, the way a left-hander smudges ink.', 'The note was neat and slanted right.']];
function ratTick(s) {
  if (s.ch < 2) return; if (!s.rat || (s.rat.done && s.night >= s.rat.next)) { if (!s.rat && s.night < (s.ratAt || (s.ratAt = s.night + 2))) return; const codes = [0, 1, 2, 3, 4, 5, 6, 7].sort(() => rnd() - .5).slice(0, 4); const who = []; codes.forEach(c => { const w = person({ tab: who.map(who => ({ who })).concat(s.pros.map(p => ({ who: p.who }))), pros: [], rat: null }); who.push({ ...w, c, j: pick(['Runs the door', 'Drives for you', 'Counts the money', 'Looks after the warehouse', 'Knows everybody']) }); }); s.rat = { who, i: ri(0, 3), clues: [], left: [0, 1, 2].sort(() => rnd() - .5), done: 0 }; s.note.push('Someone in your crew is talking to the police. Four people knew about the last job.'); log(s, 'You have an informant. Look under Crew', 'bad'); return; }
  if (s.rat.done) return; if (s.rat.left.length && rnd() < .6) { const t = s.rat.left.shift(), v = (s.rat.who[s.rat.i].c >> t) & 1; s.rat.clues.push(TR[t][2 + v]); s.note.push('A new clue about the informant: ' + TR[t][2 + v]); } else if (rnd() < .5) { s.heat = clamp(s.heat + 7, 0, 100); s.note.push('The informant has been busy. Police heat is up.'); }
}
const traits = w => TR.map((t, i) => t[(w.c >> i) & 1]);
function accuse(s, i) {
  const r = s.rat, w = r.who[i].n; if (i === r.i) { r.done = 1; r.next = s.night + ri(9, 16); const c = r10(W(s) * 1.5); earn(s, c); s.resp += 60 + s.rank * 40; s.fav += 3; s.heat = clamp(s.heat - 25, 0, 100); s.st.rats = (s.st.rats || 0) + 1; G.stash(s, { f: 10 }); return done(s, 'It was ' + w, `The second phone was in the lining of the coat. ${w} is on a train out of the city with no plans to return. You find ${money(c)} of police money and 10 files, gain 3 favours, and the heat drops.`, 1, c); }
  s.resp = Math.max(0, s.resp - 30 - s.rank * 25); r.who.splice(i, 1); if (r.i > i) r.i--; return done(s, 'You got it wrong', `${w} had been with you from the start and did not do it. They leave, and they do not look back. Respect down, and the real one is still here.`, 0);
}
// ---- the end of a night
function end(s, late) {
  if (s.sc) return 'Finish what you are doing'; if (s.ev) { if (!late) return 'Someone is still waiting for an answer'; A.answer(s, 1); } s.note = [];
  if (s.tired) { T.forEach(t => { s.crew[t] += s.tired[t]; }); s.tired = null; }
  pass(s, span(s)); const start = s.n0 || 0;
  const b = G.bill(s), paid = Math.min(b.all, Math.max(0, s.cash)); let short = 0, tax = 0; s.cash -= paid;
  if (paid < b.all) { s.fl = s.fl || {}; s.fl.short = 1; short = Math.max(1, Math.ceil(sum(s.crew) * .12 * (1 - paid / b.all) + .5)); for (let i = 0; i < short; i++) { const t = T.slice().sort((x, y) => s.crew[y] - s.crew[x])[0]; if (s.crew[t] > 0) s.crew[t]--; } s.resp = Math.max(0, s.resp - 10 - s.rank * 10); s.broke = (s.broke || 0) + 1; } else s.broke = 0;
  const loose = s.cash - G.safeCash(s), rich = (income(s).cash + till(s).rate) * 30 + 6000; if (s.ch > 1 && loose > rich && rnd() < .22 * G.taxK(s)) { tax = Math.round(loose * rr(.12, .2)); s.cash -= tax; s.heat = clamp(s.heat + 6, 0, 100); }
  const sent = G.premNight(s), lines = G.lineNight(s); const auto = Math.round(income(s).cash * 3), news = s.log.filter(l => l.a && l.t >= start).reverse(), J = s.tn.join || {}; T.forEach(t => { if (J[t]) news.push({ m: `${J[t]} ${G.TN[t].toLowerCase()} finished training`, k: 'good', c: '' }); });
  if (lines) lines.slice().reverse().forEach((m, i, a) => news.unshift({ m, k: 'good', c: '' })); if (sent) news.unshift({ m: sent, k: 'good', c: '' }); s.later.filter(l => l.at <= s.night).forEach(l => { earn(s, l.n); news.unshift({ m: l.m, k: 'good' }); }); s.later = s.later.filter(l => l.at > s.night);
  s.goods.forEach(g => { if (g.drug) s.heat = clamp(s.heat + 1, 0, 100); }); own(s).forEach(i => { if (s.d[i].line) s.heat = clamp(s.heat + 2.4, 0, 100); });
  const rec = { type: 'night', acts: s.tn.acts || [], heat: Math.round(s.heat), col: Math.round(s.tn.till || 0), n: s.night, made: Math.round(s.tn.made), spent: Math.round(s.tn.spent), auto, bill: paid, short, tax, till: Math.round(till(s).sum), news: news.filter(l => !/^Police raid|heading for|are trained$/.test(l.m)).slice(0, 7), best: s.tn.made > (s.st.top || 0) && s.night > 2 }; s.st.top = Math.max(s.st.top || 0, s.tn.made);
  let ret = ''; if (s.reign && Object.keys(F).every(o => !s.fam[o].alive)) { s.quiet = (s.quiet || 0) + 1; if (s.quiet >= 3) { s.quiet = 0; ret = G.comeback(s, s.reign < 3 ? 1 : 2); } }  s.heat = clamp(s.heat + own(s).length * .35, 0, 100);
  if (s.night + 1 >= 8 && (!s.city || s.night + 1 >= s.city.from + 7)) { const k = pick(Object.keys(G.CITY).filter(k => !s.city || k !== s.city.k)); s.city = { k, from: s.night + 1 }; s.note.push(`${G.CITY[k].n}, for three nights. ${G.CITY[k].d}`); }
  s.night++; s.tn = { made: 0, spent: 0, acts: [] }; dusk(s); G.week(s); G.dramaNight(s); ratTick(s); table(s); G.outsiders(s);
  const buys = s.tab.filter(o => o.t === 'buy'), tm = []; s.inc.forEach(a => tm.push(`${F[a.o].n} will reach ${D[a.d].n} tonight. Keep people home, meet them, or post lookouts.`)); if (ret) tm.push(ret); s.note.forEach(n => tm.push(n)); if (buys.length) tm.push(`${buys[0].who.n} wants to talk about your ${G.PLAY.GOODS[s.goods.find(g => g.id === buys[0].id).k].n.toLowerCase()}.`); if (s.ev) tm.push(s.ev.o ? F[s.ev.o].boss + ' wants a word.' : G.EV[s.ev.id].n + '.'); const last = s.tab.find(o => o.exp === s.night && o.t !== 'buy'); if (last) tm.push(`${last.who ? last.who.n : PLACES[last.k].n}: tonight is the last chance.`);
  rec.next = tm.slice(0, 4); s.reps.push(rec); return '';
}
const dusk = s => { s.nt = 0; s.n0 = s.now; s.nend = s.now + NIGHT; s.H = 10 + (s.rank >= 2 ? 2 : 0) + (s.rank >= 3 ? 2 : 0) + (G.lvl(s, 'kE') ? 2 : 0) + (G.setOn(s, 'all') ? 2 : 0); };
function closed(s, secs) { // money while the game is shut: an hour away is worth about one night
  const cap = G.awayCap(s), n = Math.min(secs, cap); if (secs < 60) return null; const h = n / 3600, inc = income(s), c = Math.round(inc.cash * 3 * h), u = Math.round(inc.sup * 3 * h); s.cash += c; s.sup += u; s.st.earned += c; own(s).forEach(i => { const m = G.tillMax(s, i); if (m) s.d[i].till = Math.min(m, (s.d[i].till || 0) + G.bizRate(s, i) * 3 * h); }); return { secs, n, cash: c, sup: u };
}
function setup(s) { // new games, and saves from before nights or before big scores
  if (s.night && s.nt === undefined) { dusk(s); s.inc.forEach(a => { a.end = s.now + 120; }); if (s.tn && s.tn.acts) s.tn.acts = s.tn.acts.map(a => a.m ? a : { c: '', m: a }); }
  if (s.tab) s.tab.forEach(o => { delete o.from; delete o.go; }); // older saves had people turning up by the clock, and crew in training
  s.q = s.q.filter(q => { if (q.k !== 'train') return true; G.enlist(s, q.t, q.n); return false; }); delete s.pause; delete s.spd;
  Object.keys(G.B).forEach(b => { if (s.b[b] === undefined) s.b[b] = 0; }); if (!s.mat) s.mat = { p: 0, f: 0, m: 0 }; Object.values(s.lt).forEach(l => { if (l.st === undefined) { l.st = Math.max(0, Math.ceil(l.lv / 5) - 1); if (l.st) l.sp = 'fight'; } }); if (s.night) { G.week(s); G.dramaSetup(s); }
  if (!s.gear) { s.gear = []; s.circ = 0; }
  if (!s.pros) { s.pros = []; s.big = {}; if (s.tab) s.tab = s.tab.filter(o => o.t !== 'heist' || PLACES[o.k].ch <= s.ch); }
  if (s.night) return s; s.night = 1; s.uid = 1; s.tab = []; s.goods = []; s.later = []; s.note = []; s.sc = null; s.tn = { made: 0, spent: 0 }; Object.assign(s.st, { flips: s.st.flips || 0, bought: 0 }); s.q = s.q.filter(q => { if (q.f) { T.forEach(t => s.crew[t] += q.f[t]); return false; } return true; }); s.inc = []; s.calm = s.now + 400; dusk(s); table(s); G.week(s); G.dramaSetup(s); return s;
}
G.PLAY = { done, skill, SKILL, NIGHT, GOODS, FROM, check, choose, rounds, bookOf, fill, HRS, span, left, short, at, clock, pass, here, act, TEMPER, PLACES, SCORES, NEXTN, ROLE, QUIRK, score, scores, crewOf, cuts, opt, room2, last, W, room, start, look, est, haggle, shake, walk, debt, job, risk, traits, accuse, end, closed, setup };
Object.assign(A, { start, look: look, shake: s => shake(s, s.sc.cur), walk, debt, job, scout2, pickPro, big, hirePro: hire, ask, letgo, accuse, end, over: s => { const h = s.sc && s.sc.hrs; s.sc = null; if (h) pass(s, h); return ''; } });
})(typeof window === 'undefined' ? globalThis : window);
