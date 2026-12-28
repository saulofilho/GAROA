// O chao de pedra portuguesa. A cidade tem 520 x 800 pedras; a janela mostra o que couber na tela.
import { L, H, id, hash, morro as noMorro, naPista, PISTA_Y, RIOS, CORREGOS, DESAGUA, NO_ELEV, ELEV_M, mascara, eixo, deitado, canal, dentro } from '../sim/mapa.js';
import { sobElevado, NO_CORREGO } from '../sim/terreno.js';
import { sombra } from '../sim/calor.js';
import { LINHAS } from '../sim/trens.js';
export const P = 5, MOLD = 5, E = 7, N = L * P, NH = H * P; // N x NH pedras na cidade
export const SW = 140, SH = 210; // a moldura da cidade de longe, em pedras
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const K = {}; for (const [k, v] of Object.entries({ preto: '#232326', grafite: '#46474a', grafite2: '#525357', cinza: '#85868a', prata: '#b4b4b2', branco: '#eeece4', verm: '#b8392b', telha: '#a75440', telha2: '#7f3c2e', barro: '#7f5433', barro2: '#a17747', barroE: '#58391f', verde: '#3f8a4b', verdeE: '#1f5a37', verdeC: '#8dbf55', azul: '#2b7fb0', azulE: '#175580', azulC: '#7fc3d8', amar: '#f0bf3a', rosa: '#d77a9d' })) K[k] = hex(v);
const lerp = (a, b, t) => a + (b - a) * t;
export function noise(x, y, s = 0) { const i = Math.floor(x), j = Math.floor(y), f = t => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j); return lerp(lerp(hash(i, j, s), hash(i + 1, j, s), u), lerp(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v); }

export function tesselar(W, H) {
  const n = W * H, TW = W * E, TH = H * E, junta = new Uint8Array(TW * TH), dono = new Int32Array(TW * TH), px = new Float32Array(n), py = new Float32Array(n);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { px[j * W + i] = (i + .5 + (hash(i, j, 1) - .5) * .42) * E; py[j * W + i] = (j + .5 + (hash(i, j, 2) - .5) * .42) * E; }
  for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
    const ci = x / E | 0, cj = y / E | 0; let a = 1e9, b = 1e9, q = 0;
    for (let j = Math.max(0, cj - 1); j <= Math.min(H - 1, cj + 1); j++) for (let i = Math.max(0, ci - 1); i <= Math.min(W - 1, ci + 1); i++) {
      const k = j * W + i, dx = Math.abs(x + .5 - px[k]), dy = Math.abs(y + .5 - py[k]), d = Math.max(dx, dy) * .7 + (dx + dy) * .3;
      if (d < a) { b = a; a = d; q = k; } else if (d < b) b = d;
    }
    dono[y * TW + x] = q; const r = b - a; junta[y * TW + x] = r < .75 ? 0 : r < 1.7 ? 1 : (y + .5 < py[q] && x + .5 < px[q] && r < 3) ? 3 : 2;
  }
  const ini = new Int32Array(n + 1); for (const q of dono) ini[q + 1]++; for (let i = 0; i < n; i++) ini[i + 1] += ini[i];
  const at = ini.slice(), lista = new Int32Array(TW * TH); dono.forEach((q, i) => { lista[at[q]++] = i; });
  return { junta, ini, lista };
}
// linhas de agua alisadas, e a distancia de cada pedra ate a mais proxima
function riscar(linhas) {
  const d = new Float32Array(N * NH).fill(9), s = new Float32Array(N * NH);
  for (let p of linhas) {
    for (let k = 0; k < 2; k++) p = p.map((a, i) => i && i < p.length - 1 ? [(p[i - 1][0] + a[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + a[1] * 2 + p[i + 1][1]) / 4] : a);
    for (let a = 0; a < p.length - 1; a++) {
      const [x0, y0] = p[a], [x1, y1] = p[a + 1], ux = x1 - x0, uy = y1 - y0, m = 2.2, lim = q => Math.max(0, Math.min(N - 1, q | 0)), limY = q => Math.max(0, Math.min(NH - 1, q | 0));
      for (let j = limY((Math.min(y0, y1) - m) * P); j <= limY((Math.max(y0, y1) + m) * P); j++) for (let i = lim((Math.min(x0, x1) - m) * P); i <= lim((Math.max(x0, x1) + m) * P); i++) {
        const x = (i + .5) / P, y = (j + .5) / P, t = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / (ux * ux + uy * uy + 1e-9))), e = Math.hypot(x - x0 - ux * t, y - y0 - uy * t), k = j * N + i;
        if (e < d[k]) { d[k] = e; s[k] = a + t; }
      }
    }
  }
  return { d, s };
}
export const RIO = riscar(CORREGOS.map((p, r) => { const q = p.map(c => [c % L + .5, (c / L | 0) + .5]); const f = DESAGUA[r]; if (f != null) q.push([f % L + .5, (f / L | 0) + .5]); return q; }));
export const VELHO = riscar(RIOS.slice(0, 2).map(p => p.map((c, i) => { const a = p[Math.max(0, i - 2)], b = p[Math.min(p.length - 1, i + 2)], dx = b % L - a % L, dy = (b / L | 0) - (a / L | 0), m = Math.hypot(dx, dy) || 1, o = 1.9 * Math.sin(i * .8); return [c % L + .5 - dy / m * o, (c / L | 0) + .5 + dx / m * o]; }))).d; // as voltas que o Tiete e o Pinheiros davam antes de serem retificados (desenho aproximado)

// le um campo das celulas no centro de uma pedra
export function le(c, k) {
  const x = (k % N + .5) / P - .5, y = ((k / N | 0) + .5) / P - .5, a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b;
  const a0 = a < 0 ? 0 : a, a1 = a + 1 > L - 1 ? L - 1 : a + 1, b0 = (b < 0 ? 0 : b) * L, b1 = (b + 1 > H - 1 ? H - 1 : b + 1) * L;
  return (c[b0 + a0] * (1 - u) + c[b0 + a1] * u) * (1 - v) + (c[b1 + a0] * (1 - u) + c[b1 + a1] * u) * v;
}
const base = new Uint8Array(N * NH * 3), alto = new Float32Array(N * NH);
export const teto = new Uint8Array(N * NH), ponte = new Uint8Array(N * NH), cor = new Uint8Array(N * NH * 3); // telhado, ponte e a cor final de cada pedra
// as vias elevadas do trem e do metro, e as bocas das estacoes de tunel
export const VIA_M = new Uint8Array(L * H), VIA = new Uint8Array(L * H), TUNEL = new Uint8Array(L * H); const PLATA = new Uint8Array(L * H), BOCA = new Uint8Array(L * H);
LINHAS.forEach((l, n) => { const m = mascara(l.via); l.via.forEach((c, k) => { VIA[c] = n + 1; VIA_M[c] = m[c]; if (l.estacoes.some(e => Math.abs(e - k) < 2)) PLATA[c] = 1; }); for (const c of l.tunel) TUNEL[c] = 1; for (const c of l.bocas || []) BOCA[c] = 1; });
// o bonde: para que lados ele segue desta celula
export const bondeM = (v, c) => { let m = 0; [1, -1, L, -L].forEach((d, i) => { if (v.tri[c + d]) m |= 1 << i; }); return m & 3 && !(m & 12) ? 3 : m & 12 && !(m & 3) ? 12 : m || (v.hor[c] ? 3 : 12); };
const TOM = [[K.telha, K.telha2], [K.barro2, K.barro], [K.prata, K.cinza]];

function pedra(v, i, j, limpo) {
  const x = i / P | 0, y = j / P | 0, a = i % P, b = j % P, c = id(x, y), k = j * N + i, h = hash(i, j, 4), d = v.dono[c], ch = v.chao[c], hor = v.hor[c];
  teto[k] = ponte[k] = 0; alto[k] = 0; let q;
  if (ch === 'fora') { // a cidade do lado: so o contorno interessa
    const viz = (a === 0 && x && dentro(c - 1)) || (a === 4 && x < L - 1 && dentro(c + 1)) || (b === 0 && y && dentro(c - L)) || (b === 4 && y < H - 1 && dentro(c + L)); q = viz ? K.branco : [58 + h * 9, 60 + h * 9, 65 + h * 9]; base[k * 3] = q[0]; base[k * 3 + 1] = q[1]; base[k * 3 + 2] = q[2]; return; }
  const rua = (x, y) => x >= 0 && y >= 0 && x < L && y < H && (v.chao[id(x, y)] === 'rua' || v.chao[id(x, y)] === 'avenida');
  const tr = v.tri[c] && ch !== 'jardim' ? v.trilho[v.tri[c] - 1] : null;
  const tl = VIA[c];
  const uv = tl ? eixo(VIA_M[c], a, b, P) : 0;
  if (tl && uv >= 0) { const u = uv, w = deitado(VIA_M[c]) ? i : j, z = tl === 1 ? K.verm : K.azul; teto[k] = 1; alto[k] = PLATA[c] ? 5 : 3; q = PLATA[c] ? (u === 0 ? z : u === 2 ? (w % 5 === 2 ? z : K.prata) : K.branco) : u === 0 ? K.preto : u === 2 ? (w % 2 ? K.barro : K.preto) : K.prata; }
  else if (BOCA[c]) { teto[k] = 1; alto[k] = 1; q = a === 0 || b === 0 || a === 4 || b === 4 ? K.azul : a === 2 && b === 2 ? K.azul : K.branco; }
  else if (sobElevado(v, c) && eixo(ELEV_M[c], a, b, P) >= 0) { // o Elevado, visto de cima
    const u = eixo(ELEV_M[c], a, b, P), w = deitado(ELEV_M[c]) ? i : j, inteiro = v.elev.every(Boolean);
    teto[k] = 1; alto[k] = 6; q = u === 0 ? K.branco : inteiro ? (u === 2 && w % 6 < 3 ? K.prata : K.preto) : h < .05 ? K.amar : h < .09 ? K.verm : h < .5 ? K.cinza : K.prata;
  } else if (tr) { const m = bondeM(v, c), u = Math.max(0, eixo(m, a, b, P)), w = deitado(m) ? i : j; ponte[k] = 1; q = tr.falta > 0 ? ((i + j) % 6 < 3 ? K.amar : K.preto) : u === 1 ? K.branco : u === 2 ? (w % 2 ? K.barroE : K.verdeE) : h < .5 ? K.verde : K.verdeE; }
  else if ((ch === 'rio' && v.via[c] && (hor ? b > 0 && b < 4 : a > 0 && a < 4)) || (ch === 'canal' && v.via[c])) { ponte[k] = 1; q = v.faixa[c] ? K.telha : ch === 'canal' && ((b === 0 && !rua(x, y - 1) && v.via[id(x, y - 1)] !== 2) || (b === 4 && v.via[id(x, y + 1)] !== 2)) ? K.branco : h < .3 ? K.cinza : K.grafite2; }
  else if (v.faixa[c] && ch !== 'rio') q = (hor ? b === 0 || b === 4 : a === 0 || a === 4) && (hor ? i : j) % 4 < 2 ? K.branco : h < .15 ? K.telha2 : K.telha;
  else if (d >= 0) {
    const p = v.predios[d], u = i - p.x * P, w = j - p.y * P, W = p.w * P - 1, H = p.h * P - 1, m = Math.min(u, w, W - u, H - w), foi = v.g.sairam[d] >= v.g.fam[d];
    if (p.tipo === 'casa') {
      const morro = noMorro(c), t = hash(c, 5);
      if (morro ? (a === 4 && t < .5) || (b === 4 && t >= .5) : a === 4 || b === 4) q = h < .3 ? K.cinza : K.grafite2;
      else { const f = hash(c, 6) < .5 ? b : a, [l, e] = foi ? [K.grafite, K.preto] : TOM[morro ? (t < .45 ? 1 : t < .8 ? 0 : 2) : t < .62 ? 0 : t < .8 ? 1 : 2]; q = f < 2 ? l : e; teto[k] = 1; alto[k] = 2.5; if (morro && !foi && a === 1 && b === 1 && t > .3) q = K.azul; } // caixa d'agua na laje
    } else {
      teto[k] = 1; alto[k] = p.tipo === 'galpao' || p.tipo === 'deposito' ? 3.5 : p.tipo === 'mansao' ? 3 : 3 + p.andares * 1.05;
      if (p.tipo === 'mansao') { const pisc = hash(d, 9) < .7 && u >= 6 && u <= 8 && w >= 6 && w <= 8; if (m === 0) { q = K.branco; alto[k] = 1; } else if (pisc) { q = (u + w) % 3 ? K.azulC : K.azul; alto[k] = 0; } else q = foi ? K.grafite : (hash(d, 8) < .5 ? w : u) < 5 ? K.telha : K.telha2; }
      else if (m === 0) q = K.preto; else if (v.refo[d]) q = m === 1 ? K.branco : u % 3 && w % 3 ? K.amar : K.telha; // reformado: janela acesa
      else if (p.tipo === 'torre') q = m === 1 ? K.branco : u % 2 ? K.azulC : w % 3 ? K.prata : K.branco;
      else if (p.tipo === 'deposito') q = m === 1 ? K.amar : u % 4 < 2 ? K.branco : K.prata;
      else if (p.tipo === 'tapume' && m === 1) q = (u + w) % 4 < 2 ? K.amar : K.preto;
      else if (p.tipo === 'galpao') q = u % 4 < 2 ? K.prata : K.cinza;
      else if (p.tipo === 'escritorio') q = m === 1 ? K.prata : u % 2 && w % 2 ? K.branco : K.grafite; // vidro e concreto
      else if (m === 1) q = K.branco;
      else if (p.tipo === 'vazio' || p.tipo === 'tapume') q = Math.abs(u / W - w / H) < .09 || Math.abs(u / W + w / H - 1) < .09 ? K.preto : K.prata;
      else if (p.tipo === 'garagem') q = w % 3 === 0 || u % 3 === 0 ? K.grafite : [K.branco, K.cinza, K.verm, K.prata][Math.floor(hash(u / 3, w / 3, d) * 4)];
      else q = m === 2 ? K.cinza : m === 3 ? K.preto : v.g.sairam[d] > v.g.fam[d] / 2 ? K.branco : K.amar;
    }
  } else if (ch === 'avenida') { const vz = id(x + (hor ? 0 : 1), y + (hor ? 1 : 0)); q = (hor ? b : a) === 4 && v.chao[vz] === 'avenida' && v.hor[vz] === hor && (hor ? i : j) % 6 < 3 ? K.prata : h < .12 ? K.grafite2 : K.grafite; }
  else if (ch === 'rua') q = h < .15 ? K.grafite : K.grafite2;
  else if (ch === 'rio') { const r = RIO.d[k]; q = r < .4 ? K.azul : r < .56 ? (h < .4 ? K.barro : K.verdeE) : h < .3 ? K.verdeC : K.verde; }
  else if (ch === 'canal') { const e = (a === 0 && !canal(c - 1)) || (a === 4 && !canal(c + 1)) || (b === 0 && !canal(c - L)) || (b === 4 && !canal(c + L)), m = noise(i * .25, j * .12, 9); q = e ? K.prata : hash(i, j, 55) < limpo ? (m > .55 ? K.azul : K.azulE) : m > .6 ? K.barro : m > .4 ? K.grafite : K.barroE; }
  else if (ch === 'lago') { const m = noise(i * .12, j * .2, 10); q = hash(i, j, 55) < .35 + limpo * .65 ? (m > .55 ? K.azul : K.azulE) : m > .5 ? K.verdeE : K.barroE; }
  else if (ch === 'piscina') { const e = [[a === 0, -1, 0], [a === 4, 1, 0], [b === 0, 0, -1], [b === 4, 0, 1]].some(([t, dx, dy]) => t && v.chao[id(Math.max(0, Math.min(L - 1, x + dx)), Math.max(0, Math.min(H - 1, y + dy)))] !== 'piscina'); q = e ? K.branco : h < .12 ? K.barroE : (i + j) % 5 === 0 ? K.preto : K.grafite; }
  else if (ch === 'jardim') { const m = noise(i * .3, j * .3, 6); q = !v.idade[c] ? (h < .22 ? K.verdeC : h < .5 ? K.barro : K.barroE) : h < .04 ? K.rosa : m > .56 ? K.verdeC : K.verde; }
  else if (ch === 'aterro') { const m = noise(i * .22, j * .22, 21); q = h < .05 ? K.branco : h < .08 ? K.verm : h < .1 ? K.azul : h < .12 ? K.amar : m > .62 ? K.verdeE : m > .42 ? K.barro : h < .5 ? K.barroE : K.grafite; }
  else if (ch === 'patio' && naPista(c)) { const w = j - PISTA_Y * P; q = w === 1 || w === 8 ? K.branco : (w === 4 || w === 5) && i % 6 < 3 ? K.branco : h < .1 ? K.grafite2 : K.grafite; }
  else { // lote e patio, com calcada na beira da rua
    const beira = (a === 0 && rua(x - 1, y)) || (a === 4 && rua(x + 1, y)) || (b === 0 && rua(x, y - 1)) || (b === 4 && rua(x, y + 1));
    if (beira) q = (i + j) % 4 < 2 ? K.branco : K.preto; else if (ch === 'patio') q = a === 2 && b !== 2 ? K.prata : h < .2 ? K.grafite : K.grafite2; else q = h < .16 ? K.cinza : K.prata;
  }
  const e = v.entulho[c]; if (e && !tl && hash(i, j, 51) < Math.min(.9, .25 + e / 9)) { q = [K.branco, K.prata, K.telha, K.preto, K.cinza][Math.floor(hash(i, j, 52) * 5)]; alto[k] = 1; }
  // a copa: de uma pedra so, na muda, ate cinco pedras de largura
  if (v.arv[c] && d < 0 && !tl && !BOCA[c]) {
    const s = sombra(v.arv[c]), viva = v.via[c] && ch !== 'jardim', ox = viva && !hor ? 0 : viva ? 2 : 2, oy = viva && hor ? 0 : 2, r = Math.hypot(a - ox, b - oy), R = viva ? .6 + 1.7 * s : .6 + 2 * s;
    if (r < R) { const flor = hash(c, 8), f = r / R; if (R > 1.2) alto[k] = 1 + 3 * s; q = R < 1.2 ? K.verdeC : flor < .1 ? (f < .45 ? K.branco : K.rosa) : flor < .18 ? (f < .45 ? K.barro2 : K.amar) : f < .35 ? K.verdeC : f < .72 ? K.verde : K.verdeE; }
  }
  base[k * 3] = q[0]; base[k * 3 + 1] = q[1]; base[k * 3 + 2] = q[2];
}
// repinta um retangulo de celulas; sem retangulo, a cidade toda
export function cidade(v, x0 = 0, y0 = 0, x1 = L - 1, y1 = H - 1) {
  let ab = 0, q = 0; for (const p of CORREGOS) for (const c of p) { q++; if (v.chao[c] === 'rio') ab++; } const limpo = ab / q;
  const l = n => Math.max(0, Math.min(N, n)), m = n => Math.max(0, Math.min(NH, n)); x0 = l(x0 * P); y0 = m(y0 * P); x1 = l((x1 + 1) * P); y1 = m((y1 + 1) * P);
  for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) pedra(v, i, j, limpo);
  for (let j = y0; j < m(y1 + 12); j++) for (let i = l(x0); i < l(x1 + 15); i++) { // a sombra cai para a direita e para cima
    const k = j * N + i; sombreia(v, i, j, k);
  }
  for (let j = m(y0 - 12); j < y0; j++) for (let i = l(x0); i < l(x1 + 15); i++) sombreia(v, i, j, j * N + i);
}
function sombreia(v, i, j, k) {
  let esc = false; for (let s = 1; s < 15 && !esc; s++) { const a = i - s, b = j + Math.round(s * .75); if (a < 0 || b >= NH) break; if (alto[b * N + a] > alto[k] + s) esc = true; }
  const f = (esc ? .62 : 1) * (.88 + .15 * Math.min(1, le(v.alt, k) / 14)); for (let n = 0; n < 3; n++) cor[k * 3 + n] = base[k * 3 + n] * f;
}
export function moldura(q) { const i = q % SW, j = q / SW | 0, a = Math.min(i, j, SW - 1 - i, SH - 1 - j); return a === 0 || a === 4 ? K.preto : a === 1 || a === 3 ? K.branco : (i + j) % 6 < 3 ? K.preto : K.branco; }
export const curva = (() => { let m; return alt => { if (m) return m; const n = Uint8Array.from({ length: N * NH }, (_, k) => Math.floor(le(alt, k) / 1.8)); return m = Uint8Array.from(n, (q, k) => (k % N < N - 1 && q !== n[k + 1]) || (k + N < N * NH && q !== n[k + N]) ? 1 : 0); }; })();
export { NO_CORREGO };
