// Guarda uma partida de verdade para o estudo do mapa: o ano 1, o ano 20 e a enchente de cada um.
import { Worker } from 'node:worker_threads'; import { writeFileSync } from 'node:fs';
import { novaCidade, fechaAno, obra } from '../docs/js/sim/gente.js'; import { novaChuva, passo, DURACAO, casasAlagadas } from '../docs/js/sim/agua.js';
const q = await new Promise((r, e) => new Worker(new URL('teste.mjs', import.meta.url), { workerData: 'faixa, moradia, agua com arvore' }).on('message', r).on('error', e));
const cheia = v => { const s = novaChuva(v), m = new Float64Array(s.d.length); while (s.t < DURACAO) { passo(s); for (let c = 0; c < m.length; c++) if (s.d[c] > m[c]) m[c] = s.d[c]; } return [Array.from(m, x => Math.min(9, x * 10 | 0)).join(''), casasAlagadas(s)]; };
const v = novaCidade(), a = cheia(v);
const { acoes, hist, ano } = q.partida;
for (let i = 1; i <= ano; i++) { if (i > 1) { const p = hist[i - 2], al = []; p.al.forEach(n => al[n] = 1); fechaAno(v, { ...p, al }); } for (const [n, b, c] of acoes) if (n === i) obra(v, b, c); }
const b = cheia(v); writeFileSync(new URL('../docs/estudo/cidade.json', import.meta.url), JSON.stringify({ acoes, hist, ano, agua: [a[0], b[0]], casas: [a[1], b[1]] }));
console.log('anos', ano, 'obras', acoes.length, 'alagadas', a[1], b[1], 'no jogo', q.n);
