// O trem e o metro que a cidade ja tinha. Ninguem revisa ha anos. Quanto mais tempo sem revisao, pior a falha:
// primeiro para, depois pega fogo, depois sai do trilho. Ninguem se fere: atrasa a viagem e custa apoio.
import { L, id, hash } from './mapa.js';
export const REVISAO = 5, PARADA = 2, RISCO = .12, TETO = .85;
export const TIPOS = {
  pane: { atraso: 3, apoio: -2, conserto: 6 },
  fogo: { atraso: 6, apoio: -3, conserto: 14 },
  descarrila: { atraso: 10, apoio: -5, conserto: 22 },
};
const col = (x, a, b) => Array.from({ length: b - a + 1 }, (_, k) => id(x, a + k)), lin = (y, a, b) => Array.from({ length: b - a + 1 }, (_, k) => id(a + k, y));
// o trem vai pela marginal; o metro sai dos Jardins no tunel, passa no Centro e so ve o sol depois do Elevado
export const LINHAS = [
  { id: 'trem', nome: 'Trem', via: col(77, 0, 75), tunel: [], hor: 0, estacoes: [6, 24, 40, 57, 71], quebra: [12, 18, 31, 35, 63, 66] },
  { id: 'metro', nome: 'Metrô', via: lin(48, 62, 126), tunel: [...lin(16, 6, 57), ...col(57, 17, 48), ...lin(48, 58, 61)], hor: 1, estacoes: [5, 26, 42, 60], quebra: [33, 35, 50, 52, 54], bocas: [id(14, 16), id(40, 16), id(48, 16), id(57, 32), id(57, 44)] },
];
export const novos = () => [{ uso: 4, falha: null }, { uso: 2, falha: null }];
export const risco = t => Math.min(TETO, t.uso * RISCO), tipoDe = uso => uso <= 4 ? 'pane' : uso <= 7 ? 'fogo' : 'descarrila';
export const atraso = v => v.trens.reduce((s, t) => s + (t.falha ? TIPOS[t.falha.tipo].atraso : 0), 0);
function falha(v, i, tipo, onde) { v.trens[i].falha = { tipo, onde }; v.falhas++; v.apoio = Math.max(0, v.apoio + TIPOS[tipo].apoio); return { i, tipo }; }
// a virada do ano: linha parada nao gasta, linha sem revisao arrisca
export function roda(v) {
  const r = []; v.trens.forEach((t, i) => { if (t.falha) { v.apoio = Math.max(0, v.apoio - PARADA); return; } const p = risco(t); t.uso++; if (hash(v.ano, i, 880) < p) { const q = LINHAS[i].quebra; r.push(falha(v, i, tipoDe(t.uso), q[hash(v.ano, i, 881) * q.length | 0])); } }); return r;
}
export const custoRevisao = t => t.falha ? TIPOS[t.falha.tipo].conserto : REVISAO;
export function revisa(v, i) {
  const t = v.trens[i], custo = custoRevisao(t); if (!t.falha && !t.uso) return { ok: false, custo: 0, celulas: [], texto: 'A revisão deste ano já foi feita.' };
  const era = t.falha; t.falha = null; t.uso = 0; return { ok: true, custo, celulas: [], texto: era ? 'A linha voltou. Ninguém agradeceu, mas todo mundo embarcou.' : 'Trilho trocado, fio trocado, freio testado.' };
}
// o maquinista da agencia: provoca a falha na linha mais perto, uma de cada tipo por vez
export function apronta(v, c) {
  let m = 1e9, i = -1, onde = 0; LINHAS.forEach((l, k) => { if (!v.trens[k].falha) for (const q of l.quebra) { const a = l.via[q], d = Math.hypot(a % L - c % L, (a / L | 0) - (c / L | 0)); if (d < m) { m = d; i = k; onde = q; } } });
  if (i < 0) return { onde: [], texto: 'O trem e o metrô já estão parados. Até ele ficou sem serviço.' };
  const tipo = Object.keys(TIPOS)[v.bonus % 3]; falha(v, i, tipo, onde); return { onde: [LINHAS[i].via[onde]], linha: i, tipo, texto: `${LINHAS[i].nome} fora de serviço. Conserte na janela Trens.` };
}
