// O que cai em cima da cidade sem o prefeito pedir. Cada crise mexe no mapa e devolve { onde, texto }.
// Ninguem morre no jogo: a conta vem em entulho, dinheiro, medo e apoio.
import { L, H, TUDO, DENTRO, dentro, id, hash, aplica, avalia, mora, CORREGO, sobElevado, montes } from './terreno.js';
import { LINHAS, quebra, tipoDe } from './trens.js';
const xy = c => [c % L, c / L | 0], longe = (a, b) => Math.hypot(a % L - b % L, (a / L | 0) - (b / L | 0));
export const noRaio = (c, r) => { const [x, y] = xy(c), l = []; for (let j = Math.max(0, y - r); j <= Math.min(H - 1, y + r); j++) for (let i = Math.max(0, x - r); i <= Math.min(L - 1, x + r); i++) if (Math.hypot(i - x, j - y) <= r && dentro(id(i, j))) l.push(id(i, j)); return l; };
const centro = p => id(p.x + (p.w >> 1), p.y + (p.h >> 1));
const parados = (v, c, r) => v.predios.filter((p, n) => v.vivo[n] && !mora(v, n) && ['vazio', 'galpao', 'garagem'].includes(p.tipo) && longe(centro(p), c) <= r).sort((a, b) => longe(centro(a), c) - longe(centro(b), c));
export const caminho = c => Array.from({ length: L }, (_, x) => Math.max(0, Math.min(H - 1, Math.round((c / L | 0) + 6 * Math.sin(x * .09 + c) - 6 * Math.sin((c % L) * .09 + c)))));
export const RAIO = 9;
// peso: a chance relativa por mes; so: em que meses (0 = janeiro)
export const CRISES = [
  { id: 'rato', nome: 'Infestação de ratos', peso: 14, faz: (v, c) => {
    const m = DENTRO.filter(q => v.entulho[q]).sort((a, b) => longe(a, c) - longe(b, c)), ninho = m.length ? m[0] : c, r = Math.min(9, 4 + montes(v) / 60 | 0); v.pragas.push({ tipo: 'rato', c: ninho, r, mes: v.mes });
    return { onde: noRaio(ninho, r), ninho, texto: 'Saíram do entulho. Dedetize o ninho antes que ele cresça.' }; } },
  { id: 'barata', nome: 'Ataque de baratas', peso: 14, faz: (v, c) => {
    const l = CORREGO.filter(q => v.chao[q] !== 'rio').sort((a, b) => longe(a, c) - longe(b, c)).slice(0, 14); if (!l.length) return { onde: [], texto: 'Procuraram um cano e não acharam. O rio está aberto.' };
    v.pragas.push({ tipo: 'barata', c: l[0], r: 0, mes: v.mes, cano: l }); return { onde: l, texto: 'Saíram do cano do córrego. Dedetize um bueiro da linha.' }; } },
  { id: 'granizo', nome: 'Chuva de granizo', peso: 9, so: [0, 1, 2, 8, 9, 10, 11], faz: (v, c) => {
    const onde = noRaio(c, RAIO + 4); let a = 0;
    for (const q of onde) { if (v.arv[q] && v.dono[q] < 0) { if (v.arv[q] < 4) { v.arv[q] = 0; a++; } else v.arv[q] = Math.max(1, v.arv[q] - 3); } if (v.via[q] && v.dono[q] < 0 && hash(q, v.mes, 66) < .12) v.entulho[q]++; if (hash(q, v.mes, 67) < .4) v.luz[q] = 0; }
    return { onde, multa: 6, texto: `Mudas mortas: ${a}. Os bueiros entupiram e as lâmpadas quebraram.` }; } },
  { id: 'furacao', nome: 'Ciclone', peso: 5, so: [4, 5, 6, 7, 8], faz: (v, c) => {
    const y = caminho(c), onde = []; let a = 0, g = 0;
    for (let x = 0; x < L; x++) for (let k = -2; k <= 2; k++) { const j = y[x] + k; if (j < 0 || j >= H || !dentro(id(x, j))) continue; const q = id(x, j), p = v.dono[q]; if (v.arv[q] > 1 && hash(q, v.mes, 61) < .6) { v.arv[q] = 0; if (p < 0) v.entulho[q]++; a++; onde.push(q); } if (p >= 0 && v.vivo[p] && v.predios[p].tipo === 'galpao' && !mora(v, p) && !k) { aplica(v, 'derrubar', q); g++; onde.push(q); } v.luz[q] = 0; }
    return { onde, multa: 12, texto: `Árvores derrubadas: ${a}. Galpões no chão: ${g}. O caminho ficou no escuro.` }; } },
  { id: 'terremoto', nome: 'Terremoto', peso: 2, faz: (v, c) => {
    const onde = noRaio(c, RAIO); let r = 0, p = 0;
    for (const b of parados(v, c, RAIO)) if (hash(b.n, v.mes, 62) < .5) { aplica(v, 'derrubar', id(b.x, b.y)); p++; }
    for (const q of onde) { if (sobElevado(v, q)) { aplica(v, 'derrubar', q); p++; continue; } if (v.dono[q] >= 0) continue; if (avalia(v, 'abrir', q).ok && hash(q, v.mes, 63) < .3) { aplica(v, 'abrir', q); r++; } else if (v.via[q] && hash(q, v.mes, 65) < .3) v.entulho[q]++; }
    return { onde, multa: 25, texto: `Construções vazias no chão: ${p}. Rachaduras no cano: ${r}. Sobrou entulho por toda parte.` }; } },
  { id: 'alien', nome: 'Invasão alienígena', peso: 1.5, faz: (v, c) => {
    const l = parados(v, c, 99).slice(0, 4), onde = l.map(centro); for (const p of l) { aplica(v, 'derrubar', id(p.x, p.y)); for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) v.entulho[id(p.x + i, p.y + j)] = 0; }
    return { onde, apoio: -4, texto: `Prédios vazios levados: ${l.length}. A Câmara abriu uma CPI contra você.` }; } },
  { id: 'faisca', nome: 'Pane nos trilhos', peso: 0, faz: (v, c, h) => { const i = v.trens.findIndex(t => !t.falha); if (i < 0) return { onde: [], texto: 'As linhas já estão paradas.' }; const f = quebra(v, i, tipoDe(v.trens[i].uso), h); return { onde: [f.onde], linha: i, tipo: f.tipo, texto: '' }; } },
];
// quanto o aluguel cai na porta de uma casa por causa de rato e barata
export function nojo(v, x, y) { let b = 0; for (const p of v.pragas) { if (p.tipo === 'rato') { if (Math.hypot(p.c % L - x, (p.c / L | 0) - y) < p.r) b = Math.max(b, 16); } else for (const q of p.cano) if (Math.abs(q % L - x) + Math.abs((q / L | 0) - y) < 4) { b = Math.max(b, 10); break; } } return b; }
// praga sem cuidado cresce, uma vez por mes
export function alastra(v) { for (const p of v.pragas) if (p.tipo === 'rato') p.r = Math.min(14, p.r + (v.entulho[p.c] ? .5 : .25)); }
