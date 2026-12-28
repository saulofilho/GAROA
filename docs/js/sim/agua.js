// A chuva. Escoamento raso entre vizinhas (inercia local), solo que absorve e galeria com limite.
// Tudo em metros, segundos e metros cubicos. O volume tem que fechar.
import { L, H, TUDO, DENTRO, dentro, CEL, AREA, FUNDO, CORREGO, CORREGOS, PROX, DESAGUA, mora, montes } from './terreno.js';
import { SAIDA, ENTRADA } from './mapa.js';
export const DT = 1.5, DURACAO = 5400, CHUVA = 3000;      // 50 minutos de tempestade, 40 escoando
export const A = { mm: 110, saida: 6, montante: 14, cano: .4, boca: .03 };
const SOLO = .8, COVA = .12, TAXA_SOLO = 0.11 / 3600, CANO_V = 18;
export const RASO = 0.05, ALAGA = 0.25;
const G = 9.81, TX = 8, FOZ = .001; // rio abaixo tambem e cidade: a foz tem limite
const LIGA_X = Uint8Array.from({ length: TUDO }, (_, c) => c % L < L - 1 && dentro(c) && dentro(c + 1) ? 1 : 0), LIGA_Y = Uint8Array.from({ length: TUDO }, (_, c) => c + L < TUDO && dentro(c) && dentro(c + L) ? 1 : 0); // a agua nao cruza a divisa, so sai pelo Tiete
export const pulso = t => t < CHUVA ? (Math.PI / 2) * Math.sin(Math.PI * t / CHUVA) : 0; // media 1
const M = CORREGO.length, NASCE = CORREGOS.map((p, i) => CORREGOS.slice(0, i).reduce((s, q) => s + q.length, 0));
const LARGO = new Float64Array(M); CORREGOS.forEach((p, r) => p.forEach((_, i) => { LARGO[NASCE[r] + i] = .8 + 1.1 * i / p.length; })); // o cano engrossa rio abaixo
const ANTES = new Int16Array(M).fill(-1); PROX.forEach((q, i) => { if (q >= 0) ANTES[q] = i; });

export const entope = v => Math.min(.7, montes(v) / 260); // entulho na rua entope a galeria
export function novaChuva(v, mm = A.mm) {
  const n = TUDO, s = { v, mm, t: 0, vazao: 1 - entope(v),
    d: new Float64Array(n), z: new Float64Array(n), qx: new Float64Array(n), qy: new Float64Array(n), kx: new Float64Array(n), ky: new Float64Array(n), n: 0, solo: new Float64Array(n), cabe: new Float64Array(n), sobe: new Float64Array(n), cano: new Float64Array(M), rug: new Float64Array(n), corta: new Float64Array(n), casa: new Int16Array(n).fill(-1), pico: new Float32Array(n), alagou: new Uint8Array(v.predios.length), conta: { tinha: 0, chuva: 0, chegou: 0, solo: 0, cano: 0, sai: 0, rio: 0 } };
  atualiza(s, DENTRO, true); return s;
}
// uma obra no meio da chuva muda o chao debaixo da agua
export function atualiza(s, celulas, zero) {
  const { v } = s;
  for (const c of celulas) {
    if (!dentro(c)) continue; const p = v.dono[c] >= 0 ? v.predios[v.dono[c]] : null, ch = v.chao[c], f = FUNDO[ch] || 0;
    s.z[c] = v.alt[c] - f; s.sobe[c] = f; if (zero) { s.d[c] = ch === 'lago' ? 1.9 : ch === 'canal' ? .5 : 0; s.conta.tinha += s.d[c] * AREA; }
    s.cabe[c] = p ? 0 : ch === 'jardim' ? SOLO : !f && v.arv[c] ? COVA * Math.min(1, v.arv[c] / 8) : 0;
    s.rug[c] = p ? (p.casa ? .16 : .6) : { rio: .035, canal: .03, lago: .03, jardim: .07, lote: .05 }[ch] || .03;
    s.casa[c] = p && mora(v, v.dono[c]) ? v.dono[c] : -1;
  }
}
const FOZ_DE = {}; { let q = 0; CORREGOS.forEach((p, k) => { q += p.length; FOZ_DE[q - 1] = DESAGUA[k]; }); }
const canoPoe = (s, i, q) => { const c = CORREGO[i]; if (s.v.chao[c] === 'rio') { s.d[c] += q / AREA; return q; } const e = Math.min(q, CANO_V - s.cano[i]); s.cano[i] += e; return e; };
export function passo(s) {
  const { v, d, z, qx, qy, solo, cabe, sobe, cano, rug, corta, casa, pico, conta } = s, n = DENTRO.length, forca = pulso(s.t), chao = v.chao;
  const chuva = s.mm / 1000 / CHUVA * forca * DT, bebe = TAXA_SOLO * DT * TX; let absorve = 0;
  for (const c of DENTRO) { d[c] += chuva; if (cabe[c]) { const e = Math.min(d[c], bebe, cabe[c] - solo[c]); d[c] -= e; solo[c] += e; absorve += e; } }
  conta.solo += absorve * AREA; conta.chuva += chuva * AREA * n;
  // galeria, da foz para a nascente
  for (let i = M - 1; i >= 0; i--) {
    const c = CORREGO[i]; if (chao[c] === 'rio') continue;
    const Q = A.cano * LARGO[i], q = Math.min(cano[i], Q * s.vazao * DT * Math.min(1, cano[i] / CANO_V * 1.6));
    if (PROX[i] < 0) { const r = FOZ_DE[i]; if (r != null) { cano[i] -= q; d[r] += q / AREA; conta.cano += q; } } else cano[i] -= canoPoe(s, PROX[i], q);
    if (v.dono[c] < 0) { const e = Math.min(d[c] * AREA, A.boca * s.vazao * DT, CANO_V - cano[i]); cano[i] += e; d[c] -= e / AREA; } // boca de lobo
    const k = ANTES[i]; if (k >= 0 && chao[CORREGO[k]] === 'rio') { const a = CORREGO[k], e = Math.min(d[a] * AREA, Q * DT, CANO_V - cano[i]); cano[i] += e; d[a] -= e / AREA; }
  }
  const chega = A.montante * forca * .64 * DT, lago = ENTRADA; d[lago] += chega / AREA; conta.chegou += chega;
  // superficie
  const g = G * DT / CEL, gr = G * DT, { kx, ky } = s, vez = s.n++ & 3; // o atrito se atualiza a cada quatro passos
  for (let u = 0; u < n; u++) {
    const a = DENTRO[u], za = z[a], na = za + d[a];
    if (LIGA_X[a]) { const b = a + 1, zb = z[b], nb = zb + d[b], h = (na > nb ? na : nb) - (za > zb ? za : zb); if (h < 1e-4) qx[a] = kx[a] = 0; else { const q = qx[a]; if (vez === (a & 3) || !kx[a]) { const r = rug[a] > rug[b] ? rug[a] : rug[b]; kx[a] = gr * r * r / (h * h * Math.cbrt(h)); } qx[a] = (q - g * h * (nb - na)) / (1 + Math.abs(q) * kx[a]); } }
    if (LIGA_Y[a]) { const b = a + L, zb = z[b], nb = zb + d[b], h = (na > nb ? na : nb) - (za > zb ? za : zb); if (h < 1e-4) qy[a] = ky[a] = 0; else { const q = qy[a]; if (vez === (a & 3) || !ky[a]) { const r = rug[a] > rug[b] ? rug[a] : rug[b]; ky[a] = gr * r * r / (h * h * Math.cbrt(h)); } qy[a] = (q - g * h * (nb - na)) / (1 + Math.abs(q) * ky[a]); } }
  }
  // a saida: o Tiete, na divisa com Osasco
  const fora = s.fora || (s.fora = new Float64Array(TUDO)), k = DT / CEL;
  for (const c of SAIDA) fora[c] = d[c] > .002 ? Math.min(d[c] * Math.cbrt(d[c] * d[c]) * Math.sqrt(FOZ) / rug[c], A.saida / CEL) : 0;
  // ninguem entrega mais agua do que tem
  for (let u = 0; u < n; u++) {
    const c = DENTRO[u]; let o = (qx[c] > 0 ? qx[c] : 0) + (qy[c] > 0 ? qy[c] : 0) + fora[c]; if (qx[c - 1] < 0) o -= qx[c - 1]; if (qy[c - L] < 0) o -= qy[c - L];
    corta[c] = o * k > d[c] ? Math.max(0, d[c]) / (o * k + 1e-300) : 1;
  }
  for (let u = 0; u < n; u++) { const c = DENTRO[u]; if (LIGA_X[c]) qx[c] *= corta[qx[c] > 0 ? c : c + 1]; if (LIGA_Y[c]) qy[c] *= corta[qy[c] > 0 ? c : c + L]; }
  for (let u = 0; u < n; u++) {
    const c = DENTRO[u]; let e = qx[c - 1] + qy[c - L] - qx[c] - qy[c]; if (fora[c]) { const q = fora[c] * corta[c]; e -= q; conta.sai += q * k * AREA; conta.rio += q * k * AREA; }
    const h = d[c] + e * k; d[c] = h > 0 ? h : 0; const alto = d[c] - sobe[c]; if (alto > pico[c]) pico[c] = alto;
    if (casa[c] >= 0 && d[c] > ALAGA) s.alagou[casa[c]] = 1;
  }
  s.t += DT;
}
export const guardada = s => { let q = 0; for (const x of s.d) q += x * AREA; for (const x of s.cano) q += x; return q; };
export const casasAlagadas = s => s.alagou.reduce((a, b) => a + b, 0);
export function chove(v, mm) { const s = novaChuva(v, mm); while (s.t < DURACAO) passo(s); return s; }
