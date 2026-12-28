// Carros da abertura: volume de verdade, tracado raio a raio na perspectiva da rua. Medidas em metros; z = 0 na traseira.
const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), mix = (a, b, f) => a + (b - a) * f, sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const smax = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.max(a, b) + h * h * k * .25; }, smin = (a, b, k) => -smax(-a, -b, k);
const curva = p => z => { if (z <= p[0][0]) return p[0][1]; for (let i = 1; i < p.length; i++) if (z < p[i][0]) return mix(p[i - 1][1], p[i][1], sm(0, 1, (z - p[i - 1][0]) / (p[i][0] - p[i - 1][0])) * .5 + (z - p[i - 1][0]) / (p[i][0] - p[i - 1][0]) * .5); return p.at(-1)[1]; };
export const MODELOS = {
  // cupe de capo longo, traseira em rampa
  cupe: { L: 4.7, W: .93, topo: [[0, .93], [.1, .95], [.5, .91], [1.6, .9], [3.1, .9], [4.4, .8], [4.7, .7]], teto: [[.45, .84], [.75, .96], [1.65, 1.25], [2.1, 1.3], [2.5, 1.27], [3.3, .86]], vidro: [.72, 1.6], porta: [1.75, 3.0], lado: [1.35, 2.95], luz: 'pares', caimento: .5 },
  // esportivo em cunha
  cunha: { L: 4.4, W: .94, topo: [[0, .88], [.12, .9], [.8, .87], [1.8, .8], [3.0, .76], [4.4, .5]], teto: [[.3, .82], [.8, .96], [1.5, 1.12], [1.95, 1.15], [2.3, 1.12], [3.3, .72]], vidro: [.6, 1.45], porta: [1.6, 2.9], lado: [1.3, 2.9], luz: 'faixa', caimento: .62 },
  // seda quadrado
  seda: { L: 4.6, W: .88, topo: [[0, .9], [.1, .93], [1.0, .93], [3.2, .92], [4.5, .86], [4.6, .74]], teto: [[.85, .84], [1.0, .98], [1.4, 1.33], [2.0, 1.38], [2.6, 1.36], [3.3, .88]], vidro: [.92, 1.4], porta: [1.95, 2.95], lado: [1.25, 3.0], luz: 'caixa', caimento: .34 },
};
const RODAS = [.98, -1], RR = .335; // segunda roda: a partir da frente
function molde(m) {
  const topo = curva(m.topo), teto = curva(m.teto), z2 = m.L - .92, eixos = [RODAS[0], z2], W = m.W;
  const largo = (z, y) => W * (1 - .1 * sm(.55, 0, z) - .16 * sm(m.L - 1.2, m.L, z)) + .025 * Math.exp(-(((z - 1) / .5) ** 2)) - .025 * Math.exp(-(((z - 2.3) / .7) ** 2)) - .16 * Math.max(0, y - .66) - .22 * Math.max(0, .5 - y);
  const corpo = (x, y, z) => { let d = smax(x - largo(z, y), y - topo(z), .1); d = smax(d, .2 - y, .06); d = smax(d, .02 + .16 * Math.max(0, .6 - y) + .22 * Math.max(0, y - .82) + .05 * x * x - z, .07); return smax(d, z - m.L + .1 * x * x, .12); };
  const cabine = (x, y, z) => { let d = smax(x - (W - .1 - m.caimento * (y - .86)), (y - teto(z)) * .86, .09); return Math.max(smax(d, .7 - y, .02), m.teto[0][0] - z, z - m.teto.at(-1)[0]); };
  const arco = (x, y, z) => { let d = 9; for (const e of eixos) d = Math.min(d, Math.max(Math.hypot(y - RR, z - e) - .395, .6 - x)); return d; };
  const roda = (x, y, z) => { let d = 9; for (const e of eixos) d = Math.min(d, smax(Math.hypot(y - RR, z - e) - RR, Math.abs(x - W + .16) - .12, .04)); return d; };
  const choque = (x, y, z) => { const zz = z + .05 - .06 * x * x, a = Math.max(Math.abs(y - .47) - .035, 0), b = Math.abs(zz) - .03, lado = Math.max(x - W + .11, 0); return Math.hypot(a, Math.max(b, 0), lado) - .022; };
  const cano = (x, y, z) => Math.max(Math.hypot(x - .52, y - .235) - .04, Math.abs(z - .06) - .12);
  const partes = (x, y, z) => { x = Math.abs(x); return [Math.max(smin(corpo(x, y, z), cabine(x, y, z), .035), -arco(x, y, z)), roda(x, y, z), choque(x, y, z), cano(x, y, z)]; };
  return { m, topo, teto, eixos, d: (x, y, z) => { const p = partes(x, y, z); return Math.min(p[0], p[1], p[2], p[3]); }, partes, cabine, corpo };
}
const norma = v => { const n = Math.hypot(...v); return v.map(x => x / n); };
// o que a lataria espelha: ceu azul, vitrines quentes e neon a esquerda, luar na frente, asfalto embaixo
function redor([x, y, z]) {
  let c = y > 0 ? [mix(66, 14, sm(0, .8, y)), mix(62, 20, sm(0, .8, y)), mix(170, 66, sm(0, .8, y))] : [16 + 34 * sm(-.5, 0, y), 13 + 16 * sm(-.5, 0, y), 30 + 34 * sm(-.5, 0, y)];
  const som = (q, f) => { c = [c[0] + q[0] * f, c[1] + q[1] * f, c[2] + q[2] * f]; };
  const faixa = sm(-.02, .06, y) * sm(.62, .3, y); if (x < 0) { const a = Math.atan2(z, -x); som([255, 160, 74], faixa * sm(.1, .5, -x) * (.55 + .45 * Math.sin(a * 9)) * .8); som([255, 60, 150], faixa * Math.exp(-(((a + .25) / .3) ** 2)) * 1.1); som([255, 60, 50], sm(.2, .45, y) * sm(1, .7, y) * Math.exp(-(((a + .8) / .25) ** 2)) * .9); }
  som([150, 170, 255], 1.3 * sm(.88, .99, x * .12 + y * .52 + z * .846)); som([255, 110, 90], .35 * sm(.12, 0, Math.abs(y - .04)) * sm(0, .6, z)); return c;
}
const PLACA = [0b111010111, 0b101011101, 0b111010111];
// devolve { cor, e, p } ou null para o raio (o, d) ja no espaco do carro; gira leva a direcao de volta para a cena
function traca(M, o, d, cor, aceso, gira) {
  let t = 0; const m = M.m, A = [-1.1, -.02, -.25], Z = [1.1, 1.5, m.L + .1]; let t1 = 99; for (let k = 0; k < 3; k++) { const a = (A[k] - o[k]) / d[k], b = (Z[k] - o[k]) / d[k]; t = Math.max(t, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } if (t >= t1) return null;
  let h = 1, p; for (let i = 0; i < 130 && t < t1; i++) { p = [o[0] + d[0] * t, o[1] + d[1] * t, o[2] + d[2] * t]; h = M.d(...p); if (h < .0016) break; t += h * .72; } if (h >= .004) return null;
  const E = .004, n = norma([M.d(p[0] + E, p[1], p[2]) - M.d(p[0] - E, p[1], p[2]), M.d(p[0], p[1] + E, p[2]) - M.d(p[0], p[1] - E, p[2]), M.d(p[0], p[1], p[2] + E) - M.d(p[0], p[1], p[2] - E)]);
  const [x, y, z] = p, a = Math.abs(x), q = M.partes(x, y, z), qual = q.indexOf(Math.min(...q)), ndv = -(n[0] * d[0] + n[1] * d[1] + n[2] * d[2]), rf = gira([d[0] + 2 * ndv * n[0], d[1] + 2 * ndv * n[1], d[2] + 2 * ndv * n[2]]), N = gira(n), fr = .07 + .93 * Math.pow(1 - cl(ndv), 4), env = redor(rf);
  const sai = (c, e = 0) => ({ c, e, t }), chao = sm(-.05, .55, y), pinta = (b, brilho = 1, f0 = .34) => { const dif = .2 + .34 * cl(N[1]) + .34 * cl(-N[0]) + .3 * cl(-N[2]), mx = Math.max(...b, 60); return [0, 1, 2].map(k => (b[k] * dif * (.35 + .65 * chao) + env[k] * mix(.16 + .9 * b[k] / mx, 1, cl(fr * 1.5 - .16)) * brilho * (f0 + (1 - f0) * fr) * (.45 + .55 * chao))); };
  if (qual === 1) { const e = M.eixos.find(w => Math.abs(z - w) < .5) ?? 0, r = Math.hypot(y - RR, z - e), ang = Math.atan2(y - RR, z - e); if (Math.abs(n[0]) > .5 && r < .225) { if (r < .05) return sai([150, 156, 190]); if (r > .2) return sai([176, 182, 214]); return sai(Math.cos(ang * 5) > .1 ? [104, 110, 146].map(v => v * (.7 + .5 * cl(n[1] + (y - RR) * 2 + .3))) : [10, 10, 20]); } return sai([15, 15, 26].map(v => v * (.7 + 1.3 * cl(N[1] + .2)))); }
  if (qual === 2) { const g = redor(rf); return sai([70 + g[0] * .85, 74 + g[1] * .85, 100 + g[2] * .85].map(v => v * (n[1] < -.3 ? .3 : 1))); }
  if (qual === 3) return sai(z < 0 ? [8, 8, 14] : [120, 124, 150]);
  // vidros
  const naCabine = M.cabine(a, y, z) < M.corpo(a, y, z) - .004, tz = m.vidro;
  if (naCabine) {
    const vidro = (() => { if (n[1] > .12 && a < m.W - .2 - m.caimento * (y - .86) && z > tz[0] + .02 && z < tz[1]) return 1; if (Math.abs(n[0]) > .6 && z > m.lado[0] && z < m.lado[1] && y > .965 && y < M.teto(z) - .07) return Math.abs(z - m.porta[0] - .06) < .035 ? 0 : 2; return 0; })();
    if (vidro) { let c = [9, 11, 28].map((v, k) => v + env[k] * (.2 + .8 * fr)); const s = (z * 1.3 + x) % 1; if (vidro === 1) { if (a > .16 && a < .42 && z > tz[1] - .34 && z < tz[1] - .1) c = c.map(v => v * .45); if (s > .42 && s < .56) c = c.map((v, k) => v + [44, 52, 96][k]); if (((z - tz[0]) * 9 % 1) < .16) c = c.map(v => v * .8 + 6); } return sai(c); }
    if (Math.abs(n[0]) > .6 && y > .94 && y < M.teto(z) - .045 && z > m.lado[0] - .04 && z < m.lado[1] + .04) return sai([168, 174, 206].map((v, k) => v * .5 + env[k] * .5)); // friso
  }
  // traseira
  if (n[2] < -.55 && y > .24 && z < .4) {
    if (a < .2 && y > .29 && y < .4) { const u = Math.floor((x + .17) / .038), w = Math.floor((.385 - y) / .032); return sai(a < .175 && w >= 0 && w < 3 && u >= 0 && u < 9 && PLACA[w] >> u & 1 ? [44, 42, 62] : [196, 196, 176], .05); }
    const L = (f, c = 1) => aceso ? sai([255, mix(26, 170, f * f) * c, mix(26, 110, f * f)], 1.5 + f * 1.6) : sai([172 + 60 * f, 30 + 26 * f, 34 + 20 * f], .16);
    if (m.luz === 'pares') { for (const c of [.44, .67]) { const r = Math.hypot(a - c, (y - .69) * 1.05); if (r < .082) return L(cl(1 - r / .075)); if (r < .102) return sai([170, 174, 200]); } if (y > .575 && y < .805 && a < .82) return sai(pinta([12, 12, 22], .5, .12)); }
    if (m.luz === 'faixa' && y > .62 && y < .755 && a < .84) { if (a > .3) return (a * 12 % 1) < .1 ? sai([20, 10, 18]) : a > .72 ? sai([236, 128, 50], aceso ? 1 : .15) : L(cl(1 - Math.abs(y - .69) / .07) * .8); return sai(pinta([10, 10, 18], .5, .1)); }
    if (m.luz === 'caixa' && y > .6 && y < .77 && a > .52 && a < .82) return a > .72 ? sai([236, 128, 50], .15) : Math.abs(a - .72) < .008 ? sai([20, 14, 20]) : L(.5);
    if (m.luz === 'caixa' && a < .5 && y > .66 && y < .69) return sai([160, 164, 190]);
  }
  let c = pinta(cor); const linha = .009 * Math.max(1, t / 9);
  if (n[1] > .5 && z < .72 && Math.abs(a - .7) < linha && !naCabine) c = c.map(v => v * .4); if (n[2] < -.4 && Math.abs(y - .835) < linha) c = c.map(v => v * .45); // porta-malas
  if (!naCabine && Math.abs(n[0]) > .6) { if (y > .3 && m.porta.some(k => Math.abs(z - k) < linha)) c = c.map(v => v * .35); if (Math.abs(y - .74) < .014) c = c.map((v, k) => v * 1.25 + [26, 26, 44][k]); if (y < .27) c = c.map(v => v * .4); if (Math.abs(y - .8) < .018 && Math.abs(z - m.porta[0] - .16) < .08) c = [180, 184, 210]; if (z > m.L - .32 && z < m.L - .16 && y > .52 && y < .6) return sai([240, 140, 50], .3); if (z < .3 && z > .1 && y > .62 && y < .7) return sai([210, 40, 44], aceso ? .8 : .15); }
  return sai(c);
}
// pinta o carro e o espelho dele no asfalto em duas camadas prontas; a camera fica em (0, cam, 0)
export function carro({ modelo, cor, X, z, giro = 0, aceso = false }, { W, H, VX, VY, F, cam }) {
  const M = molde(MODELOS[modelo]), s = Math.sin(giro), k = Math.cos(giro), ida = ([x, y, w]) => [x * k - w * s, y, x * s + w * k], volta = ([x, y, w]) => [x * k + w * s, y, -x * s + w * k];
  const o = ida([-X, cam, -z]), oM = ida([-X, -cam, -z]), L = M.m.L; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  for (const a of [-1, 1]) for (const b of [0, 1.45]) for (const c of [-.15, L]) { const [gx, , gz] = volta([a, 0, c]), zz = gz + z; x0 = Math.min(x0, VX + F * (gx + X) / zz); x1 = Math.max(x1, VX + F * (gx + X) / zz); y0 = Math.min(y0, VY - F * (b - cam) / zz); y1 = Math.max(y1, VY - F * (-b - cam) / zz); }
  x0 = Math.max(0, Math.floor(x0) - 2); x1 = Math.min(W - 1, Math.ceil(x1) + 2); y0 = Math.max(0, Math.floor(y0) - 2); y1 = Math.min(H - 1, Math.ceil(y1) + 2); const S = 3, cheio = [], espelho = [], sombra = [];
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
    let r = [0, 0, 0], e = 0, n = 0, R = [0, 0, 0], E = 0, q = 0; for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const d = norma([(x + (i + .5) / S - VX) / F, -(y + (j + .5) / S - VY) / F, 1]), h = traca(M, o, ida(d), cor, aceso, volta); if (h) { n++; e += h.e; for (let c = 0; c < 3; c++) r[c] += h.c[c]; } else if (d[1] < 0 && (i + j) % 2 === 0) { const g = traca(M, oM, ida([d[0], -d[1], d[2]]), cor, aceso, volta); if (g) { q++; E += g.e; for (let c = 0; c < 3; c++) R[c] += g.c[c]; } } }
    if (n) cheio.push([x, y, r.map(v => v / n), e / n, n / S / S]); if (q) espelho.push([x, y, R.map(v => v / q), E / q, q / 5]);
    const dy = -(y + .5 - VY) / F; if (dy < 0) { const t = -cam / dy, g = ida([(x + .5 - VX) / F * t - X, 0, t - z]), fx = Math.max(Math.abs(g[0]) - .78, 0), fz = Math.max(-g[2] + .1, g[2] - L + .15, 0), f = Math.hypot(fx, fz); if (f < .5) sombra.push([x, y, .1 + .9 * sm(0, .5, f)]); }
  }
  return { cheio, espelho, sombra };
}
