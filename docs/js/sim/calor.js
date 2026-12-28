// Calor do chao numa tarde de verao. Superficie, menos sombra, espalhado pela vizinhanca. Graus de jogo.
import { L, H, TUDO, REGIOES, ENCOSTA, regiao } from './mapa.js';
import { sobElevado, mora } from './terreno.js';
const CHAO = { rua: 43, avenida: 45, patio: 47, lote: 43, aterro: 47, jardim: 33, rio: 29, canal: 36, lago: 27, piscina: 45 }, TELHADO = { casa: 44, predio: 39, mansao: 36, escritorio: 40, galpao: 48, garagem: 46, vazio: 43, tapume: 43, torre: 41, deposito: 49 };
export const FRIO = 20, CRESCE = 8;                    // quanto refresca uma arvore grande, e em quantos anos ela chega la
export const sombra = a => a ? Math.min(1, ((a - 1) / CRESCE) ** 1.2) : 0; // v.arv guarda idade + 1
function borra(a, r) {
  const n = TUDO, b = new Float32Array(n), d = new Float32Array(n);
  for (const [de, em, p, q, C, F] of [[a, b, 1, L, L, H], [b, d, L, 1, H, L]]) for (let l = 0; l < F; l++) { let s = 0, m = 0; const o = l * q; for (let i = 0; i < Math.min(C, r); i++) { s += de[o + i * p]; m++; } for (let i = 0; i < C; i++) { if (i + r < C) { s += de[o + (i + r) * p]; m++; } if (i - r - 1 >= 0) { s -= de[o + (i - r - 1) * p]; m--; } em[o + i * p] = s / m; } }
  return d;
}
export function calor(v) {
  const n = TUDO, t = new Float32Array(n);
  for (let c = 0; c < n; c++) { const d = v.dono[c]; t[c] = (d >= 0 ? TELHADO[v.predios[d].tipo] + (regiao(c) === ENCOSTA ? 3 : 0) : CHAO[v.chao[c]] + (sobElevado(v, c) ? 3 : 0)) - FRIO * sombra(v.arv[c]); }
  const p = borra(t, 2), g = borra(t, 6), r = new Float32Array(n); for (let c = 0; c < n; c++) r[c] = .3 * t[c] + .4 * p[c] + .3 * g[c];
  const soma = REGIOES.map(() => 0), q = REGIOES.map(() => 0);
  v.predios.forEach((p, i) => { if (!v.vivo[i] || !mora(v, i)) return; const c = p.y * L + p.x, z = regiao(c); soma[z] += r[c] * p.andares; q[z] += p.andares; });
  const media = soma.map((s, i) => q[i] ? s / q[i] : 0), pior = media.indexOf(Math.max(...media));
  return { t: r, media, pior, max: media[pior] };
}
