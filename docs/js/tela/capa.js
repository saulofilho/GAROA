// A abertura: placa de estrada numa noite de garoa, com a rua de um lado e o corrego ja aberto do outro.
import { hash } from '../sim/mapa.js';
import * as D from './pedra.js';
import { ESTILOS, W, A, T } from './estilos.js';
const u32 = s => { const n = parseInt(s, 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
const Q = { branco: u32('fff3dc'), preto: u32('05060f') };
// a cena vem pronta de tools/capa.mjs: 800 x 450, e mais tres faixas do chao para o reflexo tremer
const AL = 450, LA = 800, CHAO = 262, foto = new Image(); let pronta = false; foto.onload = () => { pronta = true; }; foto.src = new URL('../../capa-noite.webp', import.meta.url).href;
export function cena(cv, t, parado) {
  if (!pronta) return; const dp = devicePixelRatio || 1, z = Math.ceil(Math.max(innerWidth / LA, innerHeight / AL) * dp - .02) / dp, w = Math.min(LA, Math.ceil(innerWidth / z)), h = Math.min(AL, Math.ceil(innerHeight / z)); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; cv.style.width = w * z + 'px'; cv.style.height = h * z + 'px'; }
  const g = cv.getContext('2d'), x0 = Math.round(innerWidth > 860 ? (LA - w) * .3 : Math.max(0, Math.min(LA - w, 285 - w / 2))), y0 = Math.round((AL - h) * .3), T = parado ? 1 : t, f = Math.floor(T * 5) % 4, ponto = (x, y, l, a, c) => { g.fillStyle = c; g.fillRect(Math.round(x - x0), Math.round(y - y0), l, a); };
  g.drawImage(foto, x0, y0, w, h, 0, 0, w, h); if (f) g.drawImage(foto, x0, AL + (f - 1) * (AL - CHAO), w, AL - CHAO, 0, CHAO - y0, w, AL - CHAO);
  [[272, 91], [391, 99], [492, 83]].forEach(([x, y], n) => { if ((T * .7 + n * .3) % 1 < .5) { ponto(x - 1, y - 1, 3, 3, '#a5201c'); ponto(x, y, 1, 1, '#ffc765'); } }); // luz de topo
  for (let n = 0; n < 5; n++) { const vem = n & 1, u = (T * (vem ? .05 : .065) + hash(n, 111)) % 1, x = 268 + (vem ? 1 - u : u) * 116; ponto(x, vem ? 250 : 249, 2, 1, vem ? '#ffe9a8' : '#ff5a3c'); } // carros no elevado
  if (!parado && hash(Math.floor(T * 9), 7) < .5 && T % 9 < 1.1) { g.globalAlpha = .62; ponto(107, 96, 22, 30, '#0a0d1e'); g.globalAlpha = 1; } // o T do hotel falha
  for (let n = 0; n < 9; n++) { const b = Math.sin(T * (.9 + hash(n, 61)) + n * 2.1); if (b < .2) continue; ponto(410 + hash(n, 62) * 290 + Math.sin(T * .4 + n) * 9, 292 + hash(n, 63) * 70 + Math.cos(T * .55 + n * 2) * 6, b > .7 ? 2 : 1, b > .7 ? 2 : 1, b > .7 ? '#d8f58a' : '#9ccf6a'); } // vaga-lumes na margem
  const N = w * h / 620 | 0; for (let n = 0; n < N; n++) { const v = 1.1 + hash(n, 121) * .7, y = (hash(n, 122) + T * v) % 1 * h, x = hash(n, 123) * w * 1.15 - y * .13, l = 3 + (hash(n, 124) * 4 | 0); g.globalAlpha = .16 + hash(n, 125) * .3; g.fillStyle = '#c6cdf0'; g.fillRect(Math.round(x), Math.round(y), 1, l); g.fillRect(Math.round(x) - 1, Math.round(y) + l, 1, l >> 1); }
  for (let n = 0; n < 26; n++) { const c = T * 1.9 + hash(n, 131), k = Math.floor(c), u = c - k, y = 300 + hash(n, k, 132) ** .8 * 148, m = 285 - (y - CHAO) * 1.2, x = m + hash(n, k, 133) * (y - CHAO) * 2.3, r = 1 + u * (y - CHAO) * .035; g.globalAlpha = .55 * (1 - u); ponto(x - r, y, 1, 1, '#c6cdf0'); ponto(x + r, y, 1, 1, '#c6cdf0'); ponto(x - r * .6, y - 1, Math.max(1, r * 1.2), 1, '#98a0de'); } g.globalAlpha = 1; // pingos no chao
}
// GAROA em pixel, pingando pela barra
export function titulo(cv) {
  const w = 128, h = 44, c = document.createElement('canvas'); c.width = cv.width = w; c.height = cv.height = h; const g = c.getContext('2d'); g.font = '600 38px Plex, sans-serif'; g.textBaseline = 'alphabetic'; const l = g.measureText('GAROA').width; g.fillText('GAROA', (w - l) / 2, 32); const d = g.getImageData(0, 0, w, h).data, tem = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 120;
  const s = cv.getContext('2d'), im = s.createImageData(w, h), o = new Uint32Array(im.data.buffer), cheio = (x, y) => tem(x, y) && !(y > 24 && hash(x, 7) < (y - 24) / 16); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (cheio(x, y)) o[y * w + x] = Q.branco; else if (cheio(x - 1, y - 1)) o[y * w + x] = Q.preto;
  for (let x = 0; x < w; x++) if (tem(x, 31) && hash(x, 8) < .42) { const y = 33 + hash(x, 9) * 8 | 0; o[y * w + x] = Q.branco; if (y + 1 < h) o[(y + 1) * w + x] = Q.branco; } s.putImageData(im, 0, 0);
}
// um pedaco da cidade em cada desenho, para escolher vendo
const AX = 38, AY = 39, AW = 12, AH = 8; let rascunho, malha;
export function amostra(cv, mapa, v) {
  if (mapa === 'calcada') { const { E, P, N, cor } = D, w = AW * P, h = AH * P; malha ||= D.tesselar(w, h); cv.width = w * E; cv.height = h * E; const g = cv.getContext('2d'), d = g.createImageData(w * E, h * E); for (let q = 0; q < w * h; q++) { const k = ((AY * P + (q / w | 0)) * N + AX * P + q % w) * 3, b = .93 + hash(q, 5) * .14; for (let n = malha.ini[q]; n < malha.ini[q + 1]; n++) { const p = malha.lista[n], u = malha.junta[p], f = u === 1 ? b * .84 : u === 3 ? b * 1.07 : b; for (let m = 0; m < 3; m++) d.data[p * 4 + m] = u ? cor[k + m] * f : cor[k + m] * .22 + 47; d.data[p * 4 + 3] = 255; } } return g.putImageData(d, 0, 0); }
  rascunho ||= new Uint32Array(W * A); ESTILOS[mapa](v, null, 0, { d: rascunho, x0: AX, y0: AY, x1: AX + AW - 1, y1: AY + AH - 1 }); cv.width = AW * T; cv.height = AH * T; cv.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(rascunho.buffer), W, A), -AX * T, -AY * T, AX * T, AY * T, AW * T, AH * T);
}
export const solta = () => { rascunho = null; };
