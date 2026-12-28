// Direcao B: a planta vista de cima, montada em pedra portuguesa.
import * as P from './planta.js';
const { N, hash, noise } = P;
const Q = 9, MOLD = 6, S = N * Q + MOLD * 2; // pedras por unidade, moldura, pedras por lado
export const T = 1218; const E = T / S;
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const K = {}; for (const [k, v] of Object.entries({ preto: '#232326', grafite: '#46474a', cinza: '#85868a', prata: '#b4b4b2', branco: '#eeece4', verm: '#b8392b', telha: '#a75440', barro: '#7f5433', barro2: '#a17747', barroE: '#58391f', verde: '#3f8a4b', verdeE: '#1f5a37', verdeC: '#8dbf55', azul: '#2b7fb0', azulE: '#175580', azulC: '#7fc3d8', amar: '#f0bf3a', rosa: '#d77a9d' })) K[k] = hex(v);

// tessela irregular: a pedra mais proxima, com rejunte entre as duas primeiras
let malha;
function tesselar() {
  if (malha) return malha;
  const dono = new Int32Array(T * T), junta = new Uint8Array(T * T), px = new Float32Array(S * S), py = new Float32Array(S * S);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { px[j * S + i] = (i + .5 + (hash(i, j, 1) - .5) * .42) * E; py[j * S + i] = (j + .5 + (hash(i, j, 2) - .5) * .42) * E; }
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const ci = Math.min(S - 1, x / E | 0), cj = Math.min(S - 1, y / E | 0); let a = 1e9, b = 1e9, q = 0;
    for (let j = Math.max(0, cj - 1); j <= Math.min(S - 1, cj + 1); j++) for (let i = Math.max(0, ci - 1); i <= Math.min(S - 1, ci + 1); i++) {
      const k = j * S + i, dx = Math.abs(x + .5 - px[k]), dy = Math.abs(y + .5 - py[k]), d = Math.max(dx, dy) * .7 + (dx + dy) * .3;
      if (d < a) { b = a; a = d; q = k; } else if (d < b) b = d;
    }
    dono[y * T + x] = q; const r = b - a; junta[y * T + x] = r < .75 ? 0 : r < 1.7 ? 1 : (y + .5 < py[q] && x + .5 < px[q] && r < 3) ? 3 : 2;
  }
  const ini = new Int32Array(S * S + 1); for (const q of dono) ini[q + 1]++; for (let i = 0; i < S * S; i++) ini[i + 1] += ini[i];
  const at = ini.slice(), lista = new Int32Array(T * T); dono.forEach((q, i) => { lista[at[q]++] = i; });
  return malha = { dono, junta, ini, lista };
}
// piso em ziguezague preto e branco: desenho proprio, na familia das calcadas paulistanas
const zig = (i, j) => ((i + (j % 8 < 4 ? j % 4 : 3 - j % 4)) % 8 + 8) % 8 < 4;

export function plano(ano) {
  const vs = P.volumes(ano), as = P.arvores(ano), cars = P.carros(ano), bus = P.onibus(ano), pes = P.gente(ano);
  const pedra = new Array(S * S), agua = [];
  const ordem = vs.slice().sort((a, b) => (a.z0 + a.h) - (b.z0 + b.h));
  function solo(x, y, i, j) {
    const t = P.chao(x, y, ano);
    switch (t) {
      case 'avenida': return Math.abs(y - 10) < .06 ? K.branco : (Math.abs(y - 9) < .06 || Math.abs(y - 11) < .06) && i % 8 < 4 ? K.prata : K.grafite;
      case 'rua': return x > 9 && x < 11 && Math.abs(x - 10) < .06 && j % 8 < 4 ? K.prata : K.grafite;
      case 'faixa': return i % 4 < 2 ? K.branco : K.grafite;
      case 'patio': { const r = (y - 13.1) % 1.4; return ((x - 11.45) % 1) < .11 && r < 1.15 ? K.prata : K.grafite; }
      case 'calcada': return zig(i, j) ? K.branco : K.preto;
      case 'lote': return (i + j) % 7 === 0 ? K.cinza : K.prata;
      case 'onibus': return Math.abs(y - 7.22) < .06 || Math.abs(y - 8.18) < .06 ? K.branco : K.telha;
      case 'ciclovia': return Math.abs(y - 12.65) < .06 && i % 6 < 3 ? K.branco : K.telha;
      case 'calcadao': return zig(j, i) ? K.branco : K.preto;
      case 'praca': return zig(i, j) ? K.branco : K.cinza;
      case 'rio': return null;
      case 'margem': return hash(i, j) < .3 ? K.barro : K.verdeE;
      case 'jardim': { const d = Math.hypot((x - 16) / 1.5, (y - 15.5) / 1.3), a = Math.floor(d * 5); return a === 0 ? K.azulC : a % 2 ? K.verdeE : hash(i, j) < .35 ? K.rosa : K.verdeC; }
      case 'gramado': { const m = Math.sin(x * 2.1 + noise(x, y, 3) * 5 + y * 2.6); return m > .55 ? K.verdeC : K.verde; }
    }
  }
  function teto(b, x, y, i, j) {
    const u = x - b.x0, v = y - b.y0, w = b.x1 - x, k = b.y1 - y, m = Math.min(u, v, w, k), a = Math.floor(m * Q);
    const L = b.x1 - b.x0, A = b.y1 - b.y0;
    if (b.id === 'viaduto') return y < 9.12 || y > 10.9 ? K.branco : Math.abs(y - 10) < .12 ? K.branco : K.preto;
    if (b.id === 'mirante') return a < 1 ? K.branco : v > .6 ? K.prata : K.verdeC;
    if (b.id === 'ponte') return a < 1 && (u < .2 || w < .12) ? K.preto : j % 3 ? K.branco : K.barro2;
    if (b.id === 'pilar') return K.cinza;
    if (b.id === 'casa') { const c = Math.abs(y - (b.y0 + b.y1) / 2); if (a < 1) return K.preto; if (c < .07) return K.branco; if (ano && b.cor === 1 && y > (b.y0 + b.y1) / 2 && m > .35) return i % 3 ? K.grafite : K.prata; return i % 3 === 0 ? K.barroE : K.telha; }
    if (b.id === 'barraca') return i % 4 < 2 ? K.branco : [K.verm, K.grafite, K.amar, K.verdeE, K.telha][b.cor];
    if (a < 1) return K.preto; if (a < 2) return K.branco;
    if (b.id === 'torre') { if (!ano) { const p = u / L, q = v / A; return Math.abs(p - q) < .06 || Math.abs(p + q - 1) < .06 ? K.preto : K.prata; } if (u > 1 && u < 2.2 && v > 1 && v < 2.2) return K.branco; return j % 6 < 4 && u > .5 && w > .5 ? (hash(i >> 1, j >> 1) < .4 ? K.verdeC : K.verde) : K.prata; }
    if (b.id === 'predio') { if (v < 1.2 && v > .4 && ((u > .5 && u < 1.2) || (u > 1.5 && u < 2.2))) return K.branco; if (ano && u > 2.2 && u < 3.7 && j % 8 < 5 && v > .5) return i % 3 ? K.preto : K.grafite; return a % 6 === 3 ? K.preto : K.cinza; }
    if (b.id === 'residencial') return a % 4 < 2 ? K.branco : K.cinza;
    if (b.id === 'garagem') return K.cinza;
    if (b.id === 'vidro') return (i + j) % 10 < 5 ? K.preto : K.prata;
    if (b.id === 'novo') return a < 4 ? K.branco : hash(i >> 1, j >> 1) < .3 ? K.verdeC : K.verde;
    if (b.id === 'bar') return i % 4 < 2 ? K.verm : K.branco;
    return K.branco;
  }
  for (let sj = 0; sj < S; sj++) for (let si = 0; si < S; si++) {
    const i = si - MOLD, j = sj - MOLD, q = sj * S + si;
    if (i < 0 || j < 0 || i >= N * Q || j >= N * Q) {
      const a = Math.min(si, sj, S - 1 - si, S - 1 - sj), l = si + sj; // moldura
      pedra[q] = a === 0 || a === MOLD - 1 ? K.preto : (a === 1 || a === 4) ? K.branco : l % 6 < 3 ? K.preto : K.branco; continue;
    }
    const x = (i + .5) / Q, y = (j + .5) / Q; let z = P.altura(x, y, ano), c = solo(x, y, i, j), ag = c === null;
    if (!ano && P.alagado(x, y)) { ag = true; z = 6; }
    for (const [cx, cy, cz, h, k] of cars) if (cz < 20) { const u = x - cx, v = y - cy, lx = h ? 1.12 : .56, ly = h ? .56 : 1.12; if (u >= 0 && v >= 0 && u < lx && v < ly) { const w = h ? u : v; c = w > .3 && w < .8 ? K.preto : [K.branco, K.prata, K.cinza, K.verm, K.branco][k]; ag = false; z = cz + 5; } }
    for (const [bx, by] of bus) { const u = x - bx, v = y - by, l = ano ? 3.4 : 2.7; if (u >= 0 && v >= 0 && u < l && v < .8) { c = v < .12 || v > .68 || u < .12 || u > l - .12 ? K.preto : i % 6 < 2 ? K.prata : ano ? K.amar : K.branco; ag = false; z = 14; } }
    for (const b of ordem) if (x >= b.x0 && x < b.x1 && y >= b.y0 && y < b.y1 && b.z0 + b.h > z) { c = teto(b, x, y, i, j); z = b.z0 + b.h; ag = false; }
    for (const [cx, cy, cz, , k] of cars) if (cz > 20) { const u = x - cx, v = y - cy; if (u >= 0 && v >= 0 && u < 1.12 && v < .56) { c = u > 1 ? K.verm : u > .3 && u < .75 ? K.grafite : [K.branco, K.prata, K.cinza, K.verm, K.branco][k]; z = 36; } }
    pes.forEach(([gx, gy, gz, k]) => { if (gz >= z - 4 && Math.hypot(x - gx, y - gy) < .13) { c = [K.verm, K.amar, K.branco, K.verm, K.amar][k]; z += 5; ag = false; } });
    let copa = false;
    as.forEach(([ax, ay, az, r, e], n) => {
      const d = Math.hypot(x - ax, y - ay), R = r * 1.02 * (.95 + .07 * Math.sin(Math.atan2(y - ay, x - ax) * 7 + n)); if (d > R || az + 10 + r * 12 < z) return;
      z = az + 12 + r * 18; ag = false; copa = true;
      if (e === 'seca') { c = K.barroE; return; }
      const a = Math.floor(d * Q / 1.6), luz = (-(x - ax) + (y - ay)) / r; // aneis em volta do tronco
      const p = e === 'amarela' ? [K.amar, K.amar, K.barro2] : e === 'rosa' ? [K.rosa, K.branco, K.rosa] : e === 'escura' ? [K.verde, K.verdeE, K.verdeE] : [K.verdeC, K.verde, K.verdeE];
      c = d > R - .13 ? (e === 'amarela' ? K.barro : K.verdeE) : luz < -.45 ? p[a % 2 ? 2 : 1] : p[a % 2];
    });
    if (ano && P.capivaras.some(([a, b]) => Math.abs(x - a - .25) < .26 && Math.abs(y - b) < .13)) { c = K.barroE; ag = false; }
    const escuro = !copa && P.sombra(x, y, z + .5, vs, as);
    if (ag) { agua.push({ q, x, y, escuro }); c = ano ? K.azul : K.barro; }
    pedra[q] = escuro ? c.map((v, n) => v * (ano ? [.56, .59, .64] : [.55, .55, .55])[n]) : c;
  }
  return { ano, pedra, agua };
}
const pinta = (d, q, c) => {
  const { junta, ini, lista } = malha, v = .93 + hash(q, 5) * .14;
  for (let k = ini[q]; k < ini[q + 1]; k++) { const p = lista[k], j = junta[p], f = j === 0 ? 0 : j === 1 ? v * .84 : j === 3 ? v * 1.07 : v, o = p * 4; if (!j) { d[o] = c[0] * .22 + 48; d[o + 1] = c[1] * .22 + 47; d[o + 2] = c[2] * .22 + 45; } else { d[o] = c[0] * f; d[o + 1] = c[1] * f; d[o + 2] = c[2] * f; } d[o + 3] = 255; }
};
export function quadro(cena, ctx, t) {
  tesselar(); const novo = !cena.img;
  if (novo) { cena.img = ctx.createImageData(T, T); cena.pedra.forEach((c, q) => pinta(cena.img.data, q, c)); cena.ult = new Int8Array(S * S).fill(-1); }
  const p = cena.ano ? [K.azulE, K.azul, K.azulC, K.branco] : [K.barroE, K.barro, K.barro2, K.branco];
  cena.agua.forEach(({ q, x, y, escuro }) => {
    let j; if (cena.ano) { const f = Math.sin((y - P.rioY(x)) * 9 + noise(x * 1.1 - t * .5, y, 3) * 5); j = f > .55 ? 2 : f > -.35 ? 1 : 0; } else { const f = noise(x * 1.1 - t * .7, y * 2.3, 3); j = f < .36 ? 0 : f < .66 ? 1 : 2; }
    if (hash(q, Math.floor(t * 4), 6) < (cena.ano ? .004 : .028)) j = 3; // pingo
    const k = j + (escuro ? 4 : 0); if (cena.ult[q] === k) return; cena.ult[q] = k;
    pinta(cena.img.data, q, escuro ? p[j].map(v => v * .58) : p[j]);
  });
  ctx.putImageData(cena.img, 0, 0);
}
export function letreiro(cv) {
  const L = 32 * 3 + 2, A = 7 * 3 + 6, e = 7; cv.width = L * e; cv.height = A * e; const g = cv.getContext('2d'); g.fillStyle = '#3a3936'; g.fillRect(0, 0, cv.width, cv.height);
  for (let j = 0; j < A; j++) for (let i = 0; i < L; i++) {
    const gx = Math.floor((i - 4) / 3), gy = Math.floor((j - 3) / 3), l = 'GAROA'[Math.floor(gx / 6)], on = gx >= 0 && gy >= 0 && gy < 7 && l && P.LETRAS[l][gy][gx % 6] === '1';
    const c = on ? K.preto : (j === 0 || j === A - 1 || i === 0 || i === L - 1) ? K.preto : hash(i, j, 3) < .03 ? K.azul : K.branco, v = .93 + hash(i, j) * .13;
    g.fillStyle = `rgb(${c.map(n => n * v | 0)})`; g.beginPath(); const n = (a, b) => [(a + (hash(a, b, 1) - .5) * .32) * e, (b + (hash(a, b, 2) - .5) * .32) * e], q = [n(i, j), n(i + 1, j), n(i + 1, j + 1), n(i, j + 1)];
    q.forEach(([x, y], k) => g[k ? 'lineTo' : 'moveTo'](x + (k === 0 || k === 3 ? .5 : -.5), y + (k < 2 ? .5 : -.5))); g.fill();
  }
}
