// A abertura: placa de estrada, a cidade cinza de um lado e a desfeita do outro. 16 cores e pontilhado.
import { hash } from '../sim/mapa.js';
import * as D from './pedra.js';
import { ESTILOS, W, A, T } from './estilos.js';
const u32 = s => { const n = parseInt(s, 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
const Q = Object.fromEntries(Object.entries({ preto: '000000', azulE: '0000aa', verdeE: '00aa00', cianoE: '00aaaa', vermE: 'aa0000', magE: 'aa00aa', terra: 'aa5500', prata: 'aaaaaa', cinza: '555555', azul: '5555ff', verde: '55ff55', ciano: '55ffff', verm: 'ff5555', mag: 'ff55ff', amar: 'ffff55', branco: 'ffffff' }).map(([k, c]) => [k, u32(c)]));
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + .5) / 16), bay = (x, y) => B4[(y & 3) * 4 + (x & 3)];
const entre = (cores, f, x, y) => { const n = cores.length - 1, g = Math.max(0, Math.min(n - .001, f * n)), i = g | 0; return cores[g - i > bay(x, y) ? i + 1 : i]; };
const mist = (a, b, f) => a + (b - a) * f;
let fundo, FW = 0, FH = 0, hz = 0;
const rua = (u, w) => [mist(w * .47, w * .13, u ** .85), 1.5 + u * w * .15], rio = (u, w) => [mist(w * .55, w * .74, u) + Math.sin(u * 5.2) * w * .035 * (u + .15), 1.2 + u * u * w * .13 + u * w * .03];
function pinta(w, h) {
  FW = w; FH = h; hz = h * .56 | 0; fundo = new Uint32Array(w * h); const px = (x, y, c) => { x |= 0; y |= 0; if (c && x >= 0 && y >= 0 && x < w && y < h) fundo[y * w + x] = c; }, cx = (x, y, a, b, c) => { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) px(x + i, y + j, typeof c === 'function' ? c(i, j, (x + i) | 0, (y + j) | 0) : c); };
  // ceu: chuva parada em cima da cidade, limpo em cima do verde
  for (let y = 0; y < hz; y++) for (let x = 0; x < w; x++) { const n = D.noise(x * .018, y * .045, 3) * .65 + D.noise(x * .05, y * .11, 4) * .35, nuvem = (1 - x / w) * 1.05 + n * .55 - .52, f = y / hz; px(x, y, nuvem > .36 ? entre([Q.cinza, Q.prata, Q.prata, Q.branco], (n - .2) * 1.3 + f * .25, x, y) : nuvem > .27 ? entre([Q.branco, Q.prata], (nuvem - .27) * 9, x, y) : entre([Q.azul, Q.azul, Q.ciano, Q.branco], f * f * 1.05, x, y)); }
  // Jaragua, com a antena
  for (let x = 0; x < w; x++) { const a = x / w, p = (c, l, q) => Math.max(0, 1 - Math.abs(a - c) / l) * q, m = (Math.max(p(.8, .14, .2), p(.9, .1, .14)) + .055 + D.noise(x * .03, 1, 5) * .05) * h; for (let j = 0; j < m; j++) px(x, hz - j, entre([Q.verdeE, Q.cianoE, Q.azulE], j / m * .8 + D.noise(x * .12, j * .12, 6) * .5 - .2, x, j)); }
  cx(w * .8, hz - h * .335, 1, h * .09, Q.verm);
  const torre = (x, a) => { for (let j = 0; j < a; j++) { const l = 1 + (1 - j / a) * 4 | 0, q = (j / 6 | 0) % 2 ? Q.branco : Q.vermE; px(x - l, hz - j, q); px(x + l, hz - j, q); if (j % 3 === 0) cx(x - l, hz - j, l * 2, 1, q); } }; torre(w * .17 | 0, h * .43); torre(w * .36 | 0, h * .37);
  // a linha dos predios: alta a esquerda, rala a direita
  for (let c = 0; c < 2; c++) for (let x = -4, n = 0; x < w * .86; n++) {
    const r = hash(n, c, 91), larg = (6 + r * 9) * (w > 300 ? 1.25 : .8) | 0, dir = Math.max(.12, 1 - Math.max(0, x / w - .3) * 1.7), a = (.1 + hash(n, c, 92) * .25) * h * dir * (c ? .72 : 1), cor = [Q.prata, Q.branco, Q.prata, Q.cianoE][hash(n, c, 93) * 4 | 0], y0 = hz - a | 0, passo = 2 + (hash(n, c, 94) * 2 | 0);
    if (x < w * .5 || hash(n, c, 95) < .55) { cx(x, y0, larg, a + 1, (i, j) => i === 0 || j === 0 ? Q.preto : i > larg - 3 ? Q.cinza : j % 3 === 1 && i % passo ? (hash(n, i / passo | 0, j) < .16 ? Q.amar : c ? Q.azulE : Q.cinza) : cor); if (hash(n, c, 96) < .4) cx(x + larg / 2, y0 - 4, 1, 4, Q.preto); } x += larg + (x > w * .5 ? hash(n, 97) * 14 | 0 : c && hash(n, 98) < .3 ? 4 : 0);
  }
  // chao: concreto de um lado, mato do outro
  for (let y = hz; y < h; y++) { const u = (y - hz) / (h - hz), [ax, al] = rua(u, w), [bx, bl] = rio(u, w), z = 1 / (u + .06); for (let x = 0; x < w; x++) {
    const d = x - ax, e = x - bx; let c;
    if (Math.abs(d) < al) { const r = Math.abs(d) / al; c = r > .9 ? Q.branco : r < .05 && (z * 5 & 1) ? Q.amar : entre([Q.cinza, Q.cinza, Q.preto], .25 + D.noise(x * .2, y * .5, 7) * .4, x, y); }
    else if (Math.abs(e) < bl) c = 0;
    else if (Math.abs(e) < bl * 1.12 + 1) c = Q.terra;
    else if (e < 0) { const l = x < ax ? 0 : (x - ax - al) / Math.max(1, bx - bl - ax - al), g = ((x - ax) * z * .05 & 1) ^ (z * 3 & 1); c = entre([Q.cinza, Q.prata, Q.prata, Q.terra, Q.verdeE], .22 + l * .62 + (g ? .07 : 0) + D.noise(x * .07, y * .16, 8) * .2 - .1, x, y); }
    else c = entre([Q.verdeE, Q.verde, Q.verde], .1 + D.noise(x * .06, y * .16, 9) * .6 + u * .2, x, y);
    if (c) fundo[y * w + x] = c; } }
  // arvores, do fundo para a frente; duas sao ipe
  const copa = (x, y, r, q) => { cx(x - r * .12, y, Math.max(1, r * .24), r * 1.1, (i, j, a, b) => i < r * .12 ? Q.terra : Q.preto); const [k, m, l] = q === 1 ? [Q.terra, Q.amar, Q.branco] : q === 2 ? [Q.magE, Q.mag, Q.branco] : [Q.preto, Q.verdeE, Q.ciano]; for (let j = -r; j <= r; j++) for (let i = -r * 1.15; i <= r * 1.15; i++) { const X = x + i | 0, Y = y - r * .5 + j | 0, b = D.noise(X * 2.4 / Math.max(3, r * .5), Y * 2.4 / Math.max(3, r * .5), 11); if ((i / 1.15) ** 2 + j * j < r * r * (.72 + b * .4)) px(X, Y, entre(q ? [k, m, m, l] : [k, k, m, m, m, Q.verde], .5 - (i * .5 + j) / r * .36 + (b - .5) * .9, X, Y)); } };
  const l = []; for (let n = 0; n < 46; n++) { const u = .02 + hash(n, 101) ** 1.4 * .92, [bx, bl] = rio(u, w), r = 2 + u * h * .12, lado = hash(n, 102) < .16 && u < .6 ? -1 : 1, x = lado > 0 ? bx + bl * 1.1 + r + hash(n, 103) * (w - bx) : bx - bl * 1.1 - r - hash(n, 103) * w * .05; l.push([u, x, r, hash(n, 104) < .14 ? 1 : hash(n, 105) < .16 ? 2 : 0]); } l.sort((a, b) => a[0] - b[0]).forEach(([u, x, r, q]) => copa(x, hz + u * (h - hz) - r * .7, r, q));
}
export function cena(cv, t, parado) {
  const z = Math.max(2, Math.round(innerWidth / 420)), w = Math.ceil(innerWidth / z), h = Math.ceil(innerHeight / z); if (w !== FW || h !== FH) { cv.width = w; cv.height = h; cv.style.width = w * z + 'px'; cv.style.height = h * z + 'px'; pinta(w, h); }
  const g = cv.getContext('2d'), im = g.createImageData(w, h), o = new Uint32Array(im.data.buffer); o.set(fundo); const px = (x, y, c) => { x |= 0; y |= 0; if (x >= 0 && y >= 0 && x < w && y < h) o[y * w + x] = c; };
  for (let y = hz; y < h; y++) { const u = (y - hz) / (h - hz), [bx, bl] = rio(u, w), zz = 1 / (u + .06); for (let x = Math.max(0, bx - bl | 0); x < Math.min(w, bx + bl); x++) if (!fundo[y * w + x]) { const m = D.noise((x - bx) * zz * .2, zz * 7 + (parado ? 0 : t * 1.4), 13); o[y * w + x] = m > .8 ? Q.branco : entre([Q.azulE, Q.azul, Q.ciano], m * 1.1 - .12, x, y); } }
  for (let n = 0; n < 9; n++) { const vem = n % 2, f = ((parado ? 0 : t * (vem ? .07 : .045)) + (n >> 1) / (vem ? 4 : 5) + hash(n, 111) * .06) % 1, u = vem ? f * f : (1 - f) ** 2, y = hz + u * (h - hz), [ax, al] = rua(u, w), s = al * .27, x = ax + (vem ? -.45 : .45) * al; for (let j = 0; j < s * 1.3; j++) for (let i = -s; i < s; i++) px(x + i, y - j, j < s * .35 ? (Math.abs(i) > s * .55 ? (vem ? Q.amar : Q.verm) : Q.preto) : j > s * .75 ? (Math.abs(i) > s * .8 ? 0xff000000 : Q.azulE) : [Q.branco, Q.verm, Q.prata, Q.amar][n % 4]); }
  const N = w * h / 260 | 0; for (let n = 0; n < N; n++) { const v = .7 + hash(n, 121) * .5, y = (hash(n, 122) + (parado ? 0 : t * v)) % 1 * h, x = hash(n, 123) * w * 1.1 - y * .12; if (hash(n, 124) > 1.15 - x / w) continue; const c = n % 3 ? Q.branco : Q.prata; for (let k = 0; k < 4; k++) px(x - k * .3, y + k, c); }
  g.putImageData(im, 0, 0);
}
// GAROA em pixel, pingando pela barra
export function titulo(cv) {
  const w = 128, h = 44, c = document.createElement('canvas'); c.width = cv.width = w; c.height = cv.height = h; const g = c.getContext('2d'); g.font = '600 38px Plex, sans-serif'; g.textBaseline = 'alphabetic'; const l = g.measureText('GAROA').width; g.fillText('GAROA', (w - l) / 2, 32); const d = g.getImageData(0, 0, w, h).data, tem = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 120;
  const s = cv.getContext('2d'), im = s.createImageData(w, h), o = new Uint32Array(im.data.buffer), cheio = (x, y) => tem(x, y) && !(y > 24 && hash(x, 7) < (y - 24) / 16); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (cheio(x, y)) o[y * w + x] = Q.branco; else if (cheio(x - 1, y - 1)) o[y * w + x] = Q.preto;
  for (let x = 0; x < w; x++) if (tem(x, 31) && hash(x, 8) < .42) { const y = 33 + hash(x, 9) * 8 | 0; o[y * w + x] = Q.branco; if (y + 1 < h) o[(y + 1) * w + x] = Q.branco; } s.putImageData(im, 0, 0);
}
// um pedaco da cidade em cada desenho, para escolher vendo
const AX = 47, AY = 41, AW = 12, AH = 8; let rascunho, malha;
export function amostra(cv, mapa, v) {
  if (mapa === 'calcada') { const { E, P, N, cor } = D, w = AW * P, h = AH * P; malha ||= D.tesselar(w, h); cv.width = w * E; cv.height = h * E; const g = cv.getContext('2d'), d = g.createImageData(w * E, h * E); for (let q = 0; q < w * h; q++) { const k = ((AY * P + (q / w | 0)) * N + AX * P + q % w) * 3, b = .93 + hash(q, 5) * .14; for (let n = malha.ini[q]; n < malha.ini[q + 1]; n++) { const p = malha.lista[n], u = malha.junta[p], f = u === 1 ? b * .84 : u === 3 ? b * 1.07 : b; for (let m = 0; m < 3; m++) d.data[p * 4 + m] = u ? cor[k + m] * f : cor[k + m] * .22 + 47; d.data[p * 4 + 3] = 255; } } return g.putImageData(d, 0, 0); }
  rascunho ||= new Uint32Array(W * A); ESTILOS[mapa](v, null, 0, { d: rascunho, x0: AX, y0: AY, x1: AX + AW - 1, y1: AY + AH - 1 }); cv.width = AW * T; cv.height = AH * T; cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(rascunho.buffer), W, A), -AX * T, -AY * T, AX * T, AY * T, AW * T, AH * T);
}
export const solta = () => { rascunho = null; };
