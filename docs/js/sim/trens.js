// O trem e o metro que a cidade ja tinha. Ninguem revisa ha anos. Quanto mais tempo sem revisao, pior a falha:
// primeiro para, depois pega fogo, depois sai do trilho. Ninguem se fere: atrasa a viagem e custa apoio.
import { L, hash, regiao, CENTRO } from './mapa.js';
import { TREM, METRO, METRO1 } from './sp.js';
export const REVISAO = 5, PARADA = 2, RISCO = .12, TETO = .85;
export const TIPOS = {
  pane: { atraso: 3, apoio: -2, conserto: 6 },
  fogo: { atraso: 6, apoio: -3, conserto: 14 },
  descarrila: { atraso: 10, apoio: -5, conserto: 22 },
};
// a Linha 9 segue o Pinheiros; a Linha 3 anda por baixo no Centro e sai para o sol a caminho de Itaquera; a Linha 1 e toda tunel
const sol = METRO.findLastIndex(c => regiao(c) === CENTRO) + 1, cada = (n, k, o = 2) => Array.from({ length: Math.ceil((n - o) / k) }, (_, i) => o + i * k), quebras = (n, est) => cada(n - 8, 5, 6).filter(q => est.every(e => Math.abs(e - q) > 2));
const linha = (id, nome, via, k, tunel, bocas) => { const estacoes = cada(via.length, k); return { id, nome, via, tunel, estacoes, quebra: quebras(via.length, estacoes), bocas }; };
export const LINHAS = [linha('trem', 'Trem', TREM, 9, []), linha('metro', 'Metrô', METRO.slice(sol), 8, [...METRO.slice(0, sol), ...METRO1], [...cada(sol, 4).map(i => METRO[i]), ...cada(METRO1.length, 5).map(i => METRO1[i])])];
export const novos = () => [{ uso: 5, falha: null }, { uso: 2.5, falha: null }];
export const risco = t => Math.min(TETO, t.uso * RISCO), tipoDe = uso => uso <= 4 ? 'pane' : uso <= 7 ? 'fogo' : 'descarrila';
export const atraso = v => v.trens.reduce((s, t) => s + (t.falha ? TIPOS[t.falha.tipo].atraso : 0), 0);
function falha(v, i, tipo, onde) { v.trens[i].falha = { tipo, onde }; v.falhas++; v.apoio = Math.max(0, v.apoio + TIPOS[tipo].apoio); return { i, tipo, onde: LINHAS[i].via[onde] }; }
// a virada do mes: linha parada nao gasta, linha sem revisao arrisca. uso e em anos
export function roda(v, sorte) {
  const r = []; v.trens.forEach((t, i) => { if (t.falha) { v.apoio = Math.max(0, v.apoio - PARADA / 8); return; } const p = risco(t) / 12; t.uso += 1 / 12; if (sorte() < p) r.push(quebra(v, i, tipoDe(t.uso), sorte())); }); return r;
}
export const quebra = (v, i, tipo, onde) => { const q = LINHAS[i].quebra; return falha(v, i, tipo, q[onde * q.length | 0]); };
export const custoRevisao = t => t.falha ? TIPOS[t.falha.tipo].conserto : REVISAO;
export function revisa(v, i) {
  const t = v.trens[i], custo = custoRevisao(t); if (!t.falha && t.uso < .5) return { ok: false, custo: 0, celulas: [], texto: 'A revisão está em dia.' };
  const era = t.falha; t.falha = null; t.uso = 0; return { ok: true, custo, celulas: [], texto: era ? 'A linha voltou. Ninguém agradeceu, mas todo mundo embarcou.' : 'Trilho trocado, fio trocado, freio testado.' };
}
