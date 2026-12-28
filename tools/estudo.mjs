// Guarda um mandato de verdade para o estudo do mapa: a cidade no primeiro dia, no fim, e a enchente de cada uma.
import { Worker } from 'node:worker_threads'; import { writeFileSync } from 'node:fs';
import { novaCidade, abre } from '../docs/js/sim/gente.js'; import { novaChuva, passo, DURACAO, casasAlagadas } from '../docs/js/sim/agua.js';
const [nome, prefeito, semente] = ['tudo', 0, 2], q = await new Promise((r, e) => new Worker(new URL('robo-mandato.mjs', import.meta.url), { workerData: [nome, prefeito, semente, true] }).on('message', r).on('error', e));
const cheia = v => { const s = novaChuva(v, 112), m = new Float64Array(s.d.length); while (s.t < DURACAO) { passo(s); for (let c = 0; c < m.length; c++) if (s.d[c] > m[c]) m[c] = s.d[c]; } return [Array.from(m, x => Math.min(9, x * 10 | 0)).join(''), casasAlagadas(s)]; };
const a = cheia(novaCidade(prefeito, semente)), b = cheia(abre(q.cidade));
writeFileSync(new URL('../docs/estudo/cidade.json', import.meta.url), JSON.stringify({ prefeito, semente, cidade: JSON.parse(q.cidade), agua: [a[0], b[0]], casas: [a[1], b[1]] })); console.log(q.fim, 'mes', q.mes, 'alagadas', a[1], b[1]);
