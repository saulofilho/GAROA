// A epidemia de crack. Aqui ninguem e praga: quem esta na calcada esta doente e sem casa, e por isso fica fora de v.pragas.
// O que faz crescer esta no mapa (predio abandonado, rua escura, familia expulsa). Mandar a policia espalha; cuidar resolve, e demora.
// Os numeros sao de jogo, nao estatistica.
import { L, DENTRO, REGIOES, MEIO, regiao, hash } from './terreno.js';
import { causas } from './crime.js';
export const OPERACAO = 4, CUIDAR = 12, MENSAL_CUIDAR = 1, TETO = 300, MAIS = 4, FIM = 12, CHEIA = 120; // precos, conta do mes, gente por calcada, focos ao mesmo tempo, quando acaba, e com quanta gente na calcada a garoa nao volta
const longe = (a, b) => Math.hypot(MEIO[a][0] - MEIO[b][0], MEIO[a][1] - MEIO[b][1]);
export const gente = v => v.focos.reduce((s, f) => s + f.n, 0);
export const temCasa = (v, z) => Object.keys(v.g.prot).some(n => regiao(v.predios[n].y * L + v.predios[n].x) === z);
// a calcada escolhida: rua ao lado de um predio fechado, de preferencia no escuro
function calcada(v, z, h) {
  const l = v.predios.filter((p, n) => v.vivo[n] && !v.refo[n] && (p.tipo === 'vazio' || p.tipo === 'tapume') && regiao(p.y * L + p.x) === z), ruas = DENTRO.filter(c => regiao(c) === z && v.via[c] === 1 && v.dono[c] < 0 && v.chao[c] !== 'jardim' && v.chao[c] !== 'canal' && v.chao[c] !== 'rio'); if (!ruas.length) return MEIO[z].map(Math.floor).reduce((x, y) => y * L + x);
  const p = l[h * l.length | 0]; if (!p) return ruas[h * ruas.length | 0]; return ruas.reduce((a, c) => { const d = Math.hypot(c % L - p.x, (c / L | 0) - p.y) + (v.luz[c] ? 2 : 0); return d < a[1] ? [c, d] : a; }, [ruas[0], 1e9])[0];
}
function poe(v, z, n, h) { const f = v.focos.find(q => q.z === z); if (f) { f.n = Math.min(TETO, f.n + n); return f; } const novo = { z, c: calcada(v, z, h), n: Math.round(n), mes: v.mes, cuida: false }; v.focos.push(novo); return novo; }
export function comeca(v, h, k) { const q = causas(v).map((c, z) => [z, 1 + 3 * c.vazios + 5 * c.escuro + .4 * c.fora]); let x = h * q.reduce((s, [, p]) => s + p, 0); const z = (q.find(([, p]) => (x -= p) < 0) || q[0])[0]; return poe(v, z, 60, k); }
// quanto a calcada muda num mes, para a tela e para a conta
export function ritmo(v, f, q = causas(v)[f.z]) { return Math.round(4 + 7 * q.escuro + 7 * Math.min(1, q.vazios / 4) + 4 * Math.min(1, q.fora / 10) - (f.cuida ? (temCasa(v, f.z) ? 42 : 27) : 0)); }
export function mesDaRua(v, sorte) {
  const r = [], q = v.focos.length ? causas(v) : null;
  for (const f of v.focos) { f.n = Math.max(0, Math.min(TETO, f.n + ritmo(v, f, q[f.z]))); v.crime.podre[f.z] = Math.min(100, v.crime.podre[f.z] + .8 * f.n / 100); } // quem vende paga a delegacia
  for (const f of v.focos.filter(f => f.cuida && f.n < FIM)) { v.focos.splice(v.focos.indexOf(f), 1); v.apoio = Math.min(100, v.apoio + 5); v.paz = v.mes; r.push({ c: f.c, texto: `Em ${REGIOES[f.z]}, a calçada esvaziou sem ninguém apanhar. Quem morava nela agora tem chave.` }); }
  if (!v.focos.length && v.mes >= 5 && v.mes - (v.paz ?? -99) > 18 && sorte() < .12) { const f = comeca(v, sorte(), sorte()); r.push({ c: f.c, novo: true, texto: `Epidemia de crack em ${REGIOES[f.z]}. Há gente doente dormindo na calçada.` }); }
  return r;
}
export function rua(v, qual, z) {
  const f = v.focos.find(q => q.z === z), nao = texto => ({ ok: false, custo: 0, celulas: [], texto }); if (!f) return nao('');
  if (qual === 'cuidar') { if (f.cuida) return nao('A equipe já está lá.'); f.cuida = true; v.apoio = Math.max(0, v.apoio - 2); return { ok: true, custo: CUIDAR, celulas: [f.c], texto: 'A equipe de saúde chegou, com van, comida e quarto. O jornal chamou de gasto.' }; }
  // a operacao: rende imagem na TV, e a calcada so muda de endereco
  const perto = REGIOES.map((_, k) => k).filter(k => k !== z && (v.focos.length < MAIS || v.focos.some(q => q.z === k))).sort((a, b) => longe(a, z) - longe(b, z))[0];
  f.cuida = false; const vai = Math.round(f.n * .6); f.n = Math.round(f.n * .55); poe(v, perto, vai, hash(v.mes, z, 88)); const q = v.operacoes = (v.operacoes || 0) + 1; v.apoio = Math.max(0, Math.min(100, v.apoio + (q === 1 ? 4 : q === 2 ? 1 : -3))); for (const k of [z, perto]) v.crime.indice[k] = Math.min(96, v.crime.indice[k] + 7); // a TV cansa
  return { ok: true, custo: OPERACAO, celulas: [f.c], texto: `${q < 3 ? 'A operação saiu na TV.' : 'Outra operação, e a TV nem veio.'} Metade da calçada foi a pé para ${REGIOES[perto]}.` };
}
