// Bonus: desastres que o jogador solta quando quer, um por ano. Desfazem a cidade sem plano nenhum.
// Ninguem perde a casa neles. Custam apoio, e o balanco conta quantos foram.
import { L, H, TUDO, id, hash, aplica, avalia, mora, CORREGO, sobElevado, montes } from './terreno.js';
import { apronta } from './trens.js';
export const APOIO = -6, PRAGA = 2; // anos que rato e barata ficam
const xy = c => [c % L, c / L | 0], longe = (a, b) => Math.hypot(a % L - b % L, (a / L | 0) - (b / L | 0));
const noRaio = (c, r) => { const [x, y] = xy(c), l = []; for (let j = Math.max(0, y - r); j <= Math.min(H - 1, y + r); j++) for (let i = Math.max(0, x - r); i <= Math.min(L - 1, x + r); i++) if (Math.hypot(i - x, j - y) <= r) l.push(id(i, j)); return l; };
const centro = p => id(p.x + (p.w >> 1), p.y + (p.h >> 1));
const parados = (v, c, r) => v.predios.filter((p, n) => v.vivo[n] && !mora(v, n) && ['vazio', 'galpao', 'garagem'].includes(p.tipo) && longe(centro(p), c) <= r).sort((a, b) => longe(centro(a), c) - longe(centro(b), c));
export const caminho = c => Array.from({ length: L }, (_, x) => Math.max(0, Math.min(H - 1, Math.round((c / L | 0) + 6 * Math.sin(x * .09 + c) - 6 * Math.sin((c % L) * .09 + c)))));
export const RAIO = 12;
// cada um devolve { onde: celulas mexidas ou alvos, texto }
export const BONUS = [
  { id: 'alien', nome: 'Invasão alienígena', faz: (v, c) => {
    const l = parados(v, c, 99).slice(0, 6), onde = l.map(centro);
    for (const p of l) { const k = id(p.x, p.y); aplica(v, 'derrubar', k); for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) v.entulho[id(p.x + i, p.y + j)] = 0; }
    return { onde, texto: l.length ? `Prédios vazios levados: ${l.length}. Nenhum entulho. Ninguém acreditou em você.` : 'Olharam a cidade e foram embora.' }; } },
  { id: 'furacao', nome: 'Furacão', faz: (v, c) => {
    const y = caminho(c), onde = []; let a = 0, g = 0;
    for (let x = 0; x < L; x++) for (let k = -3; k <= 3; k++) { const j = y[x] + k; if (j < 0 || j >= H) continue; const q = id(x, j), p = v.dono[q]; if (v.arv[q] > 1 && hash(q, v.ano, 61) < .7) { v.arv[q] = 0; if (p < 0) v.entulho[q]++; a++; onde.push(q); } if (p >= 0 && v.predios[p].tipo === 'galpao' && !mora(v, p) && Math.abs(k) < 2) { aplica(v, 'derrubar', q); g++; onde.push(q); } }
    return { onde, texto: `Árvores derrubadas: ${a}. Galpões no chão: ${g}. As famílias estavam no abrigo.` }; } },
  { id: 'terremoto', nome: 'Terremoto', faz: (v, c) => {
    const onde = noRaio(c, RAIO); let r = 0, p = 0;
    for (const b of parados(v, c, RAIO)) if (hash(b.n, v.ano, 62) < .6) { aplica(v, 'derrubar', id(b.x, b.y)); p++; }
    for (const q of onde) { if (sobElevado(v, q)) { aplica(v, 'derrubar', q); p++; continue; } if (v.dono[q] >= 0) continue; if (avalia(v, 'abrir', q).ok && hash(q, v.ano, 63) < .5) { aplica(v, 'abrir', q); r++; } else if (!v.via[q] && hash(q, v.ano, 64) < .2 && avalia(v, 'quebrar', q).ok) aplica(v, 'quebrar', q); else if (v.via[q] && hash(q, v.ano, 65) < .12) v.entulho[q]++; }
    return { onde, texto: `Construções vazias no chão: ${p}. Rachaduras no cano: ${r}. Ninguém se feriu, mas falta varrer.` }; } },
  { id: 'granizo', nome: 'Chuva de granizo', faz: (v, c) => {
    const onde = noRaio(c, RAIO + 4); let a = 0;
    for (const q of onde) { if (v.arv[q] && v.dono[q] < 0) { if (v.arv[q] < 4) { v.arv[q] = 0; a++; } else v.arv[q] = Math.max(1, v.arv[q] - 3); } if (v.via[q] && v.dono[q] < 0 && hash(q, v.ano, 66) < .06) v.entulho[q]++; }
    return { onde, texto: `Mudas mortas: ${a}. As árvores grandes perderam folha e os bueiros entupiram.` }; } },
  { id: 'rato', nome: 'Infestação de ratos', faz: (v, c) => {
    const m = []; for (let q = 0; q < TUDO; q++) if (v.entulho[q]) m.push(q); m.sort((a, b) => longe(a, c) - longe(b, c));
    const ninho = m.length ? m[0] : c, r = Math.min(20, 9 + montes(v) / 12 | 0); v.pragas.push({ tipo: 'rato', c: ninho, r, ate: v.ano + PRAGA });
    return { onde: noRaio(ninho, r), ninho, texto: m.length ? 'Saíram do entulho. O aluguel em volta cai por 2 anos, e ninguém agradece.' : 'Vieram do lixo. O aluguel em volta cai por 2 anos, e ninguém agradece.' }; } },
  { id: 'barata', nome: 'Ataque de baratas', faz: (v, c) => {
    const onde = CORREGO.filter(q => v.chao[q] !== 'rio'); v.pragas.push({ tipo: 'barata', c, r: 0, ate: v.ano + PRAGA, cano: onde });
    return { onde, texto: onde.length ? `Saíram dos bueiros de ${Math.round(onde.length / CORREGO.length * 100)}% do córrego. Rio aberto não tem barata.` : 'Procuraram um cano e não acharam. O rio está aberto.' }; } },
  { id: 'faisca', nome: 'Pane nos trilhos', faz: apronta },
];
// quanto o aluguel cai na porta de uma casa por causa de rato e barata
export function nojo(v, x, y) { let b = 0; for (const p of v.pragas) { if (p.ate <= v.ano) continue; if (p.tipo === 'rato') { if (Math.hypot(p.c % L - x, (p.c / L | 0) - y) < p.r) b = Math.max(b, 16); } else for (const q of p.cano) if (Math.abs(q % L - x) + Math.abs((q / L | 0) - y) < 5) { b = Math.max(b, 10); break; } } return b; }
export function solta(v, qual, c) {
  const b = BONUS.find(q => q.id === qual); if (!b || v.bonusAno === v.ano) return { ok: false, custo: 0, celulas: [c], texto: 'Um bônus por ano. A cidade precisa respirar.' };
  const r = b.faz(v, c); v.bonusAno = v.ano; v.bonus++; v.apoio = Math.max(0, v.apoio + APOIO); return { ok: true, custo: 0, celulas: r.onde.length ? r.onde : [c], ...r };
}
