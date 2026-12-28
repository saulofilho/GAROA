// A chuva. Escoamento raso entre vizinhas (inercia local), solo que absorve e galeria com limite.
// Tudo em metros, segundos e metros cubicos. O volume tem que fechar.
import { L, CEL, AREA, FUNDO_RIO, CORREGO, NO_CORREGO, id, mora, montes } from './terreno.js';
export const DT = 1.5, DURACAO = 5400, CHUVA = 3000;      // 50 minutos de tempestade, 40 escoando
export const TOTAL_MM = 140, SOLO = .8, TAXA_SOLO = 0.11 / 3600;
const CANO_Q = 1.7, CANO_V = 18, BOCA = 0.16, MONTANTE = 3.5; // galeria e corrego que ja chega cheio
export const RASO = 0.05, ALAGA = 0.25;
const G = 9.81, TX = 8, FOZ = .001, SAIDA = 6.8; // rio abaixo tambem e cidade: a foz tem limite
export const pulso = t => t < CHUVA ? (Math.PI / 2) * Math.sin(Math.PI * t / CHUVA) : 0; // media 1

export function novaChuva(v) {
  const n = L * L, s = { v, t: 0, vazao: 1 - Math.min(.7, montes(v) / 60), // entulho na rua entope a galeria
     d: new Float64Array(n), z: new Float64Array(n), qx: new Float64Array(n), qy: new Float64Array(n), solo: new Float64Array(n), cano: new Float64Array(CORREGO.length), rug: new Float64Array(n), pico: new Float32Array(n), alagou: new Uint8Array(v.predios.length), conta: { chuva: 0, chegou: 0, solo: 0, cano: 0, sai: 0, rio: 0 } };
  for (let c = 0; c < n; c++) {
    const p = v.dono[c] >= 0 ? v.predios[v.dono[c]] : null;
    s.z[c] = v.alt[c] - (v.chao[c] === 'rio' ? FUNDO_RIO : 0);
    s.rug[c] = p ? (p.tipo === 'casa' || p.tipo === 'predio' ? .16 : .6) : { rio: .035, jardim: .07, lote: .05 }[v.chao[c]] || .03;
  }
  return s;
}
export function passo(s) {
  const { v, d, z, qx, qy, solo, cano, rug, pico, conta } = s, n = L * L, forca = pulso(s.t);
  const chuva = TOTAL_MM / 1000 / CHUVA * forca * DT;
  for (let c = 0; c < n; c++) {
    d[c] += chuva;
    if (v.chao[c] === 'jardim' && v.dono[c] < 0) { const e = Math.min(d[c], TAXA_SOLO * DT * TX, SOLO - solo[c]); d[c] -= e; solo[c] += e; conta.solo += e * AREA; }
  }
  conta.chuva += chuva * AREA * n;
  // galeria, da foz para a nascente
  const M = CORREGO.length, aberto = i => v.chao[CORREGO[i]] === 'rio';
  const poe = (i, q) => { if (aberto(i)) { d[CORREGO[i]] += q / AREA; return q; } const e = Math.min(q, CANO_V - cano[i]); cano[i] += e; return e; };
  for (let i = M - 1; i >= 0; i--) {
    if (aberto(i)) continue;
    const q = Math.min(cano[i], CANO_Q * s.vazao * DT * Math.min(1, cano[i] / CANO_V * 1.6));
    if (i === M - 1) { cano[i] -= q; conta.cano += q; } else cano[i] -= poe(i + 1, q);
    const c = CORREGO[i], livre = v.dono[c] < 0; // boca de lobo
    if (livre) { const e = Math.min(d[c] * AREA, BOCA * s.vazao * DT, CANO_V - cano[i]); cano[i] += e; d[c] -= e / AREA; }
    if (i > 0 && aberto(i - 1)) { const a = CORREGO[i - 1], e = Math.min(d[a] * AREA, CANO_Q * DT, CANO_V - cano[i]); cano[i] += e; d[a] -= e / AREA; }
  }
  const chega = MONTANTE * forca * .64 * DT, coube = poe(0, chega);
  d[CORREGO[0]] += (chega - coube) / AREA; conta.chegou += chega;
  // superficie
  const fluxo = (q, a, b) => {
    const na = z[a] + d[a], nb = z[b] + d[b], h = Math.max(na, nb) - Math.max(z[a], z[b]);
    if (h < 1e-4) return 0;
    const r = Math.max(rug[a], rug[b]);
    return (q - G * h * DT * (nb - na) / CEL) / (1 + G * DT * r * r * Math.abs(q) / (h * h * Math.cbrt(h)));
  };
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) { const c = id(x, y); if (x < L - 1) qx[c] = fluxo(qx[c], c, c + 1); if (y < L - 1) qy[c] = fluxo(qy[c], c, c + L); }
  // ninguem entrega mais agua do que tem
  const corta = s.corta || (s.corta = new Float64Array(n)), k = DT / CEL, fora = s.fora || (s.fora = new Float64Array(L));
  for (let y = 0; y < L; y++) { const c = id(L - 1, y); fora[y] = d[c] > .002 ? d[c] * Math.cbrt(d[c] * d[c]) * Math.sqrt(FOZ) / rug[c] : 0; if (v.chao[c] === 'rio') fora[y] = Math.min(fora[y], SAIDA / CEL); }
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const c = id(x, y); let o = Math.max(0, qx[c]) + Math.max(0, qy[c]); if (x) o += Math.max(0, -qx[c - 1]); if (y) o += Math.max(0, -qy[c - L]); if (x === L - 1) o += fora[y];
    corta[c] = o * k > d[c] ? Math.max(0, d[c]) / (o * k + 1e-300) : 1;
  }
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const c = id(x, y);
    if (x < L - 1) { qx[c] *= corta[qx[c] > 0 ? c : c + 1]; }
    if (y < L - 1) { qy[c] *= corta[qy[c] > 0 ? c : c + L]; }
  }
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    const c = id(x, y); let e = -qx[c] - qy[c]; if (x) e += qx[c - 1]; if (y) e += qy[c - L];
    if (x === L - 1) { const q = fora[y] * corta[c]; e -= q; conta.sai += q * k * AREA; if (v.chao[c] === 'rio') conta.rio += q * k * AREA; }
    d[c] = Math.max(0, d[c] + e * k);
    const alto = v.chao[c] === 'rio' ? d[c] - FUNDO_RIO : d[c]; if (alto > pico[c]) pico[c] = alto;
    const p = v.dono[c]; if (p >= 0 && d[c] > ALAGA && mora(v, p)) s.alagou[p] = 1;
  }
  s.t += DT;
}
export const guardada = s => { let q = 0; for (const x of s.d) q += x * AREA; for (const x of s.cano) q += x; return q; };
export const casasAlagadas = s => s.alagou.reduce((a, b) => a + b, 0);
export function chove(v) { const s = novaChuva(v); while (s.t < DURACAO) passo(s); return s; }
