// Manor: every picture. Painted once on canvas (night, wet streets, film grain), then reused as images.
(function () {
const { D, F, COLS, BRIDGES } = G;
const TAU = Math.PI * 2, CACHE = {};
let seed = 1; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, rr = (a, b) => a + R() * (b - a);
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const url = c => { const b = atob(c.toDataURL('image/jpeg', .86).split(',')[1]), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return URL.createObjectURL(new Blob([u], { type: 'image/jpeg' })); };
const cached = (k, f) => CACHE[k] || (CACHE[k] = url(f()));
function poly(x, p, f) { x.beginPath(); p.forEach((q, i) => i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1])); x.closePath(); if (f) { x.fillStyle = f; x.fill(); } }
function rect(x, a, b, w, h, f) { x.fillStyle = f; x.fillRect(a, b, w, h); }
function lin(x, a, b, c, d, st) { const g = x.createLinearGradient(a, b, c, d); st.forEach((s, i) => g.addColorStop(s[0], s[1])); return g; }
function glow(x, a, b, r, col, al = 1) { const g = x.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(.35, `rgba(${col},${al * .32})`); g.addColorStop(1, `rgba(${col},0)`); x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(a - r, b - r, r * 2, r * 2); x.restore(); }
function dark(x, a, b, rx, ry, al, col = '0,0,0') { x.save(); x.translate(a, b); x.scale(1, ry / rx); const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(.5, `rgba(${col},${al * .6})`); g.addColorStop(1, `rgba(${col},0)`); x.fillStyle = g; x.fillRect(-rx, -rx, rx * 2, rx * 2); x.restore(); }
function finish(c, grain = 16, vig = .55) {
  const x = c.getContext('2d'), w = c.width, h = c.height, g = x.createRadialGradient(w / 2, h * .5, Math.min(w, h) * .35, w / 2, h / 2, Math.hypot(w, h) * .56); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${vig})`); x.fillStyle = g; x.fillRect(0, 0, w, h);
  const d = x.getImageData(0, 0, w, h), a = d.data; for (let i = 0; i < a.length; i += 4) { const n = (R() - .5) * grain; a[i] += n; a[i + 1] += n; a[i + 2] += n; } x.putImageData(d, 0, 0); return c;
}
// ---- the city map: painted artwork, with live borders, names and tags on top. Shapes are in artwork pixels, 1449 by 2097
const FILE = n => (window.FILES || {})[n] || n;
const SHAPES = [[[0,114],[402,86],[330,370],[210,410],[0,446]],[[410,86],[720,87],[685,249],[700,412],[530,404],[330,370]],[[728,86],[870,63],[1009,87],[1042,242],[1106,382],[900,419],[700,412],[685,249]],[[1016,86],[1190,60],[1449,99],[1449,366],[1250,344],[1106,382],[1042,242]],[[0,446],[210,410],[330,370],[342,524],[412,673],[220,662],[0,672]],[[330,370],[530,404],[700,412],[684,569],[706,728],[570,676],[412,673],[342,524]],[[700,412],[900,419],[1106,382],[1098,564],[1040,751],[880,762],[706,728],[684,569]],[[1106,382],[1250,344],[1449,366],[1449,652],[1220,679],[1040,751],[1098,564]],[[0,672],[220,662],[412,673],[428,1016],[0,1029]],[[412,673],[570,676],[706,728],[712,854],[690,997],[570,1016],[430,1006]],[[706,728],[880,762],[1040,751],[1075,854],[1110,1032],[900,1019],[690,997],[712,854]],[[1040,751],[1220,679],[1449,652],[1449,1004],[1110,1032],[1075,854]],[[0,1164],[250,1134],[426,1154],[447,1484],[230,1449],[0,1418]],[[430,1155],[560,1154],[697,1143],[688,1440],[570,1469],[447,1484]],[[697,1143],[1107,1174],[1042,1405],[870,1397],[688,1440]],[[1113,1172],[1449,1139],[1449,1419],[1230,1449],[1042,1405]],[[0,1418],[230,1449],[447,1484],[390,1614],[370,1760],[215,1786],[0,1762]],[[447,1484],[570,1469],[688,1440],[712,1614],[717,1768],[545,1779],[370,1760],[390,1614]],[[688,1440],[870,1397],[1042,1405],[1037,1584],[1063,1787],[890,1806],[717,1768],[712,1614]],[[1042,1405],[1230,1449],[1449,1419],[1449,1776],[1235,1809],[1063,1787],[1037,1584]],[[0,1762],[215,1786],[370,1760],[388,1934],[342,2096],[0,2096]],[[370,1760],[545,1779],[717,1768],[748,1934],[712,2096],[350,2096],[388,1934]],[[717,1768],[890,1806],[1063,1787],[1022,1994],[1005,2026],[722,2094],[748,1934]],[[1063,1787],[1235,1809],[1449,1776],[1449,2096],[1060,2096],[1022,1994]]];
const NAMES = [[195,235],[529,235],[875,239],[1226,218],[198,532],[528,537],[883,564],[1243,536],[227,847],[562,850],[886,884],[1235,862],[245,1300],[562,1307],[875,1280],[1239,1295],[216,1614],[551,1617],[870,1598],[1233,1613],[204,1936],[555,1936],[881,1913],[1231,1924]];
const mapBase = () => FILE('city.jpg');
function map(s, sel) {
  const colr = o => o === 'me' ? s.col : F[o] ? F[o].col : '#cfc6ad', font = 'font-family="Barlow Condensed,Arial Narrow,sans-serif" text-anchor="middle"';
  let o = '<svg viewBox="0 0 1449 2097" role="group" aria-label="City map">', top = '', mk = '';
  D.forEach((d, i) => {
    const t = s.d[i], c = colr(t.o), mine = t.o === 'me', none = t.o === 'none', go = G.reach(s, i), [mx, my] = NAMES[i], inc = s.inc.find(a => a.d === i), path = 'M' + SHAPES[i].map(p => p.join(' ')).join('L') + 'Z', home = i === G.HOME;
    o += `<g data-a="dist" data-x="${i}" tabindex="0" role="button" aria-label="${d.n}"><path d="${path}" fill="${c}" fill-opacity="${none ? 0 : mine ? .17 : .13}" stroke="${c}" stroke-opacity="${none ? .12 : .95}" stroke-width="${none ? 3 : 7}" stroke-linejoin="round"/>${go ? `<path d="${path}" fill="none" stroke="#ffe9b8" stroke-width="7" stroke-dasharray="26 16"/>` : ''}${sel === i ? `<path d="${path}" fill="#fff" fill-opacity=".12" stroke="#fff" stroke-width="9"/>` : ''}${inc ? `<path class="pulse" d="${path}" fill="#e02b20" fill-opacity=".34" stroke="#ff4536" stroke-width="9"/>` : ''}</g>`;
    top += `<text x="${mx}" y="${my + 15}" ${font} font-weight="700" font-size="45" textLength="${Math.min(d.n.length * 20.5, 258)}" lengthAdjust="spacingAndGlyphs" fill="#f7f3ea" stroke="#07090b" stroke-opacity=".85" stroke-width="11" paint-order="stroke" stroke-linejoin="round">${d.n.toUpperCase()}</text>`;
    let tag = '', st = ['#14181bdd', '#cfc6ad', '#efe6cf']; if (inc) { tag = 'Under attack'; st = ['#7d1712', '#ff8b80', '#fff']; } else if (mine && t.biz && t.till >= G.tillMax(s, i) * .5) { tag = 'Collect'; st = ['#12301fdd', '#6fbf8a', '#c9f0d3']; } else if (home) { tag = 'Your HQ'; st = ['#d9c79c', '#6b5a35', '#1a1712']; } else if (mine) tag = t.f ? 'Lookouts ' + t.f : ''; else if (t.seen >= 0 && s.now - t.seen < 600) tag = G.sum(t.g) + ' crew'; else if (F[t.o]) tag = F[t.o].n;
    if (tag) { const w = tag.length * 15.5 + 34; top += `<rect x="${mx - w / 2}" y="${my + 30}" width="${w}" height="48" rx="7" fill="${st[0]}" stroke="${st[1]}" stroke-width="2.5"/><text x="${mx}" y="${my + 66}" ${font} font-weight="600" font-size="35" fill="${st[2]}">${tag}</text>`; }
  });
  (G.marks ? G.marks(s) : []).forEach(q => { const [mx, my] = NAMES[q.d]; mk += `<g data-a="quest" data-x="${q.k}" tabindex="0" role="button" aria-label="Somebody wants to see you in ${D[q.d].n}"><circle cx="${mx}" cy="${my - 78}" r="62" fill="#0000"/><g class="qm"><path d="M${mx} ${my - 26}l-20-26h40z" fill="#d9ae55"/><circle cx="${mx}" cy="${my - 82}" r="38" fill="#1a1712" stroke="#d9ae55" stroke-width="7"/><text x="${mx}" y="${my - 63}" ${font} font-weight="700" font-size="56" fill="#f0c35a">?</text></g></g>`; });
  return o + '<g pointer-events="none">' + top + '</g>' + mk + '</svg>';
}
// ---- a street from above, for battles. One square is 100 pixels
function field(m) {
  return cached('field' + m.join(''), () => {
    const c = cv(700, 900), x = c.getContext('2d'), is = (a, b) => b >= 0 && b < 9 && a >= 0 && a < 7 && m[b][a] === '#'; seed = 17 + m.join('').split('#').length * 31; rect(x, 0, 0, 700, 900, '#25282b');
    for (let n = 0; n < 9000; n++) rect(x, R() * 700, R() * 900, rr(1, 3), rr(1, 2), `rgba(${R() > .5 ? '255,255,255' : '0,0,0'},${rr(.02, .09)})`); for (let n = 0; n < 12; n++) dark(x, rr(0, 700), rr(0, 900), rr(30, 90), rr(16, 40), .3, '6,12,18'); for (let a = 20; a < 900; a += 70) rect(x, 347, a, 6, 36, 'rgba(220,214,196,.22)');
    m.forEach((row, b) => row.split('').forEach((q, a) => { const X = a * 100, Y = b * 100;
      if (q === '#') { rect(x, X, Y, 100, 100, '#33363a'); for (let r = 0; r < 100; r += 9) { rect(x, X, Y + r, 100, 1.5, 'rgba(0,0,0,.4)'); rect(x, X, Y + r + 1.5, 100, 1, 'rgba(255,240,215,.05)'); } rect(x, X, Y, 100, 100, lin(x, X, Y, X + 100, Y + 100, [[0, 'rgba(255,220,170,.1)'], [1, 'rgba(0,0,0,.35)']])); if (R() > .4) { rect(x, X + 26, Y + 30, 26, 20, '#4a4e52'); rect(x, X + 26, Y + 30, 26, 2, '#7d8286'); } else { rect(x, X + 44, Y + 38, 24, 32, '#d99a48'); glow(x, X + 56, Y + 54, 48, '255,170,80', .4); } if (!is(a, b - 1)) rect(x, X, Y, 100, 5, '#6d6a63'); if (!is(a - 1, b)) rect(x, X, Y, 5, 100, '#6d6a63'); if (!is(a + 1, b)) rect(x, X + 95, Y, 5, 100, '#17191b'); if (!is(a, b + 1)) { rect(x, X, Y + 82, 100, 18, '#4d2f25'); for (let w = 12; w < 90; w += 26) rect(x, X + w, Y + 86, 12, 10, R() > .4 ? '#e0a050' : '#14181b'); } }
      if (q === 'c') { x.save(); x.translate(X + 50, Y + 50); x.rotate(rr(-.25, .25) + (R() > .6 ? 1.57 : 0)); if (R() > .28) { const k = pick(['#3b1a1a', '#1f2b38', '#3a3d40', '#23302a']); rect(x, -42, -20, 86, 44, 'rgba(0,0,0,.6)'); x.fillStyle = k; x.beginPath(); x.roundRect(-44, -22, 86, 42, 11); x.fill(); rect(x, -20, -17, 38, 32, '#0c1114'); x.fillStyle = k; x.beginPath(); x.roundRect(-12, -16, 24, 30, 4); x.fill(); rect(x, -40, -19, 78, 2, 'rgba(255,225,180,.35)'); rect(x, 39, -17, 4, 8, '#ffe9b0'); rect(x, 39, 7, 4, 8, '#ffe9b0'); rect(x, -45, -17, 3, 8, '#a5201a'); rect(x, -45, 7, 3, 8, '#a5201a'); } else { rect(x, -36, -24, 78, 54, 'rgba(0,0,0,.6)'); rect(x, -40, -28, 78, 54, '#8a6a22'); rect(x, -34, -22, 66, 42, '#2a2620'); for (let n = 0; n < 14; n++) rect(x, rr(-32, 22), rr(-20, 12), rr(5, 12), rr(4, 8), pick(['#5a5248', '#6d6358', '#443c34'])); } x.restore(); } }));
    [[0, 0], [7, 2], [0, 4], [7, 6], [0, 8], [3.5, 3], [3.5, 7]].forEach(p => glow(x, p[0] * 100, p[1] * 100 + 50, 210, '255,165,75', .26)); return finish(c, 14, .5);
  });
}
const pick = a => a[Math.floor(R() * a.length)];
// the three sorts of crew: a fist, a motorbike and a pistol, each on its own shape so they read at a glance
const MARK3 = {
  h: '<rect x="-22" y="-19" width="9.500" height="21" rx="4.500"/><rect x="-10.500" y="-23" width="9.500" height="25" rx="4.500"/><rect x="1" y="-23" width="9.500" height="25" rx="4.500"/><rect x="12.500" y="-19" width="9.500" height="21" rx="4.500"/><path d="M-22 5H4q5 0 5 4.500T4 14H-7v3H9q4-2 4-8 0-2-1-4h10v5q0 9-8 13v4h-28v-4q-8-4-8-13z"/>',
  r: '<g fill="none" stroke="currentColor" stroke-width="5"><circle cx="-16" cy="10" r="9.500"/><circle cx="16.500" cy="10" r="9.500"/><path d="M16 9L8-14H1" stroke-linecap="round" stroke-linejoin="round"/></g><path d="M-23-7h15l5 3 9-6 6 3 1 5-7 12H-9l-6-8z"/><circle cx="12" cy="-8" r="3.600"/>',
  s: '<path d="M-24-14h43q4 0 4 4v8H4l-3 5h-8l-5 21q-1 3-4 3h-8q-3 0-2-3l5-24h-7z"/><path d="M2 3q0 9-9 8" fill="none" stroke="currentColor" stroke-width="3.500"/><path d="M20-19v6" stroke="currentColor" stroke-width="4"/>',
}, PLATE = { h: '<rect x="-39" y="-39" width="78" height="78" rx="13"/>', r: '<circle r="41"/>', s: '<path d="M0-45L45 0 0 45-45 0z" stroke-linejoin="round"/>' };
const mark3 = (t, k) => `<g transform="scale(${k * (t === 's' ? .86 : 1)})${t === 's' ? ' translate(1 2)' : ''}">${MARK3[t]}</g>`;
const SPAN = { h: 78, r: 82, s: 90 }, photo = (t, mine) => `<image href="${FILE(`i/u${t}${mine ? 'a' : 'b'}.png`)}" x="${-SPAN[t] / 2}" y="${-SPAN[t] / 2}" width="${SPAN[t]}" height="${SPAN[t]}"/>`;
const token = (t, mine, col) => `<g fill="none" stroke="${mine ? '#f4ead2' : '#07080a'}" stroke-width="13">${PLATE[t]}</g>${photo(t, mine)}<g fill="none" stroke="${col}" stroke-width="6">${PLATE[t]}</g><g transform="translate(-29 -29)"><circle r="20" fill="${mine ? '#f4ead2' : '#07080a'}" stroke="${col}" stroke-width="3.500"/><g fill="currentColor" color="${mine ? '#1a1712' : '#fff'}">${mark3(t, .56)}</g></g>`;
function squad(u, n, col) { // yours are in colour with a light frame, theirs are grey with a black one
  const p = Math.max(.06, Math.min(1, n / Math.max(u.n0, 1)));
  return `<ellipse cy="37" rx="40" ry="11" fill="#000" opacity=".5"/><g class="men" transform="translate(0 -6)">${token(u.t, u.sd === 0, col)}</g><rect x="-46" y="40" width="92" height="7" rx="3.500" fill="#000d"/><rect x="-46" y="40" width="${92 * p}" height="7" rx="3.500" fill="${p > .5 ? '#93cf9b' : p > .25 ? '#e8c67a' : '#ff6a5c'}"/>`;
}
const unit = (t, z = 30, dark) => `<svg class="ui3" viewBox="-54 -54 108 108" width="${z}" height="${z}" aria-hidden="true">${token(t, !dark, dark ? '#8c8a82' : '#d3a94f')}</svg>`;
// ---- places: painted scenes
const HQN = ['The lock-up', 'Back room at The Lamb', 'Gallows Hill Social Club', 'The Grand Casino', 'The Manor'];
const IMG = (src, w, h, alt = '') => `<img src="${src}" width="${w}" height="${h}" alt="${alt}">`;
const scene = (n, shut) => `<img src="${FILE('s/' + n + '.jpg')}" width="960" height="540" alt=""${shut ? ' class="shut"' : ''}>`;
const bld = (k, L) => scene({ vault: 'boxes', depot: 'lorry' }[k] || k, !L);
const prem = (b, L) => scene({ vault: 'boxes', depot: 'lorry', jew: 'count', count: 'counth' }[b] || b, !L);
const hq = r => IMG(FILE('s/' + ['lockup', 'pub', 'club', 'casino', 'manor'][r] + '.jpg'), 960, 540, HQN[r]);
// ---- people: painted portraits. Older saves used numbered strangers, so those map onto the set
const face = id => { const o = /^p([mf])(\d+)$/.exec(id); return IMG(FILE('f/' + (o ? (o[1] === 'f' ? 'w' : 'm') + (o[2] % 6 + 1) : id) + '.jpg'), 320, 320); };
const I = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${p}</svg>`;
const ICON = { turf: I('<path d="M12 21s7-6.5 7-12a7 7 0 10-14 0c0 5.500 7 12 7 12z"/><circle cx="12" cy="9" r="2.500"/>'), hq: I('<path d="M4 21V8l8-5 8 5v13zM9 21v-6h6v6M9 10h.01M15 10h.01"/>'), crew: I('<circle cx="9" cy="8" r="3.500"/><path d="M2.500 20q0-7 6.500-7t6.500 7M16 5a3.500 3.500 0 010 6.500M18 14q3.500 1 3.500 6"/>'), jobs: I('<path d="M3 8h18v12H3zM9 8V4h6v4M3 13h18"/>'), fam: I('<circle cx="5" cy="10" r="2.600"/><circle cx="10" cy="7.500" r="2.600"/><circle cx="15" cy="7.500" r="2.600"/><circle cx="20" cy="10" r="2.300"/><path d="M4 14q2 5 8 5t9-5l-3-1H7z"/>'), menu: I('<path d="M4 7h16M4 12h16M4 17h16"/>') };
window.ART = { SHAPES, file: FILE, unit, prem, scene, map, field, squad, FILE, mapBase, bld, hq, HQN, face, ICON };
})();
