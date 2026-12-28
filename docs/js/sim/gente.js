// Quem mora no vale, quanto paga e quem precisa sair.
// O aluguel sobe quando o lugar melhora. Quem recebe o segundo aviso vai embora, a nao ser que haja moradia protegida.
import { V, transito } from './viagem.js';
import { L, novoVale, hash, aplica } from './terreno.js';
export const REGRA = { jardim: 4, rio: 5, teto: 75, alaga: 22, sobe: 14, desce: 9, folga: 50, volta: 6, longe: 10, luz: 8, trilho: 8 };

export function novaCidade() {
  const v = novoVale();
  v.g = { fam: [], aluguel: [], renda: [], aviso: [], sairam: [], prot: {}, fora: 0 };
  v.predios.forEach((p, n) => {
    const h = v.alt[p.y * L + p.x];
    v.g.fam[n] = p.tipo === 'casa' ? 1 : p.tipo === 'predio' ? p.andares : 0;
    v.g.aluguel[n] = 100; v.g.renda[n] = Math.round(106 + REGRA.folga * hash(n, 41) + h * 2.2); v.g.aviso[n] = 0; v.g.sairam[n] = 0;
  });
  return v;
}
const total0 = novaCidade().g.fam.reduce((a, b) => a + b, 0);
export const FAMILIAS = total0;
export const vagas = v => Object.values(v.g.prot).reduce((s, p) => s + p.cap - p.tem, 0);
const meio = p => [p.x + p.w / 2, p.y + p.h / 2];

// quanto o lugar melhorou, visto da porta de cada casa
function perto(v) {
  const bons = []; for (let c = 0; c < L * L; c++) if (v.dono[c] < 0 && (v.chao[c] === 'rio' || (v.chao[c] === 'jardim' && v.idade[c] > 0))) bons.push([c % L + .5, (c / L | 0) + .5, v.chao[c] === 'rio' ? REGRA.rio : REGRA.jardim]);
  const prot = Object.keys(v.g.prot).map(n => meio(v.predios[n]));
  return v.predios.map((p, n) => {
    if (!v.g.fam[n] || v.g.prot[n]) return null; const [x, y] = meio(p); let b = 0, s = 0;
    for (const [a, c, q] of bons) { const d = Math.hypot(a - x, c - y); if (d < 4.5) b += q * (1 - d / 5.5); }
    for (const [a, c] of prot) s = Math.max(s, 1 - Math.hypot(a - x, c - y) / 9);
    if (Math.abs(y - 16.5) < 3.6 && !v.elev[Math.min(3, x >> 3)]) b += REGRA.luz; // sem viaduto na janela
    if (v.trilho.some(t => t.falta <= 0 && Math.abs(t.y + .5 - y) < 4)) b += REGRA.trilho;
    return { b: Math.min(REGRA.teto, b), s };
  });
}
// para onde o aluguel vai no proximo ano
export function previsao(v, alagou) {
  return perto(v).map((q, n) => { if (!q) return null; const alvo = 100 + q.b * (1 - .55 * Math.max(0, q.s)) - (alagou?.[n] ? REGRA.alaga : 0), a = v.g.aluguel[n]; return a + Math.max(-REGRA.desce, Math.min(REGRA.sobe, alvo - a)); });
}
function reforma(v, n) { const p = v.predios[n]; v.g.prot[n] = { cap: p.tipo === 'vazio' ? p.andares : 4, tem: 0 }; }

// vira o ano. Devolve o que aconteceu, para a tela contar
export function viraAno(v, alagou) {
  const g = v.g, prev = previsao(v, alagou), r = { sairam: [], abrigadas: 0, voltaram: 0, avisos: 0 };
  const abriga = (x, y, q) => { let ok = 0; const l = Object.entries(g.prot).filter(([, p]) => p.tem < p.cap).map(([n, p]) => [Math.hypot(meio(v.predios[n])[0] - x, meio(v.predios[n])[1] - y), p]).sort((a, b) => a[0] - b[0]); for (const [d, p] of l) while (d <= REGRA.longe && p.tem < p.cap && ok < q) { p.tem++; ok++; } return ok; };
  v.predios.forEach((p, n) => {
    if (prev[n] == null) return; g.aluguel[n] = prev[n]; const quer = g.fam[n] - g.sairam[n];
    if (!quer || prev[n] <= g.renda[n]) { g.aviso[n] = 0; return; }
    if (!g.aviso[n]) { g.aviso[n] = 1; r.avisos++; return; }
    const q = p.tipo === 'casa' ? 1 : Math.min(quer, Math.ceil(g.fam[n] / 3)), ok = abriga(...meio(p), q);
    g.sairam[n] += q; g.fora += q - ok; r.abrigadas += ok; if (q > ok) r.sairam.push([n, q - ok]);
  });
  for (const p of Object.values(g.prot)) while (g.fora > 0 && p.tem < p.cap && r.voltaram < REGRA.volta) { p.tem++; g.fora--; r.voltaram++; }
  r.foi = r.sairam.reduce((s, x) => s + x[1], 0);
  return r;
}
// vizinho expulso ou preso no transito nao apoia obra; cada trecho de Elevado derrubado poupa manutencao
export const verbaDoAno = (r, v, dia) => Math.max(12, 24 + v.elev.filter(e => !e).length - Math.ceil((r?.foi || 0) / 2) - Math.max(0, Math.floor((dia - V.limite) / 5)));
export const TOLERA = 10;
export const desfecho = (casas, v, dia) => casas ? null : v.g.fora > TOLERA ? 'condominio' : dia > V.limite ? 'travada' : dia >= HOJE ? 'mesmo' : 'garoa';
export const HOJE = transito(novaCidade()).dia; // a garoa pede viagem mais curta que a do comeco
export function obra(v, verbo, c) { const n = v.dono[c], a = aplica(v, verbo, c); if (a.ok && verbo === 'reformar') reforma(v, n); return a; }
