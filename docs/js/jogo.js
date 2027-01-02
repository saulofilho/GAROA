import * as R from './sim/terreno.js';
import * as A from './sim/agua.js';
import * as G from './sim/gente.js';
import * as V from './sim/viagem.js';
import { calor } from './sim/calor.js';
import { BICHOS, vePorPerto } from './sim/bichos.js';
import { CRISES } from './sim/crises.js';
import * as Rua from './sim/rua.js';
import * as Crime from './sim/crime.js';
import { PREFEITOS } from './sim/prefeitos.js';
import { LINHAS, TIPOS, risco, tipoDe, custoRevisao } from './sim/trens.js';
import { PROMESSAS, COMICIOS, CUSTO_COMICIO, pesquisa } from './sim/eleicao.js';
import { naPista, CENTRO } from './sim/mapa.js';
import * as D from './tela/pedra.js';
import * as Som from './tela/som.js';
import * as Trem from './tela/trens.js';
import * as B from './tela/bonus.js';
import { PASSOS } from './tela/guia.js';
import { mostra, reduz, FICHA } from './tela/personagens.js';
import { tr, vigia, troca, idioma, faltam } from './textos.js';
import { ESTILOS, DESENHO, tapado, W as FW, A as FA, T as FT } from './tela/estilos.js';
import * as Capa from './tela/capa.js';
import { instala } from './tela/app.js';
import { planeta } from './tela/planeta.js';
import { letreiro } from '../moodboard/calcada.js';
const { L, H, TUDO, id, hash } = R, { K, P, MOLD, SW, SH, E, N, NH, cor, teto, ponte } = D;
const $ = s => document.querySelector(s), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cria = (tag, dados = {}, ...filhos) => { const e = Object.assign(document.createElement(tag), dados); e.append(...filhos); return e; };
const din = n => { const a = Math.abs(n) < 9.95 ? Math.round(n * 10) / 10 : Math.round(n); return String(a).replace('.', idioma === 'en' ? '.' : ','); };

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

// ---------- estado: o mandato inteiro mora em v ----------
const CHAVE = 'garoa-mandato-1', CHAVES_ANO = 'garoa-mandato-1-anos';
const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'], data = m => `${MESES[m % 12]} de ${2029 + (m / 12 | 0)}`;
let v = G.novaCidade(), comecou = false, verbo = 'quebrar', ultima = null, vel = 0, velAntes = 1, andou = 0, jornal = [], cartaCel = null, passo = -1, guiaCel = null; // andou: de 0 a 1, quanto do mes ja passou
const guarda = () => { if (!comecou) return; try { localStorage.setItem(CHAVE, `{"jornal":${JSON.stringify(jornal.slice(0, 8))},"v":${G.guarda(v)}}`); } catch { /* sem disco, sem memoria */ } };
// tres janeiros ficam guardados, para quem quiser tentar de novo
const lembraAno = () => { try { const l = JSON.parse(localStorage.getItem(CHAVES_ANO) || '[]').filter(q => q.mes < v.mes); l.push({ mes: v.mes, v: G.guarda(v) }); localStorage.setItem(CHAVES_ANO, JSON.stringify(l.slice(-3))); } catch { /* nao coube */ } };
const janeiro = () => { try { const l = JSON.parse(localStorage.getItem(CHAVES_ANO) || '[]'); return l.filter(q => q.mes <= v.mes - 10).at(-1) || l[0] || null; } catch { return null; } };
try { const s = localStorage.getItem(CHAVE); if (s) { const g = JSON.parse(s); v = G.abre(JSON.stringify(g.v)); jornal = g.jornal || []; comecou = true; } } catch { v = G.novaCidade(); comecou = false; }

// ---------- camera: a cidade inteira ou uma janela de 32 x 32 celulas ----------
let perto = false, camX = 40 * P, camY = 40 * P; // em pedras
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
const { E0, T0 } = V, lugar = n => n >= E0 ? [R.ELEV[n - E0] % L, R.ELEV[n - E0] / L | 0] : [n % L, n / L | 0], solta = () => R.DENTRO[Math.random() * R.DENTRO.length | 0];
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
  const p = v.trilho.filter(t => t.falta <= 0); if (bondes.length !== p.length) bondes = p.map((t, i) => ({ via: t.via, u: i * 3 % t.via.length, s: i % 2 ? -1 : 1 }));
  for (const b of bondes) { b.u += b.s * dt * 3.4; if (b.u > b.via.length - 2) b.s = -1; if (b.u < 0) b.s = 1; }
}
const desdeFalha = [0, 0], parou = (i, tipo) => { desdeFalha[i] = performance.now() / 1000; Som.falha(tipo); };
function poeCarro(x, y, w, h, cor, alto, vidro, freio) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= N || Y >= NH) continue; const k = Y * N + X; if ((teto[k] || tap[k]) && !alto) continue; const m = w > h ? i : j; sobre[k] = m === freio ? K.verm : vidro(m) ? K.preto : cor; topo[k] = 1; } }
function poeTrafego() {
  for (const a of viajantes) {
    const [x0, y0] = lugar(a.r[a.i]), [x1, y1] = lugar(a.r[a.i + 1] ?? a.r[a.i]), alto = a.r[a.i] >= E0 && a.r[a.i + 1] >= E0, x = (x0 + (x1 - x0) * a.f) * P, y = (y0 + (y1 - y0) * a.f) * P, h = y0 === y1, s = h ? Math.sign(x1 - x0) : Math.sign(y1 - y0), c = a.onibus ? 5 : 3, lento = a.v < 1.7 && !a.onibus;
    const cor = a.onibus ? K.amar : a.cor, vid = a.onibus ? m => m % 2 === 1 : m => m === 1, fr = lento ? (s > 0 ? 0 : c - 1) : -1;
    if (h) poeCarro(Math.round(x), Math.round(y) + (s > 0 ? 3 : alto ? 1 : 0), c, alto ? 1 : 2, cor, alto, vid, fr); else poeCarro(Math.round(x) + (alto ? (s > 0 ? 1 : 3) : s > 0 ? 0 : 3), Math.round(y), alto ? 1 : 2, c, cor, alto, vid, fr);
  }
  for (const b of bondes) for (let k = 0; k < 10; k++) { const u = Math.max(0, Math.min(b.via.length - 1.01, b.u + k / P)), q = u | 0, a = b.via[q], e = b.via[q + 1] ?? a, f = u - q, x = Math.round((a % L + (e % L - a % L) * f) * P) + 1, y = Math.round(((a / L | 0) + ((e / L | 0) - (a / L | 0)) * f) * P) + 1; poeCarro(x, y, 3, 3, k % 3 === 1 ? K.branco : K.verm, false, () => false, -1); }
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

// ---------- rato, barata e assalto de moto ----------
const RATO = [62, 57, 60], CAUDA = [196, 150, 146], BARATA = [158, 74, 34];
function poePragas(t) {
  const T = calmo ? 0 : t;
  for (const p of v.pragas) if (p.tipo === 'rato') {
    const x = (p.c % L + .5) * P, y = ((p.c / L | 0) + .5) * P, n = 14 + p.r * 5 | 0; for (let q = 0; q < n; q++) { const a = hash(q, p.c, 2) * 6.283 + Math.sin(T * .5 + q) * .9, r = (.2 + .8 * hash(q, p.c, 3)) * p.r * P * (.75 + .25 * Math.sin(T * .7 + q * 2)), X = x + Math.cos(a) * r | 0, Y = y + Math.sin(a) * r | 0, s = Math.cos(T * .5 + q) > 0 ? 1 : -1; poe(X, Y, RATO); poe(X + s, Y, RATO); poe(X + 2 * s, Y, K.preto); poe(X, Y - 1, RATO); poe(X - s, Y, CAUDA); }
    if (T % 1.2 < .8) for (let k = 0; k < 40; k++) poe(x + Math.cos(k * .157) * 7 | 0, y + Math.sin(k * .157) * 7 | 0, K.verm); // o ninho
  } else for (const c of p.cano) for (let q = 0; q < 4; q++) { const u = T * .6 + hash(c, q, 5) * 9, X = (c % L + .5 + Math.sin(u + q) * .9) * P | 0, Y = ((c / L | 0) + .5 + Math.cos(u * 1.3 + q) * .9) * P | 0; poe(X, Y, BARATA); poe(X + 1, Y, BARATA); poe(X + (q & 1 ? 2 : -1), Y, K.preto); }
}
// a calcada da epidemia: uma barraca para cada dez pessoas, e a van branca quando ha cuidado. Ninguem aqui e alvo de clique
const LARANJA = [222, 118, 44], LONA = [K.azulC, K.azul, LARANJA, K.azulC, K.prata], calcadas = new Map();
function barracas(f) { let l = calcadas.get(f.c); if (!l) calcadas.set(f.c, l = R.DENTRO.filter(c => v.via[c] && v.dono[c] < 0 && Math.hypot(c % L - f.c % L, (c / L | 0) - (f.c / L | 0)) < 9).sort((a, b) => Math.hypot(a % L - f.c % L, (a / L | 0) - (f.c / L | 0)) - Math.hypot(b % L - f.c % L, (b / L | 0) - (f.c / L | 0)))); return l; }
function poeRua(t) {
  for (const f of v.focos) {
    const l = barracas(f), n = Math.min(l.length, Math.ceil(f.n / 10));
    for (let q = 0; q < n; q++) { const c = l[q], x = (c % L) * P + (hash(c, 3) * (P - 4) | 0), y = (c / L | 0) * P + (hash(c, 9) * (P - 3) | 0) + 2, k = LONA[hash(c, 8) * LONA.length | 0];
      poe(x + 1, y - 2, k); poe(x + 2, y - 2, k); for (let i = 0; i < 4; i++) for (let j = -1; j < 1; j++) poe(x + i, y + j, i === 2 && !j ? K.preto : k); if (q % 3 === 0) { poe(x + 5, y - 1 + (calmo || Math.sin(t + q) > -.6 ? 0 : 1), K.barro2); poe(x + 5, y, K.branco); } }
    if (f.cuida) { const x = (f.c % L) * P - 3, y = (f.c / L | 0) * P - 5; for (let j = 0; j < 5; j++) for (let i = 0; i < 9; i++) poe(x + i, y + j, j === 4 ? (i === 1 || i === 7 ? K.preto : null) || K.cinza : i > 6 && j && j < 3 ? K.azulC : (i === 3 && j < 4) || (j === 1 && i > 1 && i < 5) ? K.verdeE : K.branco); }
  }
}
let assaltos = []; const DURA_ROUBO = 9;
// duas pessoas numa moto e alguem correndo atras; o aro vermelho e onde clicar
function rotaMoto(c) { const r = [c]; for (let i = 0, d = [1, -1, L, -L][hash(c, 6) * 4 | 0]; i < 7; i++) { const k = r.at(-1), op = [d, 1, -1, L, -L].find(q => q !== -d && V.pista(v, k + q) && !r.includes(k + q)); if (op == null) break; r.push(k + op); d = op; } return r; }
function assalta(l) { const n = l.length; assaltos.push(...l.sort(() => Math.random() - .5).slice(0, 10).map((r, i) => ({ ...r, via: rotaMoto(r.c), t: -(i + Math.random()) / Math.min(10, n) * 10, fim: 0 }))); }
const ondeMoto = a => { const u = Math.max(0, Math.min(a.via.length - 1.001, a.t / DURA_ROUBO * a.via.length)), q = u | 0, f = u - q, b = a.via[q], c = a.via[q + 1] ?? b; return [b % L + (c % L - b % L) * f + .5, (b / L | 0) + ((c / L | 0) - (b / L | 0)) * f + .5, Math.sign(c % L - b % L), Math.sign((c / L | 0) - (b / L | 0))]; };
function foge(dt) { for (const a of assaltos) { const antes = a.t; a.t += dt * (a.fim ? 0 : 1); if (antes < 0 && a.t >= 0 && perto) { const [x, y] = ondeMoto(a); if (Math.abs(x * P - camX - JW / 2) < JW / 2 && Math.abs(y * P - camY - JH / 2) < JH / 2) Som.moto(); } if (a.fim) a.fim -= dt; } assaltos = assaltos.filter(a => a.t < DURA_ROUBO && !(a.fim < 0)); }
function poeAssaltos(t) {
  for (const a of assaltos) { if (a.t < 0) continue; const [x, y, i, j] = ondeMoto(a), X = Math.round(x * P), Y = Math.round(y * P), dx = i || (j ? 0 : 1), dy = j;
    for (let k = -2; k <= 2; k++) poe(X + dx * k, Y + dy * k, Math.abs(k) === 2 ? K.preto : k === 1 ? K.verm : k ? K.azul : K.preto); poe(X + dy, Y + dx, K.preto); poe(X - dy, Y - dx, K.preto);
    if (!a.fim) for (const d of [6, 8]) { poe(X - dx * d, Y - dy * d + (Math.sin(t * 14) > 0 ? 0 : 1), K.amar); poe(X - dx * d, Y - dy * d - 1, K.barro2); }
    const R0 = perto ? 9 : 11, cor = a.fim ? (a.pego ? K.verdeC : K.preto) : Math.sin(t * 9) > -.2 ? K.verm : K.branco; for (let k = 0; k < 56; k++) for (const e of perto ? [0] : [0, 1]) poe(X + Math.cos(k * .1122) * (R0 + e) | 0, Y + Math.sin(k * .1122) * (R0 + e) | 0, cor);
    if (a.fim) for (let q = 0; q < 6; q++) for (let r = 0; r < 3; r++) poe(X - 9 + q, Y - 1 + r, q === 2 || q === 3 ? (Math.sin(t * 16) > 0 ? K.verm : K.azulC) : r === 1 ? K.preto : K.branco);
  }
}
// clicou num assalto? manda a viatura
function socorre(f) {
  let m = perto ? 2.6 : 5, a = null; for (const q of assaltos) { if (q.t < 0 || q.fim) continue; const [x, y] = ondeMoto(q), d = Math.hypot(x - f.x - .5, y - f.y - .5); if (d < m) { m = d; a = q; } } if (!a || v.fim) return false;
  const r = G.viatura(v, a); if (r.falta) { diz(r.texto, 5000); return true; } a.fim = 2.2; a.pego = r.ok; Som.sirene(r.ok); diz(r.texto, 6000); painel(false); return true;
}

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
const CURVA = [128, 130, 132];
let sim = null, escuta = 0, escutando = null, lupa = 'rio', corCasa = [], avisadas = [], foco = null, mira = [N / 2, NH / 2], garoa = false, passoT = .04, breu = 0, quadroN = 0;
let RR = 0, GG = 0, BB = 0, limpo = 0, quente = null;
const prof = new Float64Array(TUDO), dx = new Float64Array(TUDO), dy = new Float64Array(TUDO);
const poe = (x, y, q) => { if (x >= 0 && y >= 0 && x < N && y < NH) { const k = y * N + x; sobre[k] = q; topo[k] = 1; } };
function quadro(t) {
  quadroN++; sobre.fill(null); topo.fill(0);
  const s = sim, forca = s ? A.pulso(s.t) / 1.57 : 0, chovendo = s ? forca : 0;
  if (!s) { poeTrafego(); if (!evento) poeBichos(); }
  if (!evento) { poePragas(t); poeRua(t); } poeAssaltos(t);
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
  const alvo = verbo !== 'mao' && foco && perto && !v.fim && !escutando ? G.veja(v, verbo, foco.c) : null, oferta = !!cartaCel && !alvo?.ok, cel = oferta ? cartaCel : !alvo?.ok && guiaCel ? guiaCel : alvo ? new Set(alvo.celulas) : null, podeAlvo = oferta || (cel && cel === guiaCel) ? Math.sin(t * 5) > -.3 : alvo?.ok && alvo.custo <= v.caixa;
  const mostraRio = verbo === 'abrir', mostraLuz = verbo === 'iluminar' && perto, curva = D.curva(v.alt);
  const lente = (k, i, j, cx, cy, c, ch, so) => {
      let z = null;
      if (lupa === 'aluguel') { const n = v.dono[c]; z = n >= 0 && teto[k] ? corCasa[n] : null; }
      else if (lupa === 'calor') { const h = D.le(quente.t, k); z = h < 34 ? K.azulC : h < 38 ? K.verde : h < 41 ? K.verdeC : h < 43.5 ? K.amar : h < 45.5 ? LARANJA : K.verm; const w = teto[k] ? .8 : 1; z = [z[0] * w, z[1] * w, z[2] * w]; }
      else if (lupa === 'transito' && D.VIA[c]) z = v.trens[D.VIA[c] - 1].falha ? K.verm : K.branco;
      else if (lupa === 'transito') { const e = R.sobElevado(v, c), f = e ? (V.elevadoInteiro(v) ? traf.carga[E0 + R.ELEV.indexOf(c)] : -1) : V.pista(v, c) ? traf.carga[c] : -1; z = f < 0 ? null : v.tri[c] ? K.branco : v.faixa[c] ? K.azulC : f < .55 ? K.verde : f < .95 ? K.amar : K.verm; if (z && so && topo[k]) z = [z[0] * .45, z[1] * .45, z[2] * .45]; }
      else if (lupa === 'crime') { const q = R.regiao(c); if (q < 0) return null; const n = v.crime.indice[q]; z = n < 28 ? K.verde : n < 40 ? K.verdeC : n < 52 ? K.amar : n < 64 ? LARANJA : K.verm; const w = V.pista(v, c) ? (v.luz[c] ? 1.15 : .32) : teto[k] ? .62 : .8; z = [Math.min(255, z[0] * w), Math.min(255, z[1] * w), Math.min(255, z[2] * w)]; }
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
    if (escuta && R.regiao(c) >= 0 && Math.hypot(i - mira[0], j - mira[1]) < escuta) {
      const z = lente(k, i, j, cx, cy, c, ch, so);
      if (z) { r = z[0]; g = z[1]; b = z[2]; } else { r = r * .2 + 8; g = g * .2 + 9; b = b * .2 + 12; }
    } else if (mostraRio && D.RIO.d[k] < .4 && ch !== 'rio' && (i + j) % 2 === 0 && Math.sin(D.RIO.s[k] * 4 - t * 4) > -.5) { r = K.azulC[0]; g = K.azulC[1]; b = K.azulC[2]; }
    else if (mostraLuz && v.luz[c] && V.pista(v, c) && (i % P + j % P) % 3 === 1) { r = K.amar[0]; g = K.amar[1]; b = K.amar[2]; }
    if (cel?.has(c)) { const x = i % P, y = j % P, fora = (a, b2) => a < 0 || b2 < 0 || a >= L || b2 >= H || !cel.has(id(a, b2)); if ((x === 0 && fora(cx - 1, cy)) || (x === 4 && fora(cx + 1, cy)) || (y === 0 && fora(cx, cy - 1)) || (y === 4 && fora(cx, cy + 1))) { const z = podeAlvo ? K.amar : oferta || cel === guiaCel ? K.preto : K.verm; r = z[0]; g = z[1]; b = z[2]; } }
    RR = r > 255 ? 255 : r; GG = g > 255 ? 255 : g; BB = b > 255 ? 255 : b;
  };
  const tr0 = evento && !calmo ? B.treme(evento, evento.t) : 0, sx = tr0 ? Math.round((Math.random() - .5) * 2 * tr0) : 0, sy = tr0 ? Math.round((Math.random() - .5) * 2 * tr0) : 0;
  if (mapa !== 'calcada') return quadroFolha(t, s, { cel, podeAlvo, oferta, luz, mostraRio, mostraLuz, chovendo, lente, sx, sy });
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
  const [X0, Y0, LG, AL] = longeR, M = AL * MOLD / SH, W = LG - 2 * M, HT = AL - 2 * M, Q = escala, fz = Math.max(larga() ? 11 : 9, Math.min(17, W / Q / 34)) * Q, [fd, lt] = DESENHO[mapa].placa;
  ctx.font = `600 ${fz}px Plex, sans-serif`; ctx.textBaseline = 'middle';
  const cabe = []; [...R.REGIOES.keys()].forEach(z => { const n = tr(R.REGIOES[z]), [mx, my] = R.MEIO[z], l = ctx.measureText(n).width + fz * .7, x = X0 + M + mx / L * W - l / 2, a = fz * 1.4; let y = Y0 + M + my / H * HT - a / 2; const aqui = (foco && R.regiao(foco.c) === z) || (z === CENTRO && passo === 2 && Math.sin(t * 5) > -.3);
    for (let k = 0; k < 6; k++) { const b = cabe.find(q => x < q[0] + q[2] && x + l > q[0] && y < q[1] + a && y + a > q[1]); if (!b) break; y = b[1] + a + 1; } cabe.push([x, y, l]); ctx.fillStyle = aqui ? '#f0bf3a' : fd; ctx.fillRect(x, y, l, a); ctx.fillStyle = aqui ? '#1b1d22' : lt; ctx.fillText(n, x + fz * .35, y + fz * .74); });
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
function quadroFolha(t, s, { cel, podeAlvo, oferta, luz, mostraRio, mostraLuz, chovendo, lente, sx, sy }) {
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
      if (escuta && R.regiao(c) >= 0 && Math.hypot(i - mira[0], j - mira[1]) < escuta) { const z = lente(k, i, j, cx, cy, c, v.chao[c], so), l = ((p & 255) + (p >> 8 & 255) + (p >> 16 & 255)) / 765; if (z) { const f = .5 + l * .55; p = rgb32(Math.min(255, z[0] * f) | 0, Math.min(255, z[1] * f) | 0, Math.min(255, z[2] * f) | 0); } else p = rgb32(l * 46 + 8 | 0, l * 46 + 9 | 0, l * 48 + 12 | 0); }
      else if (mostraRio && D.RIO.d[k] < .4 && v.chao[c] !== 'rio' && (i + j) % 2 === 0 && Math.sin(D.RIO.s[k] * 4 - t * 4) > -.5) p = azul;
      else if (mostraLuz && v.luz[c] && V.pista(v, c) && (x & 15) > 5 && (x & 15) < 10 && (y & 15) > 5 && (y & 15) < 10) p = tinta(K.amar);
      if (cel?.has(c) && naBorda(cx, cy, x & 15, y & 15, 2, 16)) p = borda;
      o[u] = luz < 1 ? rgb32(sep(p & 255) | 0, sep(p >> 8 & 255) | 0, sep(p >> 16 & 255) | 0) : p;
    } }
    pinga(o, RW, RH, chovendo ? RW * RH * chovendo / 700 : garoa && !s ? RW * RH / 2600 : 0);
    vista.getContext('2d').putImageData(vistaI, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(vista, 0, 0, RW * zoomF * dens, RH * zoomF * dens); return;
  }
  const [X0, Y0, LG, AL] = longeR, M = AL * MOLD / SH, W = LG - 2 * M, HT = AL - 2 * M, d = new Uint32Array(iimg.data.buffer);
  for (let j = 0, k = 0; j < NH; j++) for (let i = 0; i < N; i++, k++) {
    const so = sobre[k]; let p = so ? tinta(so) : 0; const cx = i / P | 0, cy = j / P | 0, c = cy * L + cx;
    if (escuta && R.regiao(c) >= 0 && Math.hypot(i - mira[0], j - mira[1]) < escuta) { const z = lente(k, i, j, cx, cy, c, v.chao[c], so); p = z ? (rgb32(z[0] | 0, z[1] | 0, z[2] | 0) & 0xffffff | 0xd0000000) >>> 0 : 0xc80c0908; }
    else if (mostraRio && D.RIO.d[k] < .4 && v.chao[c] !== 'rio' && (i + j) % 2 === 0) p = azul;
    if (cel?.has(c) && naBorda(cx, cy, i % P, j % P, 1, P)) p = borda; d[k] = p;
  }
  ictx.putImageData(iimg, 0, 0); ctx.fillStyle = est.fundo; ctx.fillRect(0, 0, cv.width, cv.height); const X = X0 + M + sx * 2, Y = Y0 + M + sy * 2, m = M * .5; ctx.fillStyle = est.moldura; ctx.fillRect(X - m, Y - m, W + 2 * m, HT + 2 * m);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(folhaC, X, Y, W, HT); ctx.drawImage(inteira, X, Y, W, HT); if (luz < 1) { ctx.fillStyle = `rgba(0,0,0,${1 - luz})`; ctx.fillRect(X, Y, W, HT); }
  const n = calmo ? 0 : chovendo ? 700 * chovendo : garoa && !s ? 160 : 0; ctx.fillStyle = 'rgba(230,236,240,.7)'; for (let q = 0; q < n; q++) ctx.fillRect(X + Math.random() * W, Y + Math.random() * (HT - 7 * escala), escala, 6 * escala); nomeia(t);
}

// ---------- painel ----------
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`, ligado = (b, x) => b.setAttribute('aria-pressed', x);
let preve = [], sujo = 0, alag = [], tira = [], medida = { dia: G.HOJE, grau: G.QUENTE, crime: G.CRIME0 }, intencao = 50, regiaoP = CENTRO;
const reg = n => R.regiao(v.predios[n].y * L + v.predios[n].x);
function contas() { // o que custa caro: transito, aluguel, calor e mapinha
  sujo = 0; traf = V.transito(v); preve = G.previsao(v); quente = calor(v); avisadas = []; medida = { dia: traf.dia, grau: quente.max, crime: Crime.media(v) };
  corCasa = v.predios.map((p, n) => { if (!v.vivo[n]) return null; if (v.g.prot[n]) return K.azulC; if (!v.g.fam[n]) return null; if (v.g.sairam[n] >= v.g.fam[n]) return K.branco; if (v.g.aviso[n]) { avisadas.push(n); return K.verm; } return v.g.renda[n] - preve[n] < 6 ? K.amar : K.verde; });
  alag = R.REGIOES.map(() => 0); tira = R.REGIOES.map(() => 0); G.alagadasNoAno(v).forEach((a, n) => { if (a) alag[reg(n)]++; }); v.predios.forEach((p, n) => { const g = v.g; tira[reg(n)] += g.prot[n] ? g.prot[n].tem : v.vivo[n] ? g.fam[n] - g.sairam[n] : 0; });
  $('#avisos').textContent = avisadas.length ? `Aluga-se: ${plural(avisadas.length, 'endereço', 'endereços')} no último aviso.` : 'Ninguém está com aviso de aluguel.';
  if (Object.keys(v.g.prot).length) $('#avisos').textContent += ` ${plural(G.vagas(v), 'vaga protegida', 'vagas protegidas')}.`;
  solta_bichos(); const tem = zoo.filter(b => b.veio).length; $('#zooConta').textContent = `Bichos: ${tem} de ${zoo.length} voltaram`;
  $('#zoo').replaceChildren(...zoo.map(b => { const c = cria('canvas'), n = cria(b.veio ? 'button' : 'strong', { textContent: b.nome }); mostra(c, b.nome, 'ceu'); if (b.veio) n.onclick = () => { const a = soltos.find(q => q.nome === b.nome); if (a) { vai(a.x, a.y); a.para = null; a.espera = 5; a.pisca = performance.now() + 5000; } }; return cria('li', { className: b.veio ? '' : 'longe-ainda' }, c, cria('div', {}, n, b.veio ? ' voltou.' : ` ${b.tem}${b.un || ''} de ${b.meta}${b.un || ''} ${b.quer}.`)); }));
  painel(false); mapinha();
}
function onde() {
  if (!quente) return; const c = foco ? foco.c : perto ? meio() : -1, r = c < 0 ? -1 : R.regiao(c), z = r < 0 ? quente.pior : r;
  $('#onde').replaceChildren(cria('strong', { textContent: R.REGIOES[z] }), ` ${plural(tira[z], 'família', 'famílias')}, ${plural(alag[z], 'casa alagada', 'casas alagadas')}, ${V.relogio(traf.regioes[z])} por dia, ${Math.round(quente.media[z])}°, crime ${Math.round(v.crime.indice[z])}`); $('#distrito').textContent = r >= 0 ? R.distrito(c) : '';
}
const ROTULO = { agua: ['casas alagadas', `até ${G.SECO}`], fora: ['famílias fora', `até ${G.TOLERA}`], dia: ['por dia em viagem', `até ${V.relogio(G.VIAGEM)}`], grau: ['no bairro mais quente', `até ${G.FRESCO.toFixed(1).replace('.', idioma === 'en' ? '.' : ',')}°`], crime: ['índice de crime', `até ${G.MEDO}`] };
$('.placar').replaceChildren(...Object.entries(ROTULO).map(([q, [a, b]]) => cria('div', { id: 'meta-' + q }, cria('p', { className: 'valor' }), cria('p', { textContent: a }), cria('p', { textContent: b }))));
function painel(logo = true) {
  if (logo) return contas(); if (!sujo && traf) sujo = 0; const m = R.montes(v), e = G.extrato(v), k = G.carta(v);
  $('#quando').textContent = v.mes >= G.FIM ? 'Fim do segundo mandato' : data(v.mes); const falta = G.ELEICAO - v.mes;
  $('#mandato').textContent = v.fim ? 'Você não é mais prefeito.' : v.mandatos > 1 ? `Segundo mandato. ${G.FIM - v.mes === 1 ? 'Falta 1 mês.' : `Faltam ${G.FIM - v.mes} meses.`}` : falta > 0 ? `Eleição em ${plural(falta, 'mês', 'meses')}.` : '';
  $('#caixa').textContent = `R$ ${din(v.caixa)} mi`; $('#caixa').className = v.caixa < 0 ? 'mau' : ''; $('#saldo').textContent = `${e.saldo < 0 ? 'Perde' : 'Sobra'} R$ ${din(Math.abs(e.saldo))} mi por mês`; $('#saldo').className = e.saldo < 0 ? 'mau' : '';
  $('#vermelho').textContent = v.vermelho && !v.fim ? `No vermelho. Falência em ${plural(5 - v.vermelho, 'mês', 'meses')}.` : ''; $('#vermelho').hidden = !v.vermelho || !!v.fim;
  const ap = Math.round(v.apoio), medidor = (n, q, max, txt, mau) => { const b = $('#' + n); b.querySelector('b').textContent = txt; b.querySelector('i').style.width = q / max * 100 + '%'; b.classList.toggle('mau', mau); }; medidor('apoio', ap, 100, ap + '%', ap < 27); medidor('camara', v.camara, G.VEREADORES, `${v.camara}/${G.VEREADORES}`, v.camara < G.TERCO);
  $('#risco').hidden = !v.crise || !!v.fim; $('#risco').textContent = v.crise ? `Impeachment em ${plural(4 - v.crise, 'mês', 'meses')}: falta voto na Câmara e apoio na rua.` : '';
  for (const [q, ok, n] of G.metas(v, medida)) { const b = $('#meta-' + q); b.className = ok ? 'ok' : ''; b.querySelector('.valor').textContent = q === 'dia' ? V.relogio(n) : q === 'grau' ? n.toFixed(1).replace('.', idioma === 'en' ? '.' : ',') + '°' : n; }
  if (sim) painelChuva();
  $('#monte').className = m ? '' : 'nada'; $('#monte').textContent = m ? `Entulho na rua: ${m}. O cano perde ${Math.round(A.entope(v) * 100)}%.` : 'Sem entulho na rua.';
  document.querySelectorAll('[data-verbo]').forEach(b => { const q = b.dataset.verbo; ligado(b, q === verbo); if (q === 'mao') return; const c = G.preco(v, q, R.CUSTO[q]); b.querySelector('b').textContent = din(c); b.classList.toggle('caro', c > v.caixa); b.disabled = !!v.fim; });
  document.querySelectorAll('[data-vel]').forEach(b => { ligado(b, +b.dataset.vel === vel); b.disabled = !!v.fim; });
  // a carta da vez
  const guiando = passo > 0 && passo < PASSOS.length - 1; $('#proposta').hidden = !k || !!v.fim || guiando; cartaCel = k?.celulas?.length && !v.fim ? (cartaCel?.de === v.carta ? cartaCel : Object.assign(new Set(k.celulas), { de: v.carta })) : null;
  if (k) { $('#quem').textContent = k.quem; $('#titulo').textContent = k.titulo; $('#oque').textContent = k.texto; $('#sim').textContent = k.sim; $('#sim').disabled = k.caro; $('#nao').textContent = k.nao; $('#ver').hidden = !k.celulas?.length; $('#conta').textContent = (k.caro ? 'Não há dinheiro para isto. ' : '') + `Sem resposta em ${plural(k.prazo, 'mês', 'meses')}, vale a segunda opção.` + (k.tipo === 'projeto' && v.aceitas.length ? ` Você já aceitou ${v.aceitas.length}. Com ${G.DEMAIS}, a cidade vira mais do mesmo.` : ''); }
  const max = Math.max(1, ...v.hist.flatMap(h => [h.agua, h.crime])); $('#hist').replaceChildren(...v.hist.slice(-32).map(h => { const s = cria('span', { title: `${data(h.mes - 1)}: ${plural(h.agua, 'casa alagada', 'casas alagadas')}, crime ${h.crime}, apoio ${h.apoio}%` }); for (const [q, cl] of [[h.agua, 'agua'], [h.crime, 'fora']]) { const i = cria('i', { className: cl }); i.style.height = Math.max(2, q / max * 44) + 'px'; s.append(i); } return s; }));
  $('#hbox').hidden = !v.hist.length; $('#hchuva').hidden = !ultima; for (const j of janelas) if (!j.hidden) PREENCHE[j.dataset.janela]?.(); avisaNav(); onde(); guia();
}
const avisaNav = () => { const p = { trens: v.trens.some(t => t.falha), crises: v.pragas.length > 0 || v.focos.length > 0, camara: v.crise > 0, policia: false, eleicao: G.emCampanha(v) }; for (const q in p) $(`[data-abre=${q}]`).classList.toggle('alerta', p[q]); };
function destino(s) {
  const c = s.conta, tot = c.chuva + c.chegou, noRio = Math.max(0, c.rio - c.cano), partes = [[Math.max(0, tot - c.solo - c.cano - noRio), '#7f5433', 'ficou na rua, no rio e na represa'], [c.cano, '#85868a', 'desceu pelo cano'], [noRio, '#2b7fb0', 'saiu pelo rio, sem passar no cano'], [c.solo, '#3f8a4b', 'entrou no chão']];
  $('#destino').replaceChildren(...partes.map(([q, cor]) => { const e = cria('i'); e.style.cssText = `flex:${q / tot};background:${cor}`; return e; })); $('#legenda').replaceChildren(...partes.map(([q, cor, tx]) => { const m = cria('i'); m.style.background = cor; return cria('li', {}, m, `${Math.round(q / tot * 100)}% ${tx}`); }));
}
const painelChuva = () => { const n = A.casasAlagadas(sim); $('#meta-agua .valor').textContent = n; $('#meta-agua').className = 'chove'; };
let avisoT = 0, irPara = null; function diz(t, dura = 0, c = null) { $('#dizTexto').textContent = t; irPara = c; $('#dizVer').hidden = c == null; $('#diz').hidden = !t; avisoT = dura ? performance.now() + dura : 0; }
$('#dizVer').onclick = () => { if (irPara != null) vai(irPara % L + .5, (irPara / L | 0) + .5); };
// o jornal guarda o que aconteceu; o ultimo aparece na tela
function noticia(texto, c = null, id = null) { jornal.unshift({ mes: v.mes, texto, c, id }); jornal.length = Math.min(jornal.length, 12); diz(texto, 9000, c); }
const DICA = { mao: 'Arraste para andar pela cidade.', quebrar: 'Clique ou arraste sobre rua, pátio ou quintal cimentado.', abrir: 'O pontilhado azul é o córrego no cano. Abra um trecho.', derrubar: 'Galpão, garagem e prédio vazio podem sair. O Elevado sai em 4 trechos.', plantar: 'Rua, pátio, lote ou jardim. A sombra chega inteira em 3 anos.', reformar: 'Prédio com X ou galpão vira moradia de aluguel protegido.', faixa: 'Clique ou arraste numa rua. Cada obra pinta um trecho de quatro células.', trilho: `Segue uma avenida por até 16 células. Fica pronto em ${R.OBRA_TRILHO} meses.`, levar: 'Entulho entope o cano, junta rato e aumenta o medo.', iluminar: 'Rua com ponto amarelo já tem luz. Clique onde está escuro.', dedetizar: 'Clique no ninho de ratos ou no cano de onde saem as baratas.' };
function dica() {
  if (performance.now() < avisoT) return; if (v.fim) return diz('');
  if (!perto) return diz(foco && R.regiao(foco.c) >= 0 ? `Clique para chegar perto: ${R.REGIOES[R.regiao(foco.c)]}.` : 'Esta é a cidade inteira. Clique num lugar para trabalhar nele.');
  if (!foco || verbo === 'mao') return diz(DICA[verbo]); const a = G.veja(v, verbo, foco.c), n = v.dono[foco.c];
  if (!a.ok && n >= 0 && v.g.prot[n]) return diz(`Moradia protegida: ${v.g.prot[n].tem} de ${v.g.prot[n].cap} vagas ocupadas.`);
  if (!a.ok && n >= 0 && v.g.fam[n]) { const q = v.g.fam[n] - v.g.sairam[n]; return diz(q ? `${plural(q, 'família', 'famílias')}. Aluguel ${Math.round(v.g.aluguel[n])}, vai a ${Math.round(preve[n] ?? v.g.aluguel[n])}. ${q > 1 ? 'Podem' : 'Pode'} pagar ${v.g.renda[n]}.` : 'Quem morava aqui foi embora.'); }
  diz(!a.ok ? a.texto : a.custo > v.caixa ? `Custa R$ ${din(a.custo)} mi. O caixa tem R$ ${din(v.caixa)} mi.` : `${a.texto} Custa R$ ${din(a.custo)} mi.`);
}
const feitas = {};
function faz(c) {
  if (verbo === 'mao' || v.fim) return false; const a = G.obra(v, verbo, c); if (!a.ok) { dica(); return false; } feitas[verbo] = (feitas[verbo] || 0) + 1;
  Som.toc(verbo === 'derrubar' ? 16 : verbo === 'abrir' || verbo === 'reformar' || verbo === 'trilho' ? 9 : 5, verbo === 'derrubar' ? 2.6 : verbo === 'abrir' ? 1.5 : 1);
  if (a.celulas.length) carros = carros.filter(k => !a.celulas.includes(id(Math.floor(k.x + .3), Math.floor(k.y + .3)))); if (sim) A.atualiza(sim, a.celulas);
  if (!['iluminar', 'dedetizar'].includes(verbo)) redesenha(...area(verbo, a)); sujo = performance.now() + 400; painel(false); dica(); if (!['reformar', 'levar', 'plantar', 'iluminar', 'dedetizar'].includes(verbo)) viajantes = viajantes.filter(k => k.r.every(n => n >= E0 ? V.elevadoInteiro(v) : V.pista(v, n))); return true;
}
// o que repintar depois de uma obra; o entulho pode cair um pouco longe
const area = (b, a) => { const c = a.celulas[a.celulas.length >> 1]; return [c, b === 'trilho' ? 18 : b === 'plantar' || b === 'levar' ? 3 : b === 'faixa' ? 4 : 15]; };
// toda ordem que sai de uma janela passa por aqui
function manda(b, c) { const a = G.obra(v, b, c); if (!a.ok) { if (a.texto) diz(a.texto, 4000); return a; } Som.toc(b === 'comicio' ? 14 : 6, 1.2); painel(false); if (a.texto) noticia(a.texto); guarda(); return a; }
function responder(sim1) { const antes = v.carta?.tipo === 'projeto' && sim1, a = G.responde(v, sim1); if (!a.ok) return diz(a.texto, 4000); Som.toc(sim1 ? 12 : 3, sim1 ? 2 : 1); if (antes) { redesenha(); estaciona(); viajantes = []; } painel(antes); noticia(a.texto, a.celulas?.[0] ?? null); guarda(); }
$('#sim').onclick = () => responder(true); $('#nao').onclick = () => responder(false); $('#ver').onclick = () => { const l = v.carta?.celulas; if (l) { const c = l[l.length >> 1]; vai(c % L, c / L | 0); } };
const botao = (textContent, faz1, disabled = false) => { const b = cria('button', { textContent, disabled }); b.onclick = faz1; return b; };

// ---------- Camara ----------
const ATOS = [['auditar', 'Auditar contratos', 'Baixa o apetite, devolve parte do dinheiro e custa 5 votos.'], ['emenda', 'Liberar emendas', 'Compra 7 votos. O apetite cresce junto.'], ['denunciar', 'Denunciar os deputados', 'O povo gosta. O repasse do estado para por 5 meses.']];
function camara() {
  $('#cadeiras').replaceChildren(...Array.from({ length: G.VEREADORES }, (_, i) => cria('i', { className: i < v.camara ? 'seu' : i < G.TERCO ? 'falta' : '' })));
  $('#votosC').textContent = `${v.camara} de ${G.VEREADORES} vereadores votam com você. ${v.camara < G.TERCO ? `Faltam ${G.TERCO - v.camara} para barrar um impeachment.` : 'Dá para barrar um impeachment.'}`;
  $('#gula i').style.width = v.gula + '%'; $('#gulaT').textContent = `Apetite dos vereadores: ${Math.round(v.gula)} de 100. Já levaram R$ ${din(v.roubado)} mi.`;
  const e = G.extrato(v); $('#extrato').replaceChildren(...[['Imposto', e.imposto], [v.repasse ? `Repasse do estado, preso por ${plural(v.repasse, 'mês', 'meses')}` : 'Repasse do estado', e.repasse], ['Manter a cidade de pé', -e.conta], ['Sumiu no caminho', -e.roubo], ['Saldo do mês', e.saldo]].map(([a, n]) => cria('tr', {}, cria('th', { textContent: a }), cria('td', { textContent: `${n < 0 ? '−' : ''}${din(Math.abs(n))}`, className: n < 0 ? 'mau' : '' }))));
  $('#atos').replaceChildren(...ATOS.map(([q, nome, texto]) => { const f = G.faltaEsperar(v, q), c = G.CAMARA[q]; return cria('div', { className: 'ato' }, botao(f ? `${nome}: espere ${plural(f, 'mês', 'meses')}` : c ? `${nome}: R$ ${c} mi` : nome, () => manda(q), !!f || c > v.caixa || !!v.fim), cria('p', { textContent: texto })); }));
}

// ---------- Policia ----------
const tomCrime = n => n < 40 ? 'calmo' : n < 58 ? 'tenso' : 'medo';
function policia() {
  const k = v.crime, z = regiaoP, q = Crime.causas(v)[z], bases = k.base.reduce((a, b) => a + b, 0); $('#viaturas').textContent = `Viaturas livres este mês: ${v.viaturas}. Clique num assalto no mapa para mandar uma.`;
  $('#regioes').replaceChildren(...R.REGIOES.map((n, i) => { const e = cria('button', { className: tomCrime(k.indice[i]) }, cria('span', { textContent: n }), cria('b', { textContent: Math.round(k.indice[i]) })); if (k.base[i]) e.append(cria('i', { textContent: 'base', title: 'Tem base de polícia' })); ligado(e, i === z); e.onclick = () => { regiaoP = i; policia(); }; return e; }));
  $('#regiaoN').textContent = R.REGIOES[z]; $('#causas').replaceChildren(...[[`${Math.round(q.escuro * 100)}% das ruas no escuro`, q.escuro > .5], [plural(q.vazios, 'prédio abandonado', 'prédios abandonados'), q.vazios > 1], [plural(q.fora, 'família expulsa', 'famílias expulsas'), q.fora > 3], [plural(q.entulho, 'caçamba de entulho na rua', 'caçambas de entulho na rua'), q.entulho > 15], [`Delegacia comprada: ${Math.round(k.podre[z])}%`, k.podre[z] > 45], [k.roubos[z] ? plural(k.roubos[z], 'assalto de moto este mês', 'assaltos de moto este mês') : 'Nenhum assalto de moto este mês', k.roubos[z] > 1]].map(([t, mau]) => cria('li', { textContent: t, className: mau ? 'mau' : '' })));
  const caro = c => c > v.caixa || !!v.fim; $('#ordens').replaceChildren(k.base[z] ? botao('Fechar a base', () => manda('fecha', z), !!v.fim) : botao(`Abrir base: R$ ${Crime.CUSTO_BASE} mi`, () => manda('base', z), caro(Crime.CUSTO_BASE) || bases >= Crime.BASES), botao(k.comum[z] ? 'Quadra aberta à noite' : `Abrir a quadra à noite: R$ ${Crime.MORADOR} mi`, () => manda('comum', z), !!k.comum[z] || caro(Crime.MORADOR)), botao(`Chamar a corregedoria: R$ ${Crime.LIMPA} mi`, () => manda('limpa', z), k.podre[z] < 20 || caro(Crime.LIMPA)), botao('Ver no mapa', () => vai(...R.MEIO[z])));
  $('#bases').textContent = `${bases} de ${Crime.BASES} bases abertas. Base com delegacia comprada protege pouco; acima de 65%, atrapalha.`;
}

// ---------- Crises ----------
const NOME_CRISE = Object.fromEntries(CRISES.map(q => [q.id, q.nome]));
function crises() {
  const l = v.pragas.map(p => { const f = FICHA[p.tipo], c = cria('canvas'); mostra(c, p.tipo, 'visor'); const m = v.mes - p.mes; return cria('div', { className: 'visor' }, c, cria('div', {}, cria('strong', { textContent: f[0] }), cria('span', { textContent: f[1] }), cria('p', { textContent: `${R.REGIOES[R.regiao(p.c)]}, ${m ? 'há ' + plural(m, 'mês', 'meses') : 'desde este mês'}.` }), cria('p', { textContent: f[2] }), botao('Ver onde', () => { verbo = 'dedetizar'; painel(false); vai(p.c % L + .5, (p.c / L | 0) + .5); }))); });
  const causa = Crime.causas(v), r = v.focos.map(f => { const c = cria('canvas'), q = causa[f.z], m = Rua.ritmo(v, f, q), casa = Rua.temCasa(v, f.z), e = G.faltaEsperar(v, 'operacao'); mostra(c, 'saude', 'visor');
    return cria('div', { className: 'visor' }, c, cria('div', {}, cria('strong', { textContent: 'Epidemia de crack' }), cria('span', { textContent: FICHA.saude.slice(0, 2).join(', ') }), cria('p', { textContent: `${R.REGIOES[f.z]}: ${f.n} pessoas na calçada. ${m > 0 ? `Mês que vem, mais ${m}.` : `Mês que vem, menos ${-m}.`}` }), cria('p', { textContent: FICHA.saude[2] }),
      cria('p', { textContent: f.cuida ? (casa ? 'A equipe está lá, e há moradia reformada na região.' : 'A equipe está lá. Reforme um prédio na região: com chave na mão, anda mais rápido.') : `O que empurra: ${plural(q.vazios, 'prédio abandonado', 'prédios abandonados')} e ${Math.round(q.escuro * 100)}% das ruas no escuro.` }),
      botao(f.cuida ? 'Equipe na rua' : `Cuidar: R$ ${Rua.CUIDAR} mi`, () => manda('cuidar', f.z), f.cuida || Rua.CUIDAR > v.caixa || !!v.fim), botao(e ? `Mandar a polícia: espere ${plural(e, 'mês', 'meses')}` : `Mandar a polícia: R$ ${Rua.OPERACAO} mi`, () => manda('operacao', f.z), !!e || Rua.OPERACAO > v.caixa || !!v.fim), botao('Ver onde', () => vai(f.c % L + .5, (f.c / L | 0) + .5)))); });
  const titulo = textContent => cria('h3', { textContent }); $('#pragas').replaceChildren(...(r.length ? [titulo('Gente na calçada'), ...r] : []), ...(r.length && l.length ? [titulo('Pragas')] : []), ...l); $('#semPraga').hidden = l.length + r.length > 0;
  $('#jornal').replaceChildren(...jornal.map(j => { const e = cria('li', {}, cria('span', { textContent: data(j.mes) }), cria('p', { textContent: j.texto })); if (j.c != null) e.append(botao('Ver onde', () => vai(j.c % L + .5, (j.c / L | 0) + .5))); return e; }));
}

// ---------- eleicao: doze regioes ----------
const rostos = (cv1, i) => mostra(cv1, PREFEITOS[i].id, PREFEITOS[i].id);
const quadradinhos = (box, u, clique) => box.replaceChildren(...R.REGIOES.map((n, z) => { const p = Math.round(u.reg[z]), meu = p >= 50, e = cria(clique ? 'button' : 'div', { className: (meu ? v.prefeito : 1 - v.prefeito) ? 'concreto' : 'chao' }, cria('span', { textContent: n }), cria('b', { textContent: p + '%' })); if (clique) { const q = v.comicios.filter(c => c === z).length; if (q) e.append(cria('i', { textContent: '★'.repeat(q) })); e.disabled = !clique.pode; e.onclick = () => manda('comicio', z); } return e; }));
function chapa(box, u) { [v.prefeito, 1 - v.prefeito].forEach((i, k) => { const e = box.children[k], p = PREFEITOS[i], t = Math.round(k ? 100 - Math.round(u.total) : u.total); e.className = 'cand ' + p.id; rostos(e.querySelector('canvas'), i); e.querySelector('strong').textContent = p.quem; e.querySelector('span').textContent = p.nome; e.querySelector('b').textContent = t + '%'; }); }
function eleicao() {
  const aberta = G.emCampanha(v), u = pesquisa(v, { al: G.alagadasNoAno(v) }, G.ANTES, G.MINIMO), falta = G.ELEICAO - 6 - v.mes; intencao = Math.round(u.total);
  chapa($('#chapa'), u); quadradinhos($('#votos'), u, { pode: aberta && v.comicios.length < COMICIOS && v.caixa >= CUSTO_COMICIO });
  $('#campanha').textContent = aberta ? `Campanha aberta. Clique numa região para fazer comício: ${v.comicios.length} de ${COMICIOS}, R$ ${CUSTO_COMICIO} mi cada.` : falta > 0 ? `Pesquisa de hoje. A campanha abre em ${plural(falta, 'mês', 'meses')}.` : 'Não há mais eleição.';
  $('#juras').replaceChildren(...PROMESSAS.map((p, i) => { const e = botao(p.texto, () => manda('promessa', i), !aberta || !!v.promessa); ligado(e, v.promessa?.i === i); return e; }));
  $('#jura').textContent = v.promessa ? 'Prometido. A cobrança vem daqui a um ano.' : 'Uma promessa rende 4 pontos agora. Cumprida, vale 8 de apoio; quebrada, tira 12.';
}
// a noite da apuracao: uma regiao por vez
function apura(r, depois) {
  const d = $('#urna'), u = r.urna, ordem = R.REGIOES.map((_, z) => z).sort((a, b) => u.gente[a] - u.gente[b]), total = u.gente.reduce((a, b) => a + b, 0); let k = 0, soma = 0, conta = 0, relogio;
  chapa($('#urnaChapa'), { total: 50 }); quadradinhos($('#urnaVotos'), u); const box = [...$('#urnaVotos').children]; box.forEach(e => e.classList.add('fechada')); $('#urnaFrase').textContent = 'Contando os votos.'; $('#urnaOk').textContent = 'Pular a apuração';
  const passo1 = () => { const z = ordem[k++]; box[z].classList.remove('fechada'); soma += u.reg[z] * u.gente[z]; conta += u.gente[z]; chapa($('#urnaChapa'), { total: soma / conta }); $('#urnaBarra').style.width = conta / total * 100 + '%'; Som.toc(3, .6); if (k === ordem.length) fecha(); };
  const fecha = () => { clearInterval(relogio); relogio = 0; while (k < ordem.length) box[ordem[k++]].classList.remove('fechada'); chapa($('#urnaChapa'), u); $('#urnaBarra').style.width = '100%'; const g = PREFEITOS[r.eleicao ? v.prefeito : 1 - v.prefeito], p = Math.round(u.total); $('#urnaFrase').textContent = r.eleicao ? `${g.quem} venceu com ${p}%. Mais 4 anos.` : `${g.quem} venceu com ${100 - p}%. Você perdeu a eleição.`; $('#urnaOk').textContent = 'Seguir'; Som.toc(14, r.eleicao ? 2 : .6); };
  $('#urnaOk').onclick = () => { if (relogio) return fecha(); d.close(); depois?.(); }; d.oncancel = e => { e.preventDefault(); $('#urnaOk').click(); }; relogio = setInterval(passo1, calmo ? 60 : 420); d.showModal();
}

// ---------- trem e metro ----------
const SE = { pane: 'Se falhar, é pane.', fogo: 'Se falhar, é fogo.', descarrila: 'Se falhar, descarrila.' };
const FALHOU = { pane: 'Pane. Os passageiros foram andando pela via.', fogo: 'Pegou fogo. Todo mundo saiu a tempo.', descarrila: 'Descarrilou. Muito susto, nenhum ferido.' };
const AVISO = [{ pane: 'O trem parou por pane.', fogo: 'O trem pegou fogo.', descarrila: 'O trem descarrilou.' }, { pane: 'O metrô parou por pane.', fogo: 'O metrô pegou fogo.', descarrila: 'O metrô descarrilou.' }];
const verTrem = i => { const f = v.trens[i].falha, l = LINHAS[i], c = l.via[f ? f.onde : l.via.length >> 1]; vai(c % L + .5, (c / L | 0) + .5); if (!larga()) abre(null); };
function trens() {
  $('#linhas').replaceChildren(...LINHAS.map((l, i) => {
    const t = v.trens[i], f = t.falha, custo = custoRevisao(t), c = cria('canvas'), m = cria('i'), anos = Math.floor(t.uso); mostra(c, `${l.id}-${f ? f.tipo : 'ok'}`); m.style.width = (f ? 100 : risco(t) * 100) + '%';
    const p = f ? `${FALHOU[f.tipo]} Mais ${TIPOS[f.tipo].atraso} minutos por dia para a cidade.` : t.uso >= .5 ? `${anos ? plural(anos, 'ano', 'anos') : 'Meses'} sem revisão. Risco em um ano: ${Math.round(risco(t) * 100)}%. ${SE[tipoDe(t.uso + .5)]}` : 'Revisão em dia.';
    return cria('div', { className: 'linha-t' + (f ? ' parada' : '') }, c, cria('strong', { textContent: l.nome }), cria('p', { textContent: p }), cria('div', { className: 'trilha' }, m), cria('div', { className: 'botoes' }, botao(f ? `Consertar: R$ ${custo} mi` : `Revisar: R$ ${custo} mi`, () => { desdeFalha[i] = 0; manda('revisao', i); sujo = performance.now() + 100; }, custo > v.caixa || (!f && t.uso < .5) || !!v.fim), botao('Ver onde', () => verTrem(i))));
  }));
}
const PREENCHE = { camara, policia, crises, eleicao, trens };

// ---------- o que cai em cima da cidade ----------
let evento = null, filaE = [];
function proximoEvento() {
  const a = filaE.shift(); if (!a) return false; const c = a.id === 'furacao' ? a.c : a.ninho ?? (a.onde.length ? a.onde[a.onde.length >> 1] : a.c);
  evento = { ...a, t: 0 }; vez.fill(0); redesenha(); const t0 = performance.now() / 1000; for (let k = 0; k < NN; k++) if (vez[k]) vez[k] = t0 + B.quando(evento, k % N, k / N | 0); Som.bonus(a.id); noticia(`${NOME_CRISE[a.id]}. ${a.texto}`, c, a.id); return true;
}
function passaEvento(dt) { evento.t += dt; if (evento.t < B.DURA[evento.id]) return; evento = null; if (!filaE.length) { estaciona(); sujo = performance.now() + 50; } }

// ---------- tutorial ----------
let desdeP = {}, mesGuia = 0, ouviu = false;
const visto = () => { try { return localStorage.getItem('garoa-guia-2'); } catch { return '1'; } }, feitasN = q => (feitas[q] || 0) - (desdeP[q] || 0);
function vaiPasso(n) {
  passo = n < PASSOS.length ? n : -1; guiaCel = null; desdeP = { ...feitas }; mesGuia = v.mes; ouviu = false; if (passo < 0 || n > 0) try { localStorage.setItem('garoa-guia-2', '1'); } catch { /* aparece de novo */ }
  if (passo === 1 && perto) longe(); if (passo >= 0 && !PASSOS[passo].solta) corre(0);
  if (PASSOS[passo]?.verbo === 'reformar') { const [cx, cy] = R.MEIO[CENTRO], l = v.predios.filter((p, i) => p.tipo === 'vazio' && v.vivo[i] && !v.refo[i]).sort((a, b) => Math.hypot(a.x - cx, a.y - cy) - Math.hypot(b.x - cx, b.y - cy)); if (l.length) { guiaCel = new Set(R.celulasDe(l[0])); vai(l[0].x + 1, l[0].y + 1); } }
  if (passo < 0 && !vel && !v.fim) corre(1); painel(false);
}
function guia() {
  let p = PASSOS[passo]; if (p && passo) { const q = { ouviu, noMeio: perto && R.regiao(meio()) === CENTRO, virou: v.mes > mesGuia && !sim }; if (p.verbo ? feitasN(p.verbo) >= p.n : p.ok?.(q)) { Som.toc(3, .7); return vaiPasso(passo + 1); } }
  const ultimoP = passo === PASSOS.length - 1, mostraP = !!p && !v.fim; $('#guia').hidden = !mostraP;
  document.querySelectorAll('.guia').forEach(e => e.classList.remove('guia')); if (!mostraP) return; const b = p.alvo ? $(p.alvo) : p.verbo && verbo !== p.verbo ? $(`[data-verbo=${p.verbo}]`) : null; b?.classList.add('guia');
  $('#passo').hidden = !passo || ultimoP; $('#passo').textContent = `Passo ${passo} de ${PASSOS.length - 2}`; $('#guiaTitulo').textContent = p.titulo; $('#guiaTexto').textContent = p.texto; $('#guiaSim').hidden = !p.sim; if (p.sim) $('#guiaSim').textContent = p.sim; $('#guiaNao').hidden = ultimoP; $('#guiaNao').textContent = passo ? 'Pular tutorial' : 'Já sei jogar'; $('#guiaConta').textContent = p.verbo ? `${feitasN(p.verbo)}/${p.n}` : '';
}
$('#guiaSim').onclick = () => vaiPasso(passo + 1); $('#guiaNao').onclick = () => vaiPasso(99); $('#tutorial').onclick = () => { abre(null); vaiPasso(1); };

// ---------- o tempo: um mes dura 12 segundos ----------
const SEG_MES = 12, SEG_CHUVA = 20, RITMO = A.DURACAO / SEG_CHUVA;
let resto = 0, mm = 0, depoisDaApuracao = null, chuvaMarcada = 0;
function corre(n) { if (v.fim) n = 0; if (n) velAntes = n; vel = n; Som.acorda(); painel(false); }
document.querySelectorAll('[data-vel]').forEach(b => { b.onclick = () => corre(+b.dataset.vel); });
function chove(q) { mm = q; v.temporal = q; mudancas = []; garoa = false; estaciona(); sim = A.novaChuva(v, q); resto = 0; Som.trovao(); noticia(`Temporal de ${q} mm. A água vai subir.`); painel(false); }
function parouDeChover() {
  const al = []; sim.alagou.forEach((x, k) => { if (x) al[k] = 1; }); ultima = sim; marca(sim); destino(sim); sim = null; v.temporal = 0; const r = G.depoisDaChuva(v, al, mm);
  redesenha(); estaciona(); painel(); guarda(); noticia(r.n ? `${plural(r.n, 'casa alagou', 'casas alagaram')}. ${r.multa ? `A prefeitura pagou R$ ${din(r.multa)} mi de prejuízo.` : ''}`.trim() : 'Nenhuma casa alagou.');
}
const RETRATO = ['chao', 'dono', 'arv', 'entulho', 'luz', 'idade'];
function mudou(antes) { const r = []; for (let c = 0; c < TUDO; c++) if (v.chao[c] !== antes.chao[c] || v.entulho[c] !== antes.entulho[c] || v.dono[c] !== antes.dono[c] || (v.arv[c] > 0) !== (antes.arv[c] > 0)) r.push(c); return r; }
function vira() {
  if (sujo) contas(); const antes = Object.fromEntries(RETRATO.map(k => [k, v[k].slice()])), r = G.viraMes(v, medida), l = mudou(antes); v.viaturas = G.VIATURAS;
  filaE = r.crises.slice(); if (!filaE.length) { if (l.length > 24 || v.mes % 4 === 0) redesenha(); else for (const c of l) redesenha(c, 3); }
  assalta(r.roubos); for (const q of r.rua) { calcadas.clear(); noticia(q.texto, q.c); } for (const f of r.falhas) { parou(f.i, f.tipo); noticia(AVISO[f.i][f.tipo], LINHAS[f.i].via[v.trens[f.i].falha.onde]); }
  if (r.aluguel) { const a = r.aluguel; muda(a.sairam); if (a.foi) noticia(`${plural(a.foi, 'família não conseguiu', 'famílias não conseguiram')} pagar o aluguel e saiu do bairro.`.replace('conseguiram pagar o aluguel e saiu', 'conseguiram pagar o aluguel e saíram'), (([n]) => v.predios[n].y * L + v.predios[n].x)(a.sairam[0])); else if (a.voltaram) noticia(`${plural(a.voltaram, 'família voltou', 'famílias voltaram')} para o bairro.`); else if (a.avisos) noticia(`O bairro melhorou e ${plural(a.avisos, 'endereço recebeu', 'endereços receberam')} aviso de aluguel.`); }
  if (r.venceu) noticia(`O prazo acabou. ${r.venceu.texto}`); if (r.promessa != null) noticia(r.promessa ? 'Promessa cumprida: mais 8 de apoio.' : 'Promessa quebrada: menos 12 de apoio.');
  chuvaMarcada = v.fim ? 0 : r.chuva; if (v.mes % 12 === 0) lembraAno(); painel(); v.temporal = chuvaMarcada; guarda();
  if (v.carta && v.carta.ate === v.mes + G.PRAZO_CARTA) Som.toc(4, 1.6); if (v.mes === G.ELEICAO - 6 && v.mandatos === 1) { noticia('A campanha abriu. São 6 meses até a urna.'); if (larga()) mostraJ('eleicao'); }
  if (r.urna) { corre(0); apura(r, () => { if (v.fim) balanco(); else corre(velAntes); }); } else if (v.fim) { garoa = v.fim === 'garoa'; corre(0); setTimeout(balanco, 1500); }
}
function passaTempo(dt) {
  if (sim) { resto += dt * vel * RITMO / A.DT; for (; resto >= 1 && sim.t < A.DURACAO; resto--) A.passo(sim); boia(sim, dt * vel); painelChuva(); if (sim.t >= A.DURACAO) parouDeChover(); return; }
  if (evento) return passaEvento(dt * vel); if (vel && filaE.length) return proximoEvento(); if (vel && chuvaMarcada) { const q = chuvaMarcada; chuvaMarcada = 0; return chove(q); }
  if (!vel || v.fim) return; andou += dt * vel / SEG_MES; if (andou >= 1) { andou = 0; vira(); }
}
const FIM = {
  garoa: ['Cidade da garoa', 'Choveu a tarde inteira e ninguém subiu no telhado. A água achou o caminho antigo, e quem morava aqui continua aqui. É só garoa.'],
  condominio: ['Condomínio-parque', 'O rio corre limpo, o jardim está lindo e a portaria não conhece ninguém que morava aqui.'],
  travada: ['Cidade travada', 'Melhorou tudo, menos chegar em casa. Tem fila até para ver o rio.'],
  calcada: ['Garoa para alguns', 'As cinco metas ficaram verdes e a calçada continuou cheia. Faltou chamar quem dorme nela.'],
  estufa: ['Estufa', 'A água foi embora e a sombra não chegou. Árvore não aceita prazo de mandato.'],
  medo: ['Todo mundo atrás da grade', 'A cidade secou, esfriou e se trancou. Depois das oito, só as motos andam na rua.'],
  mais: ['Mais do mesmo', 'Você disse sim para quase todo mundo. Tem pista nova, vaga nova e torre nova. É a cidade que você recebeu, com outra placa.'],
  enchente: ['A água voltou', 'Oito anos de obra e ainda tem sofá em cima da laje. O rio não leu o projeto.'],
  cassado: ['Sem mandato', 'A apuração acabou cedo. Quem ganhou já mandou trocar a placa.'],
  falencia: ['O dinheiro acabou', 'Cinco meses no vermelho. O estado assumiu a prefeitura, e os vereadores assumiram os cargos.'],
  impeachment: ['Impeachment', 'Votaram de madrugada, em nome da família e do contrato de limpeza. O vice já estava de terno.'],
};
function balanco() {
  const h = v.hist.at(-1), d = $('#fim'); if (d.open || !v.fim || !h) return; const [nome, texto] = FIM[v.fim]; $('#fimNome').textContent = nome; $('#fimTexto').textContent = texto; $('#fimQuando').textContent = `Depois de ${plural(v.mes, 'mês', 'meses')} de governo`;
  $('#fimTabela').replaceChildren(...[['Casas alagadas', G.novaCidade().agua, h.agua], ['Famílias fora', 0, h.fora], ['Tempo por dia', V.relogio(G.HOJE), V.relogio(h.dia)], ['Região mais quente', Math.round(G.QUENTE) + '°', Math.round(h.grau) + '°'], ['Índice de crime', G.CRIME0, h.crime], ['Pessoas na calçada', 0, Rua.gente(v)], ['Bichos', 0, v.bichos], ['Milhões desviados', 0, Math.round(v.roubado)], ['Projetos da Câmara aceitos', 0, v.aceitas.length], ['Crises', 0, v.crises]].map(l => cria('tr', {}, ...l.map((q, i) => cria(i ? 'td' : 'th', { textContent: q })))));
  $('#volta').hidden = !janeiro(); regua(); d.showModal(); d.focus(); d.scrollTop = 0;
}

// a regua do antes e depois, e a imagem para guardar
const retrato = w => { if (mapa !== 'calcada') { const c = document.createElement('canvas'), b = document.createElement('canvas'), g = c.getContext('2d'); b.width = FW; b.height = FA; c.width = N; c.height = NH; b.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(ESTILOS[mapa](w, null, 0).buffer), FW, FA), 0, 0); g.imageSmoothingQuality = 'high'; g.drawImage(b, 0, 0, N, NH); return c; } const c = document.createElement('canvas'), g = c.getContext('2d'), d = g.createImageData(N, NH); c.width = N; c.height = NH; D.cidade(w); for (let k = 0; k < NN; k++) { d.data[k * 4] = cor[k * 3]; d.data[k * 4 + 1] = cor[k * 3 + 1]; d.data[k * 4 + 2] = cor[k * 3 + 2]; d.data[k * 4 + 3] = 255; } g.putImageData(d, 0, 0); return c; };
let fotos = null; const corta = () => { const c = $('#regua'), g = c.getContext('2d'), x = Math.round($('#onderegua').value / 100 * N); g.drawImage(fotos[1], 0, 0); if (x) g.drawImage(fotos[0], 0, 0, x, NH, 0, 0, x, NH); g.fillStyle = '#f0bf3a'; g.fillRect(x - 2, 0, 4, NH); };
function regua() { const c = $('#regua'); c.width = N; c.height = NH; fotos = [retrato(G.novaCidade(v.prefeito, v.semente)), retrato(v)]; $('#onderegua').value = 50; corta(); }
$('#onderegua').oninput = corta;
$('#salva').onclick = () => { const c = document.createElement('canvas'), g = c.getContext('2d'), m = 24, w = N * 1.5, h = NH * 1.5; c.width = w * 2 + m * 3; c.height = h + m * 2 + 92; g.fillStyle = '#eeece4'; g.fillRect(0, 0, c.width, c.height); g.imageSmoothingQuality = 'high'; fotos.forEach((f, i) => g.drawImage(f, m + i * (w + m), m, w, h)); g.fillStyle = '#1b1d22'; g.font = '600 40px Plex, sans-serif'; g.fillText(`CIDADE DA GAROA: ${$('#fimNome').textContent}`, m, h + m + 62); g.font = '400 26px Plex, sans-serif'; g.textAlign = 'right'; g.fillText($('#fimQuando').textContent, c.width - m, h + m + 60); const a = document.createElement('a'); a.download = 'cidade-da-garoa.png'; a.href = c.toDataURL('image/png'); a.click(); };

$('#segue').onclick = () => $('#fim').close();
$('#volta').onclick = () => { const q = janeiro(); if (!q) return; $('#fim').close(); v = G.abre(q.v); jornal = []; comeca(); guarda(); corre(0); diz(`De volta a ${data(v.mes)}. O tempo está parado.`, 8000); };
$('#nova').onclick = () => { $('#fim').close(); recomeca(); };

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
const comecaObra = f => { if (!f || escutando || socorre(f)) return; avisoT = 0; pincel = new Set([f.c]); faz(f.c); };
cv.onpointerdown = e => {
  Som.acorda(); dedos.set(e.pointerId, [e.clientX, e.clientY]); cv.setPointerCapture(e.pointerId); foco = celula(e);
  if (perto && (dedos.size > 1 || e.button || verbo === 'mao')) return agarra(); if (e.button || dedos.size > 1) return;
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
cv.onpointerup = e => { const t = toque; dedos.delete(e.pointerId); toque = null; if (t && !arrasta) { if (!perto) { if (t[2] && !socorre(t[2])) { vai(t[2].x + .5, t[2].y + .5); foco = null; dica(); } } else comecaObra(t[2]); } pincel = null; if (dedos.size) agarra(); else arrasta = null; if (e.pointerType === 'touch') { foco = null; onde(); } };
cv.onpointercancel = e => { dedos.delete(e.pointerId); pincel = toque = null; if (!dedos.size) arrasta = null; }; cv.onpointerleave = () => { if (dedos.size) return; foco = null; dica(); onde(); };

document.querySelectorAll('[data-verbo]').forEach(b => { b.onclick = () => { verbo = b.dataset.verbo; avisoT = 0; painel(false); dica(); }; icone(b.querySelector('canvas'), b.dataset.verbo); });
const FALA = { rio: `${R.CORREGOS.length} córregos no cano e, em prata, um desenho das voltas que os rios davam. As linhas são a altura.`, aluguel: 'Verde tem folga, amarelo está no limite, vermelho sai na próxima revisão. Azul é protegida. Branco já saiu.', calor: 'O chão numa tarde de verão. Azul e verde são frescos; laranja e vermelho passam de 43°.', transito: 'Verde anda, amarelo aperta, vermelho parou. Azul é faixa de ônibus, branco é trilho.', crime: 'Verde é calmo, vermelho é medo. Rua apagada aqui é rua sem luz.' };
const ouvir = l => { if (l && l !== lupa) escuta = 0; escutando = l; for (const [b, q] of LUPAS) b.classList.toggle('sim', l === q); if (!l && passo === 1 && ouviu) guia(); if (l) { Som.acorda(); if (l === 'rio') ouviu = true; diz(FALA[l], 5000); } };
const LUPAS = [['#escuta', 'rio'], ['#aluguel', 'aluguel'], ['#transito', 'transito'], ['#calor', 'calor'], ['#crime', 'crime']].map(([s, q]) => [$(s), q]);
for (const [b, q] of LUPAS) { b.onpointerdown = e => { b.setPointerCapture(e.pointerId); mira = perto ? [camX + JW / 2, camY + JH / 2] : [N / 2, NH / 2]; ouvir(q); }; b.onpointerup = b.onpointercancel = b.onblur = () => ouvir(null); b.oncontextmenu = e => e.preventDefault(); b.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); e.stopPropagation(); ouvir(q); } }; b.onkeyup = () => ouvir(null); }
const cheia = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen?.().catch(() => diz('O navegador não deixou abrir em tela cheia.', 4000)); };
$('#cheia').onclick = cheia; $('#cheia').hidden = !document.fullscreenEnabled; document.addEventListener('fullscreenchange', () => { $('#cheia').textContent = document.fullscreenElement ? 'Sair da tela cheia' : 'Tela cheia'; });
// ---------- janelas ----------
const janelas = [...document.querySelectorAll('[data-janela]')];
function mostraJ(n) { if (n === 'menu') vitrine(); for (const j of janelas) j.hidden = j.dataset.janela !== n; for (const b of document.querySelectorAll('[data-abre]')) b.setAttribute('aria-expanded', b.dataset.abre === n); PREENCHE[n]?.(); }
const abre = n => mostraJ(n && janelas.find(j => j.dataset.janela === n).hidden ? n : null);
document.querySelectorAll('[data-abre]').forEach(b => b.onclick = () => abre(b.dataset.abre)); document.querySelectorAll('.fecha').forEach(b => b.onclick = () => abre(null));
document.querySelectorAll('.janela').forEach(j => { let p = null; const h = j.querySelector('.alca'); h.onpointerdown = e => { if (e.target.closest('button') || !larga()) return; const r = j.getBoundingClientRect(); p = [e.clientX - r.left, e.clientY - r.top]; h.setPointerCapture(e.pointerId); }; h.onpointermove = e => { if (!p) return; j.style.cssText = `left:${Math.max(0, Math.min(innerWidth - j.offsetWidth, e.clientX - p[0]))}px;top:${Math.max(0, Math.min(innerHeight - 50, e.clientY - p[1]))}px;right:auto;bottom:auto;transform:none`; }; h.onpointerup = h.onpointercancel = () => p = null; });
const tema = t => { document.documentElement.dataset.tema = t; $('#tema').textContent = t === 'claro' ? 'Modo escuro' : 'Modo claro'; };
{ let t = 'escuro'; try { t = localStorage.getItem('garoa-tema') || t; } catch { /* escuro */ } tema(t); }
$('#tema').onclick = () => { const t = document.documentElement.dataset.tema === 'claro' ? 'escuro' : 'claro'; tema(t); try { localStorage.setItem('garoa-tema', t); } catch { /* so desta vez */ } };
{ const ro = new ResizeObserver(encaixa); for (const e of ['.topo', '.ferramentas', '.direita']) ro.observe($(e)); }
let medeT = 0; addEventListener('resize', () => { clearTimeout(medeT); medeT = setTimeout(() => { const x = camX + JW / 2, y = camY + JH / 2; for (const j of document.querySelectorAll('.janela')) j.style.cssText = ''; tamanho(); if (perto) vai(x / P, y / P); }, 120); });
$('#som').onclick = () => { Som.acorda(); $('#som').textContent = ['Tudo ligado', 'Sem trilha', 'Sem som'][Som.alterna()]; }; $('#lingua').onclick = $('#linguaCapa').onclick = () => { if (!sim) guarda(); troca(); }; $('#lingua').textContent = $('#linguaCapa').textContent = idioma === 'en' ? 'Português' : 'English';
$('#zera').onclick = () => { if (confirm(tr('Largar este mandato e começar outro?'))) { abre(null); recomeca(); } };
// ---------- escolher o prefeito ----------
function escolhePrefeito() {
  corre(0); const d = $('#partidos'); d.querySelectorAll('.lado-p').forEach((e, i) => { const p = PREFEITOS[i]; rostos(e.querySelector('canvas'), i); e.querySelector('h3').textContent = p.quem; e.querySelector('strong').textContent = p.nome; e.querySelector('em').textContent = p.lema; e.querySelector('.bom').textContent = p.bom; e.querySelector('.ruim').textContent = p.ruim;
    e.querySelector('dl').replaceChildren(...Object.entries(p.atributos).flatMap(([n, q]) => { const m = cria('i'); m.style.width = q + '%'; if (q < 40) m.className = 'baixo'; return [cria('dt', { textContent: n }), cria('dd', { ariaLabel: `${q} de 100` }, m)]; }));
    e.querySelector('button').onclick = () => { d.close(); v = G.novaCidade(i, 1 + (Math.random() * 1e6 | 0)); comecou = true; jornal = []; try { localStorage.removeItem(CHAVES_ANO); } catch { /* nada */ } comeca(); lembraAno(); guarda(); Som.toc(14, 1.2); if (!visto()) vaiPasso(0); else { corre(1); noticia('Bom dia, prefeito. A cidade já está assim faz tempo.'); } }; }); d.oncancel = e => { if (!comecou) e.preventDefault(); }; d.showModal();
}
const recomeca = () => escolhePrefeito();
// ---------- tipo de mapa ----------
function trocaMapa(m) {
  if (m !== mapa) { const x = camX + JW / 2, y = camY + JH / 2; mapa = m; try { localStorage.setItem('garoa-mapa', m); } catch { /* so desta vez */ } tintas = new WeakMap(); tap.fill(0); iimg.data.fill(255); JW = 0; tamanho(); if (m !== 'calcada') folhaMuda(null, true); if (perto) { camX = prende(x - JW / 2, JW); camY = prende(y - JH / 2, JH, NH); } mapinha(); }
  document.querySelectorAll('[data-mapa]').forEach(b => b.setAttribute('aria-pressed', b.dataset.mapa === mapa));
}
function vitrine() { // cinco pedacos da mesma cidade, cada um num desenho
  document.querySelectorAll('.mapas').forEach(l => { if (!l.children.length) l.append(...Object.entries(DESENHO).map(([k, d]) => { const b = cria('button', {}, cria('canvas'), cria('strong', { textContent: d.nome }), cria('span', { textContent: d.frase })); b.dataset.mapa = k; b.onclick = () => { trocaMapa(k); Som.toc(4, 1); }; return b; })); });
  for (const k in DESENHO) { let c = null; document.querySelectorAll(`[data-mapa=${k}] canvas`).forEach(e => { if (!c) { Capa.amostra(c = e, k, v); return; } e.width = c.width; e.height = c.height; e.getContext('2d').drawImage(c, 0, 0); }); } Capa.solta(); trocaMapa(mapa);
}
instala(); PREENCHE.planeta = planeta();
// ---------- a abertura ----------
const capa = $('#capa'); let certeza = false;
function menuCapa(lista) { certeza = false; $('#opcoes').hidden = lista; $('#escolheMapa').hidden = !lista; const c = $('#continua'); c.hidden = !comecou; c.textContent = v.fim ? 'Ver como acabou' : `Continuar em ${data(v.mes)}`; $('#novaCidade').textContent = 'Nova cidade'; $('#tipos').textContent = 'Tipo de mapa'; if (lista) $('#escolheMapa button').focus(); }
function abreCapa() { corre(0); mostraJ(null); vitrine(); menuCapa(false); if (!capa.open) capa.showModal(); Capa.cena($('#cena'), 0, calmo); }
const entra = () => { capa.close(); Som.acorda(); if (!comecou) escolhePrefeito(); else if (v.fim) balanco(); else if (passo < 0) corre(1); };
$('#continua').onclick = entra; $('#novaCidade').onclick = () => { if (comecou && !certeza) { certeza = true; $('#novaCidade').textContent = `Largar o mandato de ${data(v.mes)}?`; return; } capa.close(); Som.acorda(); escolhePrefeito(); };
$('#tipos').onclick = () => menuCapa(true); $('#pronto').onclick = () => { menuCapa(false); $('#tipos').focus(); }; capa.oncancel = e => { e.preventDefault(); if (!$('#escolheMapa').hidden) menuCapa(false); else if (comecou) entra(); }; $('#inicio').onclick = abreCapa;
document.fonts.load('600 38px Plex').then(() => { Capa.titulo($('#titulao')); if (mapa === 'guia') folhaMuda(null, true); });
// clique de mouse nao prende o foco: a barra de espaco continua sendo pausa
document.addEventListener('click', e => { if (e.detail) e.target.closest?.('button')?.blur(); });
const TECLA = { r: 'rio', a: 'aluguel', t: 'transito', q: 'calor', c: 'crime' };
addEventListener('keydown', e => {
  if (document.querySelector('dialog[open]') || e.metaKey || e.ctrlKey || e.altKey) return;
  if (e.key === 'Escape') return mostraJ(null); const nb = document.activeElement?.tagName === 'BUTTON', k = e.key.toLowerCase();
  if (e.key === ' ') { if (nb) return; e.preventDefault(); if (!e.repeat) corre(vel ? 0 : velAntes); }
  else if (TECLA[k]) { if (!e.repeat) ouvir(TECLA[k]); }
  else if (k === 'f') { if (!e.repeat) cheia(); }
  else if (k === 'm') perto ? longe() : vai((camX + JW / 2) / P, (camY + JH / 2) / P);
  else if (/^\d$/.test(e.key)) document.querySelectorAll('[data-verbo]')[(+e.key + 9) % 10]?.click();
  else if (k === 'h') $('[data-verbo=mao]').click(); else if (k === '+' || k === '=') corre(Math.min(4, (vel || .5) * 2)); else if (k === '-') corre(vel > 1 ? vel / 2 : 0);
  else if (document.activeElement === cv && e.key.startsWith('Arrow')) { e.preventDefault(); if (!perto) vai((camX + JW / 2) / P, (camY + JH / 2) / P); const c0 = meio(), f = foco || { x: c0 % L, y: c0 / L | 0 }, x = Math.max(0, Math.min(L - 1, f.x + (e.key === 'ArrowRight') - (e.key === 'ArrowLeft'))), y = Math.max(0, Math.min(H - 1, f.y + (e.key === 'ArrowDown') - (e.key === 'ArrowUp'))); foco = { x, y, c: id(x, y) }; mira = [x * P, y * P]; avisoT = 0; if (x * P < camX + FOLGA + 8 || x * P > camX + JW - 44 || y * P < camY + 18 || y * P > camY + JH - 30) move(x * P - JW / 2, y * P - JH / 2); dica(); onde(); }
  else if (perto && e.key.startsWith('Arrow') && !nb) { e.preventDefault(); move(camX + 20 * ((e.key === 'ArrowRight') - (e.key === 'ArrowLeft')), camY + 20 * ((e.key === 'ArrowDown') - (e.key === 'ArrowUp'))); }
  else if (document.activeElement === cv && e.key === 'Enter' && foco && perto && !socorre(foco)) faz(foco.c);
});
// clique de mouse nao prende o foco no botao: a barra de espaco continua sendo a pausa
document.addEventListener('click', e => { if (e.detail && e.target.closest?.('.tempo,.verbos,nav')) document.activeElement?.blur(); });
addEventListener('keyup', e => { if (TECLA[e.key.toLowerCase()]) ouvir(null); }); addEventListener('blur', () => ouvir(null)); document.addEventListener('visibilitychange', () => { if (document.hidden) { if (!sim) guarda(); if (vel) corre(0); } });

function icone(c, qual) {
  const n = 8, e = 6; c.width = c.height = n * e; const g = c.getContext('2d');
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const m = Math.min(i, j, 7 - i, 7 - j); const q = qual === 'iluminar' ? (Math.hypot(i - 3.5, j - 2.5) < 2.2 ? (Math.hypot(i - 3, j - 2) < 1.2 ? K.branco : K.amar) : (i === 3 || i === 4) && j > 4 ? K.prata : j === 7 && i > 1 && i < 6 ? K.prata : K.preto) : qual === 'dedetizar' ? (['.#....#.', '..#..#..', '#.####.#', '.######.', '.######.', '#.####.#', '..####..', '.#....#.'][j][i] === '#' ? K.telha : K.verdeC) : qual === 'mao' ? (['..#.#...', '..#.#.#.', '..#.#.#.', '#.#####.', '########', '.#######', '..#####.', '..#####.'][j][i] === '#' ? K.branco : K.grafite) : qual === 'quebrar' ? (i + j < 7 + (hash(i, j) - .5) * 2 ? K.grafite : hash(i, j, 2) < .4 ? K.verdeC : K.verde) : qual === 'abrir' ? (Math.abs(j - 3.5 - Math.sin(i * .9)) < 2 ? ((i + j) % 3 ? K.azul : K.azulC) : K.verde) : qual === 'reformar' ? (m === 0 ? K.preto : i % 3 && j % 3 ? K.amar : K.telha) : qual === 'plantar' ? (Math.hypot(i - 3.5, j - 3.5) < 3.7 ? (Math.hypot(i - 3, j - 3) < 1.6 ? K.verdeC : Math.hypot(i - 3.2, j - 3.2) < 2.8 ? K.verde : K.verdeE) : K.prata) : qual === 'faixa' ? (j === 0 || j === 7 ? (i % 4 < 2 ? K.branco : K.telha) : j > 1 && j < 5 && i > 0 && i < 7 ? (j === 3 && i % 2 ? K.preto : K.amar) : K.telha) : qual === 'trilho' ? (j === 2 || j === 5 ? K.branco : i % 3 === 0 && j > 1 && j < 6 ? K.barro2 : K.verde) : qual === 'levar' ? (j > 1 + Math.abs(i - 3.5) * 1.2 ? [K.branco, K.prata, K.telha, K.cinza][Math.floor(hash(i, j, 9) * 4)] : K.grafite) : m === 0 ? K.preto : Math.abs(i - j) < 1 || Math.abs(i + j - 7) < 1 ? K.preto : K.prata; g.fillStyle = `rgb(${q})`; g.fillRect(i * e + .5, j * e + .5, e - 1, e - 1); }
}

// ---------- vida ----------
function comeca() {
  sim = null; evento = null; filaE = []; assaltos = []; andou = 0; soltos = []; ultima = null; desdeFalha.fill(0); manchaDe.fill(0); mudancas = []; viajantes = []; bondes = []; cartaCel = null; chuvaMarcada = v.temporal || 0; v.viaturas ??= G.VIATURAS; garoa = v.fim === 'garoa';
  velha = null; redesenha(); vez.fill(0); estaciona(); painel(); avisoT = 0; dica();
}
comeca();
let ant = 0, somT = 0;
function vive(ms) {
  requestAnimationFrame(vive); const dt = Math.min(.1, (ms - ant) / 1000); if (dt < .036) return; ant = ms; passoT = dt;
  if (capa.open) return Capa.cena($('#cena'), ms / 1000, calmo); if (sujo && ms > sujo && !pincel) contas();
  if (!document.querySelector('dialog[open]')) passaTempo(dt); const anda1 = vel ? dt * Math.min(2, vel) : 0; foge(vel ? dt * Math.sqrt(vel) : 0);
  $('#hora').style.width = (sim ? sim.t / A.DURACAO : andou) * 100 + '%'; $('#hora').className = sim ? 'chove' : '';
  if (!sim) { trafega(anda1); passeia(dt); if (zoo[3]?.veio && !evento && Math.random() < dt / 14) Som.canta(); if (!evento) { if (zoo[1]?.veio && Math.random() < dt / 11) Som.coaxa(); if (traf.dia > 140 && vel && Math.random() < dt * (traf.dia - 140) / 260) Som.buzina(); } if (mudancas.length) anda(anda1); }
  let agua = 0; if (sim) for (let c = 0; c < TUDO; c++) agua += Math.abs(sim.qx[c]); if (sim && vel && Math.random() < dt / 9 * A.pulso(sim.t)) Som.trovao();
  if ((somT -= dt) < 0) { somT = .2; let q = 0; if (perto) for (const c of R.CORREGO) if (v.chao[c] === 'rio' && Math.abs((c % L + .5) * P - camX - JW / 2) < JW / 2 && Math.abs(((c / L | 0) + .5) * P - camY - JH / 2) < JH / 2) q++; const claro = Math.max(0, Math.min(1, .25 * (1 - v.agua / 40) + .25 * (G.HOJE - medida.dia) / 8 + .25 * (G.QUENTE - medida.grau) / 1.5 + .25 * (G.CRIME0 - medida.crime) / 25)), chuva = sim ? A.pulso(sim.t) / 1.57 : garoa ? .1 : 0;
    Som.ambiente(chuva, escutando ? .5 : Math.min(1, agua / 900), sim ? 0 : Math.min(1, q / 12), sim || evento || !vel ? .1 : Math.max(.12, Math.min(1, (traf.dia - 110) / 60))); Som.musica(garoa ? 1 : claro, chuva > .15 ? chuva : 0); }
  quadro(ms / 1000); if (avisoT && ms > avisoT) { avisoT = 0; dica(); }
}
abreCapa(); requestAnimationFrame(vive);
// para os testes no navegador
window.garoaTeste = { trocaMapa, abreCapa, faltam, vai, longe, quadro, contas, balanco, apura, noticia, corre, abre: mostraJ, comecar(i, s = 7) { capa.close(); v = G.novaCidade(i, s); comecou = true; jornal = []; passo = -1; comeca(); }, vaiPasso, get passo() { return passo; }, faz: (b, c) => { verbo = b; return faz(c); }, crise(q, c) { filaE.push(G.solta(v, q, c)); if (!evento) proximoEvento(); }, adianta(s) { if (evento) { evento.t = s; for (let k = 0; k < NN; k++) if (vez[k]) vez[k] -= s; } }, falha(i, tipo) { const q = LINHAS[i].quebra[3]; v.trens[i].falha = { tipo, onde: q }; parou(i, tipo); painel(); verTrem(i); }, chove, ate(t) { while (sim && sim.t < t) A.passo(sim); }, mes() { this.semTela(); vira(); }, semTela() { filaE = []; evento = null; if (sim) { this.ate(A.DURACAO); parouDeChover(); } if (chuvaMarcada) { chove(chuvaMarcada); chuvaMarcada = 0; this.ate(A.DURACAO); parouDeChover(); } }, assalta(c) { assaltos.push({ z: R.regiao(c), c, arrego: false, via: rotaMoto(c), t: 1, fim: 0 }); }, get assaltos() { return assaltos; }, get v() { return v; }, get estado() { return { mes: v.mes, caixa: v.caixa, apoio: v.apoio, camara: v.camara, medida, vel, chovendo: !!sim, evento: evento?.id, fim: v.fim, carta: v.carta?.tipo, pragas: v.pragas.length }; } };
