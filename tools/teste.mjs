import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { avalia, envelhece, montes, mora, CORREGO, L, hash } from '../docs/js/sim/terreno.js';
import { chove, casasAlagadas, guardada } from '../docs/js/sim/agua.js';
import { transito, relogio, V } from '../docs/js/sim/viagem.js';
import { novaCidade, viraAno, obra, verbaDoAno, desfecho, FAMILIAS, TOLERA, REGRA } from '../docs/js/sim/gente.js';
// para experimentar outra calibragem: R='{"rio":4}' node tools/teste.mjs
Object.assign(REGRA, JSON.parse(process.env.R || '{}'));
const fecha = s => Math.abs(s.conta.chuva + s.conta.chegou - s.conta.solo - s.conta.cano - s.conta.sai - guardada(s)) / s.conta.chuva;
const ANOS = 16;
const livres = (v, f) => [...Array(L * L).keys()].filter(c => avalia(v, 'quebrar', c).ok && f(c));
const robos = {
  nada: () => [],
  'so a varzea vira jardim': v => livres(v, c => Math.abs((c / L | 0) - 16) < 5).sort((a, b) => v.alt[a] - v.alt[b]).map(c => ['quebrar', c]),
  'so o alto vira jardim': v => livres(v, c => v.chao[c] === 'patio' || v.chao[c] === 'rua' || v.chao[c] === 'lote').sort((a, b) => v.alt[b] - v.alt[a]).map(c => ['quebrar', c]),
  'asfalto ao acaso': v => livres(v, () => true).sort((a, b) => hash(a, 1) - hash(b, 1)).map(c => ['quebrar', c]),
  'so derrubar': v => v.predios.filter((p, i) => v.vivo[i] && !p.casa).map(p => ['derrubar', p.y * L + p.x]),
  'rio da foz para cima': v => rio(v, CORREGO.slice().reverse()),
  'rio da nascente para baixo': v => rio(v, CORREGO),
  'rio, depois jardim embaixo': v => [...robos['rio da foz para cima'](v), ...robos['so a varzea vira jardim'](v)],
  'metade rio, metade baixo': v => mistura(robos['rio da foz para cima'](v), robos['so a varzea vira jardim'](v)),
  'metade rio, metade alto': v => mistura(robos['rio da foz para cima'](v), robos['so o alto vira jardim'](v)),
};
const mistura = (a, b) => { const r = []; for (let i = 0; i < 80; i++) r.push(...a.slice(i, i + 1), ...b.slice(i * 4, i * 4 + 4)); return r; };
function rio(v, ordem) { const r = [], ja = new Set(); for (const c of ordem) { if (v.chao[c] === 'rio') continue; const p = v.dono[c]; if (p >= 0) { if (mora(v, p)) continue; if (!ja.has(p)) { ja.add(p); r.push(['derrubar', c]); } } r.push(['abrir', c]); } return r; }
const limpa = v => [...Array(L * L).keys()].filter(c => v.entulho[c]).sort((a, b) => v.entulho[b] - v.entulho[a]).map(c => ['levar', c]);
const casa = v => v.predios.filter((p, i) => v.vivo[i] && !v.refo[i] && p.tipo === 'vazio').sort((a, b) => b.x - a.x).map(p => ['reformar', p.y * L + p.x]);
const galpoes = v => v.predios.filter((p, i) => v.vivo[i] && !v.refo[i] && p.tipo === 'galpao' && !cobre(p)).map(p => ['reformar', p.y * L + p.x]);
const cobre = p => CORREGO.some(c => c % L >= p.x && c % L < p.x + p.w && (c / L | 0) >= p.y && (c / L | 0) < p.y + p.h);
Object.assign(robos, {
  'agua e so agua': v => [...limpa(v), ...robos['metade rio, metade baixo'](v)],
  'moradia antes': v => [...casa(v), ...galpoes(v), ...limpa(v), ...robos['metade rio, metade baixo'](v)],
  'agua, moradia no aviso': v => [...(v.g.aviso.some(Boolean) || v.g.fora ? [...casa(v), ...galpoes(v)] : []), ...limpa(v), ...robos['metade rio, metade baixo'](v)],
  'moradia, rio, jardim embaixo': v => [...casa(v), ...limpa(v), ...robos['rio, depois jardim embaixo'](v)],
  'moradia, jardim ao acaso e rio': v => [...casa(v), ...limpa(v), ...mistura(robos['rio da foz para cima'](v), robos['asfalto ao acaso'](v))],
});
const faixa = y => v => Array.from({ length: 8 }, (_, k) => ['faixa', y * L + k * 4]);
const trilho = y => v => v.trilho.length ? [] : [['trilho', y * L]];
const elevado = v => [3, 2, 1, 0].filter(k => v.elev[k]).map(k => ['derrubar', 16 * L + k * 8]);
const semRua = l => l.filter(([q, c]) => q !== 'quebrar' || !RUA[c]);
const RUA = novaCidade().via, agua = v => mistura(robos['rio da foz para cima'](v), semRua(robos['so a varzea vira jardim'](v)));
Object.assign(robos, {
  'elevado primeiro': v => [...elevado(v), ...casa(v), ...limpa(v), ...agua(v)],
  'agua e moradia, sem quebrar rua': v => [...casa(v), ...limpa(v), ...agua(v)],
  'faixa, moradia, agua': v => [...faixa(15)(v), ...casa(v), ...limpa(v), ...agua(v)],
  'faixa, elevado, moradia, agua': v => [...faixa(15)(v), ...elevado(v), ...limpa(v), ...casa(v), ...agua(v)],
  'trilho, moradia, agua, elevado': v => [...trilho(10)(v), ...casa(v), ...limpa(v), ...agua(v), ...elevado(v)],
});
function joga(nome) {
  const v = novaCidade(), linha = []; let pior = 0, caixa = 24, fim = null, ano = 1, dia = 0;
  for (; ano <= ANOS; ano++) {
    for (const [verbo, c] of robos[nome](v)) { const a = avalia(v, verbo, c); if (!a.ok) continue; if (a.custo > caixa) break; caixa -= a.custo; obra(v, verbo, c); }
    const s = chove(v); pior = Math.max(pior, fecha(s)); const n = casasAlagadas(s); dia = transito(v).dia; const r = viraAno(v, s.alagou);
    linha.push(n + '/' + v.g.fora + '/' + relogio(dia)); fim = desfecho(n, v, dia); if (fim === 'garoa' || (nome === 'nada' && ano === 3) || (nome === 'so derrubar' && ano === 6)) break;
    envelhece(v); caixa += verbaDoAno(r, v, dia);
  }
  return { nome, linha, pior, fim, ano, dia, fora: v.g.fora, entulho: montes(v), elev: v.elev.filter(Boolean).length };
}
if (!isMainThread) parentPort.postMessage(joga(workerData));
else {
// cada robo joga numa linha de execucao propria
const partidas = Promise.all(Object.keys(robos).map(n => new Promise((r, e) => new Worker(new URL(import.meta.url), { workerData: n }).on('message', r).on('error', e))));
let erros = 0; const ok = (b, t) => { console.log(b ? 'ok   ' : 'ERRO ', t); if (!b) erros++; };
const base = novaCidade();
const s0 = chove(base), n0 = casasAlagadas(s0), casas = base.predios.filter(p => p.casa).length;
console.log({ casas, alagadas: n0, picoMax: Math.max(...s0.pico).toFixed(2), conta: Object.fromEntries(Object.entries(s0.conta).map(([k, x]) => [k, Math.round(x)])), resta: Math.round(guardada(s0)) });
ok(fecha(s0) < 1e-9, 'o volume fecha na cidade original');
ok(casasAlagadas(chove(novaCidade())) === n0, 'a mesma cidade alaga igual');
if (process.argv[2] === 'mapa') for (let y = 0; y < L; y++) console.log([...Array(L)].map((_, x) => { const c = y * L + x, p = base.dono[c]; return (p < 0 ? { rua: '.', avenida: '=', lote: ' ', patio: ':' }[base.chao[c]] : { casa: 'c', predio: 'P', galpao: 'G', garagem: 'E', vazio: 'V' }[base.predios[p].tipo]) + (s0.pico[c] > .25 ? '#' : s0.pico[c] > .08 ? '-' : ' '); }).join(''));

console.log('casas alagadas / familias fora / tempo por dia, ano a ano. Total de familias:', FAMILIAS);
const res = {};
for (const q of await partidas) { const { nome, linha, pior } = q; res[nome] = q; console.log(nome.padEnd(31), (q.fim || '-').padEnd(11), linha.filter((_, i) => i % 3 === 0 || i === linha.length - 1).join(' '), ' ano', q.ano); if (pior > 1e-9) ok(false, 'volume em ' + nome); }
ok(erros === 0, 'o volume fecha em todas as partidas');
ok(CORREGO.every(c => { const p = base.dono[c]; return p < 0 || !base.predios[p].casa; }), 'nenhuma casa com gente em cima do corrego');
const ganha = n => res[n].fim === 'garoa';
ok(!ganha('nada'), 'nao fazer nada perde'); ok(!ganha('so derrubar') && +res['so derrubar'].linha.at(-1).split('/')[0] > n0, 'derrubar tudo piora a enchente');
ok(!ganha('elevado primeiro') && !ganha('agua e moradia, sem quebrar rua'), 'sem cuidar do transporte nao ha garoa');
ok(!ganha('agua e so agua') && res['agua e so agua'].fora > TOLERA, 'so cuidar da agua expulsa gente');
ok(Object.keys(res).filter(ganha).length >= 3, 'pelo menos tres estrategias ganham sem expulsar');
const tempo = f => { const v = novaCidade(); for (const [q, c] of f(v)) obra(v, q, c); for (const t of v.trilho) t.falta = 0; return transito(v).dia; };
const hoje = tempo(() => []), sem = tempo(elevado), certo = tempo(v => [...faixa(15)(v), ...elevado(v)]), trem = tempo(v => [...trilho(10)(v), ...elevado(v)]);
console.log('tempo por dia:', { hoje: relogio(hoje), 'sem Elevado': relogio(sem), 'faixa e depois sem Elevado': relogio(certo), 'trilho e depois sem Elevado': relogio(trem) });
ok(sem > V.limite && certo <= V.limite && trem < hoje, 'derrubar o Elevado so funciona com transporte antes');
process.exit(erros ? 1 : 0);
}
