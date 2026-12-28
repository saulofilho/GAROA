// Dois partidos, doze regioes. O voto parte do apoio e pende em cada regiao conforme o que o morador viu da janela.
// Sem campanha, quem tem o apoio minimo empata em 50%: a regra antiga continua valendo por baixo.
import { L, REGIOES, regiao } from './terreno.js';
import { calor } from './calor.js';
export const PARTIDOS = [
  { id: 'chao', nome: 'Chão Livre', quem: 'Tia Enxurrada', lema: 'Menos laje, mais quintal.', regra: 'As regras de sempre. Recusar proposta custa 3 de apoio.', extra: 0, recusa: -3 },
  { id: 'concreto', nome: 'Concreto Já', quem: 'Doutor Betoneira', lema: 'Obra parada é obra prometida.', regra: 'Mais 25 obras por ano. Recusar proposta custa 9 de apoio, porque foi o partido que mandou.', extra: 25, recusa: -9 },
];
export const COMICIOS = 3, FALA = 8, CUSTO_COMICIO = 4, JURA = 4, CUMPRIU = 8, FALHOU = -12;
const arvores = v => v.arv.reduce((s, a) => s + (a ? 1 : 0), 0);
export const PROMESSAS = [
  { id: 'agua', texto: '10 casas alagadas a menos', fez: (h, b) => h.n <= Math.max(5, b.n - 10) },
  { id: 'viagem', texto: '5 minutos a menos de viagem por dia', fez: (h, b) => h.dia <= b.dia - 5 },
  { id: 'sombra', texto: '120 árvores a mais na rua', fez: (h, b, v) => arvores(v) >= b.arv + 120 },
];
export const base = (v, h) => ({ n: h.n, dia: h.dia, arv: arvores(v) });
const NZ = REGIOES.length, soma = f => REGIOES.map((_, z) => f(z)).reduce((a, b) => a + b, 0);
// retrato de cada regiao: gente, alagadas, calor. O do ano 0 fica guardado para comparar
export function retrato(v, al) {
  const r = REGIOES.map(() => ({ gente: 0, alaga: 0, fora: 0, grau: 0 })), c = calor(v).media;
  v.predios.forEach((p, n) => { const z = r[regiao(p.y * L + p.x)], g = v.g, q = !v.vivo[n] ? 0 : g.prot[n] ? g.prot[n].tem : g.fam[n] - g.sairam[n]; z.gente += q; if (!g.prot[n]) z.fora += g.sairam[n]; if (al?.[n]) z.alaga++; });
  r.forEach((q, z) => q.grau = c[z]); return r;
}
// a intencao de voto em cada regiao, de 3 a 97, e a soma pelo numero de familias
export function pesquisa(v, h, antes, minimo) {
  const r = retrato(v, h?.al), total = soma(z => r[z].gente) || 1;
  const pende = r.map((q, z) => (h ? 26 * (antes[z].alaga - q.alaga) / Math.max(6, antes[z].alaga) : 0) + 5 * (antes[z].grau - q.grau) - 60 * q.fora / Math.max(12, q.gente + q.fora));
  const media = soma(z => pende[z] * r[z].gente) / total;
  const comicio = z => { const n = v.comicios.filter(c => c === z).length; return FALA * (n > 0) + FALA * .5 * Math.max(0, n - 1); };
  const reg = pende.map((p, z) => Math.max(3, Math.min(97, 50 + (v.apoio - minimo) + Math.max(-28, Math.min(28, p - media)) + comicio(z) + (v.promessa?.ano === v.ano ? JURA : 0))));
  return { reg, gente: r.map(q => q.gente), total: soma(z => reg[z] * r[z].gente) / total };
}
export function campanha(v, verbo, c, aberta) {
  const nao = texto => ({ ok: false, custo: 0, celulas: [], texto });
  if (verbo === 'partido') { if (v.ano > 1 || !PARTIDOS[c]) return nao('Partido se escolhe no ano 1.'); v.partido = c; return { ok: true, custo: -PARTIDOS[c].extra, celulas: [], texto: PARTIDOS[c].lema }; }
  if (!aberta) return nao('A campanha só abre em ano de eleição.');
  if (verbo === 'comicio') { if (v.comicios.length >= COMICIOS) return nao('Acabou a voz. São 3 comícios por campanha.'); if (!(c >= 0 && c < NZ)) return nao(''); v.comicios.push(c); return { ok: true, custo: CUSTO_COMICIO, celulas: [], texto: 'Teve som, palanque e pastel.' }; }
  if (v.promessa || !PROMESSAS[c]) return nao('Uma promessa por mandato.');
  v.promessa = { i: c, ano: v.ano, base: v.ult }; return { ok: true, custo: 0, celulas: [], texto: 'Prometido. A cobrança vem na próxima eleição.' };
}
// cobra a promessa da campanha passada. Devolve true, false ou null
export function cobra(v, h) { const p = v.promessa; if (!p || p.ano === v.ano) return null; const ok = PROMESSAS[p.i].fez(h, p.base, v); v.promessa = null; v.apoio = Math.max(0, Math.min(100, v.apoio + (ok ? CUMPRIU : FALHOU))); return ok; }
