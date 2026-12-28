import * as R from './sim/terreno.js';
import * as A from './sim/agua.js';
import * as G from './sim/gente.js';
import * as V from './sim/viagem.js';
import * as D from './tela/pedra.js';
import * as Som from './tela/som.js';
import { letreiro } from '../moodboard/calcada.js';
const { L, id, hash } = R, { K, P, MOLD, S, N, T } = D;
const $ = s => document.querySelector(s), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = $('#vale'), ctx = cv.getContext('2d'); cv.width = cv.height = T;
const malha = D.tesselar(), img = ctx.createImageData(T, T), NN = N * N;
letreiro($('#nome'));

// ---------- estado: tudo sai da lista de acoes ----------
const CHAVE = 'garoa-vale-3';
let acoes = [], ano = 1, hist = [], v, verba, verbo = 'quebrar', ultima, fase = 'seca'; // hist: { n: casas alagadas, fora, al: quais }
const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ acoes, ano, hist })); } catch { /* sem disco, sem memoria */ } };
const marcadas = al => { const a = []; for (const n of al) a[n] = 1; return a; };
function constroi(ate) {
  const w = G.novaCidade(); let cx = 24;
  for (let a = 1; a <= ate; a++) { if (a > 1) { const x = G.viraAno(w, marcadas(hist[a - 2].al)); R.envelhece(w); cx += G.verbaDoAno(x, w, hist[a - 2].dia); } for (const [q, b, c] of acoes) if (q === a) { const x = G.obra(w, b, c); if (x.ok) cx -= x.custo; } }
  return [w, cx];
}
const refaz = () => { [v, verba] = constroi(ano); }, valeEm = a => constroi(a)[0];
try { const g = JSON.parse(localStorage.getItem(CHAVE)); if (g?.ano >= 1 && g.ano < 200 && Array.isArray(g.acoes) && g.hist?.length === g.ano - 1 && g.hist.every(h => Array.isArray(h.al) && h.dia)) ({ acoes, ano, hist } = g); } catch { /* jogo novo */ }

// ---------- camada seca, com troca pedra a pedra ----------
let nova = null, velha = null, vez = new Float32Array(NN), teto, ponte, manchaDe = new Float32Array(NN);
function redesenha(de) {
  const c = D.cidade(v), t = performance.now() / 1000; velha = nova; teto = c.teto; ponte = c.ponte; nova = c.cor;
  if (velha) for (let k = 0; k < NN; k++) { const a = velha[k], b = nova[k]; vez[k] = a[0] === b[0] && a[1] === b[1] && a[2] === b[2] ? 0 : t + (de ? Math.min(1.1, Math.hypot(k % N - de[0], (k / N | 0) - de[1]) * .035) + hash(k, 9) * .22 : hash(k, 9) * .6); }
}
function marca(s) { for (let k = 0; k < NN; k++) manchaDe[k] = D.le(s.pico, k); }

// ---------- carros que boiam ----------
let carros = [];
function estaciona() {
  carros = [];
  for (let c = 0; c < L * L; c++) { if (v.dono[c] >= 0 || R.sobElevado(v, c)) continue; const h = hash(c, 21), ch = v.chao[c], x = c % L, y = c / L | 0; if ((ch === 'patio' && h < .5) || (ch === 'avenida' && h < .16) || (ch === 'rua' && h < .06)) carros.push({ rua: ch !== 'patio', x: x + .2, y: y + .2 + (ch === 'patio' ? 0 : hash(c, 22) * .3), deitado: ch === 'avenida' || (ch === 'rua' && [5, 10, 22, 27].includes(y)), cor: [K.branco, K.prata, K.verm, K.preto, K.branco][Math.floor(hash(c, 23) * 5)] }); }
}
function boia(s, dt) {
  for (const a of carros) {
    const cx = Math.floor(a.x + .3), cy = Math.floor(a.y + .3); if (cx < 0 || cy < 0 || cx >= L || cy >= L) continue;
    const c = id(cx, cy), d = s.d[c] - (v.chao[c] === 'rio' ? R.FUNDO_RIO : 0); if (d < .22) continue;
    const vx = (s.qx[c] || 0) / s.d[c], vy = (s.qy[c] || 0) / s.d[c], m = Math.hypot(vx, vy) || 1, f = Math.min(1, m) * .9 * dt / m;
    const vai = (x, y) => { const i = Math.floor(x + .3), j = Math.floor(y + .3); return i >= L || (i >= 0 && j >= 0 && j < L && v.dono[id(i, j)] < 0); };
    if (vai(a.x + vx * f, a.y)) a.x += vx * f; if (vai(a.x, a.y + vy * f)) a.y += vy * f;
  }
}

// ---------- quem esta indo e voltando do Centro ----------
let traf, viajantes = [], bondes = [];
const E0 = L * L, lugar = n => n >= E0 ? [n - E0, 16] : [n % L, n / L | 0];
function rota(prox, n) { const r = []; for (let i = 0; n >= 0 && i < 200; i++) { r.push(n); n = prox[n]; } return r; }
function parte() {
  const sorte = Math.random(), onibus = sorte < .14; let r;
  if (onibus) { const f = []; for (let c = 0; c < E0; c++) if (v.faixa[c]) f.push(c); const c = f.length ? f[Math.random() * f.length | 0] : traf.de[id(Math.random() * L | 0, Math.random() * L | 0)]; r = rota(traf.bus, c); }
  else if (Math.random() < traf.passam / (traf.passam + traf.carros * 345 + 1)) r = rota(traf.carro, R.sobElevado(v, id(0, 16)) && V.elevadoInteiro(v) ? E0 : traf.de[id(0, 16)]);
  else r = rota(traf.carro, traf.de[id(Math.random() * L | 0, Math.random() * L | 0)]);
  if (r.length < 3) return; if (Math.random() < .5) r.reverse();
  viajantes.push({ r, i: 0, f: 0, onibus, cor: [K.branco, K.prata, K.verm, K.cinza, K.branco][Math.random() * 5 | 0], v: 1 });
}
function trafega(dt) {
  const quer = Math.min(150, Math.round((traf.passam + traf.carros * 345) / 4.5) + 8);
  const vazia = !viajantes.length, n = vazia ? quer : Math.ceil(dt * 60);
  for (let k = 0; k < n && viajantes.length < quer; k++) { const m = viajantes.length; parte(); if (vazia && viajantes.length > m) { const a = viajantes[m]; a.i = Math.random() * (a.r.length - 1) | 0; } }
  for (const a of viajantes) { const n = a.r[a.i], q = (a.onibus ? traf.cbus : traf.custo)[n]; a.v = Math.max(.35, Math.min(7, 1 / (q < 1e8 ? q : 3))); a.f += a.v * dt; while (a.f >= 1) { a.f--; a.i++; } }
  viajantes = viajantes.filter(a => a.i < a.r.length - 1);
  const p = v.trilho.filter(t => t.falta <= 0); if (bondes.length !== p.length * 2) bondes = p.flatMap(t => [{ y: t.y, x: 2, s: 1 }, { y: t.y, x: 22, s: -1 }]);
  for (const b of bondes) { b.x += b.s * dt * 3.4; if (b.x > L - 2.2) b.s = -1; if (b.x < 0) b.s = 1; }
}
function poeCarro(x, y, w, h, cor, alto, vidro, freio) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const k = Y * N + X; if (teto[k] && !alto) continue; const m = w > h ? i : j; sobre[k] = m === freio ? K.verm : vidro(m) ? K.preto : cor; topo[k] = 1; } }
function poeTrafego() {
  for (const a of viajantes) {
    const [x0, y0] = lugar(a.r[a.i]), [x1, y1] = lugar(a.r[a.i + 1] ?? a.r[a.i]), alto = a.r[a.i] >= E0 && a.r[a.i + 1] >= E0, x = (x0 + (x1 - x0) * a.f) * P, y = (y0 + (y1 - y0) * a.f) * P, h = y0 === y1, s = h ? Math.sign(x1 - x0) : Math.sign(y1 - y0), c = a.onibus ? 5 : 3, lento = a.v < 1.7 && !a.onibus;
    const cor = a.onibus ? K.amar : a.cor, vid = a.onibus ? m => m % 2 === 1 : m => m === 1, fr = lento ? (s > 0 ? 0 : c - 1) : -1;
    if (h) poeCarro(Math.round(x), Math.round(y) + (s > 0 ? 3 : alto ? 1 : 0), c, alto ? 1 : 2, cor, alto, vid, fr); else poeCarro(Math.round(x) + (s > 0 ? 0 : 3), Math.round(y), 2, c, cor, false, vid, fr);
  }
  for (const b of bondes) poeCarro(Math.round(b.x * P), b.y * P + 1, 11, 3, K.verm, false, m => m % 3 === 1, -1);
}

// ---------- caminhao de mudanca: um por casa que perdeu gente ----------
let mudancas = [];
function muda(lista) {
  mudancas = lista.slice(0, 16).map(([n], i) => {
    const p = v.predios[n]; let m = 1e9, r = null;
    for (let c = 0; c < L * L; c++) { const ch = v.chao[c]; if ((ch !== 'rua' && ch !== 'avenida') || v.dono[c] >= 0) continue; const x = c % L, y = c / L | 0, d = Math.hypot(x - p.x, y - p.y); if (d < m) { m = d; r = [x, y]; } }
    if (!r) return null; const [x, y] = r, deitado = [5, 10, 22, 27].includes(y) || (y >= 15 && y <= 17);
    return { x, y, deitado, s: deitado ? (x < L / 2 ? -1 : 1) : (y < L / 2 ? -1 : 1), espera: 1 + i * .45 };
  }).filter(Boolean);
}
function anda(dt) { for (const m of mudancas) if ((m.espera -= dt) < 0) { if (m.deitado) m.x += m.s * dt * 3.2; else m.y += m.s * dt * 3.2; } mudancas = mudancas.filter(m => m.x > -1 && m.y > -1 && m.x < L && m.y < L); }

// ---------- pintura ----------
const ultimo = new Int32Array(S * S).fill(-1), sobre = new Array(NN), topo = new Uint8Array(NN);
function pinta(q, r, g, b) {
  r |= 0; g |= 0; b |= 0; const cod = r << 16 | g << 8 | b; if (ultimo[q] === cod) return; ultimo[q] = cod;
  const { junta, ini, lista } = malha, d = img.data, w = .93 + hash(q, 5) * .14;
  for (let k = ini[q]; k < ini[q + 1]; k++) { const p = lista[k], j = junta[p], o = p * 4; if (!j) { d[o] = r * .22 + 48; d[o + 1] = g * .22 + 47; d[o + 2] = b * .22 + 45; } else { const f = j === 1 ? w * .84 : j === 3 ? w * 1.07 : w; d[o] = r * f; d[o + 1] = g * f; d[o + 2] = b * f; } d[o + 3] = 255; }
}
for (let q = 0; q < S * S; q++) pinta(q, ...D.moldura(q));
let sim = null, escuta = 0, escutando = null, lupa = 'rio', corCasa = [], avisadas = [], foco = null, mira = [N / 2, N / 2], garoa = false, passoT = .04, breu = 0, quadroN = 0;
const prof = new Float64Array(L * L), dx = new Float64Array(L * L), dy = new Float64Array(L * L);
function quadro(t) {
  quadroN++; sobre.fill(null); topo.fill(0);
  const s = sim, forca = s ? A.pulso(s.t) / 1.57 : 0, chovendo = s ? forca : 0;
  if (!s) poeTrafego();
  for (const a of carros) { if (!s && a.rua) continue; const x = Math.round(a.x * P), y = Math.round(a.y * P), w = a.deitado ? 4 : 2, h = a.deitado ? 2 : 4; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < N && Y < N && !teto[Y * N + X]) { const m = a.deitado ? i : j; sobre[Y * N + X] = m === 1 ? (a.cor === K.preto ? K.cinza : K.preto) : a.cor; } } }
  if (!s) {
    for (const m of mudancas) { const x = Math.round(m.x * P) + (m.deitado ? 0 : 1), y = Math.round(m.y * P) + (m.deitado ? 1 : 0), w = m.deitado ? 5 : 3, h = m.deitado ? 3 : 5; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j; if (X < 0 || Y < 0 || X >= N || Y >= N) continue; const a = m.deitado ? i : j, frente = m.s > 0 ? a === 4 : a === 0; sobre[Y * N + X] = frente ? K.verm : (a === 2 ? K.barro2 : K.branco); topo[Y * N + X] = 1; } }
    if (Math.sin(t * 3.4) > -.2) for (const n of avisadas) { const p = v.predios[n], i = p.x * P + (p.w * P >> 1) - 1, j = p.y * P + (p.h * P >> 1) - 1; for (const [a, b, q] of [[0, 0, K.branco], [1, 0, K.branco], [0, 1, K.verm], [1, 1, K.verm]]) { sobre[(j + b) * N + i + a] = q; topo[(j + b) * N + i + a] = 1; } } // placa de aluga-se
  }
  if (s) {
    for (let c = 0; c < L * L; c++) { const d = s.d[c]; prof[c] = v.chao[c] === 'rio' ? Math.max(0, d - R.FUNDO_RIO) : d; const m = Math.hypot(s.qx[c], s.qy[c]) + 1e-6, f = Math.min(1, m / Math.max(d, .01)); dx[c] = s.qx[c] / m * f; dy[c] = s.qy[c] / m * f; }
    // quem mora em casa alagada sobe no telhado
    s.alagou.forEach((a, n) => { if (!a) return; const p = v.predios[n], i = p.x * P + (p.w * P >> 1) - (p.w > 1 ? 1 : 0), j = p.y * P + (p.h * P >> 1) - (p.h > 1 ? 1 : 0); const cor = [K.amar, K.branco][n & 1]; for (const [a2, b2, q] of [[0, 0, cor], [1, 0, cor], [0, -1, K.barroE], [1, -1, K.barroE]]) { const k = (j + b2) * N + i + a2; sobre[k] = q; topo[k] = 1; } if (Math.sin(t * 7 + n) > 0) { const k = (j - 2) * N + i - 1; if (k >= 0) { sobre[k] = cor; topo[k] = 1; } } });
  }
  breu += ((s ? .24 : 0) - breu) * .12; const luz = 1 - Math.round(breu * 50) / 50;
  if (escutando) lupa = escutando; escuta = escutando ? Math.min(N * 1.5, escuta + passoT * 230) : Math.max(0, escuta - passoT * 400);
  const alvo = foco && fase === 'seca' && !escutando ? R.avalia(v, verbo, foco.c) : null, cel = alvo ? new Set(alvo.celulas) : null, podeAlvo = alvo?.ok && alvo.custo <= verba;
  const mostraRio = verbo === 'abrir' && fase === 'seca', curva = D.curva(v.alt);
  for (let k = 0; k < NN; k++) {
    const i = k % N, j = k / N | 0, cx = i / P | 0, cy = j / P | 0, c = id(cx, cy); let q = nova[k];
    if (vez[k]) { if (t < vez[k]) q = velha[k]; else if (t < vez[k] + .13) q = [44, 42, 40]; else vez[k] = 0; }
    let r = q[0], g = q[1], b = q[2]; const rio = v.chao[c] === 'rio' && !vez[k], canal = rio && !teto[k] && !ponte[k] && D.RIO.d[k] < .4;
    if (canal) { const f = Math.sin(D.RIO.d[k] * 26 - 2 + D.noise(D.RIO.s[k] * 1.3 - t * (s ? 1.5 : .6), D.RIO.d[k] * 5, 3) * 6), z = f > .5 ? K.azulC : f > -.4 ? K.azul : K.azulE; [r, g, b] = z; }
    else if (!s && !teto[k]) { const m = manchaDe[k] - .07 + (hash(k, 12) - .5) * .06; if (m > 0 && v.dono[c] < 0) { const a = Math.min(.62, .3 + m * .7) * (hash(k, 13) < .22 ? .3 : 1); r += (K.barro[0] - r) * a; g += (K.barro[1] - g) * a; b += (K.barro[2] - b) * a; } }
    if (sobre[k] && !topo[k] && !canal) [r, g, b] = sobre[k];
    if (s && !teto[k]) {
      const h = D.le(prof, k) + (hash(k, 14) - .5) * .02;
      if (h > .006) {
        const fx = D.le(dx, k), fy = D.le(dy, k), u = (t * .8 + D.noise(i * .06, j * .06, 15) * 4) % 4, m = D.noise((i - fx * u * 9) * .33, (j - fy * u * 9) * .33, 7 + Math.floor((t * .8 + D.noise(i * .06, j * .06, 15) * 4) / 4) % 5);
        if (h < .06) { if (h > .017 && m > .56) { r = K.barro2[0]; g = K.barro2[1]; b = K.barro2[2]; } else { const w = Math.min(1, h / .03) * .34; r *= 1 - w; g *= 1 - w; b *= 1 - w * .9; } }
        else if (!(sobre[k] && h < 1.4)) { const z = canal ? (m > .6 ? K.barro2 : m > .35 ? K.azul : K.barro) : h > .6 ? (m > .68 ? K.barro2 : m > .42 ? K.barro : K.barroE) : (m > .7 ? K.branco : m > .5 ? K.barro2 : K.barro); r = z[0]; g = z[1]; b = z[2]; if (z === K.branco) { r *= .82; g *= .74; b *= .6; } }
      }
    }
    if (topo[k]) [r, g, b] = sobre[k];
    r *= luz; g *= luz; b *= luz * (1 + breu * .1);
    if (!calmo) { const x = hash(k, quadroN >> 1, 31); if (chovendo && x < .003 + chovendo * .02) { r += (238 - r) * .8; g += (236 - g) * .8; b += (232 - b) * .8; } else if (garoa && !s && x < .0035) { r += (197 - r) * .7; g += (230 - g) * .7; b += (236 - b) * .7; } }
    const enterrado = R.NO_CORREGO[c] >= 0 && v.chao[c] !== 'rio' ? D.RIO.d[k] : 9;
    if (escuta && Math.hypot(i - mira[0], j - mira[1]) < escuta) {
      if (lupa === 'aluguel') { const n = v.dono[c], z = n >= 0 ? corCasa[n] : null; if (z && teto[k]) { r = z[0]; g = z[1]; b = z[2]; } else { r = r * .2 + 8; g = g * .2 + 9; b = b * .2 + 12; } }
      else if (lupa === 'transito') { const f = teto[k] && cy === 16 ? (V.elevadoInteiro(v) ? traf.carga[E0 + cx] : -1) : V.pista(v, c) ? traf.carga[c] : -1, z = f < 0 ? null : ponte[k] && v.trilho.some(q => q.y === cy) ? K.branco : v.faixa[c] ? K.azulC : f < .55 ? K.verde : f < .95 ? K.amar : K.verm; if (z) { r = z[0]; g = z[1]; b = z[2]; } else { r = r * .2 + 8; g = g * .2 + 9; b = b * .2 + 12; } if (sobre[k] && topo[k]) { r *= .45; g *= .45; b *= .45; } }
      else if (D.RIO.d[k] < .55) { const z = D.RIO.d[k] > .4 ? (v.chao[c] === 'rio' ? K.verde : K.branco) : Math.sin(D.RIO.s[k] * 5 - t * 5 + D.RIO.d[k] * 5) > .2 ? K.azulC : K.azul; r = z[0]; g = z[1]; b = z[2]; }
      else if (curva[k]) { r = 128; g = 130; b = 132; } else { r = r * .24 + 8; g = g * .24 + 9; b = b * .24 + 12; }
    } else if (mostraRio && enterrado < .4 && (i + j) % 2 === 0 && Math.sin(D.RIO.s[k] * 4 - t * 4) > -.5) { r = K.azulC[0]; g = K.azulC[1]; b = K.azulC[2]; }
    if (cel?.has(c)) { const x = i % P, y = j % P, fora = (a, b2) => a < 0 || b2 < 0 || a >= L || b2 >= L || !cel.has(id(a, b2)); if ((x === 0 && fora(cx - 1, cy)) || (x === 4 && fora(cx + 1, cy)) || (y === 0 && fora(cx, cy - 1)) || (y === 4 && fora(cx, cy + 1))) [r, g, b] = podeAlvo ? K.amar : K.verm; }
    pinta((j + MOLD) * S + i + MOLD, Math.min(255, r), Math.min(255, g), Math.min(255, b));
  }
  ctx.putImageData(img, 0, 0);
}

// ---------- painel ----------
const plural = (n, a, b) => `${n} ${n === 1 ? a : b}`;
const ICHUVA = () => ultima?.alagou;
let preve = [];
function gente() { // quem pode ficar, quem nao pode
  traf = V.transito(v); preve = G.previsao(v, ICHUVA()); avisadas = [];
  corCasa = v.predios.map((p, n) => { if (!v.vivo[n]) return null; if (v.g.prot[n]) return K.azulC; if (!v.g.fam[n]) return null; if (v.g.sairam[n] >= v.g.fam[n]) return K.branco; if (v.g.aviso[n]) { avisadas.push(n); return K.verm; } return v.g.renda[n] - preve[n] < 6 ? K.amar : K.verde; });
}
function painel() {
  const n = sim ? A.casasAlagadas(sim) : ultima ? A.casasAlagadas(ultima) : 0, m = R.montes(v); gente();
  $('#ano').textContent = `Ano ${ano}`; $('#fase').textContent = fase === 'chuva' ? 'Chuva' : garoa ? 'Garoa' : 'Seca';
  $('#num').textContent = n; $('#frase').textContent = (n === 1 ? 'casa' : 'casas') + (fase === 'chuva' ? ' debaixo d’água' : n === 1 ? ' alagada na última chuva' : ' alagadas na última chuva');
  $('#foi').textContent = v.g.fora === 1 ? 'família foi embora' : 'famílias foram embora';
  $('#dia').textContent = V.relogio(traf.dia); $('#era').textContent = traf.dia === G.HOJE ? 'por dia no transporte' : `por dia no transporte (eram ${V.relogio(G.HOJE)})`;
  $('#fora').textContent = v.g.fora; $('#avisos').textContent = avisadas.length ? `Aluga-se: ${plural(avisadas.length, 'endereço está', 'endereços estão')} no último aviso.` : 'Ninguém está com aviso de aluguel.';
  const vg = G.vagas(v); if (Object.keys(v.g.prot).length) $('#avisos').textContent += ` ${plural(vg, 'vaga protegida', 'vagas protegidas')}.`;
  $('#monte').className = m ? '' : 'nada'; $('#monte').textContent = m ? `Entulho na rua: ${m}. O cano perde ${Math.round(Math.min(.7, m / 60) * 100)}%.` : 'Sem entulho na rua.';
  $('#verba').replaceChildren(...Array.from({ length: Math.max(24, verba) }, (_, i) => { const e = document.createElement('i'); if (i >= verba) e.className = 'gasta'; return e; })); $('#sobra').textContent = verba;
  document.querySelectorAll('[data-verbo]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.verbo === verbo); b.disabled = fase !== 'seca'; });
  $('#desfaz').disabled = fase !== 'seca' || !acoes.some(a => a[0] === ano);
  $('#chove').textContent = fase === 'chuva' ? 'Pular para o fim' : 'Fazer chover'; $('#repete').disabled = fase !== 'seca' || !hist.length;
  const max = Math.max(1, ...hist.flatMap(h => [h.n, h.fora])), ini = Math.max(0, hist.length - 14);
  $('#hist').replaceChildren(...hist.slice(ini).map((h, i) => { const s = document.createElement('span'); s.title = `Ano ${ini + i + 1}: ${plural(h.n, 'casa alagada', 'casas alagadas')}, ${plural(h.fora, 'família fora', 'famílias fora')}, ${V.relogio(h.dia)} por dia`; for (const [q, cl] of [[h.n, 'agua'], [h.fora, 'fora']]) { const e = document.createElement('i'); e.className = cl; e.style.height = Math.max(2, q / max * 44) + 'px'; s.append(e); } return s; }));
  $('#hist').setAttribute('aria-label', hist.map((h, i) => `ano ${i + 1}: ${h.n} alagadas, ${h.fora} fora`).join('; ') || 'Sem chuvas ainda'); $('#hbox').hidden = !hist.length;
}
function destino(s) {
  const c = s.conta, tot = c.chuva + c.chegou, partes = [['rua', c.sai - c.rio + A.guardada(s), '#7f5433', 'correu ou parou na rua'], ['cano', c.cano, '#46474a', 'coube no cano'], ['rio', c.rio, '#2b7fb0', 'saiu pelo rio aberto'], ['chao', c.solo, '#3f8a4b', 'entrou no chão']];
  $('#destino').replaceChildren(...partes.map(([, q, cor]) => { const e = document.createElement('i'); e.style.cssText = `flex:${q / tot};background:${cor}`; return e; }));
  $('#legenda').replaceChildren(...partes.map(([, q, cor, tx]) => { const e = document.createElement('li'), m = document.createElement('i'); m.style.background = cor; e.append(m, `${Math.round(q / tot * 100)}% ${tx}`); return e; }));
}
const painelChuva = () => { const n = A.casasAlagadas(sim); $('#num').textContent = n; $('#frase').textContent = n === 1 ? 'casa debaixo d’água' : 'casas debaixo d’água'; };
let avisoT = 0; function diz(t, dura = 0) { $('#diz').textContent = t; avisoT = dura ? performance.now() + dura : 0; }
const DICA = { quebrar: 'Clique ou arraste sobre rua, pátio ou quintal cimentado.', abrir: 'O pontilhado azul é o córrego no cano. Abra um trecho.', derrubar: 'Galpão, garagem e prédio vazio podem sair. O Elevado sai em 4 trechos, 6 obras cada.', reformar: 'Prédio com X ou galpão vira moradia de aluguel protegido.', faixa: 'Clique ou arraste numa rua. Cada obra pinta um trecho de quatro quadras de pedra.', trilho: 'Escolha uma rua horizontal. Custa caro e demora 3 anos.', levar: 'Entulho entope o cano. O aterro cobra; jardim novo usa 2 caçambas de base.' };
function dica() {
  if (fase !== 'seca' || performance.now() < avisoT) return;
  if (!foco) return diz(DICA[verbo]); const a = R.avalia(v, verbo, foco.c), n = v.dono[foco.c];
  if (!a.ok && n >= 0 && v.g.prot[n]) return diz(`Moradia protegida: ${v.g.prot[n].tem} de ${v.g.prot[n].cap} vagas ocupadas.`);
  if (!a.ok && n >= 0 && v.g.fam[n]) { const q = v.g.fam[n] - v.g.sairam[n]; return diz(q ? `${plural(q, 'família', 'famílias')}. Aluguel ${Math.round(v.g.aluguel[n])}, vai a ${Math.round(preve[n])}. ${q > 1 ? 'Podem' : 'Pode'} pagar ${v.g.renda[n]}.` : 'Quem morava aqui foi embora.'); }
  diz(!a.ok ? a.texto : a.custo > verba ? `Custa ${a.custo}. Sobram ${verba} este ano.` : `${a.texto} Custa ${a.custo}.`);
}
function faz(c) {
  const a = R.avalia(v, verbo, c); if (!a.ok || a.custo > verba) { dica(); return false; }
  G.obra(v, verbo, c); verba -= a.custo; acoes.push([ano, verbo, c]); Som.toc(verbo === 'derrubar' ? 16 : verbo === 'abrir' || verbo === 'reformar' || verbo === 'trilho' ? 9 : 5, verbo === 'derrubar' ? 2.6 : verbo === 'abrir' ? 1.5 : 1);
  if (verbo !== 'quebrar' || v.chao[c] !== 'patio') carros = carros.filter(k => id(Math.floor(k.x + .3), Math.floor(k.y + .3)) !== c);
  redesenha([(c % L + .5) * P, ((c / L | 0) + .5) * P]); guarda(); painel(); dica(); if (verbo !== 'reformar' && verbo !== 'levar') viajantes = viajantes.filter(k => k.r.every(n => n >= E0 ? V.elevadoInteiro(v) : V.pista(v, n))); return true;
}
function desfaz() { if (fase !== 'seca' || acoes.at(-1)?.[0] !== ano) return; const c = acoes.pop()[2]; refaz(); redesenha([(c % L + .5) * P, ((c / L | 0) + .5) * P]); estaciona(); Som.toc(4, .8); guarda(); painel(); dica(); }

// ---------- a chuva ----------
let rever = null, resto = 0;
function chover(repetir) {
  if (fase !== 'seca') return; Som.acorda(); escutando = null; garoa = false; mudancas = [];
  if (repetir) { rever = v; v = valeEm(ano - 1); redesenha(); }
  estaciona(); fase = 'chuva'; sim = A.novaChuva(v); resto = 0; painel(); diz(repetir ? 'A última chuva, de novo.' : 'Agora é só olhar.');
}
function acabou() {
  const n = A.casasAlagadas(sim), antes = hist.length ? hist.at(-1).n : A.casasAlagadas(ultima), denovo = !!rever; let r = null; ultima = sim; marca(sim); destino(sim); sim = null; fase = 'seca';
  if (rever) { v = rever; rever = null; }
  else { const al = [], dia = V.transito(v).dia; ultima.alagou.forEach((x, k) => { if (x) al.push(k); }); r = G.viraAno(v, marcadas(al)); hist.push({ n, fora: v.g.fora, al, dia }); ano++; R.envelhece(v); verba += G.verbaDoAno(r, v, dia); guarda(); muda(r.sairam); }
  redesenha(); estaciona(); const fim = G.desfecho(n, v, hist.at(-1)?.dia ?? G.HOJE); garoa = fim === 'garoa'; painel();
  if (denovo) return diz('Foi assim.', 3000);
  const chuva = n === 0 ? 'Nenhuma casa alagou.' : n < antes ? `${plural(antes - n, 'casa alagada', 'casas alagadas')} a menos.` : n > antes ? `${plural(n - antes, 'casa alagada', 'casas alagadas')} a mais.` : 'A enchente foi igual.';
  const povo = fim === 'garoa' ? ' E quase todo mundo ficou. Agora é só garoa.' : fim === 'travada' ? ` Mas a cidade travou: ${V.relogio(hist.at(-1).dia)} por dia no transporte.` : fim === 'mesmo' ? ` Mas ninguém chega mais cedo: ${V.relogio(hist.at(-1).dia)} por dia. Falta transporte.` : fim ? ` Mas ${v.g.fora} famílias de antes não moram mais aqui. Com vaga protegida, elas voltam.` : r.foi ? ` ${plural(r.foi, 'família não pôde', 'famílias não puderam')} pagar o aluguel e foi embora.`.replace('puderam pagar o aluguel e foi', 'puderam pagar o aluguel e foram') : r.voltaram ? ` ${plural(r.voltaram, 'família voltou', 'famílias voltaram')} para o bairro.` : r.abrigadas ? ` ${plural(r.abrigadas, 'família mudou', 'famílias mudaram')} para moradia protegida.` : r.avisos ? ` O bairro melhorou e ${plural(r.avisos, 'endereço recebeu', 'endereços receberam')} aviso de aluguel.` : '';
  diz(chuva + povo, 12000);
}

// ---------- entrada ----------
const celula = e => { const r = cv.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) / r.width * S - MOLD) / P), y = Math.floor(((e.clientY - r.top) / r.height * S - MOLD) / P); mira = [(x + .5) * P, (y + .5) * P]; return x < 0 || y < 0 || x >= L || y >= L ? null : { c: id(x, y), x, y }; };
let pincel = null;
cv.onpointerdown = e => { Som.acorda(); foco = celula(e); if (!foco || fase !== 'seca' || escutando || e.button) return; avisoT = 0; pincel = new Set([foco.c]); faz(foco.c); };
cv.onpointermove = e => { const f = celula(e); if (f?.c === foco?.c) return; const de = foco || f; foco = f; avisoT = 0;
  if (pincel && f && !['derrubar', 'reformar', 'trilho'].includes(verbo)) { const n = Math.max(1, Math.abs(f.x - de.x), Math.abs(f.y - de.y)); for (let k = 0; k <= n; k++) { const c = id(Math.round(de.x + (f.x - de.x) * k / n), Math.round(de.y + (f.y - de.y) * k / n)); if (!pincel.has(c)) { pincel.add(c); faz(c); } } }
  dica(); };
addEventListener('pointerup', () => pincel = null); cv.onpointercancel = () => pincel = null; cv.onpointerleave = () => { foco = null; dica(); };
document.querySelectorAll('[data-verbo]').forEach(b => { b.onclick = () => { verbo = b.dataset.verbo; avisoT = 0; painel(); dica(); }; icone(b.querySelector('canvas'), b.dataset.verbo); b.querySelector('b').textContent = R.CUSTO[b.dataset.verbo]; });
const ouvir = l => { if (fase !== 'seca' && l) return; if (l && l !== lupa) escuta = 0; escutando = l; for (const [b, q] of LUPAS) b.classList.toggle('sim', l === q); if (l) { Som.acorda(); diz(l === 'rio' ? 'O córrego corre aqui embaixo. As linhas são a altura do terreno.' : l === 'aluguel' ? 'Verde tem folga, amarelo está no limite, vermelho sai este ano. Azul é protegida. Branco já saiu.' : 'Verde anda, amarelo aperta, vermelho parou. Azul é faixa de ônibus, branco é trilho.', l === 'rio' ? 2500 : 5000); } };
const LUPAS = [[$('#escuta'), 'rio'], [$('#aluguel'), 'aluguel'], [$('#transito'), 'transito']];
for (const [b, q] of LUPAS) { b.onpointerdown = e => { b.setPointerCapture(e.pointerId); mira = [N / 2, N / 2]; ouvir(q); }; b.onpointerup = b.onpointercancel = b.onblur = () => ouvir(null); b.oncontextmenu = e => e.preventDefault(); b.onkeydown = e => { if ((e.key === 'Enter' || e.key === ' ') && !e.repeat) { e.preventDefault(); e.stopPropagation(); ouvir(q); } }; b.onkeyup = () => ouvir(null); }
$('#chove').onclick = () => { if (fase === 'chuva') { while (sim.t < A.DURACAO) A.passo(sim); acabou(); } else chover(false); };
$('#repete').onclick = () => chover(true); $('#desfaz').onclick = desfaz;
$('#som').onclick = () => { Som.acorda(); $('#som').textContent = Som.alterna() ? 'Som ligado' : 'Som desligado'; };
$('#zera').onclick = () => { if (fase !== 'seca' || !confirm('Voltar ao ano 1 e perder esta cidade?')) return; acoes = []; ano = 1; hist = []; garoa = false; comeca(); guarda(); };
// clique de mouse nao prende o foco: a barra de espaco continua sendo escutar
document.addEventListener('click', e => { if (e.detail) e.target.closest?.('button')?.blur(); });
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) { if (e.key === 'z') { e.preventDefault(); desfaz(); } return; }
  const nb = document.activeElement?.tagName === 'BUTTON';
  if (e.key === ' ') { if (nb) return; e.preventDefault(); if (!e.repeat) ouvir('rio'); }
  else if (e.key === 'a') { if (!e.repeat) ouvir('aluguel'); }
  else if (e.key === 't') { if (!e.repeat) ouvir('transito'); }
  else if ('1234567'.includes(e.key)) document.querySelectorAll('[data-verbo]')[e.key - 1].click();
  else if (e.key === 'z') desfaz(); else if (e.key === 'c') chover(false);
  else if (document.activeElement === cv && e.key.startsWith('Arrow')) { e.preventDefault(); const f = foco || { x: 16, y: 16 }, x = Math.max(0, Math.min(L - 1, f.x + (e.key === 'ArrowRight') - (e.key === 'ArrowLeft'))), y = Math.max(0, Math.min(L - 1, f.y + (e.key === 'ArrowDown') - (e.key === 'ArrowUp'))); foco = { x, y, c: id(x, y) }; mira = [x * P, y * P]; avisoT = 0; dica(); }
  else if (document.activeElement === cv && e.key === 'Enter' && foco && fase === 'seca') faz(foco.c);
});
addEventListener('keyup', e => { if (e.key === ' ' || e.key === 'a' || e.key === 't') ouvir(null); }); addEventListener('blur', () => ouvir(null));
function icone(c, qual) {
  const n = 8, e = 6; c.width = c.height = n * e; const g = c.getContext('2d');
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const m = Math.min(i, j, 7 - i, 7 - j); const q = qual === 'quebrar' ? (i + j < 7 + (hash(i, j) - .5) * 2 ? K.grafite : hash(i, j, 2) < .4 ? K.verdeC : K.verde) : qual === 'abrir' ? (Math.abs(j - 3.5 - Math.sin(i * .9)) < 2 ? ((i + j) % 3 ? K.azul : K.azulC) : K.verde) : qual === 'reformar' ? (m === 0 ? K.preto : i % 3 && j % 3 ? K.amar : K.telha) : qual === 'faixa' ? (j === 0 || j === 7 ? (i % 4 < 2 ? K.branco : K.telha) : j > 1 && j < 5 && i > 0 && i < 7 ? (j === 3 && i % 2 ? K.preto : K.amar) : K.telha) : qual === 'trilho' ? (j === 2 || j === 5 ? K.branco : i % 3 === 0 && j > 1 && j < 6 ? K.barro2 : K.verde) : qual === 'levar' ? (j > 1 + Math.abs(i - 3.5) * 1.2 ? [K.branco, K.prata, K.telha, K.cinza][Math.floor(hash(i, j, 9) * 4)] : K.grafite) : m === 0 ? K.preto : Math.abs(i - j) < 1 || Math.abs(i + j - 7) < 1 ? K.preto : K.prata; g.fillStyle = `rgb(${q})`; g.fillRect(i * e + .5, j * e + .5, e - 1, e - 1); }
}

// ---------- vida ----------
function comeca() { refaz(); ultima = A.chove(ano === 1 ? G.novaCidade() : valeEm(ano - 1)); marca(ultima); destino(ultima); garoa = ano > 1 && G.desfecho(A.casasAlagadas(ultima), v, hist.at(-1).dia) === 'garoa'; mudancas = []; viajantes = []; bondes = []; nova = null; redesenha(); vez.fill(0); estaciona(); painel(); dica(); }
comeca();
let ant = 0; const RITMO = A.DURACAO / 26;
function vive(ms) {
  requestAnimationFrame(vive); const dt = Math.min(.1, (ms - ant) / 1000); if (dt < .036) return; ant = ms; passoT = dt;
  if (sim) { resto += dt * RITMO / A.DT; for (; resto >= 1 && sim.t < A.DURACAO; resto--) A.passo(sim); boia(sim, dt); painelChuva(); $('#hora').style.width = sim.t / A.DURACAO * 100 + '%'; }
  if (!sim) { trafega(dt); if (mudancas.length) anda(dt); }
  let agua = 0; if (sim) for (let c = 0; c < L * L; c++) agua += Math.abs(sim.qx[c]); Som.ambiente(sim ? A.pulso(sim.t) / 1.57 : garoa ? .1 : 0, escutando ? .5 : Math.min(1, agua / 160));
  quadro(ms / 1000); if (sim && sim.t >= A.DURACAO) { acabou(); $('#hora').style.width = 0; } if (!sim && avisoT && ms > avisoT) { avisoT = 0; dica(); }
}
requestAnimationFrame(vive);
window.garoaTeste = { faz: (b, c) => { verbo = b; return faz(c); }, get estado() { return { ano, verba, fase, hist: hist.map(h => h.n + '/' + h.fora), fora: v.g.fora, dia: V.relogio(traf.dia), elev: v.elev.filter(Boolean).length, andando: viajantes.length, avisos: avisadas.length, entulho: R.montes(v), acoes: acoes.length, garoa }; }, quadro, ate(t) { while (sim && sim.t < t) A.passo(sim); } };
