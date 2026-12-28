import { BONUS } from '../docs/js/sim/bonus.js';
import { custoRevisao, LINHAS, TIPOS, roda, novos } from '../docs/js/sim/trens.js';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { availableParallelism } from 'node:os';
import { avalia, montes, mora, regiao, REGIOES, CORREGO, CORREGOS, FUNDO, ELEV_X, ELEV_Y, L, H, TUDO, id, hash } from '../docs/js/sim/terreno.js';
import { chove, casasAlagadas, guardada } from '../docs/js/sim/agua.js';
import { transito, relogio, V } from '../docs/js/sim/viagem.js';
import { calor, sombra } from '../docs/js/sim/calor.js';
import { novaCidade, fechaAno, final, obra, desfecho, MANDATO, PRAZO, N0, VERBA, FAMILIAS, TOLERA, SECO, FRESCO, HOJE, QUENTE, REGRA, ALAGA0 } from '../docs/js/sim/gente.js';
// para experimentar outra calibragem: R='{"rio":4}' node tools/teste.mjs
Object.assign(REGRA, JSON.parse(process.env.R || '{}'));
const fecha = s => Math.abs(s.conta.tinha + s.conta.chuva + s.conta.chegou - s.conta.solo - s.conta.sai - guardada(s)) / s.conta.chuva;
const ANOS = 20, todas = [...Array(TUDO).keys()], RUA = novaCidade().via;
const NO = CORREGOS.map(p => p.map(c => [c % L, c / L | 0])), longe = Float32Array.from(todas, c => Math.min(...NO.flat().map(([x, y]) => Math.hypot(x - c % L, y - (c / L | 0)))));
const pede = (verbo, l) => l.map(c => [verbo, c]), mistura = (...ls) => { const r = []; for (let i = 0; i < 400; i++) for (const [l, n] of ls) r.push(...l.slice(i * n, i * n + n)); return r; };
const quebra = (v, f) => pede('quebrar', todas.filter(c => v.dono[c] < 0 && v.chao[c] !== 'jardim' && !FUNDO[v.chao[c]] && f(c)));
const rio = v => { const r = [], ja = new Set(), pior = CORREGOS.map((p, i) => [v.ultima ? v.ultima[i] : 0, p]).sort((a, b) => b[0] - a[0]);
  for (const [, p] of pior) for (const c of p.slice().reverse()) { if (v.chao[c] === 'rio') continue; const d = v.dono[c]; if (d >= 0) { if (mora(v, d) || v.predios[d].tipo === 'escritorio') continue; if (!ja.has(d)) { ja.add(d); r.push(['derrubar', c]); } } r.push(['abrir', c]); } return r; };
const varzea = v => quebra(v, c => !RUA[c] && longe[c] < 5).sort((a, b) => v.alt[a[1]] - v.alt[b[1]]);
const casa = v => v.predios.filter((p, i) => v.vivo[i] && !v.refo[i] && (p.tipo === 'vazio' || (p.tipo === 'galpao' && regiao(p.y * L + p.x) !== 2)) && v.g.aviso.some((a, n) => a && Math.hypot(v.predios[n].x - p.x, v.predios[n].y - p.y) < 10)).sort((a, b) => b.andares - a.andares).map(p => ['reformar', p.y * L + p.x]);
const casaJa = v => v.predios.filter((p, i) => v.vivo[i] && !v.refo[i] && p.tipo === 'vazio').sort((a, b) => b.andares - a.andares).map(p => ['reformar', p.y * L + p.x]);
const limpa = v => todas.filter(c => v.entulho[c] > 3).sort((a, b) => v.entulho[b] - v.entulho[a]).map(c => ['levar', c]);
const planta = v => { // sombra onde falta: a regiao mais quente primeiro, contando as mudas que ainda vao crescer
  const w = { ...v, arv: v.arv.map(a => a && Math.max(a, 9)) }, { media, t } = calor(w);
  return pede('plantar', todas.filter(c => !v.arv[c] && v.dono[c] < 0 && !v.tri[c] && !FUNDO[v.chao[c]] && media[regiao(c)] > FRESCO - 1).sort((a, b) => media[regiao(b)] - media[regiao(a)] || t[b] - t[a]));
};
const coluna = (x, y0 = 0, y1 = 96) => pede('faixa', Array.from({ length: (y1 - y0) / 4 }, (_, k) => id(x, y0 + k * 4 + 2)).flatMap(c => [c, c - L]));
const faixas = () => [...coluna(36), ...coluna(57)], trilhos = v => v.tri[id(36, 40)] ? [] : [1, 0, 2].map(r => ['trilho', id(36, r * 32 + 1)]);
const elevado = v => [0, 1, 2, 3].filter(k => v.elev[k]).map(k => ['derrubar', id(ELEV_X, ELEV_Y + k * 8)]);
const agua = v => mistura([rio(v), 1], [varzea(v), 3]);
const robos = {
  nada: () => [],
  'so derrubar': v => [...elevado(v), ...v.predios.filter((p, i) => v.vivo[i] && !p.casa && p.tipo !== 'escritorio').map(p => ['derrubar', p.y * L + p.x])],
  'so plantar': planta,
  'so agua': v => [...limpa(v), ...agua(v)],
  'asfalto ao acaso': v => quebra(v, () => true).sort((a, b) => hash(a[1], 1) - hash(b[1], 1)),
  'elevado primeiro': v => [...elevado(v), ...casa(v), ...limpa(v), ...mistura([agua(v), 4], [planta(v), 3])],
  'agua, moradia, arvore, sem transporte': v => [...casa(v), ...limpa(v), ...mistura([agua(v), 4], [planta(v), 3])],
  'agua, moradia, faixa, sem arvore': v => [...faixas(), ...casa(v), ...limpa(v), ...agua(v)],
  'faixa, moradia, agua com arvore': v => [...faixas(), ...casa(v), ...limpa(v), ...mistura([agua(v), 4], [planta(v), 3])],
  'arvore primeiro, agua depois': v => [...(v.ano % 4 ? [] : [['comicio', 9], ['comicio', 5], ['comicio', 8]]), ...casa(v), ...(v.ano < 6 ? planta(v) : []), ...limpa(v), ...faixas(), ...agua(v), ...planta(v)],
  'agua primeiro, arvore no fim': v => [...casa(v), ...limpa(v), ...faixas(), ...agua(v), ...(v.ano > 10 ? planta(v) : [])],
  'moradia antes, trilho, resto': v => [...casaJa(v), ...trilhos(v), ...limpa(v), ...mistura([agua(v), 4], [planta(v), 3])],
};
robos['ruim, com campanha'] = v => [...(v.ano === 1 ? [['partido', 1]] : []), ...(v.ano % 4 ? [] : [['comicio', 9], ['comicio', 5], ['comicio', 8], ['promessa', 2]]), ...robos['so derrubar'](v)];
robos['boa, no Concreto'] = v => [...(v.ano === 1 ? [['partido', 1]] : []), ...(v.ano % 4 ? [] : [['comicio', 9], ['comicio', 5], ['promessa', 0]]), ...robos['faixa, moradia, agua com arvore'](v)];
// quem cuida: conserta o que parou e revisa quem passou de dois anos
const cuida = v => v.trens.flatMap((t, i) => t.falha || t.uso > 2 ? [['revisao', i]] : []);
for (const n of ['elevado primeiro', 'agua, moradia, arvore, sem transporte', 'agua, moradia, faixa, sem arvore', 'faixa, moradia, agua com arvore', 'arvore primeiro, agua depois', 'agua primeiro, arvore no fim', 'moradia antes, trilho, resto']) { const f = robos[n]; robos[n] = v => [...cuida(v), ...f(v)]; }
robos['boa, sem revisar trem'] = v => robos['faixa, moradia, agua com arvore'](v).filter(a => a[0] !== 'revisao');
const POLITICA = ['revisao', 'partido', 'comicio', 'promessa'];
const boa = v => robos['faixa, moradia, agua com arvore'](v);
Object.assign(robos, { 'boa, mas aceita tudo': boa, 'boa, aceita duas': boa });
Object.assign(robos, { 'so bonus': () => [] });
const BRINCA = ['terremoto', 'alien', 'furacao', 'rato', 'barata', 'granizo'];
const responde = { 'boa, mas aceita tudo': () => true, 'boa, aceita duas': v => v.aceitas.length < 2 };
function joga(nome) {
  const v = novaCidade(), linha = [], acoes = [], hist = [], urnas = []; let pior = 0, caixa = VERBA, fim = null, ganhou = 0, dia = 0, n = 0, grau;
  for (let ano = 1; ano <= ANOS; ano++) {
    if (v.prop) { const q = responde[nome]?.(v) ? 'aceitar' : 'recusar', p = v.prop.i; caixa -= obra(v, q, p).custo; acoes.push([ano, q, p]); }
    if (nome === 'so bonus') obra(v, BRINCA[ano % 3 ? 0 : ano % 6], (16 + ano * 13 % 64) * L + 16 + ano * 29 % 60);
    for (const [verbo, c] of robos[nome](v)) { if (POLITICA.includes(verbo)) { if (verbo === 'revisao' && custoRevisao(v.trens[c]) > caixa) continue; const a = obra(v, verbo, c); if (a.ok) { caixa -= a.custo; acoes.push([ano, verbo, c]); } continue; } const a = avalia(v, verbo, c); if (!a.ok) continue; if (a.custo > caixa) break; caixa -= a.custo; obra(v, verbo, c); acoes.push([ano, verbo, c]); }
    const s = chove(v); pior = Math.max(pior, fecha(s)); n = casasAlagadas(s); dia = transito(v).dia; grau = calor(v).max;
    v.ultima = CORREGOS.map(() => 0); s.alagou.forEach((a, i) => { if (a) v.ultima[(v.predios[i].y / 32 | 0) + (v.predios[i].x > 79 ? 3 : 0)]++; });
    const r = fechaAno(v, { n, al: s.alagou, dia, grau }); hist.push({ n, fora: v.g.fora, al: [...s.alagou.keys()].filter(i => s.alagou[i]), dia, grau }); linha.push(`${n}/${v.g.fora}/${relogio(dia)}/${grau.toFixed(1)}/${Math.round(v.apoio)}${r.urna ? 'v' + Math.round(r.urna.total) : ''}`); if (r.urna) urnas.push([v.apoio, r.urna.total, r.eleicao]); fim = final(v, { n, dia, grau }); if (fim === 'garoa') { ganhou = ano; break; } if (v.cassado) break;
    caixa += r.verba;
  }
  return { nome, linha, urnas, pior, fim, ganhou, n, dia, grau, fora: v.g.fora, ano: linha.length, bichos: v.bichos, aceitas: v.aceitas.length, caixa, entulho: montes(v), media: calor(v).media, partida: { acoes, ano: hist.length, hist: hist.slice(0, -1) } };
}
if (!isMainThread) parentPort.postMessage(joga(workerData));
else if (process.argv[2] === 'partida') process.stdout.write(JSON.stringify(joga(process.argv[3])));  // para abrir a partida de um robo no navegador
else {
const fila = Object.keys(robos), res = {}, t0 = Date.now();
const partidas = Promise.all(Array.from({ length: Math.min(fila.length, availableParallelism() - 1) }, async () => { while (fila.length) { const n = fila.shift(); res[n] = await new Promise((r, e) => new Worker(new URL(import.meta.url), { workerData: n }).on('message', r).on('error', e)); } }));
let erros = 0; const ok = (b, t) => { console.log(b ? 'ok   ' : 'ERRO ', t); if (!b) erros++; };
const base = novaCidade(), s0 = chove(base), n0 = casasAlagadas(s0), c0 = calor(base);
const alaga = REGIOES.map(() => 0), fam = REGIOES.map(() => 0), tr = transito(base); base.predios.forEach((p, i) => { const z = regiao(p.y * L + p.x); alaga[z] += s0.alagou[i]; fam[z] += base.g.fam[i]; });
console.log('familias', FAMILIAS, '| podem sair', TOLERA, '| tempo', relogio(HOJE), '| calor', QUENTE.toFixed(1), '| alagadas', n0);
REGIOES.forEach((r, i) => console.log(' ', r.padEnd(16), String(fam[i]).padStart(4), 'familias', String(alaga[i]).padStart(3), 'alagadas', relogio(tr.regioes[i]), c0.media[i].toFixed(1) + ' graus'));
ok(fecha(s0) < 1e-9, 'o volume fecha na cidade original');
ok(casasAlagadas(chove(novaCidade())) === n0, 'a mesma cidade alaga igual');
ok(REGIOES.every((_, i) => fam[i] > 0), 'todas as doze regioes tem gente');
ok(CORREGO.every(c => { const p = base.dono[c]; return p < 0 || !base.predios[p].casa; }), 'nenhuma casa com gente em cima do corrego');
ok(sombra(9) === 1 && sombra(2) < .1, 'a muda so da sombra inteira aos 8 anos');
const com = f => { const v = novaCidade(); for (const [q, c] of f(v)) obra(v, q, c); for (const t of v.trilho) t.falta = 0; return transito(v).dia; };
const sem = com(elevado), certo = com(v => [...faixas(), ...elevado(v)]), trem = com(v => [...trilhos(v), ...elevado(v)]);
console.log('tempo por dia: hoje', relogio(HOJE), '| sem Elevado', relogio(sem), '| faixa e sem Elevado', relogio(certo), '| trilho e sem Elevado', relogio(trem));
ok(sem > V.limite && certo < HOJE && trem < HOJE, 'derrubar o Elevado so funciona com transporte antes');
for (const b of BONUS) { const f = () => { const v = novaCidade(); obra(v, 'plantar', 40); for (const t of [48 * L + 50, 16 * L + 80]) { v.bonusAno = 0; obra(v, b.id, t); } return v; }, v = f(), w = f(); ok(v.g.fam.every((q, i) => q === base.g.fam[i] && (!q || v.vivo[i])) && JSON.stringify([v.chao, [...v.entulho], v.apoio]) === JSON.stringify([w.chao, [...w.entulho], w.apoio]) && !obra(v, b.id, 9).ok, 'bonus ' + b.id + ': ninguem perde a casa, da sempre igual e so vale um por ano'); }
{ const v = novaCidade(); obra(v, 'terremoto', 48 * L + 50); ok(fecha(chove(v)) < 1e-9, 'o volume fecha depois do terremoto'); }
{ const v = novaCidade(), d0 = transito(v).dia, vistos = []; v.apoio = 90; for (const x of [3, 3, 3]) { v.bonusAno = 0; const antes = v.apoio; obra(v, 'faisca', 40 * L + 77); const i = v.trens.findIndex(t => t.falha), q = v.trens[i].falha.tipo; vistos.push(q); ok(Math.abs(transito(v).dia - d0 - TIPOS[q].atraso) < 1e-9 && v.apoio < antes, 'falha ' + q + ': atrasa a viagem e custa apoio'); obra(v, 'revisao', i); ok(!v.trens[i].falha && Math.abs(transito(v).dia - d0) < 1e-9, 'consertar ' + q + ' devolve o tempo'); } ok(new Set(vistos).size === 3, 'o maquinista faz as tres falhas'); }
ok(LINHAS.every(l => l.via.every(c => novaCidade().dono[c] < 0)), 'a via do trem nao passa por cima de casa');
{ const w = { trens: novos(), apoio: 90, falhas: 0, ano: 0 }; let tipos = []; for (let a = 1; a <= 20; a++) { w.ano = a; for (const f of roda(w)) { tipos.push(f.tipo); } } ok(w.falhas === 2, 'sem revisao as duas linhas param em 20 anos: ' + tipos); }
await partidas; console.log('casas alagadas / familias fora / tempo por dia / calor da pior regiao / apoio, anos 1, 5, 10, 15 e 20');
for (const n of Object.keys(robos)) { const q = res[n]; console.log(n.padEnd(38), (q.fim || '-').padEnd(10), q.linha.filter((_, i) => !i || i % 5 === 4 || (q.linha.length < 20 && i === q.linha.length - 1)).join('  '), q.ganhou ? 'garoa no ano ' + q.ganhou : 'ate o ano ' + q.ano, '| bichos', q.bichos, 'aceitas', q.aceitas, 'sobra', q.caixa); }
ok(Object.values(res).every(q => q.pior < 1e-9), 'o volume fecha em todas as partidas');
const ganha = n => res[n].ganhou > 0;
ok(!ganha('nada') && !ganha('so plantar') && !ganha('so agua') && !ganha('asfalto ao acaso'), 'uma ideia so nao basta');
ok(!ganha('so bonus'), 'soltar bonus todo ano nao ganha o jogo');
ok(!ganha('so derrubar') && res['so derrubar'].n > n0 * .8, 'derrubar tudo nao resolve a enchente');
ok(ALAGA0.every((q, i) => q === alaga[i]), 'o eleitor compara com a enchente certa de cada regiao');
ok(Object.entries(res).filter(([n]) => !/campanha|Concreto|arvore primeiro/.test(n)).every(([, q]) => q.urnas.every(([a, t]) => t > 85 || Math.abs(t - 50 - (a - 40)) < 4)), 'sem campanha, a urna segue o apoio');
ok(ganha('arvore primeiro, agua depois') && res['arvore primeiro, agua depois'].urnas[0][0] < 40, 'campanha salva quem planta antes de colher');
ok(res['ruim, com campanha'].fim === 'cassado', 'campanha nao salva governo ruim');
ok(ganha('boa, no Concreto'), 'da para ganhar pelos dois partidos');
ok(n0 === N0, 'o apoio parte da enchente certa');
ok(res.nada.fim === 'cassado' && res['so derrubar'].fim === 'cassado', 'quem nao faz nada, ou so derruba, perde a eleicao');
ok(res['boa, mas aceita tudo'].fim === 'mais', 'aceitar todas as propostas da em mais do mesmo');
ok(ganha('boa, aceita duas'), 'da para aceitar duas propostas e ainda ganhar');
ok(Object.values(res).every(q => !q.ganhou || q.bichos >= 4), 'cidade que ganha tem bicho');
ok(!ganha('elevado primeiro') && !ganha('agua, moradia, arvore, sem transporte'), 'sem cuidar do transporte nao ha garoa');
ok(!ganha('agua, moradia, faixa, sem arvore'), 'sem sombra nao ha garoa');
ok(Object.keys(res).filter(ganha).length >= 3, 'pelo menos tres estrategias ganham em 20 anos');
console.log((Date.now() - t0) / 1000 | 0, 's'); process.exit(erros ? 1 : 0);
}
