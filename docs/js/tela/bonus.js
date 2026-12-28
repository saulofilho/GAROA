// O desenho das crises, em pedra. Cada um: quanto dura, quando cada pedra muda e o que passa por cima.
import { K, P, N, NH } from './pedra.js';
import { reduz } from './personagens.js';
import { L, H, hash } from '../sim/terreno.js';
import { caminho, RAIO } from '../sim/crises.js';
export const DURA = { alien: 9, furacao: 8, terremoto: 5, granizo: 6, rato: 6, barata: 6, faisca: 6 };
const px = c => [(c % L + .5) * P, ((c / L | 0) + .5) * P], ROXO = [150, 96, 190], RATO = [62, 57, 60], CAUDA = [196, 150, 146], BARATA = [158, 74, 34], GELO = [214, 234, 240];
// em que segundo a pedra (i, j) troca para a cidade nova
export function quando(b, i, j) {
  const [x, y] = px(b.c);
  if (b.id === 'alien') { let m = 1e9, k = 0; b.onde.forEach((c, q) => { const [a, e] = px(c), d = Math.hypot(i - a, j - e); if (d < m) { m = d; k = q; } }); return (k + .8) / b.onde.length * 8 + hash(i, j, 8) * .3; }
  if (b.id === 'furacao') return i / N * 7 + .5; if (b.id === 'terremoto') return .3 + Math.hypot(i - x, j - y) / 60 * 2.4 + hash(i, j, 7) * .5; return hash(i, j, 7) * 4 + .6;
}
export const treme = (b, t) => b.id === 'terremoto' ? Math.max(0, 1 - t / 4.4) * 3 : 0;
const CR = { r: RATO, c: CAUDA, p: CAUDA, k: K.preto, o: [214, 160, 158], g: [104, 97, 102], b: BARATA, d: [96, 40, 18], l: [222, 138, 72], a: [70, 30, 14] };
const BICHO = { rato: [['.......oo..', '..ggggggro.', 'crrrrrrrrrk', 'c.rrrrrrrrp', 'cc.p..p....'], ['.......oo..', '..ggggggro.', 'crrrrrrrrrk', 'crrrrrrrrrp', 'c...p..p...']], barata: [['.........a', '..llll..a.', '.blbbbbda.', 'bbbbbbbbd.', '.a.a.a....'], ['........a.', '..llll..a.', '.blbbbbdaa', 'bbbbbbbbd.', '..a.a.a...']] };
const forma = (f, X, Y, s, poe) => f.forEach((l, j) => { for (let i = 0; i < l.length; i++) { const q = CR[l[s > 0 ? i : l.length - 1 - i]]; if (q) poe(X + i - (l.length >> 1), Y + j - 4, q); } });
const figs = {}, chefe = (nome, w, X, Y, s, poe) => { for (const [i, j, q] of figs[nome + w] ||= reduz(nome, w)) poe(X + (s > 0 ? i : -i), Y + j, q); };
export function desenha(b, t, poe) {
  const [x, y] = px(b.c);
  if (b.id === 'alien') {
    const l = b.onde.length ? b.onde : [b.c], u = Math.min(l.length - .001, t / 8 * l.length), k = u | 0, f = u - k, [ax, ay] = k ? px(l[k - 1]) : [px(l[0])[0] - 60, -20], [bx, by] = px(l[k]), e = Math.min(1, f * 2.4), s = e * e * (3 - 2 * e), fim = t > 8 ? (t - 8) * 260 : 0, X = Math.round(ax + (bx - ax) * s + fim), Y = Math.round(ay + (by - ay) * s - 16 + Math.sin(t * 5) * 1.5 - fim * .5);
    if (f > .42 && f < .97 && !fim) for (let j = 3; j < 25; j++) { const w = 3 + j * .32; for (let i = -w | 0; i <= w; i++) if ((i + j + (t * 22 | 0)) % 3) poe(X + i, Y + j, Math.abs(i) > w - 1.4 ? K.verdeC : hash(i, j, t * 9 | 0) < .5 ? K.amar : K.verdeC); }
    if (f > .3 && !fim) chefe('alien', 24, bx + 21 | 0, by + 6 + (Math.sin(t * 9) > 0 ? 0 : 1) | 0, -1, poe); // o fiscal desce para anotar
    for (let j = -4; j <= 3; j++) for (let i = -11; i <= 11; i++) { const casco = (i / 11) ** 2 + (j / 2.6) ** 2 < 1, dom = (i / 5) ** 2 + ((j + 2) / 3) ** 2 < 1 && j < 0; if (dom) poe(X + i, Y + j, i < -1 ? K.branco : K.azulC); else if (casco) poe(X + i, Y + j, j === 1 && (i + (t * 9 | 0)) % 4 === 0 ? K.verm : j > 1 ? K.preto : j < -1 ? K.prata : ROXO); }
  } else if (b.id === 'furacao') {
    const cy = caminho(b.c), X = t / 7 * (N + 40) - 20, Y = (cy[Math.max(0, Math.min(L - 1, X / P | 0))] + .5) * P;
    for (let q = 0; q < 3200; q++) { const r = 2 + Math.sqrt(hash(q, 1)) * 44, a = hash(q, 2) * 6.283 + t * (9 - r * .13) - r * .13; if ((hash(q, 2) * 6.283 + r * .02) % 2.094 < 1.25) { const x1 = X + Math.cos(a) * r | 0, y1 = Y + Math.sin(a) * r * .8 | 0, z = hash(q, 3) < .5 ? K.prata : hash(q, 4) < .5 ? K.branco : hash(q, 5) < .4 ? K.verde : K.cinza; poe(x1, y1, z); poe(x1 + 1, y1, z); poe(x1, y1 + 1, z); poe(x1 + 1, y1 + 1, K.cinza); } }
  } else if (b.id === 'terremoto') {
    const f = Math.min(1, t / 1.4) * RAIO * P; if (t < 4.6) for (let k = 0; k < 9; k++) { let a = k / 9 * 6.283 + hash(k, 1), i = x, j = y; for (let r = 0; r < f; r++) { a += (hash(k, r >> 2, 2) - .5) * .5; i += Math.cos(a); j += Math.sin(a); poe(i | 0, j | 0, K.preto); if (r < f * .4) poe((i | 0) + 1, j | 0, K.preto); } }
  } else if (b.id === 'granizo') {
    const R = (RAIO + 4) * P, n = Math.sin(Math.min(1, t / 6) * Math.PI) * 720; for (let q = 0; q < n; q++) { const u = t * 3 + hash(q, 1), v = u | 0, f = u - v, r = Math.sqrt(hash(q, v, 2)) * R, a = hash(q, v, 3) * 6.283, X = x + Math.cos(a) * r | 0, Y = y + Math.sin(a) * r | 0; if (f < .45) { const h = (.45 - f) * 50 | 0; poe(X, Y - h, K.branco); poe(X, Y - h - 1, GELO); } else { poe(X, Y, K.branco); if (f < .65) { poe(X - 1, Y, GELO); poe(X + 1, Y, GELO); poe(X, Y - 1, GELO); } } }
  } else if (b.id === 'rato') {
    const [a0, b0] = px(b.ninho); for (let q = 0; q < 190; q++) { const u = t - hash(q, 1) * 2.2; if (u < 0) continue; const a = hash(q, 2) * 6.283 + Math.sin(u * 3 + q) * .35, r = Math.min(75, u * (12 + hash(q, 3) * 12)), X = a0 + Math.cos(a) * r | 0, Y = b0 + Math.sin(a) * r | 0, s = Math.cos(a) > 0 ? 1 : -1; poe(X, Y, RATO); poe(X + s, Y, RATO); poe(X + 2 * s, Y, K.preto); poe(X, Y - 1, RATO); poe(X - s, Y, CAUDA); if ((t * 8 + q | 0) % 2) poe(X - 2 * s, Y, CAUDA); }
    for (let q = 0; q < 26; q++) { const u = t - .3 - hash(q, 71) * 1.8; if (u < 0) continue; const a = hash(q, 72) * 6.283 + Math.sin(u * 2 + q) * .3, r = Math.min(82, 6 + u * (14 + hash(q, 73) * 10)); forma(BICHO.rato[(t * 7 + q | 0) % 2], a0 + Math.cos(a) * r | 0, b0 + Math.sin(a) * r | 0, Math.cos(a), poe); }
    chefe('rato', 48, a0 | 0, b0 + 8 + (Math.sin(t * 6) > 0 ? 0 : 1) | 0, 1, poe);
  } else if (b.id === 'faisca') { if (b.onde.length) { const [a, e] = px(b.onde[0]); chefe('faisca', 48, a - 34 | 0, e - 12 + (Math.sin(t * 8) > 0 ? 0 : 1) | 0, 1, poe); }
  } else if (b.onde.length) { for (let q = 0; q < 3000; q++) { const u = t - hash(q, 1) * 2.6; if (u < 0) continue; const [a0, b0] = px(b.onde[hash(q, 2) * b.onde.length | 0]), v = 5 + hash(q, 3) * 10, a = hash(q, 4) * 6.283 + Math.sin((u * 2 | 0) * 9 + q) * .8, r = u * v; const X = a0 + Math.cos(a) * r | 0, Y = b0 + Math.sin(a) * r | 0; poe(X, Y, BARATA); poe(X + 1, Y, BARATA); poe(X + (q & 1 ? 2 : -1), Y - (q >> 1 & 1), K.preto); }
    for (let q = 0; q < 90; q++) { const u = t - hash(q, 81) * 2.4; if (u < 0) continue; const [a0, b0] = px(b.onde[hash(q, 82) * b.onde.length | 0]), a = hash(q, 83) * 6.283 + Math.sin((u * 2 | 0) * 5 + q) * .7, r = u * (6 + hash(q, 84) * 9); forma(BICHO.barata[(t * 11 + q | 0) % 2], a0 + Math.cos(a) * r | 0, b0 + Math.sin(a) * r | 0, Math.cos(a), poe); }
    let m = 1e9, p = [x, y]; for (const c of b.onde) { const [a, e] = px(c), d = Math.hypot(a - x, e - y); if (d < m) { m = d; p = [a, e]; } } chefe('barata', 48, p[0] | 0, p[1] + 8 + (Math.sin(t * 6) > 0 ? 0 : 1) | 0, 1, poe); }
}
