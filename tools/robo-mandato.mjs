import { workerData, isMainThread, Worker, parentPort } from 'node:worker_threads'; import { fileURLToPath } from 'node:url';
import * as G from '../docs/js/sim/gente.js'; import * as R from '../docs/js/sim/terreno.js'; import * as A from '../docs/js/sim/agua.js';
const NOMES = ['nada', 'agua', 'tudo', 'honesto', 'vendido', 'cuidadoso', 'duro', 'parado'];
function joga(nome, pf, seed, inteiro) {
  const v = G.novaCidade(pf, seed), { L } = R, log = []; let pico = 0;
  const pode = q => q.filter(([b, c]) => R.avalia(v, b, c).ok), junto = (b, l) => { for (const c of l) { if (v.caixa < 12) return; G.obra(v, b, c); } };
  const plano = () => {
    if (nome === 'nada') return;
    for (let i = 0; i < 2; i++) if (v.trens[i].falha || v.trens[i].uso > 3) G.obra(v, 'revisao', i);
    for (const p of [...v.pragas]) if (v.caixa > 10) G.obra(v, 'dedetizar', p.cano ? p.cano[0] : p.c);
    if (nome !== 'parado') for (const f of [...v.focos]) if (nome === 'duro') G.obra(v, 'operacao', f.z); else if (!f.cuida && v.caixa > 22) G.obra(v, 'cuidar', f.z); pico = Math.max(pico, v.focos.reduce((s, f) => s + f.n, 0));
    if (v.camara < 21 && v.caixa > 20) G.obra(v, 'emenda'); if (v.gula > 34 && v.camara > 25) G.obra(v, 'auditar');
    const alag = R.CORREGOS.map((p, k) => { let n = 0; for (const c of p) for (const d of [-L - 1, -L, -L + 1, -1, 1, L - 1, L, L + 1]) { const q = v.dono[c + d]; if (q >= 0 && v.alagou[q] != null) n++; } return [n, k]; }).sort((a, b) => b[0] - a[0]);
    const ent = R.DENTRO.filter(c => v.entulho[c] > 1).sort((a, b) => v.entulho[b] - v.entulho[a]);
    if (nome !== 'agua' || R.montes(v) > 160) junto('levar', ent.slice(0, 5));
    if (nome === 'cuidadoso' && v.mes > 4 && v.mes < 78 && v.caixa > 45) { const a = R.DENTRO.filter(c => v.via[c] === 2 && R.avalia(v, 'trilho', c).ok).sort((a, b) => Math.hypot(a % L - 46, (a / L | 0) - 46) - Math.hypot(b % L - 46, (b / L | 0) - 46)); if (a.length) G.obra(v, 'trilho', a[0]); }
    if (nome === 'cuidadoso' && v.caixa > 20 && alag[0][0]) { const l = [...R.CORREGOS[alag[0][1]]].reverse().filter(c => R.avalia(v, 'abrir', c).ok); junto('abrir', l.slice(0, 3)); }
    if (nome !== 'agua') {
      if (v.mes < 40 || v.mes % 3 === 0) { const m = R.DENTRO.filter(c => c < 100 * L && v.dono[c] < 0 && R.avalia(v, 'plantar', c).ok && (v.via[c] || v.chao[c] === 'lote')); const l = []; for (let i = 0; i < 5; i++) l.push(m[R.hash(v.mes, i, 5) * m.length | 0]); junto('plantar', l); }
      if (v.mes % 2 === 0) { const z = v.crime.indice.indexOf(Math.max(...v.crime.indice)); if (v.crime.podre[z] > 40 && v.camara > 21 && v.caixa > 30) G.obra(v, 'limpa', z); else if (!v.crime.base[z] && v.caixa > 30 && v.crime.podre[z] < 30) G.obra(v, 'base', z); else if (!v.crime.comum[z] && v.caixa > 20) G.obra(v, 'comum', z); }
      { const e = R.DENTRO.filter(c => v.via[c] && !v.luz[c] && R.avalia(v, 'iluminar', c).ok); const l = []; for (let i = 0; i < 5; i++) l.push(e[R.hash(v.mes, i, 6) * e.length | 0]); junto('iluminar', l.filter(x => x)); }
      if (v.mes > 6) { const a = R.DENTRO.filter(c => v.via[c] === 2 && !v.faixa[c] && R.avalia(v, 'faixa', c).ok).sort((a, b) => Math.hypot(a % L - 44, (a / L | 0) - 45) - Math.hypot(b % L - 44, (b / L | 0) - 45)); junto('faixa', a.slice(0, v.mes > 40 ? 5 : 2)); }
      if (v.g.fora > 6 || v.mes % 12 === 5) { const n = v.predios.findIndex((p, i) => p.tipo === 'vazio' && v.vivo[i] && !v.refo[i]); if (n >= 0 && v.caixa > 14) G.obra(v, 'reformar', v.predios[n].y * L + v.predios[n].x); }
    }
    for (const [n, k] of alag) { if (v.caixa < 14) break; if (!n) continue; const p = R.CORREGOS[k], l = [...p].reverse().filter(c => R.avalia(v, 'abrir', c).ok); junto('abrir', l.filter((_, i) => i % 3 === 1).slice(0, 4)); if (l.length > 2) break; for (const c of p) for (const d of [-1, 1, -L, L]) if (v.caixa > 14 && v.dono[c + d] < 0 && v.via[c + d] !== 2 && R.hash(v.mes, c + d) < .15) G.obra(v, 'quebrar', c + d); }
  };
  while (!v.fim) {
    if (v.carta) { const k = G.carta(v); const sim = nome === 'nada' ? false : nome === 'vendido' ? !k.caro : nome === 'honesto' ? k.tipo === 'desvio' : k.tipo === 'desvio' || (k.tipo === 'emenda' && v.camara < 22) || (k.tipo === 'repasse' && v.caixa > 30); if (!G.responde(v, sim).ok) G.responde(v, false); }
    if (G.emCampanha(v) && nome !== 'nada') { G.obra(v, 'promessa', 2); for (const z of [1, 7, 8].slice(0, v.caixa / 12 | 0)) G.obra(v, 'comicio', z); }
    plano(); const r = G.viraMes(v); if (r.chuva > 78) { const s = A.chove(v, r.chuva); G.depoisDaChuva(v, [...s.alagou], r.chuva); } else if (r.chuva) v.agua *= .95;
    if (r.eleicao != null) log.push('urna ' + Math.round(r.urna.total));
  }
  if (inteiro) return { fim: v.fim, mes: v.mes, cidade: G.guarda(v) }; const h = v.hist; return `${nome.padEnd(8)} pf${pf} s${seed}: ${v.fim} mes ${v.mes} | camara ${v.camara} gula ${Math.round(v.gula)} roubado ${Math.round(v.roubado)} aceitas ${v.aceitas.length} bichos ${v.bichos} rua ${v.focos.map(f => f.n)} pico ${pico} ${log}\n   ` + h.filter((_, i) => i % 4 === 0 || i === h.length - 1).map(q => `m${q.mes} a${q.agua} f${q.fora} ${q.dia}' ${q.grau}° c${q.crime} $${q.caixa} ap${q.apoio}`).join(' | ');
}
if (isMainThread) { console.log('FAM', G.FAMILIAS, 'TOLERA', G.TOLERA, 'HOJE', G.HOJE, 'QUENTE', G.QUENTE.toFixed(1), 'CRIME', G.CRIME0, 'meta viagem', G.VIAGEM, JSON.stringify(G.extrato(G.novaCidade(0))), JSON.stringify(G.extrato(G.novaCidade(1)))); const t = Date.now(), lista = (process.argv[2] || NOMES.join()).split(',').flatMap(n => (process.argv[4] || '0,1').split(',').map(Number).flatMap(p => (process.argv[3] || '1').split(',').map(s => [n, p, +s]))); await Promise.all(lista.map(w => new Promise(ok => new Worker(fileURLToPath(import.meta.url), { workerData: w }).on('message', m => console.log(m)).on('error', e => { console.log(w, e.stack.slice(0,200)); ok(); }).on('exit', ok)))); console.log((Date.now() - t) / 1000 + ' s'); } else parentPort.postMessage(joga(...workerData));
