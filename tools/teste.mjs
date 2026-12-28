import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { novoVale, clona, aplica, avalia, envelhece, CORREGO, L, hash, NO_CORREGO } from '../docs/js/sim/terreno.js';
import { chove, casasAlagadas, guardada, VERBA } from '../docs/js/sim/agua.js';
const fecha = s => Math.abs(s.conta.chuva + s.conta.chegou - s.conta.solo - s.conta.cano - s.conta.sai - guardada(s)) / s.conta.chuva;
const ANOS = 14;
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
function rio(v, ordem) { const r = [], ja = new Set(); for (const c of ordem) { if (v.chao[c] === 'rio') continue; const p = v.dono[c]; if (p >= 0) { if (v.predios[p].casa) continue; if (!ja.has(p)) { ja.add(p); r.push(['derrubar', c]); } } r.push(['abrir', c]); } return r; }
function joga(nome) {
  const v = novoVale(), linha = []; let pior = 0, caixa = 0;
  for (let ano = 1; ano <= ANOS; ano++) {
    caixa += VERBA;
    for (const [verbo, c] of robos[nome](v)) { const a = avalia(v, verbo, c); if (!a.ok) continue; if (a.custo > caixa) break; caixa -= a.custo; aplica(v, verbo, c); }
    const s = chove(v); pior = Math.max(pior, fecha(s)); linha.push(casasAlagadas(s)); if (!linha.at(-1) || (nome === 'nada' && ano === 3) || (nome === 'so derrubar' && ano === 6)) break; envelhece(v);
  }
  return { nome, linha, pior };
}
if (!isMainThread) parentPort.postMessage(joga(workerData));
else {
// cada robo joga numa linha de execucao propria
const partidas = Promise.all(Object.keys(robos).map(n => new Promise((r, e) => new Worker(new URL(import.meta.url), { workerData: n }).on('message', r).on('error', e))));
let erros = 0; const ok = (b, t) => { console.log(b ? 'ok   ' : 'ERRO ', t); if (!b) erros++; };
const base = novoVale();
const s0 = chove(base), n0 = casasAlagadas(s0), casas = base.predios.filter(p => p.casa).length;
console.log({ casas, alagadas: n0, picoMax: Math.max(...s0.pico).toFixed(2), conta: Object.fromEntries(Object.entries(s0.conta).map(([k, x]) => [k, Math.round(x)])), resta: Math.round(guardada(s0)) });
ok(fecha(s0) < 1e-9, 'o volume fecha na cidade original');
ok(casasAlagadas(chove(novoVale())) === n0, 'a mesma cidade alaga igual');
if (process.argv[2] === 'mapa') for (let y = 0; y < L; y++) console.log([...Array(L)].map((_, x) => { const c = y * L + x, p = base.dono[c]; return (p < 0 ? { rua: '.', avenida: '=', lote: ' ', patio: ':' }[base.chao[c]] : { casa: 'c', predio: 'P', galpao: 'G', garagem: 'E', vazio: 'V' }[base.predios[p].tipo]) + (s0.pico[c] > .25 ? '#' : s0.pico[c] > .08 ? '-' : ' '); }).join(''));

const res = {};
for (const { nome, linha, pior } of await partidas) { res[nome] = linha; console.log(nome.padEnd(28), linha.join(' ')); if (pior > 1e-9) ok(false, 'volume em ' + nome); }
ok(erros === 0, 'o volume fecha em todas as partidas');
const fim = n => res[n].at(-1) === 0 ? res[n].length : 99;
ok(CORREGO.every(c => { const p = base.dono[c]; return p < 0 || !base.predios[p].casa; }), 'nenhuma casa com gente em cima do corrego');
ok(fim('nada') === 99, 'nao fazer nada perde'); ok(fim('so derrubar') === 99, 'so derrubar perde');
ok(Object.keys(res).filter(k => fim(k) <= ANOS).length >= 3, 'pelo menos tres estrategias ganham');
process.exit(erros ? 1 : 0);
}
