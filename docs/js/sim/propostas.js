// Quem bate na porta: obra e apoio agora, problema depois. Cada proposta mexe no mapa de verdade.
import { L, H, TUDO, id, hash, regiao, CORREGO, FUNDO, sobElevado } from './terreno.js';
import { GALPOES, VARZEA, ELEVADO, JARDINS, REPRESA } from './mapa.js';
const todas = Array.from({ length: TUDO }, (_, c) => c);
const chaoLivre = (v, c) => v.dono[c] < 0 && !v.via[c] && !FUNDO[v.chao[c]];
const dentro = (x, y, w, h) => { const r = []; for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) r.push(id(i, j)); return r; };
// o terreno livre de w x h com a maior nota
function terreno(v, w, h, nota) {
  let m = -1e9, r = null;
  for (let y = 0; y <= H - h; y++) for (let x = 0; x <= L - w; x++) { const n = nota(id(x, y), x, y); if (n <= m || n === -Infinity) continue; const l = dentro(x, y, w, h); if (l.every(c => chaoLivre(v, c))) { m = n; r = l; } }
  return r;
}
const verdeEm = (v, x, y, d) => { let q = 0; for (let j = Math.max(0, y - d); j <= Math.min(H - 1, y + d); j++) for (let i = Math.max(0, x - d); i <= Math.min(L - 1, x + d); i++) if (v.chao[id(i, j)] === 'jardim' || v.chao[id(i, j)] === 'rio') q++; return q; };
const pertoCano = c => { let m = 99; for (const k of CORREGO) m = Math.min(m, Math.abs(k % L - c % L) + Math.abs((k / L | 0) - (c / L | 0))); return m; };
const CANO = Uint8Array.from(todas, c => Math.min(99, pertoCano(c)));
function ergue(v, tipo, l, w, h, andares) {
  const n = v.predios.length; v.predios.push({ n, tipo, x: l[0] % L, y: l[0] / L | 0, w, h, andares, casa: false }); v.vivo.push(true); v.refo.push(false);
  for (const k of ['fam', 'aviso', 'sairam']) v.g[k][n] = 0; v.g.aluguel[n] = 100; v.g.renda[n] = 999; v.g.base[n] = 0;
  for (const c of l) { v.dono[c] = n; v.chao[c] = 'lote'; v.arv[c] = 0; v.entulho[c] = 0; }
}
export const PROPOSTAS = [
  { id: 'pista', quem: 'Construtora', titulo: 'Mais uma pista na marginal', obras: 60, texto: 'Pista nova dos dois lados do rio. O trânsito melhora até a inauguração.', depois: 'A pista atraiu mais carros.',
    acha: v => { const l = todas.filter(c => (c % L === 75 || c % L === 83) && c < 76 * L && chaoLivre(v, c)); return l.length > 20 ? l : null; },
    faz: (v, l) => { for (const c of l) { v.chao[c] = 'avenida'; v.via[c] = 2; v.arv[c] = 0; } v.extra.sn += 500; v.extra.ol += 300; } },
  { id: 'piscinao', quem: 'Secretaria de Obras', titulo: 'Um piscinão', obras: 10, texto: 'Um buraco de concreto que segura a chuva. Funciona. Ocupa o quarteirão e não resolve a causa.', depois: 'O piscinão ficou pronto. Tem mosquito.',
    acha: v => terreno(v, 4, 3, (c, x, y) => [ELEVADO, VARZEA].includes(regiao(c)) && CANO[c] < 6 ? 20 - CANO[c] + hash(c, 3) : -Infinity) || terreno(v, 3, 3, c => CANO[c] < 6 && regiao(c) !== JARDINS ? 20 - CANO[c] + hash(c, 3) : -Infinity),
    faz: (v, l) => { for (const c of l) { v.chao[c] = 'piscina'; v.arv[c] = 0; v.entulho[c] = 0; } } },
  { id: 'torre', quem: 'Incorporadora', titulo: 'Reserva do Parque, 4 suítes', obras: 55, texto: 'Uma torre ao lado do verde que você plantou. O anúncio já agradece.', depois: 'A torre encheu, e o aluguel em volta subiu.',
    acha: v => terreno(v, 3, 3, (c, x, y) => [JARDINS, REPRESA].includes(regiao(c)) ? -Infinity : verdeEm(v, x + 1, y + 1, 5) + hash(c, 4)), faz: (v, l) => ergue(v, 'torre', l, 3, 3, 24) },
  { id: 'vaga', quem: 'Associação comercial', titulo: 'Vagas no lugar do canteiro', obras: 35, texto: 'Vinte células de jardim viram estacionamento. Cliente não anda a pé.', depois: 'O estacionamento está vazio às terças.',
    acha: v => { const l = todas.filter(c => v.chao[c] === 'jardim' && ![JARDINS, REPRESA].includes(regiao(c))).sort((a, b) => v.idade[b] - v.idade[a] || hash(a, 5) - hash(b, 5)).slice(0, 20); return l.length === 20 ? l : null; },
    faz: (v, l) => { for (const c of l) if (v.chao[c] === 'jardim') { v.chao[c] = v.via[c] ? 'rua' : 'patio'; v.arv[c] = 0; } } },
  { id: 'galpao', quem: 'Empresa de entregas', titulo: 'Centro de distribuição', obras: 45, texto: 'Três galpões e entrega em uma hora. As vans passam pela sua rua.', depois: 'As vans chegaram antes do asfalto secar.',
    acha: v => { const w = { ...v, dono: v.dono.slice() }, r = []; for (let i = 0; i < 3; i++) { const l = terreno(w, 3, 3, c => [GALPOES, VARZEA].includes(regiao(c)) ? hash(c, 6) : -Infinity); if (!l) break; r.push(...l); for (const c of l) w.dono[c] = 0; } return r.length ? r : null; },
    faz: (v, l) => { for (let i = 0; i < l.length; i += 9) ergue(v, 'deposito', l.slice(i, i + 9), 3, 3, 1); v.extra.ol += 500; } },
  { id: 'poda', quem: 'Companhia de luz', titulo: 'Poda preventiva', obras: 30, texto: 'A copa encosta no fio. Enterrar o fio custa caro, a serra já está paga.', depois: 'Sobraram os troncos.',
    acha: v => { const l = todas.filter(c => v.arv[c] > 3 && v.via[c] && regiao(c) !== JARDINS); return l.length > 30 ? l : null; }, faz: (v, l) => { for (const c of l) if (v.arv[c]) v.arv[c] = Math.max(1, v.arv[c] - 6); } },
  { id: 'tampa', quem: 'Abaixo-assinado', titulo: 'Tampar o córrego', obras: 40, texto: 'O rio aberto cheira. O encanado também, mas ninguém vê.', depois: 'O córrego voltou para o cano.',
    acha: v => { const l = CORREGO.filter(c => v.chao[c] === 'rio'); return l.length >= 14 ? l.slice(-14) : null; }, faz: (v, l) => { for (const c of l) if (v.chao[c] === 'rio') v.chao[c] = v.via[c] === 2 ? 'avenida' : v.via[c] ? 'rua' : 'patio'; } },
  { id: 'vende', quem: 'Fundo imobiliário', titulo: 'Comprar os prédios vazios', obras: 50, texto: 'Três prédios parados por um bom preço. Eles continuam parados, mas com dono novo.', depois: 'Os prédios seguem vazios, agora com tapume.',
    acha: v => { const l = v.predios.filter((p, n) => p.tipo === 'vazio' && v.vivo[n] && !v.refo[n]).sort((a, b) => b.andares - a.andares).slice(0, 3); return l.length === 3 ? l.flatMap(p => dentro(p.x, p.y, p.w, p.h)) : null; },
    faz: (v, l) => { for (const c of l) { const p = v.predios[v.dono[c]]; if (p?.tipo === 'vazio' && !v.refo[p.n]) p.tipo = 'tapume'; } } },
];
export const ACEITA = 5, RECUSA = -3; // o que muda no apoio, na hora
// a cada dois anos alguem aparece. Fica guardada, para nao mudar enquanto o jogador trabalha
export function sorteia(v) {
  v.prop = null; if (v.ano % 2 || v.ano > 18) return;
  const l = PROPOSTAS.map((p, i) => [hash(v.ano, i, 500), i]).sort((a, b) => a[0] - b[0]);
  for (const [, i] of l) { if (v.viu.includes(i)) continue; const celulas = PROPOSTAS[i].acha(v); if (celulas) { v.prop = { i, celulas }; return; } }
}
export function responde(v, sim, recusa = RECUSA) {
  if (!v.prop) return { ok: false, custo: 0, celulas: [], texto: '' };
  const { i, celulas } = v.prop, p = PROPOSTAS[i]; v.viu.push(i); v.prop = null; v.apoio = Math.max(0, Math.min(100, v.apoio + (sim ? ACEITA : recusa)));
  if (sim) { p.faz(v, celulas); v.aceitas.push(i); }
  return { ok: true, custo: sim ? -p.obras : 0, celulas, texto: sim ? p.depois : 'Recusada. Alguém vai lembrar disso na eleição.' };
}
