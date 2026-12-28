// Bicho nao se compra: cada um volta quando o mapa da conta dele, e vai embora se deixar de dar.
import { L, id, regiao, CORREGOS, montes } from './terreno.js';
import { JARDINS, REPRESA, RIO0, RIO1, REGIOES } from './mapa.js';
const novo = c => { const r = regiao(c); return r !== JARDINS && r !== REPRESA; };
export const BICHOS = [
  { nome: 'Vira-lata', artigo: 'O', quer: 'famílias em moradia protegida', meta: 25, conta: v => { let q = 0; const l = []; for (const [n, p] of Object.entries(v.g.prot)) { q += p.tem; const b = v.predios[n]; if (p.tem) l.push(id(b.x, Math.min(L - 1, b.y + b.h))); } return [q, l]; } },
  { nome: 'Sapo', artigo: 'O', quer: 'jardins de 3 anos perto de um córrego aberto', meta: 60, conta: v => { const l = []; for (const p of CORREGOS) for (const c of p) if (v.chao[c] === 'rio') for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const x = c % L + i, y = (c / L | 0) + j, k = id(x, y); if (x >= 0 && x < L && y >= 0 && y < L && v.chao[k] === 'jardim' && v.idade[k] >= 3) l.push(k); } const u = [...new Set(l)]; return [u.length, u]; } },
  { nome: 'Garça', artigo: 'A', quer: 'células abertas num mesmo córrego', meta: 30, conta: v => CORREGOS.map(p => p.filter(c => v.chao[c] === 'rio')).map(l => [l.length, l]).sort((a, b) => b[0] - a[0])[0] },
  { nome: 'Sabiá', artigo: 'O', quer: 'árvores crescidas fora dos bairros que já tinham', meta: 100, conta: v => { const l = []; for (let c = 0; c < L * L; c++) if (v.arv[c] > 8 && novo(c)) l.push(c); return [l.length, l]; } },
  { nome: 'Maritaca', artigo: 'A', quer: 'regiões com 30 árvores crescidas, sem contar as que já tinham', meta: 3, conta: v => { const q = REGIOES.map(() => 0), l = []; for (let c = 0; c < L * L; c++) if (v.arv[c] > 8 && novo(c)) { q[regiao(c)]++; l.push(c); } return [q.filter(n => n >= 30).length, l]; } },
  { nome: 'Capivara', artigo: 'A', quer: 'jardins na beira do rio grande', meta: 40, conta: v => { const l = []; for (let y = 0; y < 76; y++) for (let x = RIO0 - 6; x <= RIO1 + 6; x++) if (v.chao[id(x, y)] === 'jardim') l.push(id(x, y)); return [l.length, l]; } },
  { nome: 'Lontra', artigo: 'A', un: '%', quer: 'de um córrego aberto, com menos de 20 caçambas na rua', meta: 70, conta: v => { const [q, l] = CORREGOS.map(p => { const a = p.filter(c => v.chao[c] === 'rio'); return [Math.round(a.length / p.length * 100), a]; }).sort((a, b) => b[0] - a[0])[0]; return [montes(v) < 20 ? q : Math.min(q, 69), l]; } },
];
export const vePorPerto = v => BICHOS.map(b => { const [tem, onde] = b.conta(v); return { ...b, conta: undefined, tem, onde, veio: tem >= b.meta }; });
