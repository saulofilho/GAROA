// Ida ao trabalho. O Centro fica a leste, fora do mapa. Cada familia escolhe carro ou transporte pelo tempo,
// e o tempo depende de quanta gente escolheu o mesmo caminho. Minutos de jogo, nao medidos na rua.
import { L, id, RUAS_Y } from './terreno.js';
export const V = { rua: .55, avenida: .34, elevado: .13, onibus: .3, trilho: .13, pe: 1.1, capRua: 60, capAv: 95, capElev: 430, passagem: 640, longe: 62, carro: 7, limite: 180 };
const E0 = L * L; // nos E0..E0+31: em cima do Elevado
export const elevadoInteiro = v => v.elev.every(Boolean);
export const pista = (v, c) => (v.via[c] && v.chao[c] !== 'jardim' && v.dono[c] < 0) || false;
const linhaDe = (v, y) => v.trilho.find(t => t.y === y);

function capacidade(v) {
  const cap = new Float64Array(E0 + L), livre = new Float64Array(E0 + L), el = elevadoInteiro(v);
  for (let c = 0; c < E0; c++) if (pista(v, c)) {
    const av = v.via[c] === 2; cap[c] = av ? V.capAv : V.capRua; livre[c] = av ? V.avenida : V.rua;
    if (v.chao[c] === 'rio') cap[c] *= .6;        // sobra uma ponte estreita
    if (v.faixa[c]) cap[c] *= .55;
    if (linhaDe(v, c / L | 0)) cap[c] *= .35;     // trilho, ou obra do trilho
  }
  if (el) for (let x = 0; x < L; x++) { cap[E0 + x] = V.capElev; livre[E0 + x] = V.elevado; }
  return { cap, livre };
}
// menor tempo de cada no ate a saida leste
function arvore(custo, el) {
  const t = new Float64Array(E0 + L).fill(1e9), prox = new Int32Array(E0 + L).fill(-1), fila = [], na = new Uint8Array(E0 + L);
  const poe = (n, q, p) => { if (q < t[n] - 1e-9) { t[n] = q; prox[n] = p; if (!na[n]) { na[n] = 1; fila.push(n); } } };
  for (let y = 0; y < L; y++) { const c = id(L - 1, y); if (custo[c] < 1e8) poe(c, custo[c] + (y >= 15 && y <= 17 ? 0 : 5), -2); }
  if (el) poe(E0 + L - 1, custo[E0 + L - 1], -2);
  for (let i = 0; i < fila.length; i++) {
    const n = fila[i]; na[n] = 0;
    const vai = m => { if (custo[m] < 1e8) poe(m, t[n] + custo[m], n); };
    if (n >= E0) { if (n > E0) vai(n - 1); const x = n - E0; if (x === 0 || x === 11) vai(id(x, 16)); continue; } // alcas de acesso
    const x = n % L, y = n / L | 0; if (x) vai(n - 1); if (x < L - 1) vai(n + 1); if (y) vai(n - L); if (y < L - 1) vai(n + L);
  }
  return { t, prox };
}
// rua mais perto da porta, a pe
function portas(v) {
  const de = new Int32Array(E0).fill(-1), d = new Int16Array(E0), f = [];
  for (let c = 0; c < E0; c++) if (pista(v, c)) { de[c] = c; f.push(c); }
  for (let i = 0; i < f.length; i++) { const c = f[i], x = c % L, y = c / L | 0; for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = x + a, q = y + b, k = id(p, q); if (p >= 0 && q >= 0 && p < L && q < L && de[k] < 0) { de[k] = de[c]; d[k] = d[c] + 1; f.push(k); } } }
  return { de, d };
}
export function transito(v) {
  const { cap, livre } = capacidade(v), el = elevadoInteiro(v), { de, d } = portas(v), n = E0 + L, fluxo = new Float64Array(n), custo = new Float64Array(n), cbus = new Float64Array(n);
  const trilhos = v.trilho.filter(t => t.falta <= 0).map(t => t.y), casas = [];
  v.predios.forEach((p, i) => { const g = v.g, q = !v.vivo[i] ? 0 : g.prot[i] ? g.prot[i].tem : g.fam[i]; if (q) casas.push([id(p.x, p.y), q]); });
  const origem = id(0, 16); let carro, bus, soma = 0, gente = 0, deCarro = 0, passam = 0;
  const trem = (x, y) => { let m = 1e9; for (const l of trilhos) { const e = Math.min(L - 2, Math.round((x - 2) / 4) * 4 + 2); m = Math.min(m, (Math.abs(y - l) + Math.abs(x - Math.max(2, e))) * V.pe * .8 + 3 + (L - e) * V.trilho); } return m; };
  const VOLTAS = 14;
  for (let k = 1; k <= VOLTAS; k++) {
    for (let c = 0; c < n; c++) { const r = cap[c] ? fluxo[c] / cap[c] : 0; custo[c] = cap[c] ? livre[c] * (1 + 2.6 * r * r) : 1e9; cbus[c] = c >= E0 || !cap[c] ? 1e9 : v.faixa[c] ? V.onibus : custo[c] * 1.25 + .1; }
    carro = arvore(custo, el); bus = arvore(cbus, false);
    const novo = new Float64Array(n); soma = gente = deCarro = 0;
    const desce = (c, q) => { for (let i = 0; c >= 0 && i < 300; i++) { novo[c] += q; c = carro.prox[c]; } };
    const escolhe = (tc, tt, teto) => teto / (1 + Math.exp(Math.max(-30, Math.min(30, (tc + V.carro - tt) / 4))));
    for (const [c, q] of casas) {
      const r = de[c], pe = d[c] * V.pe; if (r < 0) { soma += q * 60; gente += q; continue; }
      const tc = Math.min(60, pe * .5 + carro.t[r]), tt = Math.min(60, pe + (v.faixa[r] ? 4 : 8) + bus.t[r], trem(c % L, c / L | 0)), s = escolhe(tc, tt, .75);
      soma += q * (s * tc + (1 - s) * tt); gente += q; deCarro += q * s; desce(r, q * s);
    }
    // quem so atravessa o vale: parte muda de modo, parte desiste da viagem
    const o = pista(v, origem) ? origem : [id(0, 15), id(0, 17), ...RUAS_Y.map(y => id(0, y))].find(c => pista(v, c)) ?? -1;
    if (o >= 0) { const tc = Math.min(60, Math.min(carro.t[o], el ? carro.t[E0] : 1e9)), tt = Math.min(60, 5 + bus.t[o], trem(0, 16)), s = escolhe(tc, tt, .9), some = Math.min(1, (9 / Math.max(9, tc)) ** .3); passam = V.passagem * s * some; desce(el && carro.t[E0] <= carro.t[o] ? E0 : o, passam); }
    for (let c = 0; c < n; c++) fluxo[c] += (novo[c] - fluxo[c]) / k;
  }
  const carga = new Float32Array(n); for (let c = 0; c < n; c++) carga[c] = cap[c] ? fluxo[c] / cap[c] : 0;
  return { dia: gente ? Math.round(2 * (V.longe + soma / gente)) : 0, carros: gente ? deCarro / gente : 0, passam, fluxo, carga, custo, cbus, carro: carro.prox, bus: bus.prox, de };
}
export const relogio = m => `${m / 60 | 0}h${String(m % 60).padStart(2, '0')}`;
