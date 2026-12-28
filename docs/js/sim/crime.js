// Crime por regiao, de 0 a 100. Os numeros sao de jogo, nao estatistica: nenhum bairro nasce pior do que outro.
// O que sobe o indice esta no mapa e na mao do prefeito: rua escura, predio abandonado, familia expulsa, entulho e delegado comprado.
import { L, DENTRO, REGIOES, regiao, id, hash } from './terreno.js';
export const BASES = 8, CUSTO_BASE = 12, MENSAL_BASE = .6, LIMPA = 20, MORADOR = 10; // bases que cabem, preco, conta do mes, corregedoria, base comunitaria
const NZ = REGIOES.length, RUAS = REGIOES.map(() => []);
export function novoCrime(v) {
  RUAS.forEach(l => l.length = 0); for (const c of DENTRO) if (v.via[c] && v.chao[c] !== 'jardim') RUAS[regiao(c)].push(c);
  const k = { indice: REGIOES.map(() => 50), base: REGIOES.map(() => 0), comum: REGIOES.map(() => 0), podre: REGIOES.map((_, z) => 30 + Math.round(35 * hash(z, 5, 72))), roubos: REGIOES.map(() => 0), total: 0 }, q = causas(v); k.indice = q.map((c, z) => alvo(k, c, z) - 4 + 6 * hash(z, 3, 71)); return k;
}
const ruas = v => { if (!RUAS[0].length) for (const c of DENTRO) if (v.via[c] && v.chao[c] !== 'jardim') RUAS[regiao(c)].push(c); return RUAS; };
// as causas, para a tela explicar: { escuro, vazios, fora, entulho, policia }
export function causas(v) {
  const r = REGIOES.map((_, z) => { const l = ruas(v)[z]; let e = 0; for (const c of l) if (!v.luz[c]) e++; return { escuro: l.length ? e / l.length : 0, vazios: 0, fora: 0, gente: 0, entulho: 0 }; });
  v.predios.forEach((p, n) => { const z = r[regiao(p.y * L + p.x)]; if (v.vivo[n] && !v.refo[n] && (p.tipo === 'vazio' || p.tipo === 'tapume')) z.vazios++; const f = v.g.fam[n] || 0; z.gente += f; if (!v.g.prot[n]) z.fora += v.g.sairam[n]; });
  for (const c of DENTRO) if (v.entulho[c]) r[regiao(c)].entulho += v.entulho[c];
  return r;
}
// a base cobre a regiao, mas so o quanto a policia nao foi comprada; comprada demais, ela mesma cobra pedagio
export const forca = (k, z) => k.base[z] ? 34 * (1 - k.podre[z] / 65) : 0;
export const alvo = (k, q, z) => Math.max(4, Math.min(96, 14 + 34 * q.escuro + 12 * Math.min(1, q.vazios / 4) + 16 * Math.min(1, q.fora / Math.max(6, q.gente * .08)) + 10 * Math.min(1, q.entulho / 40) + .16 * k.podre[z] - forca(k, z) - (k.comum[z] ? 16 : 0)));
export const media = v => { const g = causas(v), t = g.reduce((s, q) => s + q.gente, 0) || 1; return v.crime.indice.reduce((s, x, z) => s + x * g[z].gente, 0) / t; };
// um mes de rua: o indice anda para o alvo, a corrupcao da policia cresce sozinha, e saem os assaltos de moto
export function mesDeCrime(v, sorte, ritmo = 1) {
  const k = v.crime, q = causas(v), r = [];
  for (let z = 0; z < NZ; z++) {
    k.podre[z] = Math.max(0, Math.min(100, k.podre[z] + (k.base[z] ? .9 : .3) * ritmo - (k.comum[z] ? 1.2 : 0))); k.indice[z] += (alvo(k, q[z], z) - k.indice[z]) * .16; k.roubos[z] = 0;
    const quer = Math.max(0, k.indice[z] - 28) / 24, n = Math.floor(quer) + (sorte() < quer % 1 ? 1 : 0), escuras = ruas(v)[z].filter(c => !v.luz[c] && v.dono[c] < 0), l = escuras.length ? escuras : ruas(v)[z];
    for (let i = 0; i < n && l.length; i++) { r.push({ z, c: l[sorte() * l.length | 0], arrego: sorte() * 100 < k.podre[z] * .8 }); k.roubos[z]++; k.total++; }
  }
  return r;
}
// ordens do prefeito: base, fecha, comum, limpa. Devolve { ok, custo, texto }
export function policia(v, qual, z) {
  const k = v.crime, nao = texto => ({ ok: false, custo: 0, celulas: [], texto }), sim = (custo, texto) => ({ ok: true, custo, celulas: [], texto }); if (!(z >= 0 && z < NZ)) return nao('');
  if (qual === 'base') { if (k.base[z]) return nao('Já tem base aqui.'); if (k.base.reduce((a, b) => a + b, 0) >= BASES) return nao(`Só há efetivo para ${BASES} bases.`); k.base[z] = 1; return sim(CUSTO_BASE, k.podre[z] > 55 ? 'Base aberta. Com essa delegacia, ela ajuda mais o ladrão.' : 'Base aberta. O assalto muda de rua.'); }
  if (qual === 'fecha') { if (!k.base[z]) return nao('Não há base aqui.'); k.base[z] = 0; return sim(0, 'Base fechada. O efetivo ficou livre.'); }
  if (qual === 'comum') { if (k.comum[z]) return nao('A praça já tem gente à noite.'); k.comum[z] = 1; return sim(MORADOR, 'Quadra aberta até meia-noite. Rua cheia protege.'); }
  if (qual === 'limpa') { if (k.podre[z] < 20) return nao('A corregedoria não achou o que cortar aqui.'); k.podre[z] = Math.max(5, k.podre[z] - 45); v.camara = Math.max(0, v.camara - 2); return sim(LIMPA, 'Delegado afastado. Dois vereadores perderam o motorista e mudaram de lado.'); }
  return nao('');
}
