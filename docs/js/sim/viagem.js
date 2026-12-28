// Ida ao trabalho, no Centro. Cada familia escolhe carro ou transporte pelo tempo, e o tempo depende de quanta
// gente escolheu o mesmo caminho. Mais duas correntes so atravessam a cidade. Minutos de jogo, nao medidos na rua.
import { L, H, TUDO, DENTRO, id, regiao, REGIOES, ELEV, trilhoPronto } from './terreno.js';
import { RIOS, CENTRO as REG_CENTRO } from './mapa.js';
import { atraso } from './trens.js';
export const V = { rua: .3, avenida: .2, elevado: .08, onibus: .3, trilho: .07, pe: .8, capRua: 110, capAv: 300, capElev: 900, oesteLeste: 900, sulNorte: 900, longe: 54, carro: 7, limite: 179 };
export const E0 = TUDO, NE = ELEV.length, T0 = E0 + NE, NOS = T0 + TUDO; // rua, em cima do Elevado, em cima do trilho
export const elevadoInteiro = v => v.elev.every(Boolean);
export const pista = (v, c) => !!v.via[c] && v.chao[c] !== 'jardim' && v.dono[c] < 0;
const CENTRO = DENTRO.filter(c => regiao(c) === REG_CENTRO), aoRedor = (x, y, r = 3) => DENTRO.filter(c => Math.hypot(c % L - x, (c / L | 0) - y) < r), T = RIOS[0];
const LESTE = aoRedor(T.at(-8) % L, T.at(-8) / L | 0), OESTE = aoRedor(T[3] % L, T[3] / L | 0), NORTE = aoRedor(22, 14, 4), SUL = aoRedor(40, 78, 4); // a marginal inteira; da Anhanguera a saida para o litoral

function capacidade(v) {
  const cap = new Float64Array(E0 + NE), livre = new Float64Array(E0 + NE);
  for (const c of DENTRO) if (pista(v, c)) {
    const av = v.via[c] === 2; cap[c] = av ? V.capAv : V.capRua; livre[c] = av ? V.avenida : V.rua;
    if (v.chao[c] === 'rio') cap[c] *= .6; // sobra uma ponte estreita
    if (v.faixa[c]) cap[c] *= .55; if (v.tri[c]) cap[c] *= .75; if (v.arv[c]) cap[c] *= .97;
  }
  if (elevadoInteiro(v)) for (let x = 0; x < NE; x++) { cap[E0 + x] = V.capElev; livre[E0 + x] = V.elevado; }
  return { cap, livre };
}
const t = new Float64Array(NOS), na = new Uint8Array(NOS);
// menor tempo de cada no ate o destino
function arvore(custo, destino, trilhos) {
  const prox = new Int32Array(NOS).fill(-1), fila = []; t.fill(1e9); na.fill(0);
  const poe = (n, q, p) => { if (q < t[n] - 1e-9) { t[n] = q; prox[n] = p; if (!na[n]) { na[n] = 1; fila.push(n); } } };
  for (const c of destino) if (custo[c] < 1e8) poe(c, custo[c], -2);
  for (let i = 0; i < fila.length; i++) {
    const n = fila[i], q = t[n]; na[n] = 0;
    if (n >= T0) { const c = n - T0, x = c % L; // no trilho: segue a linha, ou alguem que estava na rua embarca aqui
      for (const [m, ok] of [[c - 1, x], [c + 1, x < L - 1], [c - L, c >= L], [c + L, c < E0 - L]]) if (ok && trilhos[m]) poe(T0 + m, q + V.trilho, n);
      if ((x + (c / L | 0)) % 4 === 0 && custo[c] < 1e8) poe(c, q + 1, n); continue; }
    const vai = m => { if (custo[m] < 1e8) poe(m, q + custo[m], n); };
    if (n >= E0) { const x = n - E0; if (x) vai(n - 1); if (x < NE - 1) vai(n + 1); if (x === 0 || x === NE - 1) vai(ELEV[x]); continue; }
    const x = n % L, y = n / L | 0; if (x) vai(n - 1); if (x < L - 1) vai(n + 1); if (y) vai(n - L); if (y < H - 1) vai(n + L);
    if (!trilhos && (n === ELEV[0] || n === ELEV[NE - 1])) vai(E0 + ELEV.indexOf(n)); // alcas de acesso
    if (trilhos && trilhos[n]) poe(T0 + n, q, n);
  }
  return { t: t.slice(), prox };
}
// rua mais perto da porta, a pe
function portas(v) {
  const de = new Int32Array(E0).fill(-1), d = new Int16Array(E0), f = [];
  for (const c of DENTRO) if (pista(v, c)) { de[c] = c; f.push(c); }
  for (let i = 0; i < f.length; i++) { const c = f[i], x = c % L, y = c / L | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = x + a, q = y + b, k = id(p, q); if (p >= 0 && q >= 0 && p < L && q < H && de[k] < 0 && regiao(k) >= 0) { de[k] = de[c]; d[k] = d[c] + 1; f.push(k); } } }
  return { de, d };
}
export const CARGA = { voltas: 12 }; const VOLTAS = 12, TETO = 90;
export function transito(v) {
  const { cap, livre } = capacidade(v), { de, d } = portas(v), n = E0 + NE, fluxo = new Float64Array(n), custo = new Float64Array(NOS).fill(1e9), cbus = new Float64Array(NOS).fill(1e9), casas = [];
  let trilhos = null; if (v.trilho.some(q => q.falta <= 0)) { trilhos = new Uint8Array(E0); for (let c = 0; c < E0; c++) if (trilhoPronto(v, c)) trilhos[c] = 1; }
  v.predios.forEach((p, i) => { const g = v.g, q = !v.vivo[i] ? 0 : g.prot[i] ? g.prot[i].tem : g.fam[i]; if (q) casas.push([id(p.x, p.y), q]); });
  const rotas = [{ dest: CENTRO }, { dest: LESTE, de: OESTE, q: V.oesteLeste + v.extra.ol }, { dest: NORTE, de: SUL, q: V.sulNorte + v.extra.sn }];
  let soma, gente, deCarro, passam; const reg = REGIOES.map(() => [0, 0]);
  const escolhe = (tc, tt, teto) => teto / (1 + Math.exp(Math.max(-30, Math.min(30, (tc + V.carro - tt) / 4))));
  for (let k = 1; k <= VOLTAS; k++) {
    for (let c = 0; c < n; c++) { if (!cap[c]) continue; const r = fluxo[c] / cap[c]; custo[c] = livre[c] * (1 + 2.6 * r * r); if (c < E0) cbus[c] = v.faixa[c] ? V.onibus : custo[c] * 1.25 + .05; }
    const novo = new Float64Array(n); soma = gente = deCarro = passam = 0; for (const q of reg) q[0] = q[1] = 0;
    for (const r of rotas) {
      r.carro = arvore(custo, r.dest, null); r.bus = arvore(cbus, r.dest, trilhos || new Uint8Array(E0));
      const desce = (c, q) => { for (let i = 0; c >= 0 && i < 600; i++) { if (c < n) novo[c] += q; c = r.carro.prox[c]; } };
      if (!r.de) for (const [c, q] of casas) {
        const o = de[c], pe = d[c] * V.pe, z = reg[regiao(c)]; if (o < 0) continue;
        const tc = Math.min(TETO, pe * .5 + r.carro.t[o]), tt = Math.min(TETO, pe + (v.faixa[o] ? 4 : 8) + r.bus.t[o]), s = escolhe(tc, tt, .75), m = s * tc + (1 - s) * tt;
        soma += q * m; gente += q; z[0] += q * m; z[1] += q; deCarro += q * s; desce(o, q * s);
      } else { // quem so atravessa: parte muda de modo, parte desiste da viagem
        const o = r.de.find(c => pista(v, c)); if (o == null) continue; const tc = Math.min(TETO, r.carro.t[o]), s = escolhe(tc, Math.min(TETO, 5 + r.bus.t[o]), .9), some = Math.min(1, (20 / Math.max(20, tc)) ** .4); r.vai = r.q * s * some; r.o = o; passam += r.vai; desce(o, r.vai);
      }
    }
    for (let c = 0; c < n; c++) fluxo[c] += (novo[c] - fluxo[c]) / k;
  }
  const carga = new Float32Array(n); for (let c = 0; c < n; c++) carga[c] = cap[c] ? fluxo[c] / cap[c] : 0;
  return { dia: gente ? Math.round(2 * (V.longe + soma / gente)) + atraso(v) : 0, regioes: reg.map(([s, q]) => q ? Math.round(2 * (V.longe + s / q)) : 0), gente, carros: gente ? deCarro / gente : 0, passam, fluxo, carga, custo, cbus, rotas, de };
}
export const relogio = m => `${m / 60 | 0}h${String(m % 60).padStart(2, '0')}`;
