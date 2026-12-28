import * as R from './sim/terreno.js';
import * as A from './sim/agua.js';
import * as G from './sim/gente.js';
import * as V from './sim/viagem.js';
import { calor } from './sim/calor.js';
import { PROPOSTAS } from './sim/propostas.js';
import { BICHOS, vePorPerto } from './sim/bichos.js';
import * as D from './tela/pedra.js';
import * as Som from './tela/som.js';
import { BONUS } from './sim/bonus.js';
import { LINHAS, TIPOS, risco, tipoDe, custoRevisao } from './sim/trens.js';
import * as Trem from './tela/trens.js';
import * as B from './tela/bonus.js';
import { PASSOS } from './tela/guia.js';
import { mostra, reduz, FICHA } from './tela/personagens.js';
import { PARTIDOS, PROMESSAS, COMICIOS, CUSTO_COMICIO, pesquisa } from './sim/eleicao.js';
import { naPista, ELEVADO } from './sim/mapa.js';
import { tr, vigia, troca, idioma, faltam } from './textos.js';
import { ESTILOS, DESENHO, tapado, W as FW, A as FA, T as FT } from './tela/estilos.js';
import * as Capa from './tela/capa.js';
import { letreiro } from '../moodboard/calcada.js';
const { L, H, TUDO, COLS, id, hash } = R, { K, P, MOLD, SW, SH, E, N, NH, cor, teto, ponte } = D;
const $ = s => document.querySelector(s), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = $('#mapa'), ctx = cv.getContext('2d', { alpha: false }), NN = N * NH;
// a tela inteira e o mapa: JW x JH pedras. De longe, a cidade cabe entre os paineis (longeR, em pixels do canvas)
let mapa = 'calcada', EE = E, dens = 1, zoomF = 2; try { const m = localStorage.getItem('garoa-mapa'); if (DESENHO[m]) mapa = m; } catch { /* calcada */ } // EE: pixels do canvas por pedra
let JW = 0, JH = 0, malha, img, ultimo, escala = 1, longeR = [0, 0, 1, 1];
const larga = () => innerWidth > 860, FOLGA = 24; // pedras alem da borda, para os paineis nao cobrirem a cidade
function tamanho() {
  if (mapa !== 'calcada') { // nos outros mapas o pixel e inteiro: uma celula tem 16
    zoomF = Math.max(larga() ? 2 : 1.5, Math.ceil(innerWidth / 1400)); dens = devicePixelRatio >= 1.5 ? 2 : 1; escala = dens; EE = 3.2 * zoomF * dens; JW = Math.ceil(innerWidth / 3.2 / zoomF); JH = Math.ceil(innerHeight / 3.2 / zoomF); cv.width = innerWidth * dens; cv.height = innerHeight * dens; cv.style.width = innerWidth + 'px'; cv.style.height = innerHeight + 'px'; ultimo = new Int32Array(0); vista.width = Math.ceil(innerWidth / zoomF) + 1; vista.height = Math.ceil(innerHeight / zoomF) + 1; vistaI = vista.getContext('2d').createImageData(vista.width, vista.height); vistaD = new Uint32Array(vistaI.data.buffer); return encaixa();
  }
  EE = E;
  const q = Math.max(larga() ? 6 : 5, innerWidth / 440), w = Math.ceil(innerWidth / q), h = Math.ceil(innerHeight / q); escala = E / q;
  if (w !== JW || h !== JH) { JW = w; JH = h; malha = D.tesselar(w, h); cv.width = w * E; cv.height = h * E; cv.style.width = w * q + 'px'; cv.style.height = h * q + 'px'; img = ctx.createImageData(cv.width, cv.height); ultimo = new Int32Array(w * h).fill(-1); }
  encaixa();
}
function encaixa() {
  const alto = (n, e) => document.documentElement.style.setProperty(n, $(e).offsetHeight + 'px'); alto('--topo', '.topo'); alto('--obras', '.ferramentas'); alto('--acao', '.direita');
  const b = e => $(e).getBoundingClientRect(), t = b('.topo').bottom, f = larga() ? innerHeight : b('.ferramentas').top, d = larga() ? b('.ferramentas').right : 0, e = larga() ? b('.direita').left : innerWidth, y1 = larga() ? f : Math.min(f, b('.direita').top), g = larga() ? 14 : 6, h = Math.max(90, Math.min((e - d - 2 * g) * SH / SW, y1 - t - 2 * g)), l = h * SW / SH;
  longeR = [(d + (e - d - l) / 2) * escala, (t + (y1 - t - h) / 2) * escala, l * escala, h * escala];
}
// ---------- a cidade nos outros mapas: duas folhas, uma para cada quadro da agua ----------
const vista = document.createElement('canvas'), tap = new Uint8Array(NN), folhas = [null, null], fila = [], agora = () => performance.now() / 1000; let vistaI, vistaD, folhaC, folhaX, folhaI, trocas = [], agF = null, faixaF = 0, molhouF = 0;
function naFolha([x0, y0, x1, y1], f, ag = null, fr = f) {
  x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(L - 1, x1); y1 = Math.min(H - 1, y1); if (x1 < x0 || y1 < y0) return;
  ESTILOS[mapa](v, ag, fr, { d: folhas[f], x0, y0, x1, y1, mancha: ag ? null : ultima?.pico }); if (!f) folhaX.putImageData(folhaI, 0, 0, x0 * FT, y0 * FT, (x1 - x0 + 1) * FT, (y1 - y0 + 1) * FT);
}
function folhaMuda(a, tudo) {
  if (mapa === 'calcada') return; if (DESENHO[mapa].perfil) tapado(v, tap, P, N); else tap.fill(0);
  if (!folhaC) { folhaC = document.createElement('canvas'); folhaC.width = FW; folhaC.height = FA; folhaX = folhaC.getContext('2d'); folhas[0] = new Uint32Array(FW * FA); folhas[1] = new Uint32Array(FW * FA); folhaI = new ImageData(new Uint8ClampedArray(folhas[0].buffer), FW, FA); tudo = true; }
  if (tudo) { trocas = []; fila.length = 0; naFolha([0, 0, L - 1, H - 1], 0); for (let y = 0; y < H; y += 8) fila.push([0, y, L - 1, y + 7]); return; }
  const q = [Math.max(0, a[0] - 1), Math.max(0, a[1] - 8), Math.min(L - 1, a[2] + 1), Math.min(H - 1, a[3] + 1)], x0 = q[0] * FT, y0 = q[1] * FT, w = (q[2] + 1) * FT - x0, h = (q[3] + 1) * FT - y0, velho = new Uint32Array(w * h); for (let j = 0; j < h; j++) velho.set(folhas[0].subarray((y0 + j) * FW + x0, (y0 + j) * FW + x0 + w), j * w);
  naFolha(q, 0); naFolha(q, 1); if (!calmo) trocas.push({ x0, y0, w, h, velho, cx: (a[0] + a[2] + 1) * FT / 2, cy: (a[1] + a[3] + 1) * FT / 2, t0: agora() });
}
letreiro($('#nome')); vigia(document.body);

// ---------- estado: tudo sai da lista de acoes ----------
const CHAVE = 'garoa-cidade-4';
let acoes = [], ano = 1, hist = [], v, verba, verbo = 'quebrar', ultima, fase = 'seca'; // hist: { n: casas alagadas, fora, al: quais, dia, grau }
let marco = null; // a cidade como estava no comeco do ano, para o desfazer ser rapido
const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ acoes, ano, hist })); } catch { /* sem disco, sem memoria */ } };
const marcadas = al => { const a = []; for (const n of al) a[n] = 1; return a; };
function constroi(ate) {
  const w = G.novaCidade(); let cx = G.VERBA;
  for (let a = 1; a <= ate; a++) { if (a > 1) { const h = hist[a - 2]; cx += G.fechaAno(w, { ...h, al: marcadas(h.al) }).verba; } for (const [q, b, c] of acoes) if (q === a) { const x = G.obra(w, b, c); if (x.ok) cx -= x.custo; } }
  return [w, cx];
}
const refaz = () => { if (marco?.ano !== ano) { const m = acoes; acoes = acoes.filter(a => a[0] < ano); const [w, c] = constroi(ano); acoes = m; marco = { ano, w, c }; } v = structuredClone(marco.w); verba = marco.c; for (const [q, b, c] of acoes) if (q === ano) { const x = G.obra(v, b, c); if (x.ok) verba -= x.custo; } }, valeEm = a => constroi(a)[0];
try { const g = JSON.parse(localStorage.getItem(CHAVE)); if (g?.ano >= 1 && g.ano < 200 && Array.isArray(g.acoes) && g.hist?.length === g.ano - 1 && g.hist.every(h => Array.isArray(h.al) && h.dia)) ({ acoes, ano, hist } = g); } catch { /* jogo novo */ }

// ---------- camera: a cidade inteira ou uma janela de 32 x 32 celulas ----------
let perto = false, camX = 200, camY = 160; // em pedras
const prende = (q, j, n = N) => { const a = -FOLGA, b = n - j + FOLGA; return Math.round(a > b ? (n - j) / 2 : Math.max(a, Math.min(b, q))); }, meio = () => id(Math.max(0, Math.min(L - 1, (camX + JW / 2) / P | 0)), Math.max(0, Math.min(H - 1, (camY + JH / 2) / P | 0)));
function vai(x, y) { perto = true; camX = prende(x * P - JW / 2, JW); camY = prende(y * P - JH / 2, JH, NH); ultimo.fill(-1); mapinha(); onde(); if (passo === 2) guia(); }
function longe() { perto = false; mapinha(); onde(); dica(); }
const mini = $('#mini'), mctx = mini.getContext('2d'); mini.width = N / 2; mini.height = NH / 2;
function mapinha() {
  const g = mapa === 'calcada' && mctx.createImageData(N / 2, NH / 2); if (g) for (let j = 0; j < NH / 2; j++) for (let i = 0; i < N / 2; i++) { const o = (j * N / 2 + i) * 4, k = (j * 2 * N + i * 2) * 3; g.data[o] = cor[k]; g.data[o + 1] = cor[k + 1]; g.data[o + 2] = cor[k + 2]; g.data[o + 3] = 255; }
  document.documentElement.classList.toggle('longe', !perto); if (g) mctx.putImageData(g, 0, 0); else if (folhaC) mctx.drawImage(folhaC, 0, 0, N / 2, NH / 2); if (perto) { mctx.lineWidth = 5; mctx.strokeStyle = '#1b1d22'; mctx.strokeRect(camX / 2, camY / 2, JW / 2, JH / 2); mctx.lineWidth = 2.5; mctx.strokeStyle = '#f0bf3a'; mctx.strokeRect(camX / 2, camY / 2, JW / 2, JH / 2); }
  $('#todo').textContent = 'Ver a cidade inteira'; $('#todo').hidden = !perto;
}

// ---------- camada seca, com troca pedra a pedra ----------
let velha = null; const vez = new Float32Array(NN), manchaDe = new Float32Array(NN);
function redesenha(c, folga = 3) { // com uma celula, so a vizinhanca dela
  const t = performance.now() / 1000; velha = velha ? (velha.set(cor), velha) : null; let a = [0, 0, L - 1, H - 1], de = null;
  if (c != null) { const x = c % L, y = c / L | 0; a = [x - folga, y - folga, x + folga, y + folga]; de = [(x + .5) * P, (y + .5) * P]; }
  D.cidade(v, ...a); folhaMuda(a, c == null); if (!velha) { velha = cor.slice(); return; }
  const l = (q, n) => Math.max(0, Math.min(n, q)), x0 = l((a[0] - 1) * P, N), x1 = l((a[2] + 5) * P, N), y0 = l((a[1] - 4) * P, NH), y1 = l((a[3] + 4) * P, NH);
  for (let j = y0; j < y1; j++) for (let i = x0; i < x1; i++) { const k = j * N + i, o = k * 3; vez[k] = velha[o] === cor[o] && velha[o + 1] === cor[o + 1] && velha[o + 2] === cor[o + 2] ? 0 : t + (de ? Math.min(1.1, Math.hypot(i - de[0], j - de[1]) * .035) + hash(k, 9) * .22 : hash(k, 9) * .6); }
}
function marca(s) { for (let k = 0; k < NN; k++) manchaDe[k] = D.le(s.pico, k); }

// ---------- carros que boiam ----------
let carros = [];
function estaciona() {
  carros = [];
  for (let c = 0; c < TUDO; c++) { if (v.dono[c] >= 0 || R.sobElevado(v, c) || (v.chao[c] === 'patio' && naPista(c))) continue; const h = hash(c, 21), ch = v.chao[c], x = c % L, y = c / L | 0; if ((ch === 'patio' && h < .5) || (ch === 'avenida' && h < .16) || (ch === 'rua' && h < .06)) carros.push({ rua: ch !== 'patio', x: x + .2, y: y + .2 + (ch === 'patio' ? 0 : hash(c, 22) * .3), deitado: v.hor[c] || ch === 'patio' && h < .25, cor: [K.branco, K.prata, K.verm, K.preto, K.branco][Math.floor(hash(c, 23) * 5)] }); }
}
function boia(s, dt) {
  for (const a of carros) {
    const cx = Math.floor(a.x + .3), cy = Math.floor(a.y + .3); if (cx < 0 || cy < 0 || cx >= L || cy >= H) continue;
    const c = id(cx, cy), d = s.d[c] - (R.FUNDO[v.chao[c]] || 0); if (d < .22) continue;
    const vx = (s.qx[c] || 0) / s.d[c], vy = (s.qy[c] || 0) / s.d[c], m = Math.hypot(vx, vy) || 1, f = Math.min(1, m) * .9 * dt / m;
    const vai = (x, y) => { const i = Math.floor(x + .3), j = Math.floor(y + .3); return i >= L || (i >= 0 && j >= 0 && j < H && v.dono[id(i, j)] < 0); };
    if (vai(a.x + vx * f, a.y)) a.x += vx * f; if (vai(a.x, a.y + vy * f)) a.y += vy * f;
  }
}

// ---------- quem esta indo e voltando do Centro ----------
let traf, viajantes = [], bondes = [];
const { E0, T0 } = V, lugar = n => n >= E0 ? [R.ELEV_X, R.ELEV_Y + n - E0] : [n % L, n / L | 0], solta = () => id(Math.random() * L | 0, Math.random() * H | 0);
function rota(prox, n) { const r = []; for (let i = 0; n >= 0 && n < T0 && i < 300; i++) { r.push(n); n = prox[n]; } return r; }
function parte() {
  const onibus = Math.random() < .14, [casas, ol, sn] = traf.rotas; let r;
  if (onibus) { let c = traf.de[solta()]; for (let i = 0; i < 40; i++) { const q = solta(); if (v.faixa[q]) { c = q; break; } } r = rota(casas.bus.prox, c); }
  else { const w = Math.random() * (traf.passam + traf.carros * G.FAMILIAS + 1); if (w < ol.vai) r = rota(ol.carro.prox, ol.o); else if (w < ol.vai + sn.vai) r = rota(sn.carro.prox, sn.o); else { let i; for (let q = 0; q < 9; q++) { i = Math.random() * v.predios.length | 0; if (v.predios[i].casa) break; } const p = v.predios[i]; r = rota(casas.carro.prox, traf.de[id(p.x, p.y)]); } }
  if (r.length < 3) return; if (Math.random() < .5) r.reverse();
  viajantes.push({ r, i: 0, f: 0, onibus, cor: [K.branco, K.prata, K.verm, K.cinza, K.branco][Math.random() * 5 | 0], v: 1 });
}
function trafega(dt) {
  const quer = Math.min(520, Math.round((traf.passam + traf.carros * G.FAMILIAS) / 4.5) + 20);
  const vazia = !viajantes.length, n = vazia ? quer : Math.ceil(dt * 90);
  for (let k = 0; k < n && viajantes.length < quer; k++) { const m = viajantes.length; parte(); if (vazia && viajantes.length > m) { const a = viajantes[m]; a.i = Math.random() * (a.r.length - 1) | 0; } }
  for (const a of viajantes) { const n = a.r[a.i], q = (a.onibus ? traf.cbus : traf.custo)[n]; a.v = Math.max(.35, Math.min(7, 1 / (q < 1e8 ? q : 3))); a.f += a.v * dt; while (a.f >= 1) { a.f--; a.i++; } }
  viajantes = viajantes.filter(a => a.i < a.r.length - 1);
  const p = v.trilho.filter(t => t.falta <= 0); if (bondes.length !== p.length) bondes = p.map((t, i) => ({ h: t.h, de: t.de, u: 3 + i * 7 % 24, s: i % 2 ? -1 : 1 }));
  for (const b of bondes) { b.u += b.s * dt * 3.4; if (b.u > 29.8) b.s = -1; if (b.u < 0) b.s = 1; }
}
const desdeFalha = [0, 0], parou = (i, tipo) => { desdeFalha[i] = performance.now() / 1000; Som.falha(tipo); };
function poeCarro(x, y, w, h, cor, alto, vidro, freio) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= N || Y >= NH) continue; const k = Y * N + X; if ((teto[k] || tap[k]) && !alto) continue; const m = w > h ? i : j; sobre[k] = m === freio ? K.verm : vidro(m) ? K.preto : cor; topo[k] = 1; } }
function poeTrafego() {
  for (const a of viajantes) {
    const [x0, y0] = lugar(a.r[a.i]), [x1, y1] = lugar(a.r[a.i + 1] ?? a.r[a.i]), alto = a.r[a.i] >= E0 && a.r[a.i + 1] >= E0, x = (x0 + (x1 - x0) * a.f) * P, y = (y0 + (y1 - y0) * a.f) * P, h = y0 === y1, s = h ? Math.sign(x1 - x0) : Math.sign(y1 - y0), c = a.onibus ? 5 : 3, lento = a.v < 1.7 && !a.onibus;
    const cor = a.onibus ? K.amar : a.cor, vid = a.onibus ? m => m % 2 === 1 : m => m === 1, fr = lento ? (s > 0 ? 0 : c - 1) : -1;
    if (h) poeCarro(Math.round(x), Math.round(y) + (s > 0 ? 3 : alto ? 1 : 0), c, alto ? 1 : 2, cor, alto, vid, fr); else poeCarro(Math.round(x) + (alto ? (s > 0 ? 1 : 3) : s > 0 ? 0 : 3), Math.round(y), alto ? 1 : 2, c, cor, alto, vid, fr);
  }
  for (const b of bondes) { const x = b.de % L, y = b.de / L | 0, u = Math.round(b.u * P); if (b.h) poeCarro(x * P + u, y * P + 1, 11, 3, K.verm, false, m => m % 3 === 1, -1); else poeCarro(x * P + 1, y * P + u, 3, 11, K.verm, false, m => m % 3 === 1, -1); }
}

// ---------- bichos ----------
const PORTE = { 'Jataí': 16, 'Vaga-lume': 16 }, corpos = {}, corpo = n => corpos[n] ||= reduz(n, PORTE[n] || 24);
let zoo = [], soltos = [];
function solta_bichos() {
  zoo = vePorPerto(v); soltos = soltos.filter(a => zoo.some(b => b.veio && b.nome === a.nome));
  for (const b of zoo) if (b.veio) { const meus = soltos.filter(a => a.nome === b.nome); for (const a of meus) a.onde = b.onde; for (let i = meus.length; i < 4; i++) { const c = b.onde[hash(i, BICHOS.findIndex(q => q.nome === b.nome), 700) * b.onde.length | 0]; soltos.push({ nome: b.nome, onde: b.onde, x: c % L + .5, y: (c / L | 0) + .5, para: null, s: 1, espera: i }); } }
}
function passeia(dt) { for (const a of soltos) { if ((a.espera -= dt) > 0) continue; if (!a.para) { const l = []; for (let i = 0; i < 40; i++) { const c = a.onde[Math.random() * a.onde.length | 0], x = c % L + .5, y = (c / L | 0) + .5; if (Math.hypot(x - a.x, y - a.y) < 3) l.push([x, y]); } if (!l.length) { a.espera = 2; continue; } a.para = l[0]; a.s = a.para[0] < a.x ? -1 : 1; } const d = Math.hypot(a.para[0] - a.x, a.para[1] - a.y), p = dt * .8; if (d <= p) { [a.x, a.y] = a.para; a.para = null; a.espera = 1 + Math.random() * 4; } else { a.x += (a.para[0] - a.x) / d * p; a.y += (a.para[1] - a.y) / d * p; } } }
function poeBichos() { const agora = performance.now(); for (const a of soltos) {
  if (a.pisca > agora && agora % 700 < 450) { const cx = Math.round(a.x * P), cy = Math.round(a.y * P); for (let d = -13; d <= 13; d++) for (const [i, j] of [[d, -13], [d, 13], [-13, d], [13, d]]) { const X = cx + i, Y = cy + j; if (X >= 0 && Y >= 0 && X < N && Y < NH) { sobre[Y * N + X] = K.amar; topo[Y * N + X] = 1; } } }
  const x0 = Math.round(a.x * P), pula = a.para && agora % 360 < 180 ? 1 : 0, y0 = Math.round(a.y * P) + 4 - pula; for (const [i, j, q] of corpo(a.nome)) poe(x0 + (a.s > 0 ? i : -i), y0 + j, q); } }

// ---------- caminhao de mudanca: um por casa que perdeu gente ----------
let mudancas = [];
function muda(lista) {
  mudancas = lista.slice(0, 16).map(([n], i) => {
    const p = v.predios[n]; let m = 1e9, r = null;
    for (let c = 0; c < TUDO; c++) { const ch = v.chao[c]; if ((ch !== 'rua' && ch !== 'avenida') || v.dono[c] >= 0) continue; const x = c % L, y = c / L | 0, d = Math.hypot(x - p.x, y - p.y); if (d < m) { m = d; r = [x, y]; } }
    if (!r) return null; const [x, y] = r, deitado = !!v.hor[id(x, y)];
    return { x, y, deitado, s: deitado ? (x < L / 2 ? -1 : 1) : (y < H / 2 ? -1 : 1), espera: 1 + i * .45, vida: 9 };
  }).filter(Boolean);
}
function anda(dt) { for (const m of mudancas) if ((m.espera -= dt) < 0) { m.vida -= dt; if (m.deitado) m.x += m.s * dt * 3.2; else m.y += m.s * dt * 3.2; } mudancas = mudancas.filter(m => m.vida > 0 && m.x > -1 && m.y > -1 && m.x < L && m.y < H); }

// ---------- pintura ----------
const sobre = new Array(NN), topo = new Uint8Array(NN);
function pinta(q, r, g, b) {
  r |= 0; g |= 0; b |= 0; const cod = r << 16 | g << 8 | b; if (ultimo[q] === cod) return; ultimo[q] = cod;
  const { junta, ini, lista } = malha, d = img.data, w = .93 + hash(q, 5) * .14;
  for (let k = ini[q]; k < ini[q + 1]; k++) { const p = lista[k], j = junta[p], o = p * 4; if (!j) { d[o] = r * .22 + 48; d[o + 1] = g * .22 + 47; d[o + 2] = b * .22 + 45; } else { const f = j === 1 ? w * .84 : j === 3 ? w * 1.07 : w; d[o] = r * f; d[o + 1] = g * f; d[o + 2] = b * f; } d[o + 3] = 255; }
}
// a moldura da cidade de longe: uma vez so, em pedra
const moldada = (() => { const c = document.createElement('canvas'), m = D.tesselar(SW, SH), g = c.getContext('2d'); c.width = SW * E; c.height = SH * E; const d = g.createImageData(c.width, c.height); for (let q = 0; q < SW * SH; q++) { const i = q % SW, j = q / SW | 0; if (i >= MOLD && j >= MOLD && i < SW - MOLD && j < SH - MOLD) continue; const z = D.moldura(q), w = .93 + hash(q, 5) * .14; for (let k = m.ini[q]; k < m.ini[q + 1]; k++) { const p = m.lista[k], u = m.junta[p], f = u === 1 ? w * .84 : u === 3 ? w * 1.07 : w; for (let n = 0; n < 3; n++) d.data[p * 4 + n] = u ? z[n] * f : z[n] * .22 + 47; d.data[p * 4 + 3] = 255; } } g.putImageData(d, 0, 0); return c; })();
tamanho(); const inteira = document.createElement('canvas'); inteira.width = N; inteira.height = NH; const ictx = inteira.getContext('2d'), iimg = ictx.createImageData(N, NH); iimg.data.fill(255);
const LARANJA = [222, 118, 44], CURVA = [128, 130, 132];
let sim = null, escuta = 0, escutando = null, lupa = 'rio', corCasa = [], avisadas = [], foco = null, mira = [N / 2, NH / 2], garoa = false, passoT = .04, breu = 0, quadroN = 0;
let RR = 0, GG = 0, BB = 0, limpo = 0, quente = null;
const prof = new Float64Array(TUDO), dx = new Float64Array(TUDO), dy = new Float64Array(TUDO);
const poe = (x, y, q) => { if (x >= 0 && y >= 0 && x < N && y < NH) { const k = y * N + x; sobre[k] = q; topo[k] = 1; } };
function quadro(t) {
  quadroN++; sobre.fill(null); topo.fill(0);
  const s = sim, forca = s ? A.pulso(s.t) / 1.57 : 0, chovendo = s ? forca : 0;
  if (!s) { poeTrafego(); if (!evento) poeBichos(); }
  Trem.desenha(v, t, desdeFalha, poe, !perto);
  if (evento) B.desenha(evento, evento.t, poe);
  for (const a of carros) { if (!s && a.rua) continue; const x = Math.round(a.x * P), y = Math.round(a.y * P), w = a.deitado ? 4 : 2, h = a.deitado ? 2 : 4; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < N && Y < NH && !teto[Y * N + X] && !tap[Y * N + X]) { const m = a.deitado ? i : j; sobre[Y * N + X] = m === 1 ? (a.cor === K.preto ? K.cinza : K.preto) : a.cor; } } }
  if (!s) {
    for (const m of mudancas) { const x = Math.round(m.x * P) + (m.deitado ? 0 : 1), y = Math.round(m.y * P) + (m.deitado ? 1 : 0), w = m.deitado ? 5 : 3, h = m.deitado ? 3 : 5; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= N || Y >= NH) continue; const a = m.deitado ? i : j, frente = m.s > 0 ? a === 4 : a === 0; sobre[Y * N + X] = frente ? K.verm : (a === 2 ? K.barro2 : K.branco); topo[Y * N + X] = 1; } }
    if (Math.sin(t * 3.4) > -.2) for (const n of avisadas) { const p = v.predios[n], i = p.x * P + (p.w * P >> 1) - 1, j = p.y * P + (p.h * P >> 1) - 1; for (const [a, b, q] of [[0, 0, K.branco], [1, 0, K.branco], [0, 1, K.verm], [1, 1, K.verm]]) { sobre[(j + b) * N + i + a] = q; topo[(j + b) * N + i + a] = 1; } } // placa de aluga-se
  }
  if (s) {
    for (let c = 0; c < TUDO; c++) { const d = s.d[c]; prof[c] = Math.max(0, d - (R.FUNDO[v.chao[c]] || 0)); const m = Math.hypot(s.qx[c], s.qy[c]) + 1e-6, f = Math.min(1, m / Math.max(d, .01)); dx[c] = s.qx[c] / m * f; dy[c] = s.qy[c] / m * f; }
    // quem mora em casa alagada sobe no telhado
    s.alagou.forEach((a, n) => { if (!a) return; const p = v.predios[n], i = p.x * P + (p.w * P >> 1) - (p.w > 1 ? 1 : 0), j = p.y * P + (p.h * P >> 1) - (p.h > 1 ? 1 : 0); const cor = [K.amar, K.branco][n & 1]; for (const [a2, b2, q] of [[0, 0, cor], [1, 0, cor], [0, -1, K.barroE], [1, -1, K.barroE]]) { const k = (j + b2) * N + i + a2; sobre[k] = q; topo[k] = 1; } if (Math.sin(t * 7 + n) > 0) { const k = (j - 2) * N + i - 1; if (k >= 0) { sobre[k] = cor; topo[k] = 1; } } });
  }
  breu += ((s ? .24 : 0) - breu) * .12; const luz = 1 - Math.round(breu * 50) / 50;
  if (escutando) lupa = escutando; escuta = escutando ? Math.min(N * 1.5, escuta + passoT * (perto ? 230 : 620)) : Math.max(0, escuta - passoT * (perto ? 400 : 1400));
  const alvo = verbo !== 'mao' && foco && perto && fase === 'seca' && !escutando ? R.avalia(v, verbo, foco.c) : null, oferta = v.prop && fase === 'seca', cel = oferta ? (v.prop.set ||= new Set(v.prop.celulas)) : !alvo?.ok && guiaCel && fase === 'seca' ? guiaCel : alvo ? new Set(alvo.celulas) : null, podeAlvo = oferta || (cel && cel === guiaCel) ? Math.sin(t * 5) > -.3 : alvo?.ok && alvo.custo <= verba;
  const mostraRio = verbo === 'abrir' && fase === 'seca', curva = D.curva(v.alt);
  const lente = (k, i, j, cx, cy, c, ch, so) => {
      let z = null;
      if (lupa === 'aluguel') { const n = v.dono[c]; z = n >= 0 && teto[k] ? corCasa[n] : null; }
      else if (lupa === 'calor') { const h = D.le(quente.t, k); z = h < 34 ? K.azulC : h < 38 ? K.verde : h < 41 ? K.verdeC : h < 43.5 ? K.amar : h < 45.5 ? LARANJA : K.verm; const w = teto[k] ? .8 : 1; z = [z[0] * w, z[1] * w, z[2] * w]; }
      else if (lupa === 'transito' && D.VIA[c]) z = v.trens[D.VIA[c] - 1].falha ? K.verm : K.branco;
      else if (lupa === 'transito') { const e = R.sobElevado(v, c), f = e ? (V.elevadoInteiro(v) ? traf.carga[E0 + cy - R.ELEV_Y] : -1) : V.pista(v, c) ? traf.carga[c] : -1; z = f < 0 ? null : v.tri[c] ? K.branco : v.faixa[c] ? K.azulC : f < .55 ? K.verde : f < .95 ? K.amar : K.verm; if (z && so && topo[k]) z = [z[0] * .45, z[1] * .45, z[2] * .45]; }
      else if (D.RIO.d[k] < .55) z = D.RIO.d[k] > .4 ? (ch === 'rio' ? K.verde : K.branco) : Math.sin(D.RIO.s[k] * 5 - t * 5 + D.RIO.d[k] * 5) > .2 ? K.azulC : K.azul;
      else if (D.VELHO[k] < 1.1) z = D.VELHO[k] > .95 ? K.prata : Math.sin(cy * 2 + t * 3 + D.VELHO[k] * 4) > .3 ? K.azul : K.azulE; else if (D.TUNEL[c] && (i % P === 2 || j % P === 2)) z = K.amar; else if (curva[k]) z = CURVA;
      return z;
  };
  const tinge = (k, i, j) => {
    const cx = i / P | 0, cy = j / P | 0, c = cy * L + cx, ch = v.chao[c], o = k * 3; let q = cor, u = o;
    let r, g, b; if (vez[k] && t < vez[k]) q = velha; r = q[u]; g = q[u + 1]; b = q[u + 2]; if (vez[k] && t >= vez[k]) { if (t < vez[k] + .13) { r = 44; g = 42; b = 40; } else vez[k] = 0; }
    const fundo = ch === 'canal' || ch === 'lago', canal = !vez[k] && !teto[k] && !ponte[k] && (ch === 'rio' ? D.RIO.d[k] < .4 : fundo);
    if (canal && !fundo) { const f = Math.sin(D.RIO.d[k] * 26 - 2 + D.noise(D.RIO.s[k] * 1.3 - t * (s ? 1.5 : .6), D.RIO.d[k] * 5, 3) * 6), z = f > .5 ? K.azulC : f > -.4 ? K.azul : K.azulE; r = z[0]; g = z[1]; b = z[2]; }
    else if (fundo && canal) { const f = 1 + .22 * (D.noise(i * .3, j * .3 + t * (ch === 'canal' ? 1.6 : .4), 3) - .5); r *= f; g *= f; b *= f; }
    else if (!s && !teto[k]) { const m = manchaDe[k] - .07 + (hash(k, 12) - .5) * .06; if (m > 0 && v.dono[c] < 0) { const a = Math.min(.62, .3 + m * .7) * (hash(k, 13) < .22 ? .3 : 1); r += (K.barro[0] - r) * a; g += (K.barro[1] - g) * a; b += (K.barro[2] - b) * a; } }
    const so = sobre[k]; if (so && !topo[k] && !canal) { r = so[0]; g = so[1]; b = so[2]; }
    if (s && !teto[k] && (prof[c] > .004 || !perto || D.le(prof, k) > .006)) {
      const h = D.le(prof, k) + (hash(k, 14) - .5) * .02;
      if (h > .006) {
        const fl = (t * .8 + D.noise(i * .06, j * .06, 15) * 4), w0 = fl % 4, m = D.noise((i - D.le(dx, k) * w0 * 9) * .33, (j - D.le(dy, k) * w0 * 9) * .33, 7 + Math.floor(fl / 4) % 5);
        if (h < .06) { if (h > .017 && m > .56) { r = K.barro2[0]; g = K.barro2[1]; b = K.barro2[2]; } else { const w = Math.min(1, h / .03) * .34; r *= 1 - w; g *= 1 - w; b *= 1 - w * .9; } }
        else if (!(so && h < 1.4)) { const z = canal ? (m > .6 ? K.barro2 : m > .35 && !fundo ? K.azul : K.barro) : h > .6 ? (m > .68 ? K.barro2 : m > .42 ? K.barro : K.barroE) : (m > .7 ? K.branco : m > .5 ? K.barro2 : K.barro); r = z[0]; g = z[1]; b = z[2]; if (z === K.branco) { r *= .82; g *= .74; b *= .6; } }
      }
    }
    if (so && topo[k]) { r = so[0]; g = so[1]; b = so[2]; }
    r *= luz; g *= luz; b *= luz * (1 + breu * .1);
    if (!calmo) { const x = hash(k, quadroN >> 1, 31); if (chovendo && x < .003 + chovendo * .02) { r += (238 - r) * .8; g += (236 - g) * .8; b += (232 - b) * .8; } else if (garoa && !s && x < .0035) { r += (197 - r) * .7; g += (230 - g) * .7; b += (236 - b) * .7; } }
    if (escuta && Math.hypot(i - mira[0], j - mira[1]) < escuta) {
      const z = lente(k, i, j, cx, cy, c, ch, so);
      if (z) { r = z[0]; g = z[1]; b = z[2]; } else { r = r * .2 + 8; g = g * .2 + 9; b = b * .2 + 12; }
    } else if (mostraRio && D.RIO.d[k] < .4 && ch !== 'rio' && (i + j) % 2 === 0 && Math.sin(D.RIO.s[k] * 4 - t * 4) > -.5) { r = K.azulC[0]; g = K.azulC[1]; b = K.azulC[2]; }
    if (cel?.has(c)) { const x = i % P, y = j % P, fora = (a, b2) => a < 0 || b2 < 0 || a >= L || b2 >= H || !cel.has(id(a, b2)); if ((x === 0 && fora(cx - 1, cy)) || (x === 4 && fora(cx + 1, cy)) || (y === 0 && fora(cx, cy - 1)) || (y === 4 && fora(cx, cy + 1))) { const z = podeAlvo ? K.amar : oferta || cel === guiaCel ? K.preto : K.verm; r = z[0]; g = z[1]; b = z[2]; } }
    RR = r > 255 ? 255 : r; GG = g > 255 ? 255 : g; BB = b > 255 ? 255 : b;
  };
  const tr0 = evento && !calmo ? B.treme(evento, evento.t) : 0, sx = tr0 ? Math.round((Math.random() - .5) * 2 * tr0) : 0, sy = tr0 ? Math.round((Math.random() - .5) * 2 * tr0) : 0;
  if (mapa !== 'calcada') return quadroFolha(t, s, { cel, podeAlvo, oferta, luz, mostraRio, chovendo, lente, sx, sy });
  if (perto) {
    for (let y = 0; y < JH; y++) for (let x = 0; x < JW; x++) {
      const i = camX + sx + x, j = camY + sy + y;
      if (i < 0 || j < 0 || i >= N || j >= NH) { const a = Math.max(-i, -j, i - N + 1, j - NH + 1), z = a === 1 || a === 5 ? K.preto : a === 2 || a === 4 ? K.branco : a === 3 ? ((i + j + 600) % 6 < 3 ? K.preto : K.branco) : null, q = z ? 1 : 26 + hash(i & 1023, j & 1023, 4) * 8; if (z) pinta(y * JW + x, z[0] * luz, z[1] * luz, z[2] * luz); else pinta(y * JW + x, q, q + 1, q + 4); continue; }
      tinge(j * N + i, i, j); pinta(y * JW + x, RR, GG, BB);
    }
    ctx.putImageData(img, 0, 0); return;
  }
  const pula = s ? 4 : 2, d = iimg.data; // de longe, uma parte das fileiras por quadro
  for (let j = quadroN % pula; j < NH; j += pula) for (let i = 0; i < N; i++) { const k = j * N + i; tinge(k, i, j); const o = k * 4; d[o] = RR; d[o + 1] = GG; d[o + 2] = BB; }
  ictx.putImageData(iimg, 0, 0); const [X0, Y0, LG, AL] = longeR, M = AL * MOLD / SH, W = LG - 2 * M, HT = AL - 2 * M; ctx.fillStyle = getComputedStyle(document.documentElement).getPropertyValue('--fundo'); ctx.fillRect(0, 0, cv.width, cv.height); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(moldada, X0, Y0, LG, AL); ctx.drawImage(inteira, X0 + M + sx * 2, Y0 + M + sy * 2, W, HT); nomeia(t);
}
function nomeia(t) {
  const [X0, Y0, LG, AL] = longeR, M = AL * MOLD / SH, W = LG - 2 * M, Q = escala, fz = Math.max(larga() ? 11 : 8, Math.min(20, W / Q / 48)) * Q, [fd, lt] = DESENHO[mapa].placa;
  ctx.font = `600 ${fz}px Plex, sans-serif`; ctx.textBaseline = 'middle';
  R.REGIOES.forEach((n0, z) => { const n = tr(n0); const lado = W / COLS, x = X0 + M + z % COLS * lado, y = Y0 + M + (z / COLS | 0) * lado, aqui = (foco && R.regiao(foco.c) === z) || (z === ELEVADO && PASSOS[passo]?.ok && passo === 2 && Math.sin(t * 5) > -.3); ctx.fillStyle = aqui ? '#f0bf3a' : fd; const l = ctx.measureText(n).width; ctx.fillRect(x + fz * .35, y + fz * .35, l + fz * .7, fz * 1.4); ctx.fillStyle = aqui ? '#1b1d22' : lt; ctx.fillText(n, x + fz * .7, y + fz * 1.09); if (aqui) { ctx.lineWidth = 3 * Q; ctx.strokeStyle = '#f0bf3a'; ctx.strokeRect(x + 1.5 * Q, y + 1.5 * Q, lado - 3 * Q, lado - 3 * Q); } });
}

// ---------- os outros mapas, pixel a pixel ----------
const hex32 = h => { const n = parseInt(h.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; }, rgb32 = (r, g, b) => (255 << 24 | b << 16 | g << 8 | r) >>> 0;
let tintas = new WeakMap();
function tinta(q) { // a cor de quem anda no mapa, no tom de cada desenho
  let c = tintas.get(q); if (c !== undefined) return c; let [r, g, b] = q; if (mapa === 'disquete' && r > g * 1.7 && r > b * 1.7) [r, g, b] = [170, 0, 0]; else if (mapa === 'disquete') { let m = 1e9, z = null; for (let n = 0; n < 16; n++) { const i = n > 7 ? 85 : 0, p = n === 6 ? [170, 85, 0] : [(n & 4 ? 170 : 0) + i, (n & 2 ? 170 : 0) + i, (n & 1 ? 170 : 0) + i], d = (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2; if (d < m) { m = d; z = p; } } [r, g, b] = z; } else if (mapa === 'candeia') { r *= .85; g *= .78; b *= .68; } c = rgb32(r | 0, g | 0, b | 0); tintas.set(q, c); return c;
}
function molhaFolha(t) { // na chuva, a folha e refeita aos poucos com a agua de agora
  const fr = calmo ? 0 : Math.floor(t * 2.2) & 1; agF ||= new Uint8Array(TUDO); for (let c = 0; c < TUDO; c++) agF[c] = Math.min(9, prof[c] * 10 + .5);
  if (perto) { if (t - molhouF > .16 || t < molhouF) { molhouF = t; naFolha([Math.floor(camX / P) - 1, Math.floor(camY / P) - 1, Math.ceil((camX + JW) / P) + 1, Math.ceil((camY + JH) / P) + 1], 0, agF, fr); } }
  else { naFolha([0, faixaF, L - 1, faixaF + 7], 0, agF, fr); faixaF = (faixaF + 8) % H; }
}
function quadroFolha(t, s, { cel, podeAlvo, oferta, luz, mostraRio, chovendo, lente, sx, sy }) {
  if (s) { molhaFolha(t); trocas = []; } else if (fila.length) naFolha(fila.shift(), 1);
  const est = DESENHO[mapa], sep = c => c * luz, azul = tinta(K.azulC), borda = cel ? tinta(podeAlvo ? K.amar : oferta || cel === guiaCel ? K.preto : K.verm) : 0;
  const naBorda = (cx, cy, x, y, m, n) => { const f = (a, b) => a < 0 || b < 0 || a >= L || b >= H || !cel.has(id(a, b)); return (x < m && f(cx - 1, cy)) || (x >= n - m && f(cx + 1, cy)) || (y < m && f(cx, cy - 1)) || (y >= n - m && f(cx, cy + 1)); };
  const pinga = (d, w, h, n) => { if (calmo) return; for (let q = 0; q < n; q++) { let x = Math.random() * w | 0, y = Math.random() * h | 0; for (let k = 0; k < 6 && y < h && x >= 0; k++, y++) { if (k === 3) x--; const o = y * w + x, p = d[o]; if (p >>> 24) d[o] = rgb32((p & 255) * .4 + 136 | 0, (p >> 8 & 255) * .4 + 142 | 0, (p >> 16 & 255) * .4 + 146 | 0); } } };
  if (perto) {
    const RW = vista.width, RH = vista.height, x0 = Math.round(camX * 3.2) + sx * 3, y0 = Math.round(camY * 3.2) + sy * 3, d = folhas[s || calmo || fila.length ? 0 : Math.floor(t * 1.6) & 1], o = vistaD, fora = hex32(est.fundo), mold = hex32(est.moldura), poeira = rgb32(60, 56, 52); trocas = trocas.filter(q => t < q.t0 + 2.2);
    for (let Y = 0; Y < RH; Y++) { const y = y0 + Y, j = y * 5 >> 4, cy = y >> 4; for (let X = 0; X < RW; X++) {
      const x = x0 + X, u = Y * RW + X; if (x < 0 || y < 0 || x >= FW || y >= FA) { const a = Math.max(-x, -y, x - FW + 1, y - FA + 1); o[u] = a < 4 || (a > 6 && a < 9) ? mold : fora; continue; }
      const i = x * 5 >> 4, k = j * N + i, cx = x >> 4, c = cy * L + cx; let p = d[y * FW + x];
      for (const q of trocas) { const a = x - q.x0, b = y - q.y0; if (a < 0 || b < 0 || a >= q.w || b >= q.h) continue; const old = q.velho[b * q.w + a]; if (old === folhas[0][y * FW + x]) continue; const tt = q.t0 + Math.min(1.5, Math.hypot(x - q.cx, y - q.cy) * .009) + hash(k, 9) * .25; if (t < tt) p = old; else if (t < tt + .13) p = poeira; }
      const so = sobre[k]; if (so) p = tinta(so);
      if (escuta && Math.hypot(i - mira[0], j - mira[1]) < escuta) { const z = lente(k, i, j, cx, cy, c, v.chao[c], so), l = ((p & 255) + (p >> 8 & 255) + (p >> 16 & 255)) / 765; if (z) { const f = .5 + l * .55; p = rgb32(Math.min(255, z[0] * f) | 0, Math.min(255, z[1] * f) | 0, Math.min(255, z[2] * f) | 0); } else p = rgb32(l * 46 + 8 | 0, l * 46 + 9 | 0, l * 48 + 12 | 0); }
      else if (mostraRio && D.RIO.d[k] < .4 && v.chao[c] !== 'rio' && (i + j) % 2 === 0 && Math.sin(D.RIO.s[k] * 4 - t * 4) > -.5) p = azul;
      if (cel?.has(c) && naBorda(cx, cy, x & 15, y & 15, 2, 16)) p = borda;
      o[u] = luz < 1 ? rgb32(sep(p & 255) | 0, sep(p >> 8 & 255) | 0, sep(p >> 16 & 255) | 0) : p;
    } }
    pinga(o, RW, RH, chovendo ? RW * RH * chovendo / 700 : garoa && !s ? RW * RH / 2600 : 0);
    vista.getContext('2d').putImageData(vistaI, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(vista, 0, 0, RW * zoomF * dens, RH * zoomF * dens); return;
  }
  const [X0, Y0, LG, AL] = longeR, M = AL * MOLD / SH, W = LG - 2 * M, HT = AL - 2 * M, d = new Uint32Array(iimg.data.buffer);
  for (let j = 0, k = 0; j < NH; j++) for (let i = 0; i < N; i++, k++) {
    const so = sobre[k]; let p = so ? tinta(so) : 0; const cx = i / P | 0, cy = j / P | 0, c = cy * L + cx;
    if (escuta && Math.hypot(i - mira[0], j - mira[1]) < escuta) { const z = lente(k, i, j, cx, cy, c, v.chao[c], so); p = z ? (rgb32(z[0] | 0, z[1] | 0, z[2] | 0) & 0xffffff | 0xd0000000) >>> 0 : 0xc80c0908; }
    else if (mostraRio && D.RIO.d[k] < .4 && v.chao[c] !== 'rio' && (i + j) % 2 === 0) p = azul;
    if (cel?.has(c) && naBorda(cx, cy, i % P, j % P, 1, P)) p = borda; d[k] = p;
  }
  ictx.putImageData(iimg, 0, 0); ctx.fillStyle = est.fundo; ctx.fillRect(0, 0, cv.width, cv.height); const X = X0 + M + sx * 2, Y = Y0 + M + sy * 2, m = M * .5; ctx.fillStyle = est.moldura; ctx.fillRect(X - m, Y - m, W + 2 * m, HT + 2 * m);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(folhaC, X, Y, W, HT); ctx.drawImage(inteira, X, Y, W, HT); if (luz < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - luz})`; ctx.fillRect(X, Y, W, HT); }
  const n = calmo ? 0 : chovendo ? 700 * chovendo : garoa && !s ? 160 : 0; ctx.fillStyle = 'rgba(230,236,240,.7)'; for (let q = 0; q < n; q++) ctx.fillRect(X + Math.random() * W, Y + Math.random() * (HT - 7 * escala), escala, 6 * escala); nomeia(t);
}

// ---------- painel ----------
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const ICHUVA = () => ultima?.alagou;
let preve = [];
let sujo = 0, alag = [], tira = [];
function contas() { // o que custa caro: transito, aluguel, calor e mapinha
  sujo = 0; traf = V.transito(v); preve = G.previsao(v, ICHUVA()); quente = calor(v); avisadas = [];
  corCasa = v.predios.map((p, n) => { if (!v.vivo[n]) return null; if (v.g.prot[n]) return K.azulC; if (!v.g.fam[n]) return null; if (v.g.sairam[n] >= v.g.fam[n]) return K.branco; if (v.g.aviso[n]) { avisadas.push(n); return K.verm; } return v.g.renda[n] - preve[n] < 6 ? K.amar : K.verde; });
  alag = R.REGIOES.map(() => 0); tira = R.REGIOES.map(() => 0); (ultima?.alagou || []).forEach((a, n) => { if (a) alag[reg(n)]++; }); v.predios.forEach((p, n) => { const g = v.g; tira[reg(n)] += g.prot[n] ? g.prot[n].tem : v.vivo[n] ? g.fam[n] - g.sairam[n] : 0; });
  $('#dia').textContent = V.relogio(traf.dia); $('#era').textContent = 'por dia em viagem'; $('#dia').title = `No começo: ${V.relogio(G.HOJE)}`;
  $('#grau').textContent = quente.max.toFixed(1).replace('.', ',') + '°'; $('#praca').textContent = `mais quente: ${R.REGIOES[quente.pior]}`;
  $('#avisos').textContent = avisadas.length ? `Aluga-se: ${plural(avisadas.length, 'endereço', 'endereços')} no último aviso.` : 'Ninguém está com aviso de aluguel.';
  if (Object.keys(v.g.prot).length) $('#avisos').textContent += ` ${plural(G.vagas(v), 'vaga protegida', 'vagas protegidas')}.`;
  solta_bichos(); const tem = zoo.filter(b => b.veio).length; $('#zooConta').textContent = `Bichos: ${tem} de ${zoo.length} voltaram`;
  $('#zoo').replaceChildren(...zoo.map(b => { const e = document.createElement('li'), c = document.createElement('canvas'), d = document.createElement('div'), n = Object.assign(document.createElement(b.veio ? 'button' : 'strong'), { textContent: b.nome }); mostra(c, b.nome, 'ceu'); if (!b.veio) e.className = 'longe-ainda'; if (b.veio) n.onclick = () => { const a = soltos.find(q => q.nome === b.nome); if (a) { vai(a.x, a.y); avisoT = 0; dica(); a.para = null; a.espera = 5; a.pisca = performance.now() + 5000; } }; d.append(n, b.veio ? ' voltou.' : ` ${b.tem}${b.un || ''} de ${b.meta}${b.un || ''} ${b.quer}.`); e.append(c, d); return e; }));
  eleicao(); trens(); mapinha(); onde();
}
const reg = n => R.regiao(v.predios[n].y * L + v.predios[n].x);
function onde() {
  if (!quente) return; const z = foco ? R.regiao(foco.c) : perto ? R.regiao(meio()) : quente.pior;
  $('#onde').replaceChildren(Object.assign(document.createElement('strong'), { textContent: R.REGIOES[z] }), ` ${plural(tira[z], 'família', 'famílias')}, ${ultima ? plural(alag[z], 'casa alagada', 'casas alagadas') + ', ' : ''}${V.relogio(traf.regioes[z])} por dia, ${Math.round(quente.media[z])}°`);
}
function painel(logo = true) {
  const n = sim ? A.casasAlagadas(sim) : ultima ? A.casasAlagadas(ultima) : null, m = R.montes(v); if (logo) contas(); else sujo = performance.now() + 180;
  $('#ano').textContent = ano <= G.PRAZO ? `Ano ${ano} de ${G.PRAZO}` : `Ano ${ano}, sem prazo`;
  const falta = ano < G.PRAZO ? (G.MANDATO - ano % G.MANDATO) % G.MANDATO : -1, ap = Math.round(v.apoio); $('#apoio').textContent = `Apoio ${ap}%. ` + (v.cassado ? 'Você perdeu a eleição.' : falta < 0 || ano > G.PRAZO - G.MANDATO ? 'Não há mais eleição.' : falta ? `Eleição em ${plural(falta, 'ano', 'anos')}: precisa de ${G.MINIMO}%.` : `Eleição depois desta chuva. Pesquisa: ${intencao}%.`); $('#apoio').className = !v.cassado && falta >= 0 && (falta ? ap >= G.MINIMO : intencao >= 50) ? '' : ano > G.PRAZO - G.MANDATO && !v.cassado ? '' : 'mau';
  const of = fase === 'seca' ? v.prop : null; $('#proposta').hidden = !of; if (of && passo >= 0) $('#proposta').hidden = passo === PASSOS.length - 1;
  $('#manda').disabled = (fase !== 'seca' || !!of || v.bonusAno === ano); if (of) { const p = PROPOSTAS[of.i], q = v.aceitas.length; $('#quem').textContent = p.quem; $('#titulo').textContent = p.titulo; $('#oque').textContent = p.texto; $('#sim').textContent = `Aceitar: ${p.obras} obras`; $('#conta').textContent = q ? `Você já aceitou ${q}. Com ${G.DEMAIS}, a cidade vira mais do mesmo.` : `Aceitar agrada agora. Recusar custa apoio.`; } $('#fase').textContent = fase === 'chuva' ? 'Chuva' : garoa ? 'Garoa' : 'Seca';
  $('#num').textContent = n ?? hist.at(-1)?.n ?? '…'; $('#frase').textContent = fase === 'chuva' ? (n === 1 ? 'casa debaixo d’água' : 'casas debaixo d’água') : n === 1 ? 'casa alagada' : 'casas alagadas';
  $('#foi').textContent = v.g.fora === 1 ? 'família fora' : 'famílias fora'; $('#fora').textContent = v.g.fora;
  $('#monte').className = m ? '' : 'nada'; $('#monte').textContent = m ? `Entulho na rua: ${m}. O cano perde ${Math.round(A.entope(v) * 100)}%.` : 'Sem entulho na rua.';
  $('#verba i').style.width = Math.min(100, verba / Math.max(G.VERBA, verba) * 100) + '%'; $('#sobra').textContent = verba;
  document.querySelectorAll('[data-verbo]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.verbo === verbo); b.disabled = b.dataset.verbo !== 'mao' && (fase !== 'seca' || !!of); });
  $('#desfaz').disabled = fase !== 'seca' || !acoes.some(a => a[0] === ano && a[1] !== 'partido');
  $('#chove').textContent = fase === 'chuva' ? 'Pular para o fim' : fase === 'fim' ? 'Ver o balanço' : fase === 'bonus' ? 'Agora é só olhar.' : of ? 'Responda à proposta antes' : 'Fazer chover'; $('#chove').disabled = !!of || fase === 'bonus'; $('#inicio').disabled = $('#lingua').disabled = fase === 'chuva' || fase === 'bonus'; guia(); $('#repete').disabled = fase !== 'seca' || !hist.length;
  const max = Math.max(1, ...hist.flatMap(h => [h.n, h.fora])), ini = Math.max(0, hist.length - 20);
  $('#hist').replaceChildren(...hist.slice(ini).map((h, i) => { const s = document.createElement('span'); s.title = `Ano ${ini + i + 1}: ${plural(h.n, 'casa alagada', 'casas alagadas')}, ${plural(h.fora, 'família fora', 'famílias fora')}, ${V.relogio(h.dia)} por dia, ${Math.round(h.grau)}°`; for (const [q, cl] of [[h.n, 'agua'], [h.fora, 'fora']]) { const e = document.createElement('i'); e.className = cl; e.style.height = Math.max(2, q / max * 44) + 'px'; s.append(e); } return s; }));
  $('#hist').setAttribute('aria-label', hist.map((h, i) => `ano ${i + 1}: ${h.n} alagadas, ${h.fora} fora`).join('; ') || 'Sem chuvas ainda'); $('#hbox').hidden = $('#hchuva').hidden = !hist.length;
}
function destino(s) {
  const c = s.conta, tot = c.chuva + c.chegou, noRio = Math.max(0, c.rio - c.cano), partes = [['rua', Math.max(0, tot - c.solo - c.cano - noRio), '#7f5433', 'ficou na rua, no rio e na represa'], ['cano', c.cano, '#85868a', 'desceu pelo cano'], ['rio', noRio, '#2b7fb0', 'saiu pelo rio, sem passar no cano'], ['chao', c.solo, '#3f8a4b', 'entrou no chão']];
  $('#destino').replaceChildren(...partes.map(([, q, cor]) => { const e = document.createElement('i'); e.style.cssText = `flex:${q / tot};background:${cor}`; return e; }));
  $('#legenda').replaceChildren(...partes.map(([, q, cor, tx]) => { const e = document.createElement('li'), m = document.createElement('i'); m.style.background = cor; e.append(m, `${Math.round(q / tot * 100)}% ${tx}`); return e; }));
}
const painelChuva = () => { const n = A.casasAlagadas(sim); $('#num').textContent = n; $('#frase').textContent = n === 1 ? 'casa debaixo d’água' : 'casas debaixo d’água'; };
let avisoT = 0; function diz(t, dura = 0) { $('#diz').textContent = t; avisoT = dura ? performance.now() + dura : 0; }
const DICA = { mao: 'Arraste para andar pela cidade.', quebrar: 'Clique ou arraste sobre rua, pátio ou quintal cimentado.', abrir: 'O pontilhado azul é o córrego no cano. Abra um trecho.', derrubar: 'Galpão, garagem e prédio vazio podem sair. O Elevado sai em 4 trechos, 6 obras cada.', plantar: 'Rua, pátio, lote ou jardim. A sombra chega inteira em 8 anos.', reformar: 'Prédio com X ou galpão vira moradia de aluguel protegido.', faixa: 'Clique ou arraste numa rua. Cada obra pinta um trecho de quatro células.', trilho: 'Cada trecho atravessa uma região e emenda no vizinho. Demora 3 anos.', levar: 'Entulho entope o cano. O aterro cobra; jardim novo usa 2 caçambas de base.' };
function dica() {
  if (v.prop && fase === 'seca' && performance.now() >= avisoT) return diz('Os lugares da proposta piscam no mapa.');
  if (fase !== 'seca' || performance.now() < avisoT) return;
  if (!perto) return diz(foco ? `Clique para chegar perto: ${R.REGIOES[R.regiao(foco.c)]}.` : 'Esta é a cidade inteira. Clique numa região para trabalhar nela.');
  if (!foco || verbo === 'mao') return diz(DICA[verbo]); const a = R.avalia(v, verbo, foco.c), n = v.dono[foco.c];
  if (!a.ok && n >= 0 && v.g.prot[n]) return diz(`Moradia protegida: ${v.g.prot[n].tem} de ${v.g.prot[n].cap} vagas ocupadas.`);
  if (!a.ok && n >= 0 && v.g.fam[n]) { const q = v.g.fam[n] - v.g.sairam[n]; return diz(q ? `${plural(q, 'família', 'famílias')}. Aluguel ${Math.round(v.g.aluguel[n])}, vai a ${Math.round(preve[n])}. ${q > 1 ? 'Podem' : 'Pode'} pagar ${v.g.renda[n]}.` : 'Quem morava aqui foi embora.'); }
  diz(!a.ok ? a.texto : a.custo > verba ? `Custa ${a.custo}. Sobram ${verba} este ano.` : `${a.texto} Custa ${a.custo}.`);
}
function faz(c) {
  if (verbo === 'mao') return false;
  if (v.prop) { dica(); return false; }
  const a = R.avalia(v, verbo, c); if (!a.ok || a.custo > verba) { dica(); return false; }
  G.obra(v, verbo, c); verba -= a.custo; acoes.push([ano, verbo, c]); Som.toc(verbo === 'derrubar' ? 16 : verbo === 'abrir' || verbo === 'reformar' || verbo === 'trilho' ? 9 : 5, verbo === 'derrubar' ? 2.6 : verbo === 'abrir' ? 1.5 : 1);
  if (verbo !== 'quebrar' || v.chao[c] !== 'patio') carros = carros.filter(k => id(Math.floor(k.x + .3), Math.floor(k.y + .3)) !== c);
  redesenha(...area(verbo, a)); guarda(); painel(false); dica(); if (verbo !== 'reformar' && verbo !== 'levar' && verbo !== 'plantar') viajantes = viajantes.filter(k => k.r.every(n => n >= E0 ? V.elevadoInteiro(v) : V.pista(v, n))); return true;
}
// o que repintar depois de uma obra; o entulho pode cair um pouco longe
const area = (b, a) => { const c = a.celulas[a.celulas.length >> 1]; return [c, b === 'trilho' ? 18 : b === 'derrubar' && a.custo === R.CUSTO.elevado ? 34 : b === 'plantar' || b === 'levar' ? 2 : b === 'faixa' ? 4 : 15]; };
function responder(sim) {
  if (!v.prop || fase !== 'seca') return; const i = v.prop.i, a = G.obra(v, sim ? 'aceitar' : 'recusar', i); verba -= a.custo; acoes.push([ano, sim ? 'aceitar' : 'recusar', i]); Som.toc(sim ? 12 : 3, sim ? 2 : 1); redesenha(); if (sim) { estaciona(); viajantes = []; } guarda(); painel(); diz(a.texto, 6000);
}
function desfaz() { if (fase !== 'seca' || acoes.at(-1)?.[0] !== ano || acoes.at(-1)[1] === 'partido') return; acoes.pop(); refaz(); redesenha(); estaciona(); Som.toc(4, .8); guarda(); painel(false); dica(); }

// ---------- eleicao: dois partidos, doze regioes ----------
const ultimaH = () => { const h = hist.at(-1); return h ? { ...h, al: marcadas(h.al) } : null; };
const rostos = (cv, i) => mostra(cv, PARTIDOS[i].id, PARTIDOS[i].id);
const quadradinhos = (box, u, clique) => box.replaceChildren(...R.REGIOES.map((n, z) => { const e = document.createElement(clique ? 'button' : 'div'), p = Math.round(u.reg[z]), meu = p >= 50; e.className = (meu ? v.partido : 1 - v.partido) ? 'concreto' : 'chao'; e.append(Object.assign(document.createElement('span'), { textContent: n }), Object.assign(document.createElement('b'), { textContent: p + '%' })); if (clique) { const q = v.comicios.filter(c => c === z).length; if (q) e.append(Object.assign(document.createElement('i'), { textContent: '★'.repeat(q) })); e.disabled = !clique.pode; e.onclick = () => politica('comicio', z); } return e; }));
function chapa(box, u) { [v.partido, 1 - v.partido].forEach((i, k) => { const e = box.children[k], p = PARTIDOS[i], t = Math.round(k ? 100 - Math.round(u.total) : u.total); e.className = 'cand ' + p.id; rostos(e.querySelector('canvas'), i); e.querySelector('strong').textContent = p.quem; e.querySelector('span').textContent = p.nome; e.querySelector('b').textContent = t + '%'; }); }
function eleicao() {
  const aberta = G.emCampanha(v) && fase === 'seca' && !v.cassado, u = pesquisa(v, ultimaH(), G.ANTES, G.MINIMO), falta = G.MANDATO - ano % G.MANDATO; intencao = Math.round(u.total);
  chapa($('#chapa'), u); quadradinhos($('#votos'), u, { pode: aberta && v.comicios.length < COMICIOS && verba >= CUSTO_COMICIO });
  $('#campanha').textContent = aberta ? `Campanha aberta. Clique numa região para fazer comício: ${v.comicios.length} de ${COMICIOS}, ${CUSTO_COMICIO} obras cada.` : ano > G.PRAZO - G.MANDATO ? 'Não há mais eleição.' : `Pesquisa de hoje. A campanha abre em ${plural(falta, 'ano', 'anos')}.`;
  $('#juras').replaceChildren(...PROMESSAS.map((p, i) => { const e = Object.assign(document.createElement('button'), { textContent: p.texto }); e.disabled = !aberta || !!v.promessa; e.setAttribute('aria-pressed', v.promessa?.i === i); e.onclick = () => politica('promessa', i); return e; }));
  $('#jura').textContent = v.promessa ? 'Prometido. A cobrança vem na próxima eleição.' : 'Uma promessa rende 4 pontos agora. Cumprida, vale 8 de apoio; quebrada, tira 12.';
}
let intencao = 50;
function politica(b, c) { if (fase !== 'seca' || (b === 'comicio' && verba < CUSTO_COMICIO)) return; const a = G.obra(v, b, c); if (!a.ok) return diz(a.texto, 4000); verba -= a.custo; acoes.push([ano, b, c]); guarda(); Som.toc(b === 'comicio' ? 14 : 6, 1.2); painel(); diz(a.texto, 5000); }
function escolhePartido() {
  const d = $('#partidos'); d.querySelectorAll('.lado-p').forEach((e, i) => { const p = PARTIDOS[i]; rostos(e.querySelector('canvas'), i); e.querySelector('h3').textContent = p.nome; e.querySelector('strong').textContent = p.quem; e.querySelector('em').textContent = p.lema; e.querySelector('p').textContent = p.regra; e.querySelector('button').onclick = () => { d.close(); politica('partido', i); if (!visto()) vaiPasso(0); }; }); d.oncancel = e => e.preventDefault(); d.showModal();
}
// a noite da apuracao: uma regiao por vez
function apura(r, depois) {
  const d = $('#urna'), u = r.urna, ordem = R.REGIOES.map((_, z) => z).sort((a, b) => u.gente[a] - u.gente[b]), total = u.gente.reduce((a, b) => a + b, 0); let k = 0, soma = 0, conta = 0, relogio;
  chapa($('#urnaChapa'), { total: 50 }); quadradinhos($('#urnaVotos'), u); const box = [...$('#urnaVotos').children]; box.forEach(e => e.classList.add('fechada')); $('#urnaFrase').textContent = 'Contando os votos.'; $('#urnaOk').textContent = 'Pular a apuração';
  const passo = () => { const z = ordem[k++]; box[z].classList.remove('fechada'); soma += u.reg[z] * u.gente[z]; conta += u.gente[z]; chapa($('#urnaChapa'), { total: soma / conta }); $('#urnaBarra').style.width = conta / total * 100 + '%'; Som.toc(3, .6); if (k === ordem.length) fecha(); };
  const fecha = () => { clearInterval(relogio); relogio = 0; while (k < ordem.length) box[ordem[k++]].classList.remove('fechada'); chapa($('#urnaChapa'), u); $('#urnaBarra').style.width = '100%'; const g = PARTIDOS[r.eleicao ? v.partido : 1 - v.partido], p = Math.round(u.total); $('#urnaFrase').textContent = r.eleicao ? `${g.quem} venceu com ${p}%. Mais 4 anos.` : `${g.quem} venceu com ${100 - p}%. Você perdeu a eleição.`; $('#urnaOk').textContent = 'Seguir'; Som.toc(14, r.eleicao ? 2 : .6); };
  $('#urnaOk').onclick = () => { if (relogio) return fecha(); d.close(); depois?.(); }; d.oncancel = e => { e.preventDefault(); $('#urnaOk').click(); }; relogio = setInterval(passo, calmo ? 60 : 420); d.showModal();
}

// ---------- trem e metro ----------
const SE = { pane: 'Se falhar, é pane.', fogo: 'Se falhar, é fogo.', descarrila: 'Se falhar, descarrila.' };
const FALHOU = { pane: 'Pane. Os passageiros foram andando pela via.', fogo: 'Pegou fogo. Todo mundo saiu a tempo.', descarrila: 'Descarrilou. Muito susto, nenhum ferido.' };
const AVISO = [{ pane: ' O trem parou por pane.', fogo: ' O trem pegou fogo.', descarrila: ' O trem descarrilou.' }, { pane: ' O metrô parou por pane.', fogo: ' O metrô pegou fogo.', descarrila: ' O metrô descarrilou.' }];
const verTrem = i => { const f = v.trens[i].falha, l = LINHAS[i], c = l.via[f ? f.onde : l.via.length >> 1]; vai(c % L, c / L | 0); avisoT = 0; dica(); if (!larga()) abre(null); };
function trens() {
  document.querySelector('[data-abre=trens]').classList.toggle('alerta', v.trens.some(t => t.falha));
  $('#linhas').replaceChildren(...LINHAS.map((l, i) => {
    const t = v.trens[i], f = t.falha, custo = custoRevisao(t), e = document.createElement('div'), c = document.createElement('canvas'), n = Object.assign(document.createElement('strong'), { textContent: l.nome }), p = document.createElement('p'), b = document.createElement('div'), m = document.createElement('i'), g = document.createElement('div'), sim = document.createElement('button'), ver = Object.assign(document.createElement('button'), { textContent: 'Ver onde' });
    mostra(c, `${l.id}-${f ? f.tipo : 'ok'}`); e.className = 'linha-t' + (f ? ' parada' : ''); b.className = 'trilha'; m.style.width = (f ? 100 : risco(t) * 100) + '%'; b.append(m); g.className = 'botoes';
    p.textContent = f ? `${FALHOU[f.tipo]} Mais ${TIPOS[f.tipo].atraso} minutos por dia para a cidade.` : t.uso ? `${plural(t.uso, 'ano', 'anos')} sem revisão. Risco este ano: ${Math.round(risco(t) * 100)}%. ${SE[tipoDe(t.uso + 1)]}` : 'Revisão em dia. Sem risco este ano.';
    sim.textContent = f ? `Consertar: ${custo} obras` : `Revisar: ${custo} obras`; sim.disabled = fase !== 'seca' || !!v.prop || custo > verba || (!f && !t.uso); sim.onclick = () => { if (custo > verba) return; desdeFalha[i] = 0; politica('revisao', i); }; ver.onclick = () => verTrem(i); g.append(sim, ver); e.append(c, n, p, b, g); return e;
  }));
}

// ---------- bonus: a agencia de indesejaveis ----------
let escolhido = 'barata', arma = null;
function ficha(q) { escolhido = q; const f = FICHA[q]; mostra($('#visor'), q, 'visor'); $('#visorNome').textContent = f[0]; $('#visorCargo').textContent = f[1]; $('#visorFala').textContent = f[2]; $('#visorFaz').textContent = f[3]; $('#manda').textContent = arma === q ? 'Clique no mapa' : 'Mandar para o mapa'; document.querySelectorAll('[data-bonus]').forEach(b => b.setAttribute('aria-pressed', b.dataset.bonus === q)); }
const desarma = () => { if (!arma) return; arma = null; cv.style.cursor = ''; ficha(escolhido); avisoT = 0; dica(); };
$('#manda').onclick = () => { if (arma) return desarma(); arma = escolhido; cv.style.cursor = 'cell'; ficha(escolhido); if (!larga()) abre(null); diz(`Clique no mapa: onde ${FICHA[arma][0]} deve agir?`, 60000); };
let evento = null;
function bonus(qual, c = meio()) {
  desarma();
  if (fase !== 'seca' || v.prop || v.bonusAno === ano) return; Som.acorda(); escutando = null;
  const a = G.obra(v, qual, c); if (!a.ok) return diz(a.texto, 4000); acoes.push([ano, qual, c]); guarda(); fase = 'bonus'; evento = { id: qual, c, onde: a.onde, ninho: a.ninho, t: 0, texto: a.texto }; vez.fill(0); redesenha(); const t0 = performance.now() / 1000; for (let k = 0; k < NN; k++) if (vez[k]) vez[k] = t0 + B.quando(evento, k % N, k / N | 0);
  abre(null); if (qual === 'faisca' && a.tipo) parou(a.linha, a.tipo); if (qual !== 'furacao') { const m = qual === 'rato' && a.ninho != null ? (Array.isArray(a.ninho) ? a.ninho[0] : a.ninho) : a.onde.length ? a.onde.reduce((m, q) => Math.hypot(q % L - c % L, (q / L | 0) - (c / L | 0)) < Math.hypot(m % L - c % L, (m / L | 0) - (c / L | 0)) ? q : m) : c; vai(m % L, m / L | 0); } Som.bonus(qual); painel(); diz(FICHA[qual][2], 60000);
}
function passaBonus(dt) { evento.t += dt; if (evento.t < B.DURA[evento.id]) return; const x = evento.texto; evento = null; fase = 'seca'; estaciona(); viajantes = []; painel(); diz(x, 12000); }
document.querySelectorAll('[data-bonus]').forEach(b => { mostra(b.querySelector('canvas'), b.dataset.bonus, 'visor'); b.onclick = () => { desarma(); ficha(b.dataset.bonus); }; }); ficha('barata');

// ---------- tutorial ----------
let passo = -1, guiaCel = null, desde = 0, anoGuia = 0, ouviu = false;
const visto = () => { try { return localStorage.getItem('garoa-guia'); } catch { return '1'; } }, feitas = q => Math.max(0, acoes.slice(desde).filter(a => a[1] === q).length);
function vaiPasso(n) {
  passo = n < PASSOS.length ? n : -1; guiaCel = null; desde = acoes.length; anoGuia = ano; ouviu = false; if (passo < 0 || n > 0) try { localStorage.setItem('garoa-guia', '1'); } catch { /* aparece de novo */ }
  if (passo === 1 && perto) longe();
  if (PASSOS[passo]?.verbo === 'reformar') { const l = v.predios.filter((p, i) => p.tipo === 'vazio' && v.vivo[i] && !v.refo[i]).sort((a, b) => Math.hypot(a.x - 48, a.y - 48) - Math.hypot(b.x - 48, b.y - 48)); if (l.length) { guiaCel = new Set(R.celulasDe(l[0])); vai(l[0].x + 1, l[0].y + 1); } }
  painel(false);
}
function guia() {
  let p = PASSOS[passo]; if (p && passo) { const q = { ouviu, noMeio: perto && R.regiao(meio()) === ELEVADO, choveu: ano > anoGuia && fase !== 'chuva' }; if (p.verbo ? feitas(p.verbo) >= p.n : p.ok?.(q)) { Som.toc(3, .7); return vaiPasso(passo + 1); } }
  const ultimoP = passo === PASSOS.length - 1, mostra = !!p && fase !== 'chuva' && fase !== 'bonus' && (!v.prop || ultimoP); $('#guia').hidden = !mostra;
  document.querySelectorAll('.guia').forEach(e => e.classList.remove('guia')); if (!mostra) return; const b = p.alvo ? $(p.alvo) : p.verbo && verbo !== p.verbo ? $(`[data-verbo=${p.verbo}]`) : null; b?.classList.add('guia');
  $('#passo').hidden = !passo || ultimoP; $('#passo').textContent = `Passo ${passo} de ${PASSOS.length - 2}`; $('#guiaTitulo').textContent = p.titulo; $('#guiaTexto').textContent = p.texto; $('#guiaSim').hidden = !p.sim; if (p.sim) $('#guiaSim').textContent = p.sim; $('#guiaNao').hidden = ultimoP; $('#guiaNao').textContent = passo ? 'Pular tutorial' : 'Já sei jogar'; $('#guiaConta').textContent = p.verbo ? `${feitas(p.verbo)}/${p.n}` : '';
}
$('#guiaSim').onclick = () => vaiPasso(passo + 1); $('#guiaNao').onclick = () => vaiPasso(99); $('#tutorial').onclick = () => { if (fase === 'seca') { abre(null); vaiPasso(1); } };

// ---------- a chuva ----------
let rever = null, resto = 0, rapido = false, lembra = null;
function chover(repetir) {
  if (fase !== 'seca' || (v.prop && !repetir)) return; Som.acorda(); escutando = null; garoa = false; mudancas = []; lembra = null; rapido = false; if (sujo) contas();
  if (repetir) { rever = v; v = valeEm(ano - 1); redesenha(); }
  estaciona(); fase = 'chuva'; sim = A.novaChuva(v); resto = 0; Som.trovao(); painel(); diz(repetir ? 'A última chuva, de novo.' : 'Agora é só olhar.');
}
function acabou() {
  const n = A.casasAlagadas(sim), antes = hist.length ? hist.at(-1).n : ultima ? A.casasAlagadas(ultima) : n, denovo = !!rever; let r = null; ultima = sim; marca(sim); destino(sim); sim = null; fase = 'seca';
  if (rever) { v = rever; rever = null; }
  else { const al = [], dia = V.transito(v).dia, grau = calor(v).max; ultima.alagou.forEach((x, k) => { if (x) al.push(k); }); r = G.fechaAno(v, { n, al: marcadas(al), dia, grau }); hist.push({ n, fora: v.g.fora, al, dia, grau }); ano++; verba += r.verba; guarda(); muda(r.sairam); for (const f of r.falhas) parou(f.i, f.tipo); }
  redesenha(); estaciona(); const eraGaroa = garoaAntes, fz = hist.length ? G.final(v, hist.at(-1)) : null, fim = fz === 'enchente' ? null : fz; garoa = garoaAntes = fim === 'garoa'; if (v.cassado) fase = 'fim'; painel();
  if (denovo) return diz('Foi assim.', 3000);
  const chuva = n === 0 ? 'Nenhuma casa alagou.' : fim && n <= G.SECO ? `Só ${plural(n, 'casa alagou', 'casas alagaram')}.` : n < antes ? `${plural(antes - n, 'casa alagada', 'casas alagadas')} a menos.` : n > antes ? `${plural(n - antes, 'casa alagada', 'casas alagadas')} a mais.` : 'A enchente foi igual.';
  const jura = r.promessa === true ? ' Promessa cumprida: mais 8 de apoio.' : r.promessa === false ? ' Promessa quebrada: menos 12 de apoio.' : '', voto = r.eleicao ? ` Eleição: você ficou, com ${Math.round(r.urna.total)}% dos votos.` : '', bicho = v.bichos > bichosAntes ? ' Voltou bicho novo.' : ''; bichosAntes = v.bichos;
  const depois = v.cassado || (garoa && !eraGaroa) || hist.length === G.PRAZO ? balanco : null; if (r.urna) setTimeout(() => apura(r, depois), 900); else if (depois) setTimeout(depois, 1600);
  if (r.falhas.length && !depois && !G.emCampanha(v) && larga() && janelas.find(j => j.dataset.janela === 'trens').hidden) abre('trens');
  if (G.emCampanha(v) && !depois && janelas.find(j => j.dataset.janela === 'eleicao').hidden && larga()) abre('eleicao');
  const povo = fim === 'garoa' ? ' Quase todo mundo ficou, chega mais cedo em casa e anda na sombra. Agora é só garoa.' : fim === 'cassado' ? ` Mas a urna deu ${Math.round(r.urna.total)}%, e era preciso metade dos votos.` : fim === 'mais' ? ` Mas você aceitou ${v.aceitas.length} propostas, e a cidade voltou a ser a de antes.` : fim === 'travada' ? ` Mas a cidade travou: ${V.relogio(hist.at(-1).dia)} por dia no transporte.` : fim === 'mesmo' ? ` Mas ninguém chega mais cedo: ${V.relogio(hist.at(-1).dia)} por dia. Falta transporte.` : fim === 'estufa' ? ` Mas falta sombra: ${Math.round(hist.at(-1).grau)}° em ${R.REGIOES[quente.pior]}. Árvore leva 8 anos.` : fim ? ` Mas ${v.g.fora} famílias de antes não moram mais aqui. Com vaga protegida, elas voltam.` : r.foi ? ` ${plural(r.foi, 'família não pôde', 'famílias não puderam')} pagar o aluguel e foi embora.`.replace('puderam pagar o aluguel e foi', 'puderam pagar o aluguel e foram') : r.voltaram ? ` ${plural(r.voltaram, 'família voltou', 'famílias voltaram')} para o bairro.` : r.abrigadas ? ` ${plural(r.abrigadas, 'família mudou', 'famílias mudaram')} para moradia protegida.` : r.avisos ? ` O bairro melhorou e ${plural(r.avisos, 'endereço recebeu', 'endereços receberam')} aviso de aluguel.` : '';
  diz(chuva + r.falhas.map(f => AVISO[f.i][f.tipo]).join('') + povo + jura + (r.urna ? '' : voto) + bicho, 12000);
}
let garoaAntes = false, bichosAntes = 0;
const FIM = {
  garoa: ['Garoa', 'Choveu a tarde inteira e ninguém subiu no telhado. A água achou o caminho antigo, e quem morava aqui continua aqui. É só garoa.'],
  condominio: ['Condomínio-parque', 'O rio corre limpo, o jardim está lindo e a portaria não conhece ninguém que morava aqui.'],
  travada: ['Cidade travada', 'A pista saiu antes de o ônibus chegar. Tem fila até para ver o rio.'],
  mesmo: ['O mesmo ônibus das cinco', 'Nada alaga mais. Todo mundo vê isso da janela do ônibus, por horas, igual a antes.'],
  estufa: ['Estufa', 'A água foi embora e a sombra não chegou. Árvore não aceita prazo de mandato.'],
  mais: ['Mais do mesmo', 'Você disse sim para quase todo mundo. Tem pista nova, vaga nova e torre nova. É a cidade que você recebeu, com outra placa.'],
  enchente: ['A água voltou', 'Vinte anos de obra e ainda tem sofá em cima da laje. O rio não leu o projeto.'],
  cassado: ['Sem mandato', 'A apuração acabou cedo. Quem ganhou já mandou trocar a placa.'],
};
function balanco() {
  const h = hist.at(-1), f = G.final(v, h), d = $('#fim'); if (d.open || fase === 'chuva') return; $('#fimNome').textContent = FIM[f][0]; $('#fimTexto').textContent = FIM[f][1]; $('#fimQuando').textContent = `Depois de ${plural(hist.length, 'ano', 'anos')}`;
  $('#fimTabela').replaceChildren(...[['Casas alagadas', G.N0, h.n], ['Famílias fora', 0, h.fora], ['Tempo por dia', V.relogio(G.HOJE), V.relogio(h.dia)], ['Região mais quente', Math.round(G.QUENTE) + '°', Math.round(h.grau) + '°'], ['Bichos', 0, v.bichos], ['Propostas aceitas', 0, v.aceitas.length], ['Falhas nos trilhos', 0, v.falhas], ...(v.bonus ? [['Bônus soltos', 0, v.bonus]] : [])].map(l => { const e = document.createElement('tr'); l.forEach((q, i) => e.append(Object.assign(document.createElement(i ? 'td' : 'th'), { textContent: q }))); return e; }));
  $('#segue').textContent = v.cassado ? 'Olhar a cidade' : 'Continuar a cidade'; regua(); d.showModal();
}
// a regua do antes e depois, e a imagem para guardar
const retrato = w => { if (mapa !== 'calcada') { const c = document.createElement('canvas'), b = document.createElement('canvas'), g = c.getContext('2d'); b.width = FW; b.height = FA; c.width = N; c.height = NH; b.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(ESTILOS[mapa](w, null, 0).buffer), FW, FA), 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, N, NH); return c; } const c = document.createElement('canvas'), g = c.getContext('2d'), d = g.createImageData(N, NH); c.width = N; c.height = NH; D.cidade(w); for (let k = 0; k < NN; k++) { d.data[k * 4] = cor[k * 3]; d.data[k * 4 + 1] = cor[k * 3 + 1]; d.data[k * 4 + 2] = cor[k * 3 + 2]; d.data[k * 4 + 3] = 255; } g.putImageData(d, 0, 0); return c; };
let fotos = null; const corta = () => { const c = $('#regua'), g = c.getContext('2d'), x = Math.round($('#onderegua').value / 100 * N); g.drawImage(fotos[1], 0, 0); if (x) g.drawImage(fotos[0], 0, 0, x, NH, 0, 0, x, NH); g.fillStyle = '#f0bf3a'; g.fillRect(x - 2, 0, 4, NH); };
function regua() { const c = $('#regua'); c.width = N; c.height = NH; fotos = [retrato(G.novaCidade()), retrato(v)]; $('#onderegua').value = 50; corta(); }
$('#onderegua').oninput = corta;
$('#salva').onclick = () => { const c = document.createElement('canvas'), g = c.getContext('2d'), m = 24, w = N * 1.5, h = NH * 1.5; c.width = w * 2 + m * 3; c.height = h + m * 2 + 92; g.fillStyle = '#eeece4'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; fotos.forEach((f, i) => g.drawImage(f, m + i * (w + m), m, w, h)); g.fillStyle = '#1b1d22'; g.font = '600 40px Plex, sans-serif'; g.fillText(`GAROA: ${$('#fimNome').textContent}`, m, h + m + 62); g.font = '400 26px Plex, sans-serif'; g.textAlign = 'right'; g.fillText($('#fimQuando').textContent, c.width - m, h + m + 60); const a = document.createElement('a'); a.download = 'garoa.png'; a.href = c.toDataURL('image/png'); a.click(); };
$('#segue').onclick = () => $('#fim').close();
$('#volta').onclick = () => { const a = Math.max(1, ano - G.MANDATO); $('#fim').close(); acoes = acoes.filter(q => q[0] < a); hist = hist.slice(0, a - 1); ano = a; comeca(); guarda(); };
$('#nova').onclick = () => { $('#fim').close(); $('#zera').click(); };
$('#sim').onclick = () => responder(true); $('#nao').onclick = () => responder(false);
$('#ver').onclick = () => { const l = v.prop?.celulas; if (l) { const c = l[l.length >> 1]; vai(c % L, c / L | 0); } };

// ---------- entrada ----------
function celula(e) {
  const r = cv.getBoundingClientRect(), a = (e.clientX - r.left) * escala, b = (e.clientY - r.top) * escala, [X0, Y0, LG, AL] = longeR, M = AL * MOLD / SH, W = LG - 2 * M;
  const i = perto ? camX + a / EE : (a - X0 - M) / W * N, j = perto ? camY + b / EE : (b - Y0 - M) / W * N; if (i < 0 || j < 0 || i >= N || j >= NH) return null; if (!escutando) mira = [i, j]; const x = i / P | 0, y = j / P | 0; return { c: id(x, y), x, y };
}
let arrasta = null; const move = (x, y) => { camX = prende(x, JW); camY = prende(y, JH, NH); clearTimeout(move.t); move.t = setTimeout(() => { mapinha(); onde(); }, 60); };
cv.oncontextmenu = e => e.preventDefault();
cv.addEventListener('wheel', e => { e.preventDefault(); const f = celula(e); if (e.ctrlKey || !perto) { if (e.deltaY > 2 && perto) longe(); else if (e.deltaY < -2 && !perto && f) { vai(f.x + .5, f.y + .5); foco = null; } return; } move(camX + e.deltaX * .25, camY + e.deltaY * .25); }, { passive: false });
{ const vaiMini = e => { const r = mini.getBoundingClientRect(); vai((e.clientX - r.left) / r.width * L, (e.clientY - r.top) / r.height * H); foco = null; dica(); }; mini.onpointerdown = e => { mini.setPointerCapture(e.pointerId); vaiMini(e); }; mini.onpointermove = e => { if (e.buttons) vaiMini(e); }; }
$('#todo').onclick = longe;
// mouse e um dedo usam a ferramenta; botao direito, mao e dois dedos arrastam o mapa
let pincel = null, toque = null; const dedos = new Map(), media = () => { const l = [...dedos.values()]; return [l.reduce((s, d) => s + d[0], 0) / l.length, l.reduce((s, d) => s + d[1], 0) / l.length]; };
const agarra = () => { arrasta = [...media(), camX, camY]; pincel = null; toque = null; };
const comecaObra = f => { if (!f || fase !== 'seca' || escutando) return; if (arma) return bonus(arma, f.c); avisoT = 0; pincel = new Set([f.c]); faz(f.c); };
cv.onpointerdown = e => {
  Som.acorda(); dedos.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); foco = celula(e);
  if (perto && (dedos.size > 1 || e.button || (verbo === 'mao' && !arma))) return agarra(); if (e.button || dedos.size > 1) return;
  if (!perto || e.pointerType === 'touch') { toque = [e.clientX, e.clientY, foco]; return; } comecaObra(foco);
};
cv.onpointermove = e => {
  if (dedos.has(e.pointerId)) dedos.set(e.pointerId, [e.clientX, e.clientY]);
  if (arrasta) { const [x, y] = media(), q = escala / EE; return move(arrasta[2] - (x - arrasta[0]) * q, arrasta[3] - (y - arrasta[1]) * q); }
  if (toque && perto && Math.hypot(e.clientX - toque[0], e.clientY - toque[1]) > 9) { const f = toque[2]; toque = null; foco = f; comecaObra(f); }
  const f = celula(e); if (f?.c === foco?.c) return; const de = foco || f; foco = f; avisoT = 0; onde();
  if (pincel && f && !['derrubar', 'reformar', 'trilho'].includes(verbo)) { const n = Math.max(1, Math.abs(f.x - de.x), Math.abs(f.y - de.y)); for (let k = 0; k <= n; k++) { const c = id(Math.round(de.x + (f.x - de.x) * k / n), Math.round(de.y + (f.y - de.y) * k / n)); if (!pincel.has(c)) { pincel.add(c); faz(c); } } }
  dica();
};
cv.onpointerup = e => { const t = toque; dedos.delete(e.pointerId); toque = null; if (t && !arrasta) { if (!perto && arma) comecaObra(t[2]); else if (!perto) { if (t[2]) { vai(t[2].x + .5, t[2].y + .5); foco = null; dica(); } } else comecaObra(t[2]); } pincel = null; if (dedos.size) agarra(); else arrasta = null; if (e.pointerType === 'touch') { foco = null; onde(); } };
cv.onpointercancel = e => { dedos.delete(e.pointerId); pincel = toque = null; if (!dedos.size) arrasta = null; }; cv.onpointerleave = () => { if (dedos.size) return; foco = null; dica(); onde(); };
document.querySelectorAll('[data-verbo]').forEach(b => { b.onclick = () => { verbo = b.dataset.verbo; avisoT = 0; painel(); dica(); }; icone(b.querySelector('canvas'), b.dataset.verbo); b.querySelector('b').textContent = R.CUSTO[b.dataset.verbo] ?? ''; });
const ouvir = l => { if (fase !== 'seca' && l) return; if (l && l !== lupa) escuta = 0; escutando = l; for (const [b, q] of LUPAS) b.classList.toggle('sim', l === q); if (!l && passo === 1 && ouviu) guia(); if (l) { Som.acorda(); if (l === 'rio') ouviu = true; diz(l === 'rio' ? 'Seis córregos no cano e o leito antigo do rio, antes de ser retificado. As linhas são a altura.' : l === 'aluguel' ? 'Verde tem folga, amarelo está no limite, vermelho sai este ano. Azul é protegida. Branco já saiu.' : l === 'calor' ? 'O chão numa tarde de verão. Azul e verde são frescos; laranja e vermelho passam de 43°.' : 'Verde anda, amarelo aperta, vermelho parou. Azul é faixa de ônibus, branco é trilho.', l === 'rio' ? 2500 : 5000); } };
const LUPAS = [[$('#escuta'), 'rio'], [$('#aluguel'), 'aluguel'], [$('#transito'), 'transito'], [$('#calor'), 'calor']];
for (const [b, q] of LUPAS) { b.onpointerdown = e => { b.setPointerCapture(e.pointerId); mira = perto ? [camX + JW / 2, camY + JH / 2] : [N / 2, NH / 2]; ouvir(q); }; b.onpointerup = b.onpointercancel = b.onblur = () => ouvir(null); b.oncontextmenu = e => e.preventDefault(); b.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); e.stopPropagation(); ouvir(q); } }; b.onkeyup = () => ouvir(null); }
$('#chove').onclick = () => { if (fase === 'fim') balanco(); else if (fase === 'chuva') rapido = true; else chover(false); };
const cheia = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => diz('O navegador não deixou abrir em tela cheia.', 4000)); };
$('#cheia').onclick = cheia; $('#cheia').hidden = !document.fullscreenEnabled; document.addEventListener('fullscreenchange', () => { $('#cheia').textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; });
// ---------- janelas ----------
const janelas = [...document.querySelectorAll('[data-janela]')];
function abre(n) { if (n === 'menu') vitrine(); for (const j of janelas) j.hidden = j.dataset.janela !== n || !j.hidden; for (const b of document.querySelectorAll('[data-abre]')) b.setAttribute('aria-expanded', !janelas.find(j => j.dataset.janela === b.dataset.abre).hidden); }
document.querySelectorAll('[data-abre]').forEach(b => b.onclick = () => abre(b.dataset.abre)); document.querySelectorAll('.fecha').forEach(b => b.onclick = () => abre(null));
document.querySelectorAll('.janela').forEach(j => { let p = null; const h = j.querySelector('.alca'); h.onpointerdown = e => { if (e.target.closest('button') || !larga()) return; const r = j.getBoundingClientRect(); p = [e.clientX - r.left, e.clientY - r.top]; h.setPointerCapture(e.pointerId); }; h.onpointermove = e => { if (!p) return; j.style.cssText = `left:${Math.max(0, Math.min(innerWidth - j.offsetWidth, e.clientX - p[0]))}px;top:${Math.max(0, Math.min(innerHeight - 50, e.clientY - p[1]))}px;right:auto;bottom:auto;transform:none`; }; h.onpointerup = h.onpointercancel = () => p = null; });
const tema = t => { document.documentElement.dataset.tema = t; $('#tema').textContent = t === 'claro' ? 'Modo escuro' : 'Modo claro'; };
{ let t = 'escuro'; try { t = localStorage.getItem('garoa-tema') || t; } catch { /* escuro */ } tema(t); }
$('#tema').onclick = () => { const t = document.documentElement.dataset.tema === 'claro' ? 'escuro' : 'claro'; tema(t); try { localStorage.setItem('garoa-tema', t); } catch { /* so desta vez */ } };
{ const ro = new ResizeObserver(encaixa); for (const e of ['.topo', '.ferramentas', '.direita']) ro.observe($(e)); }
let medeT = 0; addEventListener('resize', () => { clearTimeout(medeT); medeT = setTimeout(() => { const x = camX + JW / 2, y = camY + JH / 2; for (const j of document.querySelectorAll('.janela')) j.style.cssText = ''; tamanho(); if (perto) vai(x / P, y / P); }, 120); });
$('#repete').onclick = () => { abre(null); chover(true); }; $('#desfaz').onclick = desfaz;
$('#som').onclick = () => { Som.acorda(); $('#som').textContent = ['Tudo ligado', 'Sem trilha', 'Sem som'][Som.alterna()]; }; $('#lingua').onclick = troca; $('#lingua').textContent = idioma === 'en' ? 'Português' : 'English';
const recomeca = () => { acoes = []; ano = 1; hist = []; garoa = false; comeca(); guarda(); escolhePartido(); };
$('#zera').onclick = () => { if (fase !== 'chuva' && fase !== 'bonus' && confirm(tr('Voltar ao ano 1 e perder esta cidade?'))) recomeca(); };
// ---------- tipo de mapa ----------
function trocaMapa(m) {
  if (m !== mapa) { const x = camX + JW / 2, y = camY + JH / 2; mapa = m; try { localStorage.setItem('garoa-mapa', m); } catch { /* so desta vez */ } tintas = new WeakMap(); tap.fill(0); iimg.data.fill(255); JW = 0; tamanho(); if (m !== 'calcada') folhaMuda(null, true); if (perto) { camX = prende(x - JW / 2, JW); camY = prende(y - JH / 2, JH, NH); } mapinha(); }
  document.querySelectorAll('[data-mapa]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mapa === mapa));
}
function vitrine() { // cinco pedacos da mesma cidade, cada um num desenho
  document.querySelectorAll('.mapas').forEach(l => { if (!l.children.length) l.append(...Object.entries(DESENHO).map(([k, d]) => { const b = document.createElement('button'), n = document.createElement('strong'), f = document.createElement('span'); b.dataset.mapa = k; n.textContent = d.nome; f.textContent = d.frase; b.append(document.createElement('canvas'), n, f); b.onclick = () => { trocaMapa(k); Som.toc(4, 1); }; return b; })); });
  for (const k in DESENHO) { let c = null; document.querySelectorAll(`[data-mapa=${k}] canvas`).forEach(e => { if (!c) { Capa.amostra(c = e, k, v); return; } e.width = c.width; e.height = c.height; e.getContext('2d').drawImage(c, 0, 0); }); } Capa.solta(); trocaMapa(mapa);
}
// ---------- a abertura ----------
const capa = $('#capa'), temCidade = () => acoes.length > 0 || ano > 1; let certeza = false;
function menuCapa(lista) { certeza = false; $('#opcoes').hidden = lista; $('#escolheMapa').hidden = !lista; const c = $('#continua'); c.hidden = !temCidade(); c.textContent = `Continuar no ano ${ano}`; $('#novaCidade').textContent = 'Nova cidade'; $('#tipos').textContent = 'Tipo de mapa'; if (lista) $('#escolheMapa button').focus(); }
function abreCapa() { abre(null); vitrine(); menuCapa(false); $('#linguaCapa').textContent = idioma === 'en' ? 'Português' : 'English'; if (!capa.open) capa.showModal(); Capa.cena($('#cena'), 0, calmo); }
const entra = () => { capa.close(); Som.acorda(); if (!temCidade()) escolhePartido(); };
$('#continua').onclick = entra; $('#novaCidade').onclick = () => { if (temCidade() && !certeza) { certeza = true; $('#novaCidade').textContent = `Apagar a cidade do ano ${ano}?`; return; } if (temCidade()) { capa.close(); Som.acorda(); recomeca(); } else entra(); };
$('#tipos').onclick = () => menuCapa(true); $('#pronto').onclick = () => { menuCapa(false); $('#tipos').focus(); }; $('#linguaCapa').onclick = troca; capa.oncancel = e => { e.preventDefault(); if (!$('#escolheMapa').hidden) menuCapa(false); else if (temCidade()) entra(); }; $('#inicio').onclick = () => { if (fase !== 'chuva' && fase !== 'bonus') abreCapa(); };
document.fonts.load('600 38px Plex').then(() => { Capa.titulo($('#titulao')); if (mapa === 'guia') folhaMuda(null, true); });
// clique de mouse nao prende o foco: a barra de espaco continua sendo escutar
document.addEventListener('click', e => { if (e.detail) e.target.closest?.('button')?.blur(); });
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]')) return;
  if (e.metaKey || e.ctrlKey || e.altKey) { if (e.key === 'z') { e.preventDefault(); desfaz(); } return; }
  if (e.key === 'Escape') { desarma(); return abre(null); } const nb = document.activeElement?.tagName === 'BUTTON';
  if (e.key === ' ') { if (nb) return; e.preventDefault(); if (!e.repeat) ouvir('rio'); }
  else if (e.key === 'a') { if (!e.repeat) ouvir('aluguel'); }
  else if (e.key === 't') { if (!e.repeat) ouvir('transito'); }
  else if (e.key === 'q') { if (!e.repeat) ouvir('calor'); }
  else if (e.key === 'f') { if (!e.repeat) cheia(); }
  else if (e.key === 'm') perto ? longe() : vai((camX + JW / 2) / P, (camY + JH / 2) / P);
  else if ('12345678'.includes(e.key)) document.querySelectorAll('[data-verbo]')[e.key - 1].click();
  else if (e.key === 'h') $('[data-verbo=mao]').click();
  else if (e.key === 'z') desfaz(); else if (e.key === 'c') chover(false);
  else if (document.activeElement === cv && e.key.startsWith('Arrow')) { e.preventDefault(); if (!perto) vai((camX + JW / 2) / P, (camY + JH / 2) / P); const c0 = meio(), f = foco || { x: c0 % L, y: c0 / L | 0 }, x = Math.max(0, Math.min(L - 1, f.x + (e.key === 'ArrowRight') - (e.key === 'ArrowLeft'))), y = Math.max(0, Math.min(H - 1, f.y + (e.key === 'ArrowDown') - (e.key === 'ArrowUp'))); foco = { x, y, c: id(x, y) }; mira = [x * P, y * P]; avisoT = 0; if (x * P < camX + FOLGA + 8 || x * P > camX + JW - 44 || y * P < camY + 18 || y * P > camY + JH - 30) move(x * P - JW / 2, y * P - JH / 2); dica(); onde(); }
  else if (perto && e.key.startsWith('Arrow') && !nb) { e.preventDefault(); move(camX + 20 * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')), camY + 20 * ((e.key === 'ArrowDown') - (e.key === 'ArrowUp'))); }
  else if (document.activeElement === cv && e.key === 'Enter' && foco && perto && fase === 'seca') faz(foco.c);
});
addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'a' || e.key === 't' || e.key === 'q') ouvir(null); }); addEventListener('blur', () => ouvir(null));
function icone(c, qual) {
  const n = 8, e = 6; c.width = c.height = n * e; const g = c.getContext('2d');
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const m = Math.min(i, j, 7 - i, 7 - j); const q = qual === 'mao' ? (['..#.#...', '..#.#.#.', '..#.#.#.', '#.#####.', '########', '.#######', '..#####.', '..#####.'][j][i] === '#' ? K.branco : K.grafite) : qual === 'quebrar' ? (i + j < 7 + (hash(i, j) - .5) * 2 ? K.grafite : hash(i, j, 2) < .4 ? K.verdeC : K.verde) : qual === 'abrir' ? (Math.abs(j - 3.5 - Math.sin(i * .9)) < 2 ? ((i + j) % 3 ? K.azul : K.azulC) : K.verde) : qual === 'reformar' ? (m === 0 ? K.preto : i % 3 && j % 3 ? K.amar : K.telha) : qual === 'plantar' ? (Math.hypot(i - 3.5, j - 3.5) < 3.7 ? (Math.hypot(i - 3, j - 3) < 1.6 ? K.verdeC : Math.hypot(i - 3.2, j - 3.2) < 2.8 ? K.verde : K.verdeE) : K.prata) : qual === 'faixa' ? (j === 0 || j === 7 ? (i % 4 < 2 ? K.branco : K.telha) : j > 1 && j < 5 && i > 0 && i < 7 ? (j === 3 && i % 2 ? K.preto : K.amar) : K.telha) : qual === 'trilho' ? (j === 2 || j === 5 ? K.branco : i % 3 === 0 && j > 1 && j < 6 ? K.barro2 : K.verde) : qual === 'levar' ? (j > 1 + Math.abs(i - 3.5) * 1.2 ? [K.branco, K.prata, K.telha, K.cinza][Math.floor(hash(i, j, 9) * 4)] : K.grafite) : m === 0 ? K.preto : Math.abs(i - j) < 1 || Math.abs(i + j - 7) < 1 ? K.preto : K.prata; g.fillStyle = `rgb(${q})`; g.fillRect(i * e + .5, j * e + .5, e - 1, e - 1); }
}

// ---------- vida ----------
function comeca() {
  marco = null; refaz(); fase = v.cassado ? 'fim' : 'seca'; soltos = []; bichosAntes = v.bichos; ultima = null; desdeFalha.fill(0); manchaDe.fill(0); lembra = A.novaChuva(ano === 1 ? G.novaCidade() : valeEm(ano - 1)); // a ultima chuva e refeita aos poucos, enquanto a cidade ja aparece
  garoa = ano > 1 && G.final(v, hist.at(-1)) === 'garoa'; garoaAntes = garoa; mudancas = []; arma = null; viajantes = []; bondes = []; velha = null; redesenha(); vez.fill(0); estaciona(); painel(); dica();
}
function relembra() { const ate = performance.now() + Math.max(14, Math.min(70, passoT * 450)); while (performance.now() < ate && lembra.t < A.DURACAO) for (let i = 0; i < 6; i++) A.passo(lembra); if (lembra.t >= A.DURACAO) { ultima = lembra; lembra = null; marca(ultima); destino(ultima); folhaMuda(null, true); painel(); } }
comeca();
let ant = 0, somT = 0; const RITMO = A.DURACAO / 26;
function vive(ms) {
  requestAnimationFrame(vive); const dt = Math.min(.1, (ms - ant) / 1000); if (dt < .036) return; ant = ms; passoT = dt;
  if (capa.open) { if (lembra) relembra(); Capa.cena($('#cena'), ms / 1000, calmo); return; }
  if (lembra) relembra(); if (sujo && ms > sujo && !pincel) contas();
  if (sim) { resto += dt * RITMO / A.DT; if (rapido) { const ate = performance.now() + 45; resto = 0; while (sim.t < A.DURACAO && performance.now() < ate) A.passo(sim); } for (; resto >= 1 && sim.t < A.DURACAO; resto--) A.passo(sim); boia(sim, dt); painelChuva(); $('#hora').style.width = sim.t / A.DURACAO * 100 + '%'; }
  if (!sim) { trafega(dt); passeia(dt); if (zoo[3]?.veio && !evento && Math.random() < dt / 14) Som.canta(); if (evento) passaBonus(dt); else { if (zoo[1]?.veio && Math.random() < dt / 11) Som.coaxa(); if (traf.dia > 150 && Math.random() < dt * (traf.dia - 150) / 260) Som.buzina(); } if (mudancas.length) anda(dt); }
  let agua = 0; if (sim) for (let c = 0; c < TUDO; c++) agua += Math.abs(sim.qx[c]); if (sim && Math.random() < dt / 9 * A.pulso(sim.t)) Som.trovao();
  if ((somT -= dt) < 0) { somT = .2; let q = 0; if (perto) for (const c of R.CORREGO) if (v.chao[c] === 'rio' && Math.abs((c % L + .5) * P - camX - JW / 2) < JW / 2 && Math.abs(((c / L | 0) + .5) * P - camY - JH / 2) < JH / 2) q++; const h = hist.at(-1), claro = !h ? 0 : Math.max(0, Math.min(1, .34 * (1 - h.n / G.N0) + .33 * (G.HOJE - h.dia) / 30 + .33 * (G.QUENTE - h.grau) / 2.6)), chuva = sim ? A.pulso(sim.t) / 1.57 : garoa ? .1 : 0;
    Som.ambiente(chuva, escutando ? .5 : Math.min(1, agua / 900), sim ? 0 : Math.min(1, q / 12), sim || evento ? .1 : Math.max(.12, Math.min(1, (traf.dia - 110) / 60))); Som.musica(garoa ? 1 : claro, chuva > .15 ? chuva : 0); }
  quadro(ms / 1000); if (sim && sim.t >= A.DURACAO) { acabou(); $('#hora').style.width = 0; } if (!sim && avisoT && ms > avisoT) { avisoT = 0; dica(); }
}
abreCapa();
requestAnimationFrame(vive);
window.garoaTeste = { trocaMapa, abreCapa, get mapa() { return mapa; }, bonus, parou, verTrem, falha(i, tipo) { const q = LINHAS[i].quebra[0]; v.trens[i].falha = { tipo, onde: q }; parou(i, tipo); trens(); verTrem(i); }, politica, apura, adianta(s) { if (evento) { evento.t = s; for (let k = 0; k < NN; k++) if (vez[k]) vez[k] -= s; } }, faltam, vaiPasso, get passo() { return passo; }, faz: (b, c) => { verbo = b; return faz(c); }, get estado() { return { ano, verba, fase, hist: hist.map(h => h.n + '/' + h.fora), fora: v.g.fora, dia: V.relogio(traf.dia), elev: v.elev.filter(Boolean).length, andando: viajantes.length, avisos: avisadas.length, entulho: R.montes(v), grau: quente?.max, perto, apoio: Math.round(v.apoio), prop: v.prop && PROPOSTAS[v.prop.i].id, aceitas: v.aceitas.length, bichos: v.bichos, cassado: v.cassado, acoes: acoes.length, garoa, partido: v.partido, intencao, comicios: v.comicios, promessa: v.promessa?.i ?? null }; }, quadro, ate(t) { while (sim && sim.t < t) A.passo(sim); }, responder, balanco, get zoo() { return zoo.map(b => [b.nome, b.tem, b.meta]); }, vai, longe, ano(faca) { faca?.(); chover(false); this.ate(A.DURACAO); acabou(); return this.estado; }, get v() { return v; } };
