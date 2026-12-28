// O chao de pedra portuguesa: 160 x 160 pedras mais a moldura. Aqui so se pinta.
import { L, id, hash, CORREGO, NO_CORREGO, FUNDO_RIO } from '../sim/terreno.js';
export const P = 5, MOLD = 5, S = L * P + MOLD * 2, E = 7, T = S * E, N = L * P;
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
export const K = {}; for (const [k, v] of Object.entries({ preto: '#232326', grafite: '#46474a', grafite2: '#525357', cinza: '#85868a', prata: '#b4b4b2', branco: '#eeece4', verm: '#b8392b', telha: '#a75440', telha2: '#7f3c2e', barro: '#7f5433', barro2: '#a17747', barroE: '#58391f', verde: '#3f8a4b', verdeE: '#1f5a37', verdeC: '#8dbf55', azul: '#2b7fb0', azulE: '#175580', azulC: '#7fc3d8', amar: '#f0bf3a', rosa: '#d77a9d' })) K[k] = hex(v);
const lerp = (a, b, t) => a + (b - a) * t;
export function noise(x, y, s = 0) { const i = Math.floor(x), j = Math.floor(y), f = t => t * t * (3 - 2 * t), u = f(x - i), v = f(y - j); return lerp(lerp(hash(i, j, s), hash(i + 1, j, s), u), lerp(hash(i, j + 1, s), hash(i + 1, j + 1, s), u), v); }

export function tesselar() {
  const n = S * S, junta = new Uint8Array(T * T), dono = new Int32Array(T * T), px = new Float32Array(n), py = new Float32Array(n);
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { px[j * S + i] = (i + .5 + (hash(i, j, 1) - .5) * .42) * E; py[j * S + i] = (j + .5 + (hash(i, j, 2) - .5) * .42) * E; }
  for (let y = 0; y < T; y++) for (let x = 0; x < T; x++) {
    const ci = x / E | 0, cj = y / E | 0; let a = 1e9, b = 1e9, q = 0;
    for (let j = Math.max(0, cj - 1); j <= Math.min(S - 1, cj + 1); j++) for (let i = Math.max(0, ci - 1); i <= Math.min(S - 1, ci + 1); i++) {
      const k = j * S + i, dx = Math.abs(x + .5 - px[k]), dy = Math.abs(y + .5 - py[k]), d = Math.max(dx, dy) * .7 + (dx + dy) * .3;
      if (d < a) { b = a; a = d; q = k; } else if (d < b) b = d;
    }
    dono[y * T + x] = q; const r = b - a; junta[y * T + x] = r < .75 ? 0 : r < 1.7 ? 1 : (y + .5 < py[q] && x + .5 < px[q] && r < 3) ? 3 : 2;
  }
  const ini = new Int32Array(n + 1); for (const q of dono) ini[q + 1]++; for (let i = 0; i < n; i++) ini[i + 1] += ini[i];
  const at = ini.slice(), lista = new Int32Array(T * T); dono.forEach((q, i) => { lista[at[q]++] = i; });
  return { junta, ini, lista };
}
// linha do rio, alisada, e a distancia de cada pedra ate ela
const LINHA = (() => {
  let p = CORREGO.map(c => [c % L + .5, (c / L | 0) + .5]); p.unshift([-.5, p[0][1]]); p.push([L + .5, p.at(-1)[1]]);
  for (let k = 0; k < 2; k++) p = p.map((a, i) => i && i < p.length - 1 ? [(p[i - 1][0] + a[0] * 2 + p[i + 1][0]) / 4, (p[i - 1][1] + a[1] * 2 + p[i + 1][1]) / 4] : a);
  return p;
})();
export const RIO = (() => {
  const d = new Float32Array(N * N), s = new Float32Array(N * N);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + .5) / P, y = (j + .5) / P; let m = 9, k = 0;
    for (let a = 0; a < LINHA.length - 1; a++) { const [x0, y0] = LINHA[a], [x1, y1] = LINHA[a + 1], ux = x1 - x0, uy = y1 - y0, t = Math.max(0, Math.min(1, ((x - x0) * ux + (y - y0) * uy) / (ux * ux + uy * uy))), e = Math.hypot(x - x0 - ux * t, y - y0 - uy * t); if (e < m) { m = e; k = a + t; } }
    d[j * N + i] = m; s[j * N + i] = k;
  }
  return { d, s };
})();

// pesos para ler um campo das celulas no centro de cada pedra
const PESO = (() => { const w = new Array(N * N); for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const x = (i + .5) / P - .5, y = (j + .5) / P - .5, a = Math.floor(x), b = Math.floor(y), u = x - a, v = y - b, g = n => Math.max(0, Math.min(L - 1, n)); w[j * N + i] = [id(g(a), g(b)), id(g(a + 1), g(b)), id(g(a), g(b + 1)), id(g(a + 1), g(b + 1)), (1 - u) * (1 - v), u * (1 - v), (1 - u) * v, u * v]; } return w; })();
export const le = (c, k) => { const w = PESO[k]; return c[w[0]] * w[4] + c[w[1]] * w[5] + c[w[2]] * w[6] + c[w[3]] * w[7]; };

export const temArvore = (v, c) => v.chao[c] === 'jardim' && v.dono[c] < 0 && v.idade[c] > 0 && hash(c, 77) < .42;
// a cidade seca: cor de cada pedra (com sombra) e se ela e telhado
export function cidade(v) {
  const cor = new Array(N * N), alto = new Float32Array(N * N), ponte = new Uint8Array(N * N), teto = new Uint8Array(N * N);
  const rua = (x, y) => x >= 0 && y >= 0 && x < L && y < L && (v.chao[id(x, y)] === 'rua' || v.chao[id(x, y)] === 'avenida');
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = i / P | 0, y = j / P | 0, a = i % P, b = j % P, c = id(x, y), k = j * N + i, h = hash(i, j, 4), d = v.dono[c], ch = v.chao[c];
    let q; const tr = v.via[c] && ch !== 'jardim' ? v.trilho.find(t => t.y === y) : null, inteiro = v.elev.every(Boolean);
    if (y === 16 && v.elev[x >> 3]) { // o Elevado, visto de cima
      teto[k] = 1; alto[k] = 6; const ponta = (i % (8 * P) === 0 && !v.elev[(x >> 3) - 1] && x) || (i % (8 * P) === 8 * P - 1 && !v.elev[(x >> 3) + 1] && x < L - 1);
      q = ponta ? K.telha : b === 0 || b === 4 ? K.branco : inteiro ? (b === 2 && i % 6 < 3 ? K.prata : K.preto) : h < .05 ? K.amar : h < .09 ? K.verm : h < .5 ? K.cinza : K.prata; // fechado, vira passeio
    } else if (tr) { ponte[k] = 1; q = tr.falta > 0 ? ((i + j) % 6 < 3 ? K.amar : K.preto) : b === 1 || b === 3 ? K.branco : b === 2 ? (i % 2 ? K.barroE : K.verdeE) : h < .5 ? K.verde : K.verdeE; }
    else if (ch === 'rio' && v.via[c] && (v.via[c] === 1 ? ([5, 10, 22, 27].includes(y) ? b > 0 && b < 4 : a > 0 && a < 4) : (y === 15 && (b === 1 || b === 2)) || (y === 17 && (b === 2 || b === 3)))) { ponte[k] = 1; q = v.faixa[c] ? K.telha : h < .3 ? K.cinza : K.grafite2; }
    else if (v.faixa[c] && ch !== 'rio') { const hor = [5, 10, 15, 16, 17, 22, 27].includes(y); q = (hor ? b === 0 || b === 4 : a === 0 || a === 4) && (hor ? i : j) % 4 < 2 ? K.branco : h < .15 ? K.telha2 : K.telha; }
    else if (d >= 0) {
      const p = v.predios[d], u = i - p.x * P, w = j - p.y * P, W = p.w * P - 1, H = p.h * P - 1, m = Math.min(u, w, W - u, H - w);
      if (p.tipo === 'casa') {
        if (a === 4 || b === 4) q = h < .3 ? K.cinza : K.grafite2;
        else { const foi = v.g.sairam[d] >= v.g.fam[d], t = hash(c, 5), deitado = hash(c, 6) < .5, f = deitado ? b : a, [l, e] = foi ? [K.grafite, K.preto] : t < .62 ? [K.telha, K.telha2] : t < .8 ? [K.barro2, K.barro] : [K.prata, K.cinza]; q = f < 2 ? l : e; teto[k] = 1; alto[k] = 2.5; }
      } else {
        teto[k] = 1; alto[k] = p.tipo === 'galpao' ? 3.5 : 3 + p.andares * 1.05;
        if (m === 0) q = K.preto; else if (v.refo[d]) q = m === 1 ? K.branco : u % 3 && w % 3 ? K.amar : K.telha; // reformado: janela acesa
        else if (p.tipo === 'galpao') q = u % 4 < 2 ? K.prata : K.cinza;
        else if (m === 1) q = K.branco;
        else if (p.tipo === 'vazio') q = Math.abs(u / W - w / H) < .09 || Math.abs(u / W + w / H - 1) < .09 ? K.preto : K.prata;
        else if (p.tipo === 'garagem') q = w % 3 === 0 ? K.grafite : u % 3 === 0 ? K.grafite : [K.branco, K.cinza, K.verm, K.prata][Math.floor(hash(u / 3, w / 3, d) * 4)];
        else q = m === 2 ? K.cinza : m === 3 ? K.preto : v.g.sairam[d] > v.g.fam[d] / 2 ? K.branco : K.amar; // luz acesa: tem gente de antes
      }
    } else if (ch === 'avenida') q = (y === 15 || y === 16) && b === 4 && i % 6 < 3 ? K.prata : h < .12 ? K.grafite2 : K.grafite;
    else if (ch === 'rua') q = h < .15 ? K.grafite : K.grafite2;
    else if (ch === 'rio') { const r = RIO.d[k]; q = r < .4 ? K.azul : r < .56 ? (h < .4 ? K.barro : K.verdeE) : h < .3 ? K.verdeC : K.verde; }
    else if (ch === 'jardim') {
      const m = noise(i * .3, j * .3, 6);
      if (!v.idade[c]) q = h < .22 ? K.verdeC : h < .5 ? K.barro : K.barroE;
      else { q = h < .05 ? K.rosa : m > .56 ? K.verdeC : K.verde; if (temArvore(v, c)) { const r = Math.hypot(a - 2, b - 2); if (r < 2.5) { const flor = hash(c, 8); alto[k] = 3; q = flor < .16 ? (r < 1.1 ? K.branco : K.rosa) : flor < .3 ? (r < 1.1 ? K.barro2 : K.amar) : r < .8 ? K.verdeC : r < 1.5 ? K.verde : K.verdeE; } } }
    } else { // lote e patio, com calcada na beira da rua
      const beira = (a === 0 && rua(x - 1, y)) || (a === 4 && rua(x + 1, y)) || (b === 0 && rua(x, y - 1)) || (b === 4 && rua(x, y + 1));
      if (beira) q = (i + j) % 4 < 2 ? K.branco : K.preto; else if (ch === 'patio') q = a === 2 && b !== 2 ? K.prata : h < .2 ? K.grafite : K.grafite2; else q = h < .16 ? K.cinza : K.prata;
    }
    const e = v.entulho[c]; if (e && hash(i, j, 51) < Math.min(.9, .25 + e / 9)) { q = [K.branco, K.prata, K.telha, K.preto, K.cinza][Math.floor(hash(i, j, 52) * 5)]; alto[k] = 1; }
    cor[k] = q;
  }
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const k = j * N + i; let esc = false;
    for (let s = 1; s < 15 && !esc; s++) { const a = i - s, b = j + Math.round(s * .75); if (a < 0 || b >= N) break; if (alto[b * N + a] > alto[k] + s) esc = true; }
    const f = (esc ? .62 : 1) * (.9 + .13 * Math.min(1, le(v.alt, k) / 11));
    cor[k] = [cor[k][0] * f, cor[k][1] * f, cor[k][2] * f];
  }
  return { cor, teto, ponte };
}
export function moldura(q) { const i = q % S, j = q / S | 0, a = Math.min(i, j, S - 1 - i, S - 1 - j); return a === 0 || a === 4 ? K.preto : a === 1 || a === 3 ? K.branco : (i + j) % 6 < 3 ? K.preto : K.branco; }
export const curva = (() => { let m; return alt => m || (m = Uint8Array.from({ length: N * N }, (_, k) => { const n = q => Math.floor(le(alt, q) / 1.4), i = k % N; return (i < N - 1 && n(k) !== n(k + 1)) || (k + N < N * N && n(k) !== n(k + N)) ? 1 : 0; })); })();
export { NO_CORREGO, FUNDO_RIO };
