// Manor: more places to own, what sort of place each one is, and what you put in them.
(function (window) {
const G = window.G, { B, OPENS, KIND, D, own, A } = G, W = s => G.PLAY.W(s), r10 = n => Math.round(n / 10) * 10, biz = (s, i) => s.d[i].biz || 0;
// ---- six more buildings of your own
Object.assign(B, {
  yard: { n: 'Breaker’s yard', d: 'Cars go in whole and come out as parts. Brings in parts every night.', c: 190, s: 40, t: 9 },
  salon: { n: 'Tanning salon', d: 'Eleven sunbeds, and nine hundred customers a day on paper. Clean money every night, and the taxman looks elsewhere.', c: 260, s: 25, t: 9 },
  depot: { n: 'Haulage depot', d: 'Lorries with somebody else’s name on the side. More room for goods, and supplies every night.', c: 240, s: 30, t: 9 },
  jew: { n: 'Pawnbroker', d: 'Three brass balls and no questions. Whatever you sell goes for more.', c: 420, s: 50, t: 11 },
  club: { n: 'Members’ lounge', d: 'Deep chairs, thick carpet, short memories. Earns respect every night, and a favour every so often.', c: 480, s: 60, t: 12 },
  casino: { n: 'Gaming club', d: 'The house always wins, and it is your house. A great deal of money, and a bit of heat to go with it.', c: 1300, s: 120, t: 14 },
});
Object.assign(OPENS, { yard: 2, salon: 2, depot: 2, jew: 3, club: 3, casino: 4 });
// ---- extensions: two for every building. The first at level 4, the other at level 8
const X = G.EXT = {
  hq: [['War room', 'All crew 4% stronger', { str: 4 }], ['Planning table', 'All jobs raise 5% less alarm', { alarm: 5 }]], wash: [['Hot wax', 'Regular income up 5%', { cash: 5 }], ['Fleet contract', 'Supplies up 10%', { sup: 10 }]],
  ware: [['False wall', 'Room for 2 more loads', { goods: 2 }], ['Night shift', 'Supplies up 15%', { sup: 15 }]], gym: [['A proper trainer', 'Lieutenants learn 15% faster', { xp: 15 }], ['A ring of your own', '20% more medals', { m: 20 }]],
  safe: [['Back-street surgeon', 'The injured recover half as fast again', { heal: 50 }], ['Bunk room', 'Room for 20 more crew', { crew: 20 }]], sol: [['Friendly magistrate', 'Heat drops 20% faster', { cool: 20 }], ['Barrister on call', 'Police raids take 40% less', { raid: 40 }]],
  vault: [['Second door', 'Hides half as much again', { safe: 50 }], ['Two sets of books', 'The taxman comes half as often', { tax: 50 }]], count: [['Counting machines', 'Rounds pay 8% more', { round: 8 }], ['Night bags', 'Tills hold 30% more', { till: 30 }]],
  office: [['Records room', '20% more files', { f: 20 }], ['Second desk', 'Research costs 10% less cash', { study: 10 }]], yard: [['The crusher', '25% more parts', { p: 25 }], ['Clean plates', 'Heat drops 10% faster', { cool: 10 }]],
  salon: [['Loyalty cards', 'Regular income up 4%', { cash: 4 }], ['Second set of receipts', 'The taxman comes a third less often', { tax: 33 }]], depot: [['Lorries of your own', 'Room for 2 more loads', { goods: 2 }], ['Cheap diesel', 'Buying supplies costs 20% less', { buy: 20 }]],
  jew: [['A good lamp', 'Goods are much less of a guess before you check them', { look: 3 }], ['Private buyers', 'Buyers pay 5% more', { deal: 5 }]], club: [['A pianist', 'Half as much respect again from the lounge', { lounge: 50 }], ['Private dining room', 'Gifts and truces cost 20% less', { gift: 20 }]],
  casino: [['The high table', 'Regular income up 6%', { cash: 6 }], ['House security', 'Your turf defends 10% better', { def: 10 }]],
};
const bon = G.bon = (s, k) => { let n = 0; if (s.ext) for (const b in s.ext) for (const i of s.ext[b]) n += X[b][i][2][k] || 0; return n; };
G.extSlots = (s, b) => (s.b[b] >= 4 ? 1 : 0) + (s.b[b] >= 8 ? 1 : 0); G.extHas = (s, b) => (s.ext && s.ext[b]) || []; G.extCost = (s, b) => G.extHas(s, b).length ? { cash: r10(W(s) * 7), p: 45 } : { cash: r10(W(s) * 3), p: 15 };
A.extend = (s, x) => { const [b, i] = x.split('|'), h = G.extHas(s, b); if (h.includes(+i)) return 'Already built'; if (h.length >= G.extSlots(s, b)) return h.length ? 'The second one needs level 8' : 'Needs level 4 first'; const c = G.extCost(s, b); if (!G.can(s, c)) return 'You need more cash or parts'; G.pay(s, c); s.ext = s.ext || {}; s.ext[b] = h.concat(+i); s.st.ext = (s.st.ext || 0) + 1; s.resp += 20; G.log(s, `${X[b][+i][0]} added to the ${B[b].n.toLowerCase()}`, 'good'); return ''; };
// ---- what sort of place it is. The first is the ordinary one
const TR = G.TRAIT = {
  plain: { d: 'Steady money, no surprises.', k: 1 }, quiet: { d: 'Takes 15% less, but takes 1.5 off your heat every night.', k: .85, heat: -1.5 }, guard: { d: 'Takes 20% less. Room for 10 more crew, and this district defends 20% better.', k: .8, crew: 10, def: .2 },
  eyes: { d: 'Takes 15% less. People talk in here: a file every night.', k: .85, f: 1 }, goods: { d: 'Takes 10% less. Buyers pay 2% more for anything you sell.', k: .9, deal: 2 }, hot: { d: 'Takes 30% more, and brings 1.5 heat every night.', k: 1.3, heat: 1.5 },
  sup: { d: 'Takes 25% less. Sends supplies every night, more as it grows.', k: .75, sup: 22 }, parts: { d: 'Takes 20% less. Sends parts every night, more as it grows.', k: .8, p: .5 },
};
const TY = G.TYPES = {
  estate: [['Corner shop', 'plain'], ['Launderette', 'quiet', ['Four odd socks and a wedding ring. The ring went back.', '“Number six eats buttons.”', 'Everything in the bag smells of fresh linen, even the money.']], ['Youth club', 'guard', ['Table tennis money, mostly in ten pences.', '“They’ve painted a mural. You’re in it. You’ve got a halo.”', 'Somebody has beaten Stan at darts and nobody will say who.']]],
  terrace: [['Bookmaker', 'plain'], ['Bakery', 'quiet', ['Still warm. The money and the bread.', '“The vicar’s had the last doughnut. Again.”', 'There is flour on every single note.']], ['Taxi office', 'eyes', ['“You would not believe where I dropped the mayor.”', 'The radio never stops. Neither does the gossip.', '“Car nine’s in the river. He says it was there when he found it.”']]],
  shops: [['Restaurant', 'plain'], ['Second-hand shop', 'goods', ['Somebody sold them their own clock back.', '“That’s not a Rembrandt. That’s not even a painting.”', 'A box of keys, two pounds. Nobody asked what for.']], ['Amusement arcade', 'hot', ['The two pence machine paid out. There was nearly a riot.', '“Someone’s had the claw. The actual claw.”', 'It takes three of you to lift the change.']]],
  docks: [['Cash and carry', 'plain'], ['Fish market', 'sup', ['“Four in the morning and they still haggle.”', 'You will smell of this until Sunday.', 'Somebody has put a crab in the cash tin.']], ['Boat yard', 'parts', ['“She’ll float. Probably.”', 'Paid for a mast. There is no boat to go with it.', 'Two engines came in. Three went out.']]],
  works: [['Scrapyard', 'plain'], ['Garage', 'parts', ['“It wasn’t broken. It is now, though.”', 'Every bill has a thumbprint on it.', 'Nell has been in, and has moved all the spanners.']], ['Brewery', 'sup', ['The whole street smells of toast.', '“Batch nine’s a bit strong. Batch nine’s still asleep.”', 'They have named a beer after you. It is called Trouble.']]],
  night: [['Nightclub', 'plain'], ['Card room', 'hot', ['A man lost his car at two and won it back at four.', 'Nobody looks up when you come in. That is how you know it is going well.', '“Table three’s cheating. Table three’s ours.”']], ['Comedy club', 'quiet', ['Two people laughed. One of them was the barman.', '“He did ten minutes about you. It was very affectionate. Mostly.”', 'The heckler got a bigger hand than the act.']]],
  centre: [['Private members’ club', 'plain'], ['Art gallery', 'eyes', ['Somebody bought the fire extinguisher.', '“They’ll say anything in front of a painting.”', 'Free wine, eleven critics, no sales. Very good evening for listening.']], ['Hotel', 'guard', ['Room twelve has checked out through the window.', 'Fifty beds, and yours are in half of them.', '“The minibar’s been emptied. It was the bishop.”']]],
};
const ty = (s, i) => TY[D[i].k][s.d[i].ty || 0], tr = (s, i) => TR[ty(s, i)[1]]; G.typeOf = ty; G.traitOf = tr; G.bizName = (s, i) => ty(s, i)[0]; G.bizQuips = (s, i) => ty(s, i)[2];
G.typeCost = (s, i) => ({ cash: biz(s, i) ? r10(G.bizCost(s, i).cash * .3) : 0 });
A.type = (s, x) => { const [i, n] = x.split('|').map(Number), d = s.d[i]; if (d.o !== 'me') return 'Not your district'; if (!d.biz && s.ch < 2) return 'Opens in chapter 2'; if ((d.ty || 0) === n) return 'It already is one'; const c = G.typeCost(s, i); if (!G.can(s, c)) return 'You cannot afford that'; G.pay(s, c); d.ty = n; s.st.types = (s.st.types || 0) + 1; if (d.biz) G.log(s, `The place in ${D[i].n} is now a ${ty(s, i)[0].toLowerCase()}`, 'good'); return ''; };
// ---- fittings: one at level 2, 4, 6 and 8
const FT = G.FIT = {
  sign: ['A proper sign', 'Takes 12% more', { k: .12 }], back: ['Back room', 'Takes 20% more, adds 0.8 heat a night', { k: .2, heat: .8 }], hours: ['Open all hours', 'The till holds 60% more', { cap: .6 }], book: ['Bookkeeper', 'Brings you nine tenths of the till every night, by itself', { auto: 1 }],
  door: ['Door staff', 'Room for 6 more crew', { crew: 6 }], cam: ['Cameras', 'This district defends 20% better', { def: .2 }], cellar: ['Locked cellar', 'Room for one more load of goods', { goods: 1 }], hatch: ['Delivery hatch', 'Sends supplies every night', { sup: 14 }],
};
G.fitSlots = (s, i) => Math.min(4, Math.floor(biz(s, i) / 2)); const fits = (s, i) => s.d[i].fit || [], fs = (s, i, k) => fits(s, i).reduce((a, f) => a + (FT[f][2][k] || 0), 0); G.fits = fits; G.fitCost = (s, i) => { const n = fits(s, i).length; return { cash: r10(W(s) * (.8 + n * .7)), p: 4 + n * 5 }; };
A.fit = (s, x) => { const [i, f] = x.split('|'), d = s.d[+i]; if (d.o !== 'me') return 'Not your district'; if (fits(s, +i).includes(f)) return 'Already in'; if (fits(s, +i).length >= G.fitSlots(s, +i)) return 'No room. It needs to be bigger first'; const c = G.fitCost(s, +i); if (!G.can(s, c)) return 'You need more cash or parts'; G.pay(s, c); d.fit = fits(s, +i).concat(f); s.st.fits = (s.st.fits || 0) + 1; return ''; };
A.unfit = (s, x) => { const [i, f] = x.split('|'), d = s.d[+i]; d.fit = fits(s, +i).filter(q => q !== f); return ''; };
// ---- three of a kind is a chain
G.chain = (s, i) => biz(s, i) && own(s).filter(j => biz(s, j) && ty(s, j)[0] === ty(s, i)[0]).length >= 3;
// ---- what all of it adds up to. Everything that needs a number asks here
G.bizK = (s, i) => tr(s, i).k * (1 + fs(s, i, 'k')) * (G.chain(s, i) ? 1.1 : 1); G.bizCap = (s, i) => 1 + fs(s, i, 'cap') + bon(s, 'till') / 100;
const mine = (s, f) => own(s).reduce((a, i) => a + (biz(s, i) ? f(i) : 0), 0);
G.moreCrew = s => bon(s, 'crew') + mine(s, i => (tr(s, i).crew || 0) + fs(s, i, 'crew')); G.moreRoom = s => bon(s, 'goods') + Math.floor((s.b.depot || 0) / 2 + .5) + mine(s, i => fs(s, i, 'goods')); G.moreDeal = s => 1 + (bon(s, 'deal') + mine(s, i => tr(s, i).deal || 0)) / 100 + .025 * (s.b.jew || 0);
G.defAt = (s, i) => 1 + (biz(s, i) ? (tr(s, i).def || 0) + fs(s, i, 'def') : 0) + bon(s, 'def') / 100;
G.moreCash = s => 34 * Math.pow(s.b.salon || 0, 1.4) + 115 * Math.pow(s.b.casino || 0, 1.4); G.moreSup = s => 8 * Math.pow(s.b.depot || 0, 1.3); G.taxK = s => Math.max(.1, (1 - Math.min(.8, bon(s, 'tax') / 100)) * Math.pow(.94, s.b.salon || 0));
// ---- the end of a night: what your places send you
G.yards = s => { const o = { p: 0, f: 0, sup: 0, resp: 0, heat: 0 }; o.p += .8 * (s.b.yard || 0); o.resp += 5 * (s.b.club || 0) * (1 + bon(s, 'lounge') / 100); o.heat += .4 * (s.b.casino || 0); own(s).forEach(i => { const L = biz(s, i); if (!L) return; const t = tr(s, i); o.p += (t.p || 0) * L; o.f += t.f || 0; o.sup += ((t.sup || 0) + fs(s, i, 'sup')) * L; o.heat += (t.heat || 0) + fs(s, i, 'heat'); }); return o; };
G.premNight = s => { const o = G.yards(s), got = [], b = G.boost(s, { p: o.p, f: o.f }); if (b.p || b.f) { G.stash(s, b); if (b.p) got.push(b.p + (b.p > 1 ? ' parts' : ' part')); if (b.f) got.push(b.f + (b.f > 1 ? ' files' : ' file')); } if (o.sup) { s.sup += Math.round(o.sup); got.push(Math.round(o.sup) + ' supplies'); } if (o.resp) { s.resp += Math.round(o.resp * (1 + s.rank * .5)); } s.heat = Math.max(0, Math.min(100, s.heat + o.heat));
  if (s.b.club) { s.lng = (s.lng || 0) + 1; if (s.lng >= Math.max(3, 10 - s.b.club)) { s.lng = 0; s.fav++; got.push('a favour from the lounge'); } }
  let bk = 0; own(s).forEach(i => { if (fs(s, i, 'auto') && s.d[i].till >= 1) { bk += s.d[i].till * .9; s.d[i].till = 0; } }); if (bk >= 1) { bk = Math.round(bk); s.cash += bk; s.st.earned += bk; s.st.collected += bk; s.tn.made += bk; got.push(G.money(bk) + ' from the bookkeepers'); }
  return got.length ? 'Your places sent over ' + got.join(', ').replace(/, ([^,]*)$/, ' and $1') : ''; };
// ---- two more trophies
Object.assign(G.TROPHY, { land2: ['Landlord', 'Raise your businesses to {n} levels in total', s => own(s).reduce((a, i) => a + biz(s, i), 0), [10, 50, 120]], builder: ['Knock It Through', 'Add {n} extensions or fittings', s => (s.st.ext || 0) + (s.st.fits || 0), [3, 25, 80]] }); G.troMax += 6;
})(typeof window === 'undefined' ? globalThis : window);
