// Pinta os icones do app: a placa verde de estrada com o G pingando, garoa em cima e o corrego aberto embaixo.
// Uso: node tools/icone.mjs   (grava em docs/app/)
import { writeFileSync, mkdirSync } from 'node:fs'; import { deflateSync, crc32 } from 'node:zlib';
const N = 64, hash = (a, b = 0) => { let n = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// k: quanto o desenho encolhe para caber no circulo dos icones recortados
function desenha(k, moldura) {
  const p = Array(N * N), so = (x, y, c) => { if (x >= 0 && y >= 0 && x < N && y < N) p[y * N + x] = hex(c); }, d = (x, y) => (B[(y & 3) * 4 + (x & 3)] + .5) / 16;
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) so(x, y, (y / N * 1.15 + (x - 32) ** 2 / 5200) > d(x, y) * .8 + .28 ? '#1b4a32' : '#2c6d49');
  for (let n = 0; n < 34; n++) { const x = hash(n, 1) * N | 0, y = hash(n, 2) * 46 | 0, l = 2 + hash(n, 3) * 3 | 0; for (let j = 0; j < l; j++) so(x - (j > 1), y + j, '#6fa58a'); }
  const agua = 51; for (let y = agua; y < N; y++) for (let x = 0; x < N; x++) { const b = agua + Math.round(1.2 * Math.sin(x * .33)); if (y < b) continue; const f = Math.sin(x * .28 + y * 1.9 + Math.sin(y * 1.3) * 2); so(x, y, y === b ? '#8fdcff' : f > .72 ? '#8fdcff' : f > -.1 ? '#3aa0e0' : '#1a6aa0'); }
  const cx = 32, cy = 29, rx = 19 * k, ry = 19.5 * k, t = 8 * k, dentro = (x, y) => { const u = x - cx + .5, w = y - cy + .5, e = (a, b) => (Math.abs(u) / a) ** 2.5 + (Math.abs(w) / b) ** 2.5; if (Math.abs(u) > rx + 1) return false; const barra = u > -1 && u < rx - .5 && w > 0 && w < t * .86; if (barra || (u > rx - .5 - t && u < rx - .5 && w > 0 && w < ry * .72)) return true; if (e(rx, ry) > 1 || e(rx - t, ry - t) < 1) return false; return !(u > 1 && w > -ry * .42 && w <= 0); };
  const letra = new Set(); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (dentro(x, y)) letra.add(y * N + x);
  for (let x = 0; x < N; x++) { let b = -1; for (let y = 0; y < 52; y++) if (letra.has(y * N + x)) b = y; const g = x >> 1; if (b > cy + ry * .55 && hash(g, 7) < .5) { const l = 1 + hash(g, 8) * 4 * k | 0; for (let j = 1; j <= l; j++) letra.add((b + j) * N + x); if (hash(g, 9) < .5) for (let j = 0; j < 2; j++) letra.add((b + l + 3 + j) * N + x); } }
  for (const c of letra) for (const [i, j] of [[1, 1], [2, 2], [2, 1], [1, 2]]) if (!letra.has(c + j * N + i)) so(c % N + i, (c / N | 0) + j, '#0a1e15'); for (const c of letra) so(c % N, c / N | 0, '#fff3dc');
  if (moldura) for (let i = 0; i < N; i++) for (let j = 0; j < 5; j++) for (const [x, y] of [[i, j], [i, N - 1 - j], [j, i], [N - 1 - j, i]]) if (Math.min(x, y, N - 1 - x, N - 1 - y) === j) { if (j < 2) so(x, y, '#0d2318'); else if (j < 4) so(x, y, '#f3edda'); else so(x, y, '#123524'); }
  return p;
}
const parte = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length); b.write(t, 4); d.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + d.length)), 8 + d.length); return b; };
function grava(nome, p, L) { const cru = Buffer.alloc((L * 3 + 1) * L); for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const c = p[(y * N / L | 0) * N + (x * N / L | 0)]; for (let i = 0; i < 3; i++) cru[y * (L * 3 + 1) + 1 + x * 3 + i] = c[i]; } const h = Buffer.alloc(13); h.writeUInt32BE(L); h.writeUInt32BE(L, 4); h[8] = 8; h[9] = 2; writeFileSync(new URL('../docs/app/' + nome, import.meta.url), Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), parte('IHDR', h), parte('IDAT', deflateSync(cru, { level: 9 })), parte('IEND', Buffer.alloc(0))])); }
mkdirSync(new URL('../docs/app/', import.meta.url), { recursive: true });
const a = desenha(1, true), m = desenha(.78, false); grava('icone-64.png', a, 64); grava('icone-192.png', a, 192); grava('icone-512.png', a, 512); grava('recorte-512.png', m, 512); grava('apple-192.png', desenha(.9, false), 192);
