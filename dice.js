// Manor: a real twenty-sided die, thrown across the street, lit, and landing on the number it was given.
(function () {
const P = (1 + Math.sqrt(5)) / 2, V = []; [-1, 1].forEach(a => [-P, P].forEach(b => { V.push([0, a, b], [a, b, 0], [b, 0, a]); }));
const L = Math.hypot(1, P), sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
const FACES = []; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if ([[i, j], [j, k], [i, k]].every(([a, b]) => Math.abs(Math.hypot(...sub(V[a], V[b])) - 2) < .01)) { const c = [0, 1, 2].map(q => (V[i][q] + V[j][q] + V[k][q]) / 3), n = unit(c); let t = [i, j, k]; if (dot(cross(sub(V[j], V[i]), sub(V[k], V[i])), n) < 0) t = [i, k, j]; FACES.push({ t, c, n, up: unit(sub(V[t[0]], c)), v: 0 }); }
{ const order = [20, 8, 14, 2, 17, 11, 5, 15, 12, 18]; let q = 0; FACES.forEach(f => { if (f.v) return; f.v = order[q++]; FACES.find(g => dot(g.n, f.n) < -.99).v = 21 - f.v; }); }
const mul = (A, B) => A.map(r => [0, 1, 2].map(c => r[0] * B[0][c] + r[1] * B[1][c] + r[2] * B[2][c])), app = (M, v) => M.map(r => dot(r, v)), rx = a => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]], ry = a => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]], rz = a => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]];
let AC = null; const knock = (vol, f = 900) => { if (!api.sound) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); const n = AC.sampleRate * .06, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5); const s = AC.createBufferSource(), g = AC.createGain(), q = AC.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = f * (.85 + Math.random() * .3); q.Q.value = 2.2; g.gain.value = vol; s.buffer = b; s.connect(q).connect(g).connect(AC.destination); s.start(); } catch {} };
const SKIN = { you: { lo: [58, 8, 10], hi: [196, 44, 40], edge: '#e9c06a', num: '#fff3d6' }, them: { lo: [12, 16, 22], hi: [96, 112, 130], edge: '#b9c4cf', num: '#eef3f7' } };
function paint(x, W, H, M, px, py, R, skin, glow, k) {
  x.clearRect(0, 0, W, H); const lift = Math.max(0, k.y); x.save(); x.globalAlpha = .55 - .3 * Math.min(1, lift); x.fillStyle = '#000'; x.filter = 'none'; x.beginPath(); x.ellipse(px + 14 + lift * 40, py + R * .86, R * (1 - .25 * lift), R * .34 * (1 - .25 * lift), 0, 0, 7); x.fill(); x.restore();
  const cy = py - lift * H * .34, s = R / L, lt = unit([-.45, .75, .6]), scr = v => { const p = 1 + v[2] * .045; return [px + v[0] * s * p, cy - v[1] * s * p]; };
  FACES.map(f => ({ f, n: app(M, f.n) })).filter(o => o.n[2] > .02).sort((a, b) => a.n[2] - b.n[2]).forEach(({ f, n }) => {
    const pts = f.t.map(i => scr(app(M, V[i]))), l = Math.max(0, dot(n, lt)), sp = Math.pow(Math.max(0, dot(unit([lt[0], lt[1], lt[2] + 1]), n)), 26), mix = (q, m = 0) => `rgb(${[0, 1, 2].map(i => Math.min(255, skin.lo[i] + (skin.hi[i] - skin.lo[i]) * q + sp * 120 + m) | 0)})`;
    const g = x.createLinearGradient(pts[0][0], pts[0][1], (pts[1][0] + pts[2][0]) / 2, (pts[1][1] + pts[2][1]) / 2); g.addColorStop(0, mix(.12 + l * .95, 14)); g.addColorStop(1, mix(.05 + l * .7)); x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fillStyle = g; x.fill(); x.lineJoin = 'round'; x.lineWidth = R * .035; x.strokeStyle = skin.edge; x.stroke(); x.lineWidth = 1; x.strokeStyle = 'rgba(255,255,255,.35)'; x.stroke();
    const top = glow && n[2] > .995; if (top) { x.save(); x.globalAlpha = glow; x.fillStyle = 'rgba(255,214,120,.42)'; x.fill(); x.restore(); }
    const c = scr(app(M, f.c)), u = app(M, f.up), r = cross(u, n), z = s / 64; x.save(); x.transform(r[0] * z, -r[1] * z, -u[0] * z, u[1] * z, c[0], c[1]); x.globalAlpha *= Math.min(1, n[2] * 1.7); x.font = `700 ${f.v > 9 ? 62 : 70}px "Barlow Condensed","Arial Narrow",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 7; x.strokeStyle = 'rgba(0,0,0,.55)'; x.strokeText(f.v, 0, 5); x.fillStyle = skin.num; x.fillText(f.v, 0, 5); if (f.v === 6 || f.v === 9) x.fillRect(-14, 36, 28, 5); x.restore();
  });
}
// Throw it. ms is how long it tumbles; stop() true ends it early on the right number
function roll(cv, n, who, ms, stop) {
  return new Promise(done => {
    const box = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1), W = Math.max(200, box.width), H = Math.max(200, box.height); cv.width = W * dpr; cv.height = H * dpr; const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const f = FACES.find(q => q.v === n), end = [cross(f.up, f.n), f.up, f.n], R = Math.min(W, H) * .2, side = who === 'you' ? -1 : 1, a = 9 + Math.random() * 4, b = 12 + Math.random() * 5, c = 3 + Math.random() * 3, y0 = who === 'you' ? .92 : .1, hits = [.3, .55, .74, .87]; let t0 = 0, h = 0;
    const frame = now => {
      t0 = t0 || now; const t = stop() ? 1 : Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 2.4), rest = 1 - e; let y = 0, p = 0; for (let i = 0; i <= hits.length; i++) { const q = i < hits.length ? hits[i] : 1; if (t <= q) { const m = (t - p) / (q - p); y = 4 * m * (1 - m) * [.95, .55, .26, .1, .03][i]; if (i === 0) y = (1 - m * m) * .9; break; } p = q; }
      while (h < hits.length && t >= hits[h]) { knock([.55, .4, .25, .14][h], 1100 - h * 120); h++; }
      const M = mul(mul(mul(rx(-a * rest * 1.1), ry(side * -b * rest)), rz(c * rest)), end); paint(x, W, H, M, W * (.5 + side * .62 * Math.pow(rest, 1.25)), H * (.42 + (y0 - .42) * Math.pow(rest, 1.5)), R, SKIN[who], 0, { y }); if (t < 1) { requestAnimationFrame(frame); return; }
      let g = 0; const shine = () => { g += .12; paint(x, W, H, end, W * .5, H * .42, R, SKIN[who], Math.min(1, g), { y: 0 }); if (g < 1 && !stop()) requestAnimationFrame(shine); else done(); }; shine();
    }; requestAnimationFrame(frame);
  });
}
const api = window.D20 = { roll, knock, sound: true, FACES };
})();
