// O trem e o metro em pedra: a via elevada, os vagoes e as tres falhas.
import { K, P, N, NH } from './pedra.js';
import { L, hash } from '../sim/mapa.js';
import { LINHAS } from '../sim/trens.js';
const LAR = [222, 118, 44], FUMO = [[74, 72, 74], [112, 110, 112], [158, 156, 156]], GENTE = [K.branco, K.amar, K.verm, K.azulC, K.verdeC, K.rosa, K.barro2];
const CAR = 12, VAO = 13, QTD = 4, TREM = VAO * QTD; // vagao de 12 x 5 pedras
const COR = [K.verm, K.azul], ease = x => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;
export function desenha(v, t, desde, poe, larga) {
  LINHAS.forEach((l, i) => {
    const meioC = k => { const c = l.via[Math.max(0, Math.min(l.via.length - 1, k))]; return [c % L * P + 2, (c / L | 0) * P + 2]; }, n = l.via.length * P, f = v.trens[i].falha, est = s => l.estacoes.some(e => Math.abs((s / P | 0) - e) < 2);
    // (s, w): ao longo da via e de lado, a partir do meio dela
    const lugar = (s, w) => { const q = (s - 2) / P, k = Math.floor(q), f = q - k, [x0, y0] = meioC(k), [x1, y1] = meioC(k + 1), a = meioC(k - 1), b = meioC(k + 2), dx = b[0] - a[0], dy = b[1] - a[1], m = Math.hypot(dx, dy) || 1, fora = s < 0 ? s : s > n ? s - n : 0; return [x0 + (x1 - x0) * f - dy / m * w + dx / m * fora, y0 + (y1 - y0) * f + dx / m * w + dy / m * fora]; }, pe = (s, w, q) => { const [x, y] = lugar(s, w); poe(Math.round(x), Math.round(y), q); };
    const vagao = (s, w, ang, k, queima = 0, solto = false) => {
      const c = Math.cos(ang), d = Math.sin(ang), R = 7;
      for (let b = -R; b <= R; b++) for (let a = -R; a <= R; a++) {
        const u = a * c + b * d, z = b * c - a * d; if (u < -6 || u >= 6 || Math.abs(z) > 2.4) continue; const S = Math.round(s) + a, W = Math.round(w) + b;
        if (!solto && (S < 0 || S >= n || est(S))) continue; const e = Math.floor(u + 6), m = Math.round(z);
        let q = e === 0 || e === 11 ? K.preto : Math.abs(m) === 2 ? COR[i] : m === 0 && e % 4 === 2 ? K.cinza : K.prata; if ((k === 0 && e === 10) || (k === QTD - 1 && e === 1)) q = Math.abs(m) < 2 ? K.azulC : K.preto;
        if (queima && hash(e, m, k) < queima) q = hash(e, m, 5) < .5 ? K.preto : FUMO[0]; pe(S, W, q);
      }
    };
    const composicao = s => { for (let k = 0; k < QTD; k++) vagao(s - k * VAO, 0, 0, k); };
    if (!f) { const volta = n + TREM, u = (t * 24 + i * 90) % (volta * 2), s = u < volta ? u : volta * 2 - u; composicao(s); return; }
    const s0 = f.onde * P + 26, T = desde[i] ? t - desde[i] : 99, chega = s0 - 150 * (1 - ease(T / 2.4)), meio = s0 - TREM / 2 + 6;
    const povo = (q, a, b) => { const c = GENTE[hash(q, 40 + i) * GENTE.length | 0]; pe(a, b, c); pe(a, b + 1, K.preto); };
    if (f.tipo === 'pane') {
      composicao(chega); if (Math.sin(t * 6) > 0) for (const w of [-2, 2]) { pe(chega + 6, w, K.amar); pe(chega - TREM + 7, w, K.amar); }
      if (T > 2) for (let q = 0; q < 30; q++) { const u = (t * (4 + hash(q, 3) * 2) + q * 3.4) % 92; povo(q, s0 + 9 + u, (q % 3 - 1) * 2 + (Math.sin(t * 7 + q) > 0 ? 0 : .4)); }
    } else if (f.tipo === 'fogo') {
      const q0 = Math.min(1, T / 5); for (let k = 0; k < QTD; k++) vagao(chega - k * VAO, 0, 0, k, k === 1 || k === 2 ? .3 + .5 * q0 : 0);
      const c = chega - VAO * 1.5, [X, Y] = lugar(c, 0), forca = Math.max(.25, q0);
      for (let q = 0; q < 620 * forca; q++) { const u = (t * (.22 + hash(q, 7) * .2) + hash(q, 8)) % 1, r = 3 + u * 26, a = X + u * 62 + (hash(q, 9) - .5) * r * 1.6 + Math.sin(t + q) * 1.5, b = Y - 3 - u * 58 + (hash(q, 10) - .5) * r; if (hash(q, 11) > u * .8) { const z = FUMO[Math.min(2, u * 2 + hash(q, 12) | 0)]; poe(a | 0, b | 0, z); poe((a | 0) + 1, b | 0, z); poe(a | 0, (b | 0) + 1, z); } }
      for (let q = 0; q < 460 * forca; q++) { const u = (t * (1.1 + hash(q, 1)) + hash(q, 2)) % 1, [a, b] = lugar(c + (hash(q, 3) - .5) * 27 * (1 - u * .5), (hash(q, 4) - .5) * 5), z = u < .25 ? K.branco : u < .5 ? K.amar : u < .78 ? LAR : K.verm, x = a + u * 9 | 0, y = b - u * 24 | 0; poe(x, y, z); if (u < .6) { poe(x + 1, y, z); poe(x, y - 1, z); } }
      if (T > 2) for (let q = 0; q < 26; q++) povo(q, s0 + 12 + hash(q, 5) * 22, (hash(q, 6) - .5) * 9);
      if (T > 3) for (const g of [-1, 1]) { const s = c + g * 9, w = 9 * g; for (let a = 0; a < 9; a++) for (let b = 0; b < 4; b++) pe(s + a - 4, w + b, a === 1 ? K.preto : a === 8 && Math.sin(t * 9) > 0 ? K.azulC : b === 0 ? K.branco : K.verm); for (let q = 0; q < 26; q++) { const u = (t * 1.6 + q / 26) % 1; pe(s - g * u * 5, w - g * u * 9 + (hash(q, 14) - .5) * u * 4, q % 3 ? K.azulC : K.branco); } }
    } else {
      const g = ease((T - .9) / 1.8), fim = [[0, 0, 0], [2, 3, .34], [5, 10, 1.02], [-4, 17, -.42]];
      for (let a = -20; a < 14; a++) for (const w of [-2, -1, 0, 1, 2]) if (hash(a, w, 6) < g * .55) pe(meio + a, w, hash(a, w, 7) < .5 ? K.preto : K.barroE);
      for (let q = 0; q < 70 * g; q++) pe(meio + (hash(q, 20) - .5) * 56, 3 + hash(q, 21) * 20, [K.cinza, K.preto, K.prata, K.barro][q % 4]);
      for (let k = QTD - 1; k >= 0; k--) { const [a, b, r] = fim[k]; vagao(chega - k * VAO + a * g, b * g, r * g, k, 0, g > 0); }
      if (T < 3.2 && T > .7) for (let q = 0; q < 90; q++) { const u = (t * 2.2 + hash(q, 22)) % 1, a = hash(q, 23) * 6.283; pe(chega - VAO * (1 + hash(q, 24) * 2) + Math.cos(a) * u * 16, Math.sin(a) * u * 12, u < .4 ? K.branco : u < .7 ? K.amar : LAR); }
      if (T > 3) { for (let q = 0; q < 24; q++) povo(q, meio - 30 + hash(q, 26) * 74, -6 - hash(q, 27) * 5); // a grua que nao da conta
        for (let a = 0; a < 9; a++) for (let b = 0; b < 6; b++) pe(meio + 30 + a, 14 + b, a < 2 || b === 0 ? K.preto : K.amar); const r = Math.sin(t * .7) * .3 + .4; for (let a = 0; a < 26; a++) pe(meio + 30 - a * Math.cos(r), 16 - a * Math.sin(r) * .7, a % 4 < 2 ? K.amar : K.preto); }
    }
    if (T < 9 && T % .8 < .5) { const [X, Y] = lugar(meio, 5); for (let d = -46; d <= 46; d++) for (const [a, b] of [[d, -46], [d, 46], [-46, d], [46, d]]) { poe(X + a | 0, Y + b | 0, K.amar); if (larga) poe((X + a | 0) + (Math.abs(a) === 46 ? 1 : 0), (Y + b | 0) + (Math.abs(b) === 46 ? 1 : 0), K.amar); } }
  });
}
