// Manor: a real twenty-sided die, thrown across the street, lit, and landing on the number it was given.
(function () {
const P = (1 + Math.sqrt(5)) / 2, V = []; [-1, 1].forEach(a => [-P, P].forEach(b => { V.push([0, a, b], [a, b, 0], [b, 0, a]); }));
const L = Math.hypot(1, P), sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
const FACES = []; for (let i = 0; i < 12; i++) for (let j = i + 1; j < 12; j++) for (let k = j + 1; k < 12; k++) if ([[i, j], [j, k], [i, k]].every(([a, b]) => Math.abs(Math.hypot(...sub(V[a], V[b])) - 2) < .01)) { const c = [0, 1, 2].map(q => (V[i][q] + V[j][q] + V[k][q]) / 3), n = unit(c); let t = [i, j, k]; if (dot(cross(sub(V[j], V[i]), sub(V[k], V[i])), n) < 0) t = [i, k, j]; FACES.push({ t, c, n, up: unit(sub(V[t[0]], c)), v: 0 }); }
{ const order = [20, 8, 14, 2, 17, 11, 5, 15, 12, 18]; let q = 0; FACES.forEach(f => { if (f.v) return; f.v = order[q++]; FACES.find(g => dot(g.n, f.n) < -.99).v = 21 - f.v; }); }
const mul = (A, B) => A.map(r => [0, 1, 2].map(c => r[0] * B[0][c] + r[1] * B[1][c] + r[2] * B[2][c])), app = (M, v) => M.map(r => dot(r, v)), rx = a => [[1, 0, 0], [0, Math.cos(a), -Math.sin(a)], [0, Math.sin(a), Math.cos(a)]], ry = a => [[Math.cos(a), 0, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]], rz = a => [[Math.cos(a), -Math.sin(a), 0], [Math.sin(a), Math.cos(a), 0], [0, 0, 1]];
let AC = null; const knock = (vol, f = 900) => { if (!api.sound) return; try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); AC.resume(); const n = AC.sampleRate * .06, b = AC.createBuffer(1, n, AC.sampleRate), d = b.getChannelData(0); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 5); const s = AC.createBufferSource(), g = AC.createGain(), q = AC.createBiquadFilter(); q.type = 'bandpass'; q.frequency.value = f * (.85 + Math.random() * .3); q.Q.value = 2.2; g.gain.value = vol; s.buffer = b; s.connect(q).connect(g).connect(AC.destination); s.start(); } catch {} };
const SKIN = { you: { lo: [26, 28, 31], hi: [138, 144, 152], edge: '#d9ae55', num: '#f0cf82' }, them: { lo: [8, 8, 10], hi: [58, 60, 66], edge: '#b98d3e', num: '#e0b565' } };
function flat(x, W, H, M, px, py, R, skin, glow, k) {
  x.clearRect(0, 0, W, H); const lift = Math.max(0, k.y); x.save(); x.globalAlpha = .55 - .3 * Math.min(1, lift); x.fillStyle = '#000'; x.filter = 'none'; x.beginPath(); x.ellipse(px + 14 + lift * 40, py + R * .86, R * (1 - .25 * lift), R * .34 * (1 - .25 * lift), 0, 0, 7); x.fill(); x.restore();
  const cy = py - lift * H * .34, s = R / L, lt = unit([-.45, .75, .6]), scr = v => { const p = 1 + v[2] * .045; return [px + v[0] * s * p, cy - v[1] * s * p]; };
  FACES.map(f => ({ f, n: app(M, f.n) })).filter(o => o.n[2] > .02).sort((a, b) => a.n[2] - b.n[2]).forEach(({ f, n }) => {
    const pts = f.t.map(i => scr(app(M, V[i]))), l = Math.max(0, dot(n, lt)), sp = Math.pow(Math.max(0, dot(unit([lt[0], lt[1], lt[2] + 1]), n)), 26), mix = (q, m = 0) => `rgb(${[0, 1, 2].map(i => Math.min(255, skin.lo[i] + (skin.hi[i] - skin.lo[i]) * q + sp * 120 + m) | 0)})`;
    const g = x.createLinearGradient(pts[0][0], pts[0][1], (pts[1][0] + pts[2][0]) / 2, (pts[1][1] + pts[2][1]) / 2); g.addColorStop(0, mix(.12 + l * .95, 14)); g.addColorStop(1, mix(.05 + l * .7)); x.beginPath(); pts.forEach((p, i) => i ? x.lineTo(...p) : x.moveTo(...p)); x.closePath(); x.fillStyle = g; x.fill(); x.lineJoin = 'round'; x.lineWidth = R * .035; x.strokeStyle = skin.edge; x.stroke(); x.lineWidth = 1; x.strokeStyle = 'rgba(255,255,255,.35)'; x.stroke();
    const top = glow && n[2] > .995; if (top) { x.save(); x.globalAlpha = glow; x.fillStyle = 'rgba(255,214,120,.42)'; x.fill(); x.restore(); }
    const c = scr(app(M, f.c)), u = app(M, f.up), r = cross(u, n), z = s / 64; x.save(); x.transform(r[0] * z, -r[1] * z, -u[0] * z, u[1] * z, c[0], c[1]); x.globalAlpha *= Math.min(1, n[2] * 1.7); x.font = `700 ${f.v > 9 ? 62 : 70}px "Barlow Condensed","Arial Narrow",sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineWidth = 7; x.strokeStyle = 'rgba(0,0,0,.55)'; x.strokeText(f.v, 0, 5); x.fillStyle = skin.num; x.fillText(f.v, 0, 5); if (f.v === 6 || f.v === 9) x.fillRect(-14, 36, 28, 5); x.restore();
  });
}
// The proper one: lit metal, worked out a pixel at a time on the graphics chip. If a phone cannot do it, flat() draws a plain one instead
const FS = `precision highp float;
uniform vec3 N[20],U[20]; uniform float C[20]; uniform mat3 M; uniform sampler2D T; uniform float px,glow,top; uniform vec3 body; varying vec2 q;
const float H=.79465;
float hs(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hs(i),hs(i+vec3(1,0,0)),f.x),mix(hs(i+vec3(0,1,0)),hs(i+vec3(1,1,0)),f.x),f.y),mix(mix(hs(i+vec3(0,0,1)),hs(i+vec3(1,0,1)),f.x),mix(hs(i+vec3(0,1,1)),hs(i+vec3(1,1,1)),f.x),f.y),f.z);}
float box(vec3 d,vec3 c,vec3 r,vec2 s,float b){float z=dot(d,c);if(z<=0.)return 0.;vec3 u=cross(c,r);vec2 a=abs(vec2(dot(d,r),dot(d,u))/z)-s;return smoothstep(b,-b,a.x)*smoothstep(b,-b,a.y);}
vec3 env(vec3 d,float r){ // the room it is in: a big soft lamp above, a warm one to the left, a cold window behind you, and a dark table
  float b=.06+r*.9;vec3 c=mix(vec3(.022,.020,.019),vec3(.085,.09,.10),smoothstep(-.5,.9,d.y));
  c+=vec3(3.3,3.15,2.9)*box(d,normalize(vec3(-.35,.75,.62)),normalize(vec3(.87,.41,0)),vec2(.42,.26),b)/(1.+r*2.2);
  c+=vec3(1.9,1.15,.5)*box(d,normalize(vec3(-.95,-.1,.35)),normalize(vec3(.35,0,.95)),vec2(.13,.75),b)/(1.+r*1.6);
  c+=vec3(.55,.75,1.05)*box(d,normalize(vec3(.9,.12,.45)),normalize(vec3(-.45,0,.9)),vec2(.2,.6),b)/(1.+r*1.3);
  c+=vec3(.34,.33,.32)*box(d,normalize(vec3(.1,-.35,.93)),vec3(1,0,0),vec2(.55,.16),b+.15);return c;}
vec4 shade(vec2 s){
  vec3 ro=vec3(0,0,5),rd=normalize(vec3(s,-5)),o=ro*M,d=rd*M; // v*M is the turn back into the die's own space
  float t0=-1e9,t1=1e9,c0=0.;vec3 n=vec3(0),u=vec3(0);
  for(int i=0;i<20;i++){float k=dot(d,N[i]),t=(H-dot(o,N[i]))/k;if(k<0.){if(t>t0){t0=t;n=N[i];u=U[i];c0=C[i];}}else t1=min(t1,t);}
  float b=dot(o,d),h=b*b-dot(o,o)+.955*.955;if(h<0.)return vec4(0);h=sqrt(h);float cut=0.;if(-b-h>t0){t0=-b-h;cut=1.;}t1=min(t1,-b+h);if(t0>t1)return vec4(0);
  vec3 p=o+d*t0,fn=n,g=n,wall=vec3(0);float e=1.;
  if(cut>.5){g=normalize(p);e=0.;}else{
    for(int i=0;i<20;i++){float k=dot(n,N[i]);if(k>.99||k<.5)continue;float a=(H-dot(p,N[i]))/.667;vec3 w=normalize(N[i]-n*k);e=min(e,a);float z=clamp(1.-a/.03,0.,1.);g+=N[i]*z*z;wall-=w*smoothstep(.016,0.,abs(a-.062));}
    float z=clamp(1.-(.955-length(p))/.035,0.,1.);g=mix(normalize(g),normalize(p),z*z);}
  float rim=1.-smoothstep(.054,.062,e);
  vec3 r=cross(u,fn);vec2 uv=vec2(dot(p,r),dot(p,u))/.62+.5;float ink=0.,ao=1.;vec2 dn=vec2(0);
  if(cut<.5&&uv.x>.02&&uv.x<.98&&uv.y>.02&&uv.y<.98){vec2 cell=vec2(mod(c0,5.),floor(c0/5.)),a=(cell+vec2(uv.x,1.-uv.y))/5.;float f=.011/5.;vec4 m=texture2D(T,a);ink=smoothstep(.35,.65,m.r);
    dn=vec2(texture2D(T,a+vec2(f,0)).g-texture2D(T,a-vec2(f,0)).g,texture2D(T,a-vec2(0,f)).g-texture2D(T,a+vec2(0,f)).g);ao=1.-.55*m.b*(1.-ink);}
  float gold=max(rim,ink),grain=ns(p*vec3(7,90,9)),spk=ns(p*55.),wear=ns(p*9.);
  g=normalize(g+wall*.9-(r*dn.x+u*dn.y)*1.5+(vec3(ns(p*70.),ns(p*70.+9.),ns(p*70.+21.))-.5)*mix(.085,.035,gold));
  vec3 v=normalize(M*g),e3=-rd;float nv=max(dot(v,e3),0.);vec3 R=reflect(rd,v);
  float ro2=mix(.34+.16*spk+.10*grain,.13+.16*wear,gold);
  vec3 f0=mix(body*(.85+.3*wear),vec3(1.0,.70,.29)*(.86+.14*wear),gold),F=f0+(1.-f0)*pow(1.-nv,5.)*.55;
  vec3 L=normalize(vec3(-.35,.75,.62)),hv=normalize(L+e3);float nl=max(dot(v,L),0.),sp=pow(max(dot(v,hv),0.),mix(28.,150.,gold))*mix(.5,2.6,gold);
  vec3 c=env(R,ro2)*F+f0*(env(v,.9)*.42+nl*.20)+F*sp*nl;
  ao*=mix(1.,.55+.45*smoothstep(.058,.13,e),1.-rim);ao*=.62+.38*smoothstep(-1.,.35,v.y);c*=ao;
  float on=glow*step(abs(c0-top),.5)*(1.-cut);c+=on*(ink*vec3(.95,.55,.15)*.5+(1.-gold)*vec3(.16,.11,.04)*.12);
  c*=1.18;c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);return vec4(pow(clamp(c,0.,1.),vec3(1./2.2)),1);}
void main(){vec4 a=shade(q+px*vec2(-.125,-.375))+shade(q+px*vec2(.375,-.125))+shade(q+px*vec2(.125,.375))+shade(q+px*vec2(-.375,.125));gl_FragColor=a*.25;}`;
let GLS; const Z = 1.14; // how much room the picture leaves round the die
function numbers() { // the twenty numbers on one sheet: red is the number, green is its rounded height, blue is the shade it casts
  const S = 1024, q = S / 5, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d', { willReadFrequently: true }); x.fillStyle = '#000'; x.fillRect(0, 0, S, S); x.fillStyle = '#fff'; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
  for (let n = 1; n < 21; n++) { const X = ((n - 1) % 5 + .5) * q, Y = (Math.floor((n - 1) / 5) + .5) * q, z = q * (n > 9 ? .66 : .74); x.font = `700 ${z}px "Barlow Condensed","Arial Narrow",sans-serif`; x.fillText(n, X, Y + z * .34); if (n === 6 || n === 9) x.fillRect(X - q * .12, Y + z * .41, q * .24, q * .035); }
  const im = x.getImageData(0, 0, S, S), d = im.data, src = new Float32Array(S * S); for (let i = 0; i < S * S; i++) src[i] = d[i * 4];
  const blur = (a, w) => { for (let k = 0; k < 2; k++) for (const [st, ln] of [[1, S], [S, 1]]) { const o = new Float32Array(S * S); for (let j = 0; j < S; j++) { let sum = 0; const at = i => a[j * ln + Math.max(0, Math.min(S - 1, i)) * st]; for (let i = -w; i <= w; i++) sum += at(i); for (let i = 0; i < S; i++) { o[j * ln + i * st] = sum / (2 * w + 1); sum += at(i + w + 1) - at(i - w); } } a = o; } return a; };
  const g = blur(src, 2), b = blur(src, 7); for (let i = 0; i < S * S; i++) { d[i * 4 + 1] = g[i]; d[i * 4 + 2] = Math.min(255, b[i] * 1.6); } return im;
}
function gpu() { if (GLS && GLS.g.isContextLost()) GLS = undefined; if (GLS !== undefined) return GLS; GLS = null; try { const cv = document.createElement('canvas'), g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, preserveDrawingBuffer: true }); if (!g) return null;
    const pr = g.createProgram(); [[g.VERTEX_SHADER, `attribute vec2 a;varying vec2 q;void main(){q=a*${Z.toFixed(2)};gl_Position=vec4(a,0,1);}`], [g.FRAGMENT_SHADER, FS]].forEach(([k, s]) => { const h = g.createShader(k); g.shaderSource(h, s); g.compileShader(h); if (!g.getShaderParameter(h, g.COMPILE_STATUS)) throw Error(g.getShaderInfoLog(h)); g.attachShader(pr, h); }); g.linkProgram(pr); if (!g.getProgramParameter(pr, g.LINK_STATUS)) throw Error('link'); g.useProgram(pr);
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(pr, 0, 'a'); const at = g.getAttribLocation(pr, 'a'); g.enableVertexAttribArray(at); g.vertexAttribPointer(at, 2, g.FLOAT, false, 0, 0);
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, numbers()); g.generateMipmap(g.TEXTURE_2D); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    const u = n => g.getUniformLocation(pr, n); g.uniform3fv(u('N'), FACES.flatMap(f => f.n)); g.uniform3fv(u('U'), FACES.flatMap(f => f.up)); g.uniform1fv(u('C'), FACES.map(f => f.v - 1)); cv.addEventListener('webglcontextlost', () => { GLS = undefined; });
    GLS = { cv, g, M: u('M'), px: u('px'), glow: u('glow'), top: u('top'), body: u('body') }; } catch (e) { api.why = String(e); GLS = null; } return GLS; }
const BODY = { you: [.36, .375, .40], them: [.045, .046, .052] };
function paint(x, W, H, M, px, py, R, who, glow, k) {
  const G = gpu(); if (!G) return flat(x, W, H, M, px, py, R, SKIN[who], glow, k);
  const g = G.g, lift = Math.max(0, k.y), cy = py - lift * H * .34, big = 1 + lift * .1, dpr = x.getTransform().a, n = Math.min(720, Math.round(R * Z * 2 * big * dpr)); if (G.cv.width !== n) { G.cv.width = G.cv.height = n; } g.viewport(0, 0, n, n); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT);
  g.uniformMatrix3fv(G.M, false, [0, 1, 2].flatMap(c => M.map(r => r[c]))); g.uniform1f(G.px, 2 * Z / n); g.uniform1f(G.glow, glow); let t = FACES[0], m = -2; FACES.forEach(f => { const z = dot(M[2], f.n); if (z > m) { m = z; t = f; } }); g.uniform1f(G.top, t.v - 1); g.uniform3fv(G.body, BODY[who]); g.drawArrays(g.TRIANGLES, 0, 3);
  x.clearRect(0, 0, W, H); const pool = (X, Y, a, b, o) => { x.save(); x.translate(X, Y); x.scale(1, b / a); const q = x.createRadialGradient(0, 0, 0, 0, 0, a); q.addColorStop(0, `rgba(0,0,0,${o})`); q.addColorStop(.45, `rgba(0,0,0,${o * .72})`); q.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = q; x.fillRect(-a, -a, a * 2, a * 2); x.restore(); };
  // a little lamplight on the table, then the shadow in it: soft and far off in the air, tight and dark when it lands
  x.save(); x.translate(W * .5, H * .44); x.scale(1, .8); const tl = x.createRadialGradient(0, 0, 0, 0, 0, R * 2.5); tl.addColorStop(0, 'rgba(150,118,76,.26)'); tl.addColorStop(.5, 'rgba(110,84,54,.12)'); tl.addColorStop(1, 'rgba(90,70,45,0)'); x.fillStyle = tl; x.fillRect(-R * 2.5, -R * 2.5, R * 5, R * 5); x.restore();
  pool(px + R * (.16 + lift * .7), py + R * (.42 + lift * .5), R * (1.32 + lift * .5), R * (1.02 + lift * .3), .85 - .5 * Math.min(1, lift)); if (lift < .3) pool(px + R * .05, py + R * .62, R * .95, R * .5, .9 * (1 - lift / .3));
  const s = R * Z * 2 * big; x.drawImage(G.cv, px - s / 2, cy - s / 2, s, s);
}
// Throw it. ms is how long it tumbles; stop() true ends it early on the right number
function roll(cv, n, who, ms, stop) {
  return new Promise(done => {
    const box = cv.getBoundingClientRect(), dpr = Math.min(3, window.devicePixelRatio || 1), W = Math.max(200, box.width), H = Math.max(200, box.height); cv.width = W * dpr; cv.height = H * dpr; const x = cv.getContext('2d'); x.setTransform(dpr, 0, 0, dpr, 0, 0);
    const f = FACES.find(q => q.v === n), end = [cross(f.up, f.n), f.up, f.n], R = Math.min(W, H) * .235, side = who === 'you' ? -1 : 1, a = 9 + Math.random() * 4, b = 12 + Math.random() * 5, c = 3 + Math.random() * 3, y0 = who === 'you' ? .92 : .1, hits = [.3, .55, .74, .87]; let t0 = 0, h = 0;
    const frame = now => {
      t0 = t0 || now; const t = stop() ? 1 : Math.min(1, (now - t0) / ms), e = 1 - Math.pow(1 - t, 2.4), rest = 1 - e; let y = 0, p = 0; for (let i = 0; i <= hits.length; i++) { const q = i < hits.length ? hits[i] : 1; if (t <= q) { const m = (t - p) / (q - p); y = 4 * m * (1 - m) * [.95, .55, .26, .1, .03][i]; if (i === 0) y = (1 - m * m) * .9; break; } p = q; }
      while (h < hits.length && t >= hits[h]) { knock([.55, .4, .25, .14][h], 1100 - h * 120); h++; }
      const M = mul(mul(mul(rx(-a * rest * 1.1), ry(side * -b * rest)), rz(c * rest)), end); paint(x, W, H, M, W * (.5 + side * .62 * Math.pow(rest, 1.25)), H * (.42 + (y0 - .42) * Math.pow(rest, 1.5)), R, who, 0, { y }); if (t < 1) { requestAnimationFrame(frame); return; }
      let g = 0; const shine = () => { g += .12; paint(x, W, H, end, W * .5, H * .42, R, who, Math.min(1, g), { y: 0 }); if (g < 1 && !stop()) requestAnimationFrame(shine); else done(); }; shine();
    }; requestAnimationFrame(frame);
  });
}
// get it ready before the first throw, so that nothing stutters
try { document.fonts.load('700 60px "Barlow Condensed"', '20').catch(() => 0).then(() => setTimeout(gpu, 700)); } catch {}
const api = window.D20 = { roll, knock, sound: true, FACES, paint };
})();
