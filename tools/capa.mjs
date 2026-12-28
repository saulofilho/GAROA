// Pinta a imagem da abertura: noite de garoa, neon no asfalto molhado e o corrego ja aberto.
// A cena e calculada em luz e depois cai numa paleta de 56 cores, com pontilhado. Saida: PNG com 4 quadros do chao.
import { writeFileSync } from 'node:fs'; import { deflateSync, crc32 } from 'node:zlib';
const W = 800, H = 450, VX = 310, VY = 262, F = 420, CAM = 2.4, MURO = 8.5, QUADROS = 4;
const C = new Float32Array(W * H * 3), E = new Float32Array(W * H * 3);
const hash = (a, b = 0, c = 0) => { let n = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647 ^ 91138233); n = Math.imul(n ^ n >>> 13, 1274126177); n = Math.imul(n ^ n >>> 15, 2246822519); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const mix = (a, b, f) => a + (b - a) * f, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const noise = (x, y, s = 0) => { const i = Math.floor(x), j = Math.floor(y), u = (x - i) ** 2 * (3 - 2 * (x - i)), v = (y - j) ** 2 * (3 - 2 * (y - j)); return mix(mix(hash(i, j, s), hash(i + 1, j, s), u), mix(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v); };
const fbm = (x, y, s = 0, n = 5) => { let a = .5, t = 0, m = 0; for (let k = 0; k < n; k++) { t += a * noise(x, y, s + k); m += a; a *= .5; x *= 2.03; y *= 2.03; } return t / m; };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), lerp = (a, b, f) => [mix(a[0], b[0], f), mix(a[1], b[1], f), mix(a[2], b[2], f)], vez = (a, f) => [a[0] * f, a[1] * f, a[2] * f], soma = (a, b, f = 1) => [a[0] + b[0] * f, a[1] + b[1] * f, a[2] + b[2] * f];
const rampa = (cs, f) => { f = cl(f) * (cs.length - 1); const i = Math.min(cs.length - 2, f | 0); return lerp(cs[i], cs[i + 1], f - i); };
const put = (x, y, c, e = 0) => { x = Math.floor(x); y = Math.floor(y); if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 3; for (let n = 0; n < 3; n++) { C[o + n] = c[n]; E[o + n] = c[n] * e; } };
const luz = (x, y, c, f) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 3; for (let n = 0; n < 3; n++) C[o + n] += c[n] * f; };
const pega = (x, y) => { x = cl(x | 0, 0, W - 1); y = cl(y | 0, 0, H - 1); const o = (y * W + x) * 3; return [C[o], C[o + 1], C[o + 2]]; };
const caixa = (x, y, w, h, f, e = 0) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const c = typeof f === 'function' ? f(i, j) : f; if (c) put(x + i, y + j, c, e); } };
const reta = (x0, y0, x1, y1, f, e = 0) => { const n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))); for (let k = 0; k <= n; k++) { const c = typeof f === 'function' ? f(k / n) : f; put(mix(x0, x1, k / n) + .5, mix(y0, y1, k / n) + .5, c, e); } };
const sx = (X, z) => VX + F * X / z, sy = (Y, z) => VY - F * (Y - CAM) / z;
const LUA = [366, 82, 31], QUENTE = [255, 150, 60], NEON = hex('#ff3a2c'), ROSA = hex('#ff4fa8'), CIANO = hex('#46b8ff'), AMAR = hex('#ffd070');

// ---------- ceu ----------
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const f = y / VY; let c = rampa(['#070a20', '#0d1236', '#171c58', '#28297c', '#4a3396', '#94418e', '#ea6048', '#ffa04a'].map(hex), f * .985 - .02);
  if (hash(x, y, 1) < .0022 * (1 - f)) c = vez([205, 215, 255], .5 + hash(x, y, 2) * .6);
  const d = Math.hypot(x - LUA[0], y - LUA[1]); c = soma(c, [70, 86, 190], .62 * Math.exp(-Math.max(0, d - LUA[2]) / 26) + .2 * Math.exp(-d / 110));
  if (d < LUA[2]) { const m = fbm(x * .085, y * .085, 40), k = fbm(x * .3, y * .3, 44, 3), l = cl(1.12 - Math.hypot(x - LUA[0] - 7, y - LUA[1] - 5) / 52); c = rampa(['#5a66b4', '#8f9cdc', '#c9d3f6', '#f7f9ff'].map(hex), (m - .5) * 1.9 + .66 + (k - .5) * .5) .map(v => v * (.62 + l * .5)); }
  const n = fbm(x * .0085 + y * .004, y * .027, 7, 6), n2 = fbm(x * .0085 + .06 + y * .004, y * .027 - .075, 7, 6), a = sm(.5, .66, n + .09 * Math.sin(y * .02 + 1)), borda = cl((n - n2) * 5 + .32);
  if (a > 0) { const perto = Math.exp(-d / 95), nuv = lerp(rampa(['#0b0e28', '#1a1f4e', '#343a80', '#6a6fb8'].map(hex), borda * .75 + perto * .45), hex('#b9563f'), sm(.55, 1, f) * .6); c = lerp(c, nuv, a * (d < LUA[2] ? .34 * sm(LUA[1] - 6, LUA[1] + 26, y) : .92)); }
  put(x, y, c, d < LUA[2] ? .22 : 0);
}

// ---------- a cidade la atras ----------
const FUNDO = 268;
function torre(x, w, topo, cor, o = {}) { // predio com lado claro (poente) e lado azul
  const lado = o.lado ?? Math.round(w * .3), bruma = o.bruma ?? .2, pa = o.passo || 3, k = o.k || x;
  for (let y = topo; y < FUNDO; y++) for (let i = 0; i < w; i++) {
    const l = i >= w - lado, u = l ? i - (w - lado) : i, col = Math.floor(u / pa), lin = Math.floor((y - topo) / (o.andar || 4)), jan = u % pa > 0 && (y - topo) % (o.andar || 4) > 1 && y > topo + 3, h = hash(col, lin, k * 7 + (l ? 1 : 0));
    let c = vez(cor, (l ? .42 : .8) * (.8 + .2 * noise(i * .4, y * .1, k))); if (i === 0) c = vez(cor, 1.35); if (y === topo) c = vez(cor, 1.5); let e = 0;
    if (jan) { if (h < (o.luz ?? .32)) { c = h < .05 ? [255, 236, 190] : h < .2 ? [255, 190, 96] : [226, 132, 62]; e = .5; } else c = vez(c, .55); }
    const b = bruma * sm(.45, 1, (y - 90) / (FUNDO - 90)); put(x + i, y, lerp(c, [196, 92, 86], b * (e ? .4 : 1)), e);
  }
}
const az = hex('#39428c'), rx = hex('#51408a'), cz = hex('#4a4f7e');
for (let n = 0; n < 64; n++) { const x = 214 + n * 9.4 | 0, h = 14 + hash(n, 5) * 48; torre(x, 9 + hash(n, 6) * 9 | 0, FUNDO - h | 0, lerp(az, rx, hash(n, 7)), { bruma: .62, k: n + 300, luz: .3, passo: 2, andar: 3 }); }
[[236, 20, 170, rx], [262, 17, 150, az], [283, 14, 176, cz], [350, 21, 172, rx], [377, 25, 146, az], [404, 17, 186, cz], [424, 26, 160, rx], [452, 22, 176, az], [478, 30, 140, rx], [512, 22, 170, cz], [540, 26, 152, az], [572, 20, 182, rx], [598, 28, 164, az], [632, 24, 150, rx], [662, 28, 176, cz], [696, 26, 158, az], [728, 30, 172, rx], [764, 34, 148, az]].forEach(([x, w, t, c], n) => torre(x, w, t, c, { bruma: .3, k: n + 40, passo: 3 + n % 2, andar: 4 + n % 2 }));
// antenas da Paulista
for (const [x, t] of [[272, 92], [391, 100], [492, 84]]) for (let y = t; y < 156; y++) { const l = (y - t) / 22, q = (y - t) % 14 < 7 ? [196, 58, 48] : [178, 178, 206]; put(x - l, y, vez(q, .85)); put(x + l, y, vez(q, .6)); if ((y - t) % 4 === 0) for (let i = -l; i < l; i++) put(x + i, y, vez(q, .5)); }
// a torre em degraus do centro, acesa de baixo para cima
{ const X = 320, d = [[6, 104], [9, 112], [13, 122], [17, 138], [22, 160], [27, 188], [33, 222]]; let n = 0; for (let y = 104; y < FUNDO; y++) { while (n < 6 && y >= d[n + 1][1]) n++; const w = d[n][0], r = (y - d[n][1]) / ((d[n + 1]?.[1] ?? FUNDO) - d[n][1]); for (let i = -w; i <= w; i++) { const canto = Math.abs(i) / w, pil = (i + 60) % 4 < 1, base = lerp(hex('#5a3f74'), hex('#ffac52'), cl(.15 + r * .85) * (i < w * .45 ? 1 : .5)); let c = vez(base, pil ? 1.12 : .74), e = r > .6 ? .22 : .06; if (!pil && (y - d[n][1]) % 4 > 1 && y > d[n][1] + 2) { const l = hash(i + 60 >> 2, y >> 2, 9) < .45; c = l ? [255, 222, 142] : vez(c, .45); e = l ? .5 : 0; } if (y - d[n][1] < 1) c = [255, 206, 130]; if (canto > .96 && i > 0) c = vez(c, .5); put(X + i, y, c, e); } } reta(X, 82, X, 104, [210, 170, 170]); caixa(X - 2, 97, 5, 7, hex('#c98a70')); }
// o edificio em onda
for (let i = 0; i < 74; i++) { const x = 398 + i, t = 206 + Math.round(5 * Math.sin(i * .11)); for (let y = t; y < FUNDO; y++) { const s = .62 + .38 * Math.cos(i * .11 + .4), l = (y - t) % 4; let c = l < 2 ? vez([176, 150, 176], s) : vez([44, 38, 82], .7 + s * .3), e = 0; if (l > 1 && hash(i >> 2, (y - t) >> 2, 71) < .36) { c = [255, 184, 92]; e = .45; } put(x, y, c, e); } }
// o elevado
caixa(214, 251, 600, 3, (i, j) => j ? [92, 80, 112] : [214, 160, 142]); caixa(214, 254, 600, 5, (i, j) => vez([48, 42, 78], 1 - j * .1)); for (let x = 232; x < 800; x += 38) caixa(x, 259, 7, 12, (i) => vez([72, 58, 92], i < 2 ? 1.3 : .8)); for (let x = 224; x < 800; x += 26) { caixa(x, 243, 1, 8, [60, 52, 86]); put(x, 242, AMAR, 1.6); put(x + 1, 242, AMAR, 1.2); }

// ---------- a fila de predios da esquerda, em perspectiva ----------
const LOJA = [[11, 17, 8.6], [17, 23, 11.2], [23, 31, 9.2], [31, 42, 13.4], [42, 55, 10], [55, 82, 14]], CORES = ['#b08f7c', '#5d6eb0', '#94628c', '#7c7f96', '#a07a62', '#5a5a86'].map(hex);
const acesa = (n, s) => [QUENTE, [255, 176, 84], [255, 96, 140], [255, 170, 84], [255, 140, 60], [255, 170, 90]][n];
function fachada(s, y, z) {
  const n = LOJA.findIndex(l => s >= l[0] && s < l[1]); if (n < 0) return null; const [a, b, h] = LOJA[n], u = s - a, larg = b - a; if (y > h + .35) return null; const q = acesa(n), mancha = .74 + .42 * fbm(s * 1.6, y * 1.1, 21 + n, 4) - .16 * sm(.5, .8, fbm(s * 5, y * .7, 25, 3));
  const parede = (f = 1) => { const c = vez(CORES[n], .3 * mancha * f); return soma(soma(c, [20, 26, 72], .55), q, (.36 * Math.exp(-Math.max(0, y - 3.4) / 1.5) + .06) * f * mancha); };
  if (y > h - .1) return [soma(parede(1.7), [50, 62, 130], .5), 0]; if (y > h - .45) return [parede(.55 + ((s * 5 | 0) % 2) * .5), 0]; if (u < .1 || u > larg - .1) return [parede(.45), 0];
  if (y < 3.5) { // loja
    if (y > 2.72) { const p = Math.floor(s / .42) % 2, f = (3.5 - y) / .78; return n === 1 ? [y > 3.36 || y < 2.8 ? vez(CIANO, .9) : vez([34, 40, 92], 1), y > 3.36 || y < 2.8 ? 1 : 0] : [soma(vez(p ? [214, 60, 50] : [240, 206, 170], .34 + .4 * f), q, .2), .05]; }
    const vao = 1.5, w = (u + .2) % vao, k = Math.floor((u + .2) / vao); if (w < .16 || y < .3) return [parede(y < .3 ? .6 : .95), 0];
    const porta = k % 3 === 1; if (Math.abs(w - .83) < .035 || (Math.abs(y - 2.05) < .04) || (porta && Math.abs(y - 1) < .05)) return [vez(q, .22), 0];
    let g = .4 + .5 * Math.exp(-(((w - .83) / .5) ** 2)) * (.6 + y * .22) + (noise(s * 6, y * 6, 31) - .5) * .5; const prat = !porta && y < 1.7 && (y * 3.2 % 1) < .2, gente = Math.hypot((w - .35 - hash(k, n, 33) * .8) / .2, (y - 1.55) / .16) < 1 || (y < 1.42 && Math.abs(w - .35 - hash(k, n, 33) * .8) < .2 + (1.42 - y) * .06); if (prat) g *= .55; if (!porta && gente && hash(k, n, 34) < .7) return [vez(q, .16), 0];
    return [lerp(vez(q, g), [255, 228, 150], cl(g - .8) * .9), .42];
  }
  const an = (y - 3.5) % 2.65, p = Math.floor((y - 3.5) / 2.65), vao = n === 2 ? 2 : 1.75, w = (u + .3) % vao, k = Math.floor((u + .3) / vao), cx = w - vao / 2, arco = n < 2 ? .28 * Math.sqrt(Math.max(0, 1 - (cx / .46) ** 2)) : .22, dentro = Math.abs(cx) < .44 && an > .62 && an < 1.72 + arco && y < h - .7;
  if (an < .1) return [parede(1.5), 0]; if (an < .18) return [parede(.5), 0];
  if (n === 1 && an > .2 && an < .95 && Math.abs(cx) < .72) { if (an > .87 || Math.abs((s * 6) % 1) < .28) return [soma(vez([20, 22, 44], 1), q, .1), 0]; }
  if (dentro) { const on = hash(k, p, 51 + n) < .56; if (Math.abs(cx) < .035 || Math.abs(an - 1.3) < .035) return [on ? vez(QUENTE, .28) : [16, 18, 42], 0]; if (on) { const g = .5 + .5 * (an - .6) / 1.3 + (noise(s * 8, y * 8, 52) - .5) * .3, cort = Math.abs(cx) > .27 ? .66 : 1; return [lerp(vez(QUENTE, g * cort), [255, 226, 140], cl(g * cort - .7)), .55]; } return [soma([14, 18, 44], [60, 80, 160], .5 * sm(.4, .8, noise(s * 3 + y * 2, y, 53))), 0]; }
  if (Math.abs(cx) < .56 && an > .5 && an < 1.86 + arco) return [parede(an < .62 ? 1.7 : cx < 0 ? 1.35 : .7), 0];
  return [parede(1), 0];
}
const zMuro = x => F * MURO / Math.max(1, VX - x);
for (let x = 0; x < VX - 43; x++) { const z = zMuro(x); for (let y = 0; y < H; y++) { const Y = CAM - (y - VY) * z / F; if (Y < 0) break; const r = fachada(z, Y, z); if (r) { const b = sm(26, 90, z) * .5; put(x, y, lerp(r[0], [120, 64, 104], b), r[1] * (1 - b * .5)); } } }
// letras de neon
const LET = { H: '10001 10001 10001 11111 10001 10001 10001', O: '01110 10001 10001 10001 10001 10001 01110', T: '11111 00100 00100 00100 00100 00100 00100', E: '11111 10000 10000 11110 10000 10000 11111', L: '10000 10000 10000 10000 10000 10000 11111', C: '01111 10000 10000 10000 10000 10000 01111', I: '01110 00100 00100 00100 00100 00100 01110', N: '10001 11001 11001 10101 10011 10011 10001', B: '11110 10001 10001 11110 10001 10001 11110', A: '01110 10001 10001 11111 10001 10001 10001', R: '11110 10001 10001 11110 10100 10010 10001', S: '01111 10000 10000 01110 00001 00001 11110' };
function letra(l, x, y, k, cor) { const g = LET[l].split(' '); g.forEach((r, j) => { for (let i = 0; i < 5; i++) if (r[i] === '1') caixa(x + i * k, y + j * k, k, k, (a, b) => { const viz = (di, dj) => g[j + dj]?.[i + di] === '1', m = k > 2 && ((a === 0 && !viz(-1, 0)) || (b === 0 && !viz(0, -1)) || (a === k - 1 && !viz(1, 0)) || (b === k - 1 && !viz(0, 1))); return m ? vez(cor, .9) : lerp(cor, [255, 244, 214], k > 2 ? .3 : .22); }, 1.7); }); }
function lamina(x, y, w, h, texto, k, cor, borda, fundo) { caixa(x + 2, y + 2, w, h, [9, 10, 26]); caixa(x + w, y + 2, 3, h, (i, j) => vez(borda, .3 - i * .07)); caixa(x, y, w, h, (i, j) => { const m = Math.min(i, j, w - 1 - i, h - 1 - j); return m === 0 ? vez(borda, .35) : m === 2 ? null : soma(fundo, cor, .1); }); caixa(x + 2, y + 2, w - 4, h - 4, (i, j) => { const m = Math.min(i, j, w - 5 - i, h - 5 - j); return m === 0 ? borda : null; }, 1.3); [...texto].forEach((l, n) => letra(l, x + Math.round((w - 5 * k) / 2), y + 7 + n * (7 * k + Math.max(4, k)), k, cor)); }
lamina(192, 158, 20, 70, 'BAR', 2, AMAR, CIANO, [20, 16, 50]);
lamina(158, 112, 20, 84, 'CINE', 2, ROSA, hex('#a45cff'), [36, 12, 54]);
caixa(154, 205, 38, 15, (i, j) => j < 2 || j > 12 ? (i % 3 === 0 ? [255, 232, 160] : [190, 60, 110]) : i < 1 || i > 36 ? ROSA : [255, 226, 186], .9); for (let l = 0; l < 3; l++) for (let i = 5; i < 33; i++) if (hash(i >> 1, l, 61) < .62 && i % 6) put(154 + i, 208 + l * 3, [60, 20, 40]);
lamina(102, 26, 32, 170, 'HOTEL', 4, NEON, CIANO, [16, 14, 44]);

// ---------- postes e fiacao ----------
const POSTES = [13.4, 24, 40]; const fio = (X, Y0, z0, Y1, z1, b, c) => { let p = null; for (let k = 0; k <= 60; k++) { const t = k / 60, z = 1 / mix(1 / z0, 1 / z1, t), s = (z - z0) / (z1 - z0), Y = mix(Y0, Y1, s) - b * 4 * s * (1 - s), q = [sx(X, z), sy(Y, z)]; if (p) reta(p[0], p[1], q[0], q[1], c); p = q; } };
for (const [dY, dX] of [[7.2, 0], [7.2, .7], [7.2, -.7], [6.2, 0], [5.9, .05], [5.6, 0]]) { fio(-5.4 + dX, dY, 7, dY, 13.4, .5, [9, 10, 26]); fio(-5.4 + dX, dY, 13.4, dY, 24, .5, [13, 13, 34]); fio(-5.4 + dX, dY, 24, dY, 40, .5, [30, 24, 56]); }
for (const z of [40, 24, 13.4]) { const x = sx(-5.4, z), w = Math.max(1, F * .26 / z), t = sy(7.7, z), b = sy(0, z); for (let y = t; y < b; y++) for (let i = 0; i < w; i++) put(x + i, y, soma([24, 24, 46], [150, 80, 60], .5 * (1 - i / w) * sm(t, b, y))); caixa(x - F * .8 / z, sy(7.25, z), F * 1.7 / z, Math.max(1, F * .13 / z), [22, 20, 40]); caixa(x - F * .32 / z, sy(6.9, z), F * .3 / z, F * .8 / z, i => vez([54, 56, 84], i < 2 ? 1.3 : .8)); }

// ---------- mato e arvores ----------
function moita(cx, cy, rx, ry, k, quente = 0, claro = 1) { for (let y = Math.floor(cy - ry * 1.25); y < cy + ry; y++) for (let x = Math.floor(cx - rx * 1.2); x < cx + rx * 1.2; x++) { const b = fbm(x * .07, y * .09, k, 3), d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d > .62 + b * .75) continue; const fo = noise(x * .42, y * .5, k + 9), tuf = fbm(x * .11, y * .13, k + 4, 3), l = .16 + (tuf - .5) * 1.5 + (fo - .5) * .7 - (y - cy) / ry * .24 + (LUA[0] - cx > 0 ? -1 : 1) * (cx - x) / rx * .1; let c = rampa(['#050c12', '#0a1c1e', '#113228', '#1d5034', '#35763f'].map(hex), l * claro); if (l > .62 && fo > .55) c = soma(c, [60, 90, 120], .3 * claro); if (quente) c = soma(c, QUENTE, quente * cl(l) * sm(cy - ry, cy + ry, y)); put(x, y, c); } }
for (let n = 0; n < 15; n++) moita(424 + n * 28, 256 - hash(n, 80) * 16 - n * 1.2, 26 + hash(n, 81) * 14, 22 + hash(n, 82) * 16, 100 + n * 11, 0, .75);
for (let n = 0; n < 17; n++) moita(408 + n * 25, 268, 22, 13, 260 + n * 7, 0, .55);
function palma(x0, y0, x1, y1, r, L, o = {}) {
  const curva = o.curva || 0, P = t => [mix(x0, x1, t) + Math.sin(t * Math.PI) * curva, mix(y0, y1, t)], nf = o.n || 15, esc = o.esc || 1; const fr = [];
  for (let k = 0; k < nf; k++) fr.push([-Math.PI * (1.17 - 1.34 * (k + .5) / nf) + (hash(k, x0, 3) - .5) * .22, L * (.8 + hash(k, x0, 4) * .35), hash(k, x0, 5)]); fr.sort((a, b) => a[2] - b[2]);
  const folha = ([a0, len, z]) => { let x = x1, y = y1, a = a0; const n = Math.ceil(len), cai = 1.5 + hash(a0 * 99, 6) * .7, frente = z; for (let i = 0; i < n; i++) { const t = i / n, s = Math.cos(a) >= 0 ? 1 : -1; a += s * cai / n * (.35 + t * 1.5) * (Math.sin(a) < .985 || t < .5 ? 1 : 0); x += Math.cos(a); y += Math.sin(a);
      const l = len * .37 * Math.sin(Math.PI * Math.min(1, t * .9 + .1) ** .75); if (i % (o.ralo || 3) === 0) for (const lado of [-1, 1]) { const b = a + lado * (1.12 - t * .5), dx = Math.cos(b), dy = Math.sin(b) + .62 * t + .28, m = Math.hypot(dx, dy); for (let q = 0; q < l; q++) { const w = q / l, X = x + dx / m * q, Y = y + dy / m * q + w * w * l * .3, up = lado * s < 0; let g = (up ? .5 : .26) + frente * .3 - w * .22 + (hash(i, lado, k9) - .5) * .3 - (o.escuro || 0); let c = rampa(['#04090d', '#0a1c18', '#143a26', '#29602f', '#4f8c40', '#8fc05a'].map(hex), g); if (up && w < .4 && frente > .45) c = soma(c, [70, 90, 170], .22); if (o.quente && !up) c = soma(c, QUENTE, o.quente * (1 - t) * (.5 + hash(i, q, 7) * .7)); put(X, Y, c); if (!o.ralo) { if (w < .82) put(X, Y + 1, vez(c, .72)); if (w < .6 && up) put(X, Y - 1, vez(c, 1.18)); } } } put(x, y, rampa(['#1c2a18', '#6c7a3a'].map(hex), frente * (1 - t) + (o.quente || 0) * .3)); } };
  let k9 = 11; fr.slice(0, nf * .45 | 0).forEach(f => { k9++; folha(f); });
  const alt = Math.abs(y0 - y1); for (let j = 0; j <= alt; j++) { const t = j / alt, [x, y] = P(t), w = r * (1.25 - .5 * t + .5 * Math.max(0, .1 - t) * 6), anel = Math.floor(j / Math.max(2, r * .55 * (1.15 - t * .35))), fa = (j / Math.max(2, r * .55 * (1.15 - t * .35))) % 1; for (let i = -w; i <= w; i++) { const u = i / w, dente = noise(i * .5 + anel * 7, anel, 13); let g = .5 - fa * .42 + (dente - .5) * .5 - Math.abs(u + .25) * .3; let c = rampa(['#120d12', '#2c1e1e', '#54382a', '#84603f', '#b48a58'].map(hex), g); if (u > .3) c = soma(c, [40, 54, 130], (u - .3) * .7); if (o.quente) c = soma(c, QUENTE, o.quente * (1.25 - t * .65) * cl(.62 - u * .55) * (.35 + cl(g) * 1.35)); put(x + i, y, vez(c, o.escuro ? .6 : 1), 0); } }
  fr.slice(nf * .45 | 0).forEach(f => { k9++; folha(f); });
}
[[233, 292, 235, 212, 2, 26], [262, 283, 261, 226, 1.4, 19], [355, 281, 356, 224, 1.4, 19], [396, 288, 394, 206, 2, 27]].forEach(p => palma(...p, { n: 11, ralo: 1, escuro: .05, quente: .1 }));

// ---------- luz espalhada ----------
function borra(src, r) { const a = src.slice(), b = new Float32Array(a.length); for (let v = 0; v < 3; v++) { for (const [n, m, pn, pm] of [[H, W, W, 1], [W, H, 1, W]]) { for (let j = 0; j < n; j++) for (let c = 0; c < 3; c++) { let s = 0; const at = i => (j * pn + cl(i, 0, m - 1) * pm) * 3 + c; for (let i = -r; i <= r; i++) s += a[at(i)]; for (let i = 0; i < m; i++) { b[at(i)] = s / (2 * r + 1); s += a[at(i + r + 1)] - a[at(i - r)]; } } a.set(b); } } return a; }
const brilha = (f = 1) => { const p = borra(E, 2), m = borra(E, 7), g = borra(E, 24); for (let o = 0; o < C.length; o++) C[o] += (p[o] * .26 + m[o] * .3 + g[o] * .3) * f; };
// lampadas da avenida
for (const z of [46, 30, 19]) { const x = sx(3.5, z), t = sy(7, z), b = sy(0, z), e = F / z; for (let y = t; y < b; y++) for (let i = 0; i < Math.max(1, e * .12); i++) put(x + i, y, soma([70, 66, 100], [255, 170, 90], .5 * Math.exp(-(y - t) / 30))); reta(x, t, x - e * 1.5, t - e * .25, [128, 118, 150]); reta(x, t - 1, x - e * 1.5, t - e * .25 - 1, [96, 90, 128]); caixa(x - e * 1.9, t - e * .3, Math.max(2, e * .6), Math.max(1, e * .12), [255, 236, 178], 3.2); }
brilha();
const cena = C.slice(), REFL = (x, y) => { x = cl(x | 0, 0, W - 1); y = cl(y | 0, 0, VY + 60); const o = (y * W + x) * 3; return [cena[o], cena[o + 1], cena[o + 2]]; };

// ---------- o chao molhado ----------
// cada letreiro escorre pelo asfalto em riscos quebrados
const RISCOS = [[118, 26, [255, 34, 26], 1.5], [172, 17, ROSA, .9], [205, 12, CIANO, .8], [262, 16, QUENTE, .6], [320, 22, [255, 170, 80], .55], [374, 9, [255, 214, 140], .6]];
function neon(x, y, d, poca, f) { let r = [0, 0, 0]; for (const [x0, l, c, i] of RISCOS) { const w = l * (.8 + d * 1.9), u = (x - x0 - d * 26 + (noise(y * .35 + f * 2.3, x0, 280) - .5) * 26 * d) / w; if (Math.abs(u) > 2.4) continue; const q = noise(x * .16 + f * 1.9, y * .85, 281), k = Math.exp(-u * u * 1.5) * sm(.34, .62, q + (hash(x, y, 282 + f) - .5) * .24 + poca * .12) * (1 - d * .45); r = soma(r, c, k * i * .8); } return r; }
function chao(f) {
  for (let y = VY + 5; y < H; y++) for (let x = 0; x < W; x++) {
    const z = F * CAM / (y - VY), X = (x - VX) * z / F; if (X < -MURO) continue; const d = (y - VY) / 188, fo = f * 3.7; let c;
    const zr = x < VX - 43 ? zMuro(x) : 90, espelho = (forca, tremor) => { let r = [0, 0, 0]; const base = 2 * VY - y + 2 * F * CAM / zr, on = (noise(x * .05, y * .55 + fo, 200) - .5) * tremor * 9 * (.3 + d); for (let k = 0; k < 6; k++) { const v = REFL(x + on + (hash(x, y, k + f * 17) - .5) * tremor * 7 * (.4 + d), base - (hash(x, y, 40 + k + f * 13) - .35) * 46 * d * tremor - k * 5 * d); r = soma(r, v, 1 / 6); } return vez(r, forca); };
    const n = LOJA.findIndex(l => z >= l[0] && z < l[1]), pe = n >= 0 ? acesa(n) : QUENTE, poca = Math.exp(-Math.max(0, X + MURO) / 2.1) * (z < 60 ? 1 : 0);
    if (X < -5) { const a = X + z * .5, b = z - X * .3, p = Math.floor(X / .55), q = Math.floor(z / .55), t = z < 26 ? ((p + (q >> 1)) & 3) < 2 !== ((q & 3) < 2 && (p & 1) === 0) : .5, m = .8 + noise(x * .7, y * .9, 210) * .4; c = vez(t === true ? [78, 76, 104] : t ? [58, 56, 84] : [30, 29, 52], m); if (X > -5.22) c = [98, 98, 132]; c = soma(c, pe, poca * .4 * m); c = soma(c, espelho(.14, 1)); c = soma(c, neon(x, y, d, .1, f), .35); }
    else {
      const jag = 3 + (fbm(z * 1.4, 3, 220, 3) - .5) * 1.5, rx0 = 4.7 + (fbm(z * .8, 5, 221, 3) - .5) * .9, rx1 = 9 + (noise(z * .5, 6, 222) - .5);
      if (X < jag) { // asfalto
        const g = hash(x, y, 230), pocas = sm(.42, .62, fbm(X * .55 + 3, z * .26, 231, 4)); c = vez([27, 28, 50], .72 + g * .5 + (fbm(X * 1.6, z * .7, 232, 3) - .5) * .7); c = soma(c, espelho(.26 + pocas * .42, 1.15 - pocas * .45)); c = soma(c, neon(x, y, d, pocas, f)); const esp = hash(x, y >> 1, 233 + f); if (esp > .9) c = soma(c, espelho(.5, 1.6), 1); if (g > .985) c = soma(c, [70, 80, 130], .6);
        if (X < -4.72) c = vez(c, .55); const faixa = Math.abs(X - .95) < .07 && (z * .32 % 1) < .55 && noise(x * .5, y * .7, 235) > .3; if (faixa) c = lerp(c, [214, 206, 214], .55); if (jag - X < .1 + 8 / F * z * .12) c = [104, 100, 124]; else if (jag - X < .34) c = vez(c, .62);
        const racha = Math.abs(fbm(X * 1.1, z * .8, 236, 4) - .5) < .006 && X > .5; if (racha) c = vez(c, .3);
      } else if (X < rx0) { const t = (X - jag) / Math.max(.2, rx0 - jag), m = noise(x * .35, y * .5, 240); c = t < .16 ? rampa(['#1a1014', '#5a3a30'].map(hex), m) : rampa(['#06110f', '#0d2a1c', '#1c4a2a', '#3c7a3a'].map(hex), m * .62 + noise(x * .9, y * .35, 241) * .34 - .04); c = soma(c, [40, 56, 130], .16); if (t > .9) c = vez([26, 18, 26], 1); }
      else if (X < rx1) { const v = [2 * VY - y, 0], on = noise(x * .035 / (.25 + d) + fo * .2, y * .5 / (.25 + d) + fo, 250), r = REFL(x + (on - .5) * 26, v[0] * .9 + (on - .5) * 40 - 14); c = soma(lerp([10, 16, 50], r, .52), [18, 40, 96], .5); if (on > .68) c = lerp(c, [150, 176, 246], .55 + (on > .76 ? .35 : 0)); if (X - rx0 < .25) c = vez(c, .45); }
      else { const m = noise(x * .35, y * .5, 260); c = rampa(['#050d10', '#0b2219', '#174026'].map(hex), m); }
    }
    const lamp = Math.exp(-((X - 1.6) ** 2) / 9 - ((z - 17) ** 2) / 60); c = soma(c, [255, 176, 96], lamp * .1 * (.6 + hash(x, y, 270) * .8)); const o = (y * W + x) * 3; for (let k = 0; k < 3; k++) { C[o + k] = c[k]; E[o + k] = 0; }
  }
}
// ---------- fusca, visto de tras ----------
function fusca(cx, by, w, cor, aceso, k, f) {
  const h = w * .86, T = c => vez(c, 1), px = [];
  const corpo = (u, v) => { if (v < 0) return 0; const teto = v > .46 ? .7 * Math.pow(Math.max(0, 1 - ((v - .46) / .54) ** 2.5), .5) : .7, par = Math.hypot((Math.abs(u) - .7) / .3, (v - .32) / .25) < 1; return Math.abs(u) < teto && v > .1 ? 1 : par ? 2 : 0; };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const u = (i + .5) / w * 2 - 1, v = 1 - (j + .5) / h, a = Math.abs(u), x = cx - w / 2 + i, y = by - h + j; let c = null, e = 0;
    if (v < .22 && a > .56 && a < .84) c = vez([14, 14, 24], 1 + (a < .6 ? .8 : 0)); if (v < .12 && a <= .56 && v > .06) c = [7, 7, 16];
    const q = corpo(u, v); if (q) { const nx = q === 2 && a > .62 ? cl((u - Math.sign(u) * .7) / .3, -1, 1) : u / .8, ny = q === 2 && a > .7 ? (v - .32) / .25 : v > .5 ? (v - .5) / .5 : (v - .3) * 1.1; let g = .52 + ny * .42 + nx * .1 + (noise(u * 5, v * 9, k) - .5) * .06; const ceu = sm(.5, .62, v) * (1 - sm(.62, .8, v)); c = vez(cor, g); c = soma(c, [96, 116, 220], .24 * cl(ny * .8 + nx * .45)); c = soma(c, [255, 74, 92], .6 * cl(-nx - .52) * (1.1 - v * .4)); c = soma(c, QUENTE, .22 * cl(-nx - .1)); if (nx > .86) c = soma(c, [130, 150, 240], .4); if (Math.abs(v - .455) < .008 && a < .7) c = vez(c, .4); if (q === 1 && v < .46 && Math.abs(a - .4 - (v < .3 ? 0 : (v - .3) * .3)) < .014) c = vez(c, .38);
      if (a < .3 && v > .4 && v < .54 && (v * 62 | 0) % 2 === 0 && Math.abs(a - .15) < .11) c = vez(c, .32); if (v > .97 || (q === 1 && v > .5 && corpo(u, v + .02) === 0)) c = soma(c, [150, 170, 255], .4);
      const jw = ((a / .46) ** 3.2 + (Math.abs(v - .735) / .13) ** 3.2); if (jw < 1) { c = soma([10, 12, 30], [90, 60, 150], .5 * sm(.3, .9, noise(u * 3 + v * 4, v * 2, k + 1))); if (u + v * .8 > .36 && u + v * .8 < .52) c = soma(c, [140, 160, 240], .4); if (v < .7 && Math.hypot((a - .2) / .1, (v - .63) / .09) < 1) c = [8, 8, 20]; } else if (jw < 1.5) c = [150, 156, 190]; }
    const l = ((a - .71) / .085) ** 2 + ((v - .43) / .085) ** 2; if (l < 1) { c = aceso ? lerp([255, 36, 34], [255, 170, 120], cl(.7 - l * 1.7)) : [150, 34, 34]; e = aceso ? 2.4 : .1; } else if (l < 1.5) c = [186, 188, 206];
    if (v > .155 && v < .225 && a < .97) { c = rampa(['#3a3e66', '#e8ecff', '#8088b8', '#2a2c4c'].map(hex), (.225 - v) / .07); if (u < -.2) c = soma(c, [190, 50, 60], .3); } if (a > .32 && a < .36 && v > .14 && v < .29) c = [196, 200, 226];
    if (a < .19 && v > .25 && v < .345) { c = [206, 206, 178]; if (w > 60 && v > .275 && v < .32 && (u * 40 + 40 | 0) % 3 && hash(u * 26 + 40, 9) < .75) c = [60, 56, 70]; e = aceso ? .1 : 0; }
    if (c) px.push([x, y, c, e]); }
  // sombra e reflexo no chao
  for (let i = -w * .56; i < w * .56; i++) for (let j = -w * .05; j < w * .07; j++) if ((i / (w * .56)) ** 2 + (j / (w * .07)) ** 2 < 1) put(cx + i, by + j - 1, vez(pega(cx + i, by + j - 1), .16)); for (const [x, y, c, e] of px) { const yy = 2 * by - y + w * .02, d = (yy - by) / h, on = (noise(x * .1, yy * .5 + f * 3.1, 300) - .5) * 10 * d; if (hash(x, yy, 301 + f) < .8 - d * .3) luz(x + on, yy, c, (e > 1 ? 1 : .28) * (1 - d * .7)); if (e > 1) for (let s = 1; s < 5; s++) luz(x + on * 1.6, yy + s * w * .09, c, .8 * (1 - s / 5.5) * (hash(x, yy + s, 302 + f) < .7 ? 1 : .2)); }
  for (const [x, y, c, e] of px) put(x, y, T(c), e);
}
// ---------- frente da cena ----------
function frente(f) {
  for (let n = 0; n < 26; n++) { const z = 62 * (.115 ** (n / 25)), e = F / z, x = sx(9.9 + hash(n, 95) * .8, z), y = sy(0, z); moita(x + e * 1.1, y - e * .55, e * 1.7, e * 1.15, 500 + n * 13, 0, .72 + n * .016); if (n % 5 === 2 && n < 22) { palma(x + e * 1.6, y, x + e * 1.9, y - e * 5.2, Math.max(1.3, e * .16), e * 2.3, { n: 12, ralo: e > 22 ? 2 : 1, quente: .08 }); } }
  // cavalete de obra na beira do asfalto quebrado
  { const z = 8.6, x = sx(2.5, z), y = sy(0, z), e = F / z; for (const d of [0, 1.05]) { reta(x + d * e, y, x + d * e + e * .1, y - e * 1.02, [120, 112, 128]); reta(x + d * e + e * .26, y - 3, x + d * e + e * .12, y - e * 1.02, [70, 64, 88]); } for (const h of [.95, .58]) caixa(x - e * .06, y - e * h, e * 1.32, e * .2, (i, j) => (i + j) % 14 < 7 ? soma([228, 92, 34], [0, 0, 0]) : [220, 214, 216]); caixa(x + e * .52, y - e * 1.16, 6, 7, (i, j) => j > 5 ? [60, 50, 60] : i % 5 === 0 ? [255, 150, 50] : [255, 220, 130], 2.6); }
  palma(676, 436, 646, 128, 11, 122, { n: 19, quente: .62, curva: 20 }); palma(772, 430, 786, 150, 9, 96, { n: 15, quente: .1, curva: -10 });
  moita(700, 446, 70, 34, 400, .1, 1.1); moita(610, 462, 52, 24, 420, .06, 1); moita(790, 420, 60, 60, 440, .02, .9);
  // folhas grandes no canto
  for (let n = 0; n < 17; n++) { const a = -Math.PI * (.02 + .5 * n / 16) - .1, len = 62 + hash(n, 90) * 44, x0 = 20 + hash(n, 91) * 34, y0 = 462; let x = x0, y = y0, b = a; for (let i = 0; i < len; i++) { const t = i / len; b += .012 * (.4 + t) * 1.4; x += Math.cos(b); y += Math.sin(b); const l = 13 * Math.sin(Math.PI * Math.min(1, t * .92 + .06)); if (i % 2 === 0) for (const s of [-1, 1]) for (let q = 0; q < l; q++) put(x + Math.cos(b + s * 1.05) * q, y + Math.sin(b + s * 1.05) * q + q * q * .02, soma(rampa(['#050c0e', '#0c2519', '#1b4c2a', '#3f7f3a'].map(hex), (s < 0 ? .62 : .3) + hash(n, 92) * .3 - q / l * .3), [255, 70, 90], s < 0 && q > l * .6 ? .16 : 0)); put(x, y, [40, 74, 40]); } }
}

// ---------- paleta e pontilhado ----------
const PAL = '05060f 0a0d1e 10142e 171c42 202659 2b3272 3a418c 4f58a8 6f78c4 98a0de c6cdf0 f2f5ff 1a0f26 2a1440 47205e 6e2f7c 9c3f8e d0559a ff8cc4 3a0d14 6b1518 a5201c dd3422 ff5a3c f2752a fb9a3c ffc765 ffe9a8 1f1412 3a241a 5c3a26 865636 b57f4e 07140f 0d241a 15392a 22573a 3a7a42 64a352 9ccf6a 1b1d24 2c2f38 43474f 62666d 878b90 bdbfc2 0d3a5e 1a6aa0 3aa0e0 8fdcff 5c4a72 8a7098 16464f 2f7f88 5fb4b4 a4dcd2'.split(' ').map(h => hex('#' + h));
const B = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21];
const memo = new Map(); function perto(r, g, b) { const ch = (r >> 2) << 12 | (g >> 2) << 6 | b >> 2; let q = memo.get(ch); if (q !== undefined) return q; let m = 1e9; PAL.forEach((p, n) => { const dr = p[0] - r, dg = p[1] - g, db = p[2] - b, l = dr * .3 + dg * .59 + db * .11, d = dr * dr * .3 + dg * dg * .59 + db * db * .11 + l * l * .9; if (d < m) { m = d; q = n; } }); memo.set(ch, q); return q; }
const tom = v => { const t = 1 - Math.exp(-Math.max(0, v) / 255 * 1.22), k = t * t * (3 - 2 * t); return 278 * (t * .42 + k * .58); };
function revela() { const s = new Uint8Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const o = (y * W + x) * 3, t = (B[(y & 7) * 8 + (x & 7)] / 64 - .5), l = (C[o] + C[o + 1] + C[o + 2]) / 3, a = t * (13 + cl(l / 120) * 15); s[y * W + x] = perto(cl(tom(C[o]) + a, 0, 255) | 0, cl(tom(C[o + 1]) + a, 0, 255) | 0, cl(tom(C[o + 2]) + a, 0, 255) | 0); } return s; }
const T0 = 262, alt = H + (QUADROS - 1) * (H - T0), folha = new Uint8Array(W * alt), seco = C.slice(), nq = +process.argv[3] || QUADROS;
for (let f = 0; f < nq; f++) {
  C.set(seco); E.fill(0); chao(f);
  for (const [X, z, c, k] of [[-3.95, 27, '#8a6a5a', 5], [-3.95, 19.5, '#c8b48c', 6], [-3.95, 13.6, '#b23a34', 7]]) fusca(sx(X, z), sy(0, z), F * 1.62 / z, hex(c), false, k, f); fusca(sx(-.75, 7.4), sy(0, 7.4), F * 1.62 / 7.4, hex('#46b4b4'), true, 8, f); frente(f); brilha(.8);
  const s = revela(); if (!f) folha.set(s); else folha.set(s.subarray(T0 * W), (H + (f - 1) * (H - T0)) * W);
}
const parte = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length); b.write(t, 4); d.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + d.length)), 8 + d.length); return b; }, A = nq === 1 ? H : alt;
const cru = Buffer.alloc((W + 1) * A); for (let y = 0; y < A; y++) Buffer.from(folha.buffer, y * W, W).copy(cru, y * (W + 1) + 1); const ih = Buffer.alloc(13); ih.writeUInt32BE(W); ih.writeUInt32BE(A, 4); ih[8] = 8; ih[9] = 3;
writeFileSync(process.argv[2], Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), parte('IHDR', ih), parte('PLTE', Buffer.from(PAL.flat())), parte('IDAT', deflateSync(cru, { level: 9 })), parte('IEND', Buffer.alloc(0))]));
