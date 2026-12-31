// Manor: street battles. Squads on a 7 by 9 grid, you then them, eight rounds at most.
(function (root) {
const { T, D, F, LT, A, sum, own, BEATS } = G, W = 7, H = 9, rnd = Math.random, ri = (a, b) => Math.floor(a + rnd() * (b - a + 1)), pick = a => a[Math.floor(rnd() * a.length)], clamp = (x, a, b) => Math.max(a, Math.min(b, x));
// # building, c cover (parked cars, skips, walls), . open. The marker sits on row 2 when you attack
const MAPS = [
  ['..c.c..', '.......', '##...##', '##.c.##', '.......', '.c...c.', '##...##', '...c...', '.......'],
  ['.......', '#.c.c.#', '.......', '..###..', 'c.###.c', '.......', '#..c..#', '.......', '.......'],
  ['..#.#..', '.......', '.c...c.', '...#...', 'c..#..c', '...#...', '.c...c.', '.......', '.......'],
  ['.......', '.c#.#c.', '.......', 'c.....c', '#..c..#', '#.....#', '..c.c..', '.......', '.......'],
];
const MV = { h: 2, r: 4, s: 2 }, TOUGH = { h: 1.25, r: .95, s: .82 }, RANGE = 4, ROUNDS = 8;
const PLANS = {
  ambush: { n: 'Ambush', d: 'Half of their squads miss the first turn.' },
  dark: { n: 'Cut the street lights', d: 'Nobody can shoot further than 2 squares for three rounds.' },
  block: { n: 'Block the roads', d: 'Their riders cannot move for two rounds.' },
  bribe: { n: 'Pay a few of them off', d: 'Their biggest squad starts a third smaller.' },
};
const ABIL = { h: ['Get stuck in', 'Your next attack does double damage'], r: ['Go again', 'The selected squad can move and attack again'], s: ['Pick your shots', 'Your next attack ignores cover and adds 5 to the roll'] };
const cell = (b, x, y) => y < 0 || y >= H || x < 0 || x >= W ? '#' : b.map[y][x];
const at = (b, x, y) => b.u.find(u => u.n > 0 && u.x === x && u.y === y), dist = (a, b) => Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y));
function squads(f, side, max) { const o = []; T.forEach(t => { if (!f[t]) return; const k = f[t] > 5 && f[t] / sum(f) > (max > 4 ? .3 : .5) && o.length < max - 1 ? 2 : 1; for (let i = 0; i < k; i++) { const n = i ? Math.floor(f[t] / 2) : f[t] - (k > 1 ? Math.floor(f[t] / 2) : 0); if (n > 0) o.push({ sd: side, t, n, n0: n }); } }); return o; }
// ---- the Circuit: an endless ladder of organised fights. Every fifth one is a boss
const BOSS = [['Mad Pete Lomas', 'm3'], ['The Widow Crane', 'w6'], ['Dutch', 'm4'], ['Sister Agnes', 'w1'], ['Billy Two Coats', 'm6'], ['The Accountant', 'm5'], ['Queenie Drake', 'w5'], ['Razor Malik', 'm2'], ['Red Sonia', 'w2'], ['The Undertaker', 'm1']];
const CREWS = ['The Ropeyard Boys', 'Six men from the abattoir', 'The Harbour Lane lot', 'Two brothers and their cousins', 'Ex-army, bored', 'The night shift', 'A rugby club with debts', 'The Kiln Yard mob'];
function stage(s, n = (s.circ || 0) + 1) { const boss = n % 5 === 0, B0 = BOSS[(n / 5 - 1) % BOSS.length | 0], men = Math.round((9 + n * 5.5 + Math.pow(n, 1.35) * .6) * (boss ? 1.2 : 1)), m = [[.6, .2, .2], [.2, .6, .2], [.2, .2, .6], [.34, .33, .33]][n % 4], foe = {}; T.forEach((t, i) => { foe[t] = Math.max(1, Math.round(men * m[i])); }); return { n, boss, name: boss ? B0[0] : CREWS[n % CREWS.length], face: boss ? B0[1] : null, foe, str: 1 + n * .035 + (boss ? .08 : 0), pay: Math.round(G.PLAY.W(s) * (boss ? 1.6 : .75) / 10) * 10 }; }
function circuit(s, f, lead) { if (s.sc) return 'Finish what you are doing'; if (s.ch < 2) return 'Opens in chapter 2'; if (G.PLAY.left(s) < 1) return G.PLAY.short(s, 1); if (!sum(f)) return 'Send somebody'; if (!s.lt[lead]) return 'Pick a lieutenant'; if (T.some(t => f[t] > s.crew[t] || f[t] < 0)) return 'Not that many free'; const g = stage(s); s.sc = setup(s, { d: G.HOME, f, lead, foe: g.foe, from: 'none', circ: g }); s.sc.hrs = 1; return ''; }
function circDone(s, b, res) { // nobody dies on the Circuit, they just hurt
  const g = b.circ; T.forEach(t => { s.crew[t] -= b.f[t]; s.hurt[t] += res.la[t]; }); G.rest(s, { h: b.f.h - res.la.h, r: b.f.r - res.la.r, s: b.f.s - res.la.s }); G.xp(s, b.lead, Math.round((10 + sum(b.foe) * .5) * (res.win ? 1 : .4))); const rep = { type: 'circ', win: res.win, n: g.n, name: g.name, face: g.face, boss: g.boss, why: res.why, hurt: sum(res.la) };
  if (res.win) { s.circ = g.n; rep.med = G.boost(s, { m: g.boss ? 7 : 2 }).m; G.stash(s, { m: rep.med }); G.find(s, 'gloves'); s.cash += g.pay; s.st.earned += g.pay; s.tn.made += g.pay; rep.pay = g.pay; s.resp += g.boss ? 40 : 12; if (g.boss) { s.fav += 2; rep.fav = 2; } if (g.boss || G.on(s, 'fight') || rnd() < .5) { const it = G.makeGear(s, g.n, g.boss); s.gear.push(it); s.st.gear = (s.st.gear || 0) + 1; rep.gear = it; } G.log(s, `You beat ${g.name} on the Circuit`, 'good'); } s.reps.push(rep); }
function setup(s, o) { // o: {d, f, lead, foe, from, def, inc}
  const b = { t: 'bat', phase: 'plan', d: o.d, f: { ...o.f }, lead: o.lead, foe: { ...o.foe }, from: o.from, def: !!o.def, inc: o.inc, round: 1, hold: 0, map: pick(MAPS).map(r => rnd() < .5 ? r : r), u: [], abil: 1, fast: LT[o.lead].pk === 'fast', edge: LT[o.lead].pk === 'edge', plan: null, last: null, sel: null };
  b.obj = b.def ? { x: 3, y: 6 } : { x: 3, y: 2 }; const m = b.map.map(r => r.split('')); if (m[b.obj.y][b.obj.x] === '#') m[b.obj.y][b.obj.x] = '.'; b.map = m.map(r => r.join(''));
  b.circ = o.circ; const pm = G.mods(s, o.lead), k = 1 + (b.def ? .15 * s.d[o.d].f + .05 * (s.res.fort || 0) + G.defAt(s, o.d) - 1 : 0), fm = o.circ ? o.circ.str : G.famMod(s, o.from).h * (b.def ? 1 : 1 + .15 * s.d[o.d].f * (o.lead && LT[o.lead].pk === 'breach' ? .5 : 1)); b.m = [{ h: pm.h * k, r: pm.r * k, s: pm.s * k }, { h: fm, r: fm, s: fm }];
  const me = squads(o.f, 0, 5), th = squads(o.foe, 1, 5); let id = 0; const px = [3, 1, 5, 2, 4, 0, 6], order = t => 'hrs'.indexOf(t);
  me.sort((a, c) => order(a.t) - order(c.t)).forEach((u, i) => b.u.push({ ...u, id: id++, x: px[i % 7], y: u.t === 's' ? 8 : 7 })); let lead = b.u.filter(u => u.t === LT[o.lead].t)[0] || b.u[0]; lead.lead = 1; if (o.circ && o.circ.boss) th.sort((a, c) => c.n - a.n)[0].lead = 1;
  const top = b.def ? [[3, 0], [1, 0], [5, 0], [2, 1], [4, 1], [0, 1], [6, 1]] : [[3, 2], [1, 1], [5, 1], [3, 0], [0, 2], [6, 2], [3, 1]]; const fr = top.filter(p => cell(b, p[0], p[1]) !== '#'); th.sort((a, c) => order(a.t) - order(c.t)).forEach((u, i) => { const p = fr[i]; b.u.push({ ...u, id: id++, x: p[0], y: p[1] }); }); b.u.forEach(u => { u.mv = u.at = 0; }); return b;
}
function reach(b, u) { // squares this squad can walk to
  if (u.mv || (b.plan === 'block' && u.sd === 1 && u.t === 'r' && b.round <= 2)) return []; const seen = { [u.x + ',' + u.y]: 0 }, from = {}, q = [[u.x, u.y, 0]], o = [], stuck = b.u.some(v => v.n > 0 && v.sd !== u.sd && dist(u, v) === 1), lim = stuck ? 1 : MV[u.t] + (b.fast && u.sd === 0 && u.t === 'r' ? 1 : 0); while (q.length) { const [x, y, d] = q.shift(); if (d >= lim) continue; for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) { const X = x + i, Y = y + j, k = X + ',' + Y; if ((!i && !j) || k in seen || cell(b, X, Y) === '#') continue; if (i && j && cell(b, x + i, y) === '#' && cell(b, x, y + j) === '#') continue; const v = at(b, X, Y); if (v && v.sd !== u.sd) continue; seen[k] = d + 1; from[k] = [x, y]; q.push([X, Y, d + 1]); if (!v) { const way = [[X, Y]]; for (let c = from[k]; c && !(c[0] === u.x && c[1] === u.y); c = from[c[0] + ',' + c[1]]) way.unshift(c); o.push({ x: X, y: Y, d: d + 1, way }); } } } return o;
}
function sight(b, a, c) { const n = Math.max(Math.abs(a.x - c.x), Math.abs(a.y - c.y)); for (let i = 1; i < n; i++) if (cell(b, Math.round(a.x + (c.x - a.x) * i / n), Math.round(a.y + (c.y - a.y) * i / n)) === '#') return false; return true; }
const range = b => b.plan === 'dark' && b.round <= 3 ? 2 : RANGE;
function mode(b, u, v, p = u) { const d = dist(p, v); if (d === 1) return 'melee'; return u.t === 's' && d <= range(b) && sight(b, p, v) ? 'shoot' : null; }
// One D20 decides each attack: roll, add your modifiers, match or beat their defence
const GUARD = { h: 12, r: 11, s: 10 };
function odds(b, u, v, m, moved, x = 0, all = 0) {
  const p = [], charge = m === 'melee' && u.t === 'r' && moved >= 2, add = (n, t) => { if (n) p.push([n, t]); }; add(m === 'shoot' ? 2 : { h: 4, r: 2, s: -2 }[u.t], m === 'shoot' ? 'aim' : 'muscle'); if (charge) add(3, 'charge'); if (m === 'shoot' && moved) add(-3, 'on the move');
  if (BEATS[u.t] === v.t) add(b.edge && u.sd === 0 ? 5 : 3, 'good match'); else if (BEATS[v.t] === u.t) add(-2, 'bad match'); if (u.lead) add(2, 'leader'); if (x === 's') add(5, 'picked shots'); if (all) add(-3, 'all in'); if (u.n < u.n0 * .5) add(-1, 'shaken');
  const cover = m === 'shoot' && x !== 's' && cell(b, v.x, v.y) === 'c', mod = p.reduce((a, q) => a + q[0], 0), dc = GUARD[v.t] + (cover ? 4 : 0), base = u.n * (m === 'shoot' ? .8 : { h: .95, r: charge ? 1.02 : .82, s: .62 }[u.t]) * (b.m[u.sd][u.t] / b.m[v.sd][v.t]) * (x === 'h' ? 2 : 1) * (all ? 1.7 : 1) * .66 / TOUGH[v.t];
  return { p, mod, dc, base, cover };
}
const scale = (d, o) => d === 20 ? 2 : d === 1 ? 0 : d + o.mod >= o.dc ? 1 + Math.min(.5, (d + o.mod - o.dc) * .05) : .22; // how hard a roll lands
const faces = Array.from({ length: 20 }, (_, i) => i + 1);
const expect = (b, u, v, m, moved, x, all) => { const o = odds(b, u, v, m, moved, x, all); return Math.min(v.n, o.base * faces.reduce((a, d) => a + scale(d, o), 0) / 20); };
const chance = (b, u, v, m, moved, x, all) => { const o = odds(b, u, v, m, moved, x, all); return Math.round(faces.filter(d => d === 20 || (d > 1 && d + o.mod >= o.dc)).length * 5); };
function strike(b, u, v, m, x, back, all) {
  const o = odds(b, u, v, m, u.mv, x, all), d = ri(1, 20), k = scale(d, o), hit = d === 20 || (d > 1 && d + o.mod >= o.dc), dmg = Math.min(v.n, Math.round(o.base * k * (back || 1)) || (hit ? 1 : 0)); v.n -= dmg;
  return { k: 'atk', a: u.id, v: v.id, sd: u.sd, m, d, mod: o.mod, p: o.p, dc: o.dc, hit, crit: d === 20 ? 1 : d === 1 ? -1 : 0, dmg, back: !!back, all: !!all, cover: o.cover };
}
function nerve(b, v, ev) { // under half strength they may run
  if (v.n <= 0) { ev.push({ k: 'gone', id: v.id, sd: v.sd }); return; } if (v.n >= v.n0 * .5) return; const need = (v.n < v.n0 * .25 ? 14 : 8) - (v.lead ? 6 : b.u.some(q => q.lead && q.sd === v.sd && q.n > 0 && dist(q, v) <= 2) ? 3 : 0), die = ri(1, 20), ok = die >= need; ev.push({ k: 'nerve', id: v.id, sd: v.sd, die, need, ok }); if (!ok) { v.ran = v.n; v.n = 0; }
}
function attack(b, u, v, x, all) { const m = mode(b, u, v); if (!m || u.at || u.n <= 0) return null; const ev = [strike(b, u, v, m, x, 0, all)]; u.at = 1; if (v.n > 0 && m === 'melee') { ev.push(strike(b, v, u, m, 0, ev[0].crit < 0 ? 1.1 : all && !ev[0].hit ? .95 : .5)); } nerve(b, v, ev); if (ev[1] && ev[1].back) nerve(b, u, ev); return ev; }
const alive = (b, sd) => b.u.filter(u => u.sd === sd && u.n > 0);
function think(b, u) { // best square and target, for either side
  const foes = alive(b, 1 - u.sd), cells = [{ x: u.x, y: u.y, d: 0 }, ...reach(b, u)], total = foes.reduce((a, v) => a + v.n, 0) || 1, holder = (u.sd === 1) === !b.def; let best = null;
  cells.forEach(c => { const dO = dist(c, b.obj), near = Math.min(...foes.map(v => dist(c, v))); let base = -dO * (holder ? .035 : .05) - (u.t !== 's' && !holder ? near * .02 : 0) + (cell(b, c.x, c.y) === 'c' ? .05 : 0) - (u.t === 's' && near < 2 ? .15 : 0) - (dO === 0 && !foes.some(v => dist(v, c) < 3) ? -.12 : 0); foes.forEach(v => { if (v.t !== 's' && u.t === 's' && dist(v, c) <= MV[v.t] + 1) base -= .05; });
    const p = { ...u, x: c.x, y: c.y, mv: c.d }; let sc = base, tg = null; if (!u.at) foes.forEach(v => { const m = mode(b, p, v); if (!m) return; const e = expect(b, p, v, m, c.d), left = { ...v, n: v.n - e }, r = m === 'melee' && left.n > 0 ? expect(b, left, p, 'melee', 0) * .55 : 0, q = base + e / total * 1.6 + (e >= v.n * .5 ? .12 : 0) - r / Math.max(1, u.n) * .28; if (q > sc) { sc = q; tg = v; } }); if (!best || sc > best.sc) best = { sc, c, tg }; }); return best;
}
function go(b, u, ev) { const k = think(b, u); if (k.c.d) { ev.push({ k: 'move', id: u.id, sd: u.sd, x0: u.x, y0: u.y, x: k.c.x, y: k.c.y, way: k.c.way }); u.x = k.c.x; u.y = k.c.y; u.mv = k.c.d; } if (k.tg) { const e = attack(b, u, k.tg); if (e) ev.push(...e); } }
function check(b) { const me = alive(b, 0), th = alive(b, 1); if (!th.length) return b.over = { win: 1, why: 'They broke and ran' }; if (!me.length) return b.over = { win: 0, why: 'Your people could not hold' }; return null; }
function turn(b) { // their turn, then the end of the round. Returns what happened, in order
  const ev = []; if (!check(b)) for (const u of alive(b, 1).sort((a, c) => (a.t === 's') - (c.t === 's'))) { if (b.plan === 'ambush' && b.round === 1 && u.id % 2 === alive(b, 1)[0].id % 2) continue; if (u.n > 0) go(b, u, ev); if (check(b)) break; }
  if (!check(b)) { const h = at(b, b.obj.x, b.obj.y), att = b.def ? 1 : 0; b.hold = h && h.sd === att ? b.hold + 1 : 0; if (b.hold >= 2) b.over = { win: b.def ? 0 : 1, why: b.def ? 'They held your door' : 'You held the door' }; else if (b.round >= ROUNDS) b.over = { win: b.def ? 1 : 0, why: 'Sirens. Everybody scatters' }; }
  if (!b.over) { b.round++; b.u.forEach(u => { u.mv = u.at = 0; }); } return ev;
}
const lost = (b, sd) => { const l = { h: 0, r: 0, s: 0 }; b.u.filter(u => u.sd === sd).forEach(u => { l[u.t] += Math.max(0, u.n0 - (u.n > 0 ? u.n : (u.ran || 0) * (sd ? .5 : 1))); }); T.forEach(t => l[t] = Math.round(l[t])); return l; };
function settle(s) { const b = s.sc, win = !!b.over.win, res = { win, la: lost(b, 0), lb: lost(b, 1), why: b.over.why, fought: 1 }; T.forEach(t => { res.la[t] = Math.min(b.f[t], Math.round(res.la[t] * (LT[b.lead].pk === 'care' ? .75 : 1) * (b.kit && b.kit.vests ? (b.kit.vests === 2 ? .88 : .75) : 1) * (1 - G.worn(s, b.lead, 'care') / 100))); res.lb[t] = Math.min(b.foe[t], res.lb[t]); }); G.PLAY.act(s, b.circ ? 'Large crowd reported at a disused building. Believed to be an organised fight. Empty when officers arrived.' : `${b.def ? 'Serious' : 'Large'} disturbance in ${D[b.d].n}, ${sum(b.f) + sum(b.foe)} people involved. Nobody saw anything.`); s.sc = null; if (b.circ) circDone(s, b, res); else if (b.def) { const a = s.inc.find(a => a.d === b.d); if (a) { s.inc.splice(s.inc.indexOf(a), 1); a.res = { win: !win, la: res.lb, lb: res.la, why: res.why, df: b.f }; G.resolveIncoming(s, a); } } else { T.forEach(t => s.crew[t] -= b.f[t]); G.resolveMarch(s, { d: b.d, f: b.f, lead: b.lead, res }); } G.PLAY.pass(s, b.hrs || 0); return ''; }
// ---- moves from the screen
function begin(s, i, f, lead, auto) {
  if (s.sc) return 'Finish what you are doing'; if (!sum(f)) return 'Send somebody'; if (!s.lt[lead]) return 'Pick a lieutenant'; if (T.some(t => f[t] > s.crew[t] || f[t] < 0)) return 'Not that many free'; if (s.d[i].o !== 'me' && G.PLAY.left(s) < 2) return G.PLAY.short(s, 2); const inc = s.inc.find(a => a.d === i), o = s.d[i].o;
  if (o !== 'me') { if (!G.reach(s, i)) return 'Too far from your turf'; if (o === 'none' && own(s).length >= G.turfCap(s)) return 'Nobody there worth raiding, and you cannot hold any more districts yet'; if (F[o] && s.fam[o].truce > s.now) { s.resp = Math.max(0, s.resp - 40); G.log(s, 'You broke a truce. People will remember', 'bad'); Object.keys(F).forEach(k => { s.fam[k].rel = clamp(s.fam[k].rel - 12, -100, 100); }); } } else if (!inc) return 'Nobody is coming';
  const cost = G.hitCost(s, f); if (o !== 'me') { if (s.cash < cost) return `Sending them costs £${cost.toLocaleString('en-GB')}`; s.cash -= cost; s.tn.spent += cost; }
  if (auto && o !== 'me') { G.PLAY.act(s, `Large disturbance in ${D[i].n}. Nobody saw anything.`); T.forEach(t => s.crew[t] -= f[t]); G.resolveMarch(s, { d: i, f: { ...f }, lead }); G.PLAY.pass(s, 2); return ''; } s.sc = setup(s, o === 'me' ? { d: i, f, lead, foe: inc.f, from: inc.o, def: 1 } : { d: i, f, lead, foe: s.d[i].g, from: o }); s.sc.hrs = o === 'me' ? 1 : 2; if (!alive(s.sc, 1).length) s.sc.over = { win: 1, why: 'There was nobody there' }; return '';
}
const bribe = s => Math.round(G.PLAY.W(s) * .06) * 10;
function plan(s, k) { const b = s.sc; if (k === 'bribe') { if (s.cash < bribe(s)) return 'You cannot afford that'; s.cash -= bribe(s); } b.plan = k; if (k === 'bribe') { const u = alive(b, 1).sort((a, c) => c.n - a.n)[0]; if (u) { u.n = Math.max(1, Math.round(u.n * .67)); } } b.phase = 'set'; return ''; }
G.BAT = { W, H, ROUNDS, PLANS, ABIL, MV, cell, at, reach, mode, expect, chance, odds, attack, turn, alive, setup, stage, circuit, begin, plan, bribe, settle, check, go, range, dist };
Object.assign(A, { settle });
})(typeof window === 'undefined' ? globalThis : window);
