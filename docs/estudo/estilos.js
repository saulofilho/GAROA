// A mesma cidade em tres outros desenhos. Uma celula do jogo = 16 x 16 pixels.
// Carta: papel, hachura e predio de perfil. Candeia: noite, traco colorido e luz onde mora gente. Guia: guia de ruas impresso.
import { L, H, id, hash, regiao, REGIOES, CORREGO, RIO0, RIO1, LAGO0, ELEV_X, ELEV_Y, noLago, naPista } from '../js/sim/mapa.js';
import { sobElevado } from '../js/sim/terreno.js';
import { sombra } from '../js/sim/calor.js';
import { VIA } from '../js/tela/pedra.js';
import { LINHAS } from '../js/sim/trens.js';
export const T = 16, W = L * T, A = H * T;
const h2 = s => { const n = parseInt(s.slice(1), 16); return (255 << 24 | (n & 255) << 16 | (n >> 8 & 255) << 8 | n >> 16) >>> 0; };
const pal = o => Object.fromEntries(Object.entries(o).map(([k, c]) => [k, Array.isArray(c) ? c.map(h2) : h2(c)]));
const molha = c => c === 'rio' || c === 'canal' || c === 'lago' || c === 'piscina';
const mista = (a, b, f) => { let r = 0xff000000; for (const s of [0, 8, 16]) r |= Math.round((a >> s & 255) * (1 - f) + (b >> s & 255) * f) << s; return r >>> 0; };
// um pincel sobre o mapa inteiro
function tela() {
  const d = new Uint32Array(W * A);
  const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < W && y < A) d[y * W + x] = c; };
  const cx = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, typeof c === 'function' ? c(i, j, x + i, y + j) : c); };
  const borda = (x, y, w, h, c) => { cx(x, y, w, 1, c); cx(x, y + h - 1, w, 1, c); cx(x, y, 1, h, c); cx(x + w - 1, y, 1, h, c); };
  const sp = (x, y, linhas, m) => linhas.forEach((l, j) => { for (let i = 0; i < l.length; i++) if (m[l[i]]) px(x + i, y + j, m[l[i]]); });
  return { d, px, cx, borda, sp, le: (x, y) => x >= 0 && y >= 0 && x < W && y < A ? d[y * W + x] : 0 };
}
// ondas de agua em meia-lua; t alterna entre dois quadros
const onda = (x, y, t) => { const j = y & 3, i = (x + (y >> 2) * 5 + t * 3) % 8; return j === 1 ? i < 3 : j === 2 ? i === 3 || i === 7 : j === 3 ? i > 3 && i < 7 : false; };
const cunha = (x, y) => { const j = y & 3, i = (x + (y >> 2 & 1) * 3) % 6; return j === 0 ? i === 2 : j === 1 ? i > 0 && i < 4 : j === 2 ? i !== 5 && i !== 2 : false; };
const xis = (x, y) => { const j = y & 3, i = (x + (y >> 2 & 1) * 2) % 4; return (j === 1 && i < 2) || (j === 2 && i > 0 && i < 3); };
const ARV = [['.g.', 'ggg', '.t.'], ['..g..', '.gGg.', 'ggggg', '.ggg.', '..t..', '..t..'], ['...ggg...', '..gGGgg..', '.gGgggGg.', '.ggggggg.', '..ggGgg..', '...ggg...', '....t....', '....t....', '...ttt...'], ['....gggg....', '..gGGGgggg..', '.gGGggggGgg.', 'ggGgggGggggg', 'gggggggggggg', '.gggGgggGgg.', '..gggggggg..', '...ggttgg...', '.....tt.....', '.....tt.....', '.....tt.....', '....tttt....']];
const arvore = (g, c, s, cor) => { const n = s < .12 ? 0 : s < .4 ? 1 : s < .8 ? 2 : 3, r = ARV[n], x = c % L * T + (T - r[0].length >> 1), y = (c / L | 0) * T + T - r.length - 1; g.sp(x, y, r, cor); };
const mudou = (v, n) => v.g.fam[n] > 0 && v.g.sairam[n] >= v.g.fam[n];
const moram = (v, n) => v.g.prot[n] ? v.g.prot[n].tem : v.vivo[n] ? v.g.fam[n] - v.g.sairam[n] : 0;
const alto = p => p.tipo === 'galpao' || p.tipo === 'deposito' ? 16 : p.tipo === 'mansao' ? 18 : p.tipo === 'garagem' ? 26 : 16 + p.andares * 4;
// chama ao(n, p, x, base, w, h) de cima para baixo, para o da frente cobrir o de tras; arvores no meio
function emPe(v, predio, folha) {
  const linhas = Array.from({ length: H }, () => []); v.predios.forEach((p, n) => { if (v.vivo[n]) linhas[p.y + p.h - 1].push([n, p]); });
  for (let y = 0; y < H; y++) { for (const [n, p] of linhas[y]) predio(n, p, p.x * T, (p.y + p.h) * T, p.w * T); for (let x = 0; x < L; x++) { const c = id(x, y); if (v.arv[c] && v.dono[c] < 0 && !VIA[c]) folha(c, sombra(v.arv[c])); } }
}
// nome da regiao: a letra vira pixel
let lt; function rotulo(g, texto, x, y, corpo, tinta, fundo, contorno) {
  lt ||= document.createElement('canvas'); lt.width = 420; lt.height = 48; const q = lt.getContext('2d', { willReadFrequently: true }); q.font = `600 ${corpo}px Plex`; q.textBaseline = 'middle'; q.fillText(texto, 4, 24); const w = Math.ceil(q.measureText(texto).width), d = q.getImageData(0, 0, 420, 48).data, m = corpo * .55 | 0, h = corpo * 1.55 | 0;
  if (fundo) g.cx(x, y, w + m * 2, h, fundo); if (contorno) g.borda(x + 1, y + 1, w + m * 2 - 2, h - 2, contorno);
  for (let j = 0; j < 48; j++) for (let i = 0; i < w + 8; i++) if (d[(j * 420 + i) * 4 + 3] > 110) g.px(x + m + i - 4, y + (h >> 1) + j - 24, tinta);
}
// a placa com o nome da regiao, num canvas pequeno; a pagina desenha por cima do mapa, sempre do mesmo tamanho
export function placa(estilo, nome) {
  const w0 = 200, h0 = 30, d = new Uint32Array(w0 * h0); let mx = 0, my = 0; const px = (x, y, c) => { if (c && x >= 0 && y >= 0 && x < w0 && y < h0) { d[y * w0 + x] = c; mx = Math.max(mx, x); my = Math.max(my, y); } }, cx = (x, y, w, h, c) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) px(x + i, y + j, c); };
  const g = { px, cx, borda: (x, y, w, h, c) => { cx(x, y, w, 1, c); cx(x, y + h - 1, w, 1, c); cx(x, y, 1, h, c); cx(x + w - 1, y, 1, h, c); } };
  ({ calcada: () => rotulo(g, nome, 0, 0, 12, h2('#eeece4'), h2('#1b1d22')), carta: () => rotulo(g, nome, 0, 0, 13, C.branco, C.faixa), candeia: () => rotulo(g, nome, 0, 0, 13, N.papel, N.nada, N.borda), guia: () => rotulo(g, nome.toUpperCase(), 0, 0, 12, G.avB, G.papel, G.avB) })[estilo]();
  const c = document.createElement('canvas'); c.width = mx + 1; c.height = my + 1; c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer), w0, h0), 0, 0); return c;
}
// corrego aberto debaixo de rua: a agua aparece dos dois lados da ponte
const ponte = (g, v, c, X, Y, t, a0, b0) => { if (v.chao[c] !== 'rio' || !v.via[c]) return; const h = v.hor[c], f = (i, j, a, b) => onda(a, b, t) ? b0 : a0; for (const o of [0, 11]) h ? g.cx(X, Y + o, T, 5, f) : g.cx(X + o, Y, 5, T, f); };

// ================= CARTA =================
const C = pal({ papel: '#e9e3d4', linha: '#d3c9b1', ponto: '#cbbfa5', rua: '#b9aa9e', av: '#7f6a62', faixa: '#a83c46', hach: '#8f8b84', agua: '#a6c6c6', onda: '#5b979c', suja: '#b9ad9a', sujaO: '#86766a', preto: '#26262a', escuro: '#5d4a45', casa: '#93672c', casaT: '#c79a55', verde: '#8aa85c', verde2: '#5f8344', tufo: '#a9bf7c', tronco: '#7a5b36', branco: '#fbf8ef', rosa: '#c9788e', luz: '#e0a83c', cheia: '#7db4c2', azul: '#3f7392', sumiu: '#c9c1b0' });
const CASA_C = ['....cc....', '...cttc...', '..cttttc..', '.cttttttc.', 'cccccccccc', '.cbbbbbbc.', '.cbccbcbc.', '.cbccbbbc.', '.cccccccc.'], CASA_V = ['....s.....', '..s....s..', '..........', 's........s', 's.s.s.s.s.', '..........', '.s......s.', '..........', '.s.s.s.s..'];
function carta(v, ag, t) {
  const g = tela(), { d } = g; d.fill(C.papel);
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const c = id(x, y), ch = v.chao[c], X = x * T, Y = y * T, h = hash(c, 31), via = v.via[c] && ch !== 'jardim'; let f = null;
    if (molha(ch) && !(via && ch !== 'lago')) { const s = ch === 'canal' || ch === 'lago' ? hash(x >> 1, y >> 1, 3) >= (ch === 'lago' ? .35 : 0) + limpo(v) : ch === 'piscina'; f = (i, j, a, b) => s ? (onda(a, b, t) ? C.sujaO : (a + b) % 4 === 0 ? C.sujaO : C.suja) : onda(a, b, t) ? C.onda : C.agua; }
    else if (v.tri[c] && via) { const hz = v.trilho[v.tri[c] - 1].h; f = (i, j) => { const u = hz ? j : i, w = hz ? i : j; return u === 4 || u === 11 ? C.preto : w % 4 === 0 && u > 2 && u < 13 ? C.escuro : (i + j) % 5 === 0 ? C.tufo : 0; }; }
    else if (via && v.faixa[c]) f = (i, j, a, b) => cunha(a, b) ? C.faixa : 0;
    else if (via) { const av = v.via[c] === 2; f = (i, j, a, b) => av ? (cunha(a, b) ? C.av : 0) : xis(a, b) ? C.rua : 0; }
    else if (ch === 'jardim') f = (i, j, a, b) => { const q = hash(a >> 2, b >> 2, 8); return q < .3 && ((a & 3) + (b & 3) === 3 || ((a & 3) === 3 && (b & 3) < 2)) ? (v.idade[c] ? C.tufo : C.linha) : 0; };
    else if (ch === 'aterro') f = (i, j, a, b) => hash(a >> 1, b >> 1, 9) < .3 ? (hash(a >> 1, b >> 1, 10) < .5 ? C.casa : C.hach) : 0;
    else if (naPista(c)) f = (i, j, a, b) => (y === 3 && j === 0) || (y === 7 && j === 15) ? C.preto : y === 5 && j > 6 && j < 9 && a % 28 < 16 ? C.preto : (a + b) % 4 === 0 ? C.hach : 0;
    else if (ch === 'patio') f = (i, j, a, b) => (a + b * 2) % 4 === 0 ? C.ponto : 0;
    else if (v.dono[c] < 0 && h < .55) f = (i, j) => i > 2 && i < 13 && j > 3 && j < 13 && j % 3 === 0 && i % 3 ? C.linha : 0;
    if (f) g.cx(X, Y, T, T, f);
    ponte(g, v, c, X, Y, t, C.agua, C.onda);
    if (ch === 'rio' && !via) for (const [a, b, q] of [[0, -1, 0], [0, 1, 1], [-1, 0, 2], [1, 0, 3]]) { const n = id(Math.max(0, Math.min(L - 1, x + a)), Math.max(0, Math.min(H - 1, y + b))); if (!molha(v.chao[n])) q < 2 ? g.cx(X, Y + q * 14, T, 2, C.verde) : g.cx(X + (q - 2) * 14, Y, 2, T, C.verde); }
    if (ch === 'canal' && !via) { if (x === RIO0) g.cx(X, Y, 2, T, C.escuro); if (x === RIO1) g.cx(X + 14, Y, 2, T, C.escuro); }
    if (ag && ag[c] > 1 && !molha(ch)) { const q = +ag[c]; g.cx(X, Y, T, T, (i, j, a, b) => onda(a, b, t) ? C.azul : (a + b) % 2 && q > 2 ? C.cheia : q > 4 ? C.cheia : 0); }
    if (v.entulho[c] > .5) for (let q = 0; q < Math.min(14, 3 + v.entulho[c]); q++) g.cx(X + 1 + hash(c, q, 41) * 12 | 0, Y + 4 + hash(c, q, 42) * 9 | 0, 2, 2, q % 2 ? C.preto : C.casa);
    if (VIA[c]) { const z = VIA[c] === 1; g.cx(X, Y, T, T, (i, j, a, b) => { const u = z ? i : j; return u < 1 || u > 14 ? 0 : u === 1 || u === 14 ? C.preto : (z ? (a + b) % 4 < 2 : (a - b + 4096) % 4 < 2) ? (z ? C.hach : C.azul) : C.papel; }); }
    if (sobElevado(v, c)) g.cx(X, Y, T, T, (i, j, a, b) => i === 0 || i === 15 ? C.preto : i === 7 && b % 8 < 5 ? C.papel : (a + b) % 3 ? C.escuro : C.preto);
  }
  emPe(v, (n, p, x, b, w) => {
    const vz = mudou(v, n);
    if (p.tipo === 'casa') { const o = hash(n, 2) * 5 | 0; vz ? g.sp(x + 1 + o, b - 12, CASA_V, { s: C.hach }) : g.sp(x + 1 + o, b - 12, CASA_C, { c: C.casa, t: hash(n, 3) < .5 ? C.casaT : C.papel, b: C.branco }); return; }
    const h = alto(p), refo = v.refo[n], lado = Math.round(w * .38), y = b - h - 2, X = x + 2, Lg = w - 4;
    if (p.tipo === 'galpao' || p.tipo === 'deposito') { for (let i = 0; i < Lg; i++) { const s = 6 - (i % 12 >> 1); g.cx(X + i, y + s, 1, h - s, refo ? C.casaT : i % 12 === 0 ? C.escuro : C.branco); g.px(X + i, y + s, C.escuro); } g.cx(X, b - 9, Lg, 1, C.escuro); for (let i = 3; i < Lg - 3; i += 6) g.cx(X + i, b - 7, 3, 3, refo ? C.luz : C.escuro); g.cx(X, b - 3, Lg, 1, C.escuro); return; }
    if (p.tipo === 'mansao') { g.cx(X, y + 8, Lg, h - 8, C.branco); for (let j = 0; j < 9; j++) g.cx(X - 1 + j, y + 8 - j, Lg + 2 - 2 * j, 1, j % 2 ? C.casa : C.casaT); g.borda(X, y + 8, Lg, h - 8, C.casa); for (let i = 4; i < Lg - 5; i += 7) g.cx(X + i, y + 11, 3, 4, C.casa); return; }
    const morto = p.tipo === 'vazio' || p.tipo === 'tapume', gente = p.casa || refo, esc = gente ? C.casa : C.preto, cla = gente ? C.branco : C.branco;
    g.cx(X, y, lado, h, (i, j) => gente ? (j % 4 === 3 || i % 3 === 0 ? C.casa : C.casaT) : j % 4 === 3 ? C.preto : i % 3 === 1 ? C.preto : C.escuro);
    g.cx(X + lado, y, Lg - lado, h, (i, j) => j < 2 || i === Lg - lado - 1 ? esc : morto ? (Math.abs((i / (Lg - lado)) - (j / h)) < .05 || Math.abs((i / (Lg - lado)) + (j / h) - 1) < .05 ? esc : cla) : j % 4 === 2 && i % 4 > 0 && j > 3 ? (refo || (gente && hash(n, i >> 2, j >> 2) < .3) ? C.luz : esc) : j % 4 === 3 && i % 4 > 0 && j > 3 && p.tipo !== 'garagem' ? esc : p.tipo === 'garagem' && j % 5 === 0 ? esc : cla);
    if (p.casa && !refo) g.cx(X + lado + 3, y - 4, 6, 4, esc);
  }, (c, s) => { const q = hash(c, 8); arvore(g, c, s, { g: q < .1 ? C.rosa : q < .55 ? C.verde : C.verde2, G: q < .55 ? C.tufo : C.verde, t: C.tronco }); });
  return d;
}
const limpo = v => { let a = 0; for (const c of CORREGO) if (v.chao[c] === 'rio') a++; return a / CORREGO.length; };

// ================= CANDEIA =================
const N = pal({ nada: '#050506', tufo: '#1f2016', tufo2: '#2d3119', rua: '#2b2725', ruaL: '#5a4632', av: '#4a433d', avL: '#7d6347', faixa: '#8a3b2c', faixaL: '#c75a3c', agua: '#16262c', onda: '#4f9db2', suja: '#20180f', sujaO: '#6b4e2e', cheia: '#0f2c3a', cheiaO: '#76cfe4', parede: '#7d4630', paredeE: '#4a2a20', cinza: '#4c4d50', cinzaE: '#2b2c30', frio: '#6f8d9c', luz: '#ffc35a', brasa: '#e07a2e', halo: '#6b4318', trilho: '#9a958c', vt: '#7a3a34', azul: '#3f6f9c', folha: ['#4d6b2c', '#35562a', '#6f8436'], folhaL: ['#7d9a44', '#5a7f3e', '#a3ab4e'], ipe: '#e0b13a', ipeL: '#ffe08a', quar: '#8d4f9c', quarL: '#c98ad0', tronco: '#5a3d26', pedra: '#8d897d', papel: '#d8cfb8', borda: '#a79f8b', lixo: '#6a5230' });
function candeia(v, ag, t) {
  const g = tela(), { d } = g; d.fill(N.nada);
  const agu = p => { if (!ag) return false; for (let j = 0; j < p.h; j++) for (let i = 0; i < p.w; i++) if (+ag[id(p.x + i, p.y + j)] > 2) return true; return false; };
  const apaga = v.predios.map((p, n) => v.vivo[n] && agu(p)), luz = new Float32Array(L * H); // a luz e a gente em casa
  v.predios.forEach((p, n) => { const q = moram(v, n); if (!q || apaga[n]) return; const X = p.x + p.w / 2, Y = p.y + p.h - .3, R = p.casa && p.w === 1 ? 2.4 : 4.2; for (let y = Math.max(0, Y - R | 0); y <= Math.min(H - 1, Y + R); y++) for (let x = Math.max(0, X - R | 0); x <= Math.min(L - 1, X + R); x++) luz[id(x, y)] += Math.max(0, 1 - Math.hypot(x + .5 - X, y + .3 - Y) / R) * (p.w === 1 ? .55 : .9); });
  const L4 = (x, y) => { const a = x / T - .5, b = y / T - .5, i = Math.max(0, Math.min(L - 2, a | 0)), j = Math.max(0, Math.min(H - 2, b | 0)), u = Math.max(0, a - i), w = Math.max(0, b - j); return (luz[id(i, j)] * (1 - u) + luz[id(i + 1, j)] * u) * (1 - w) + (luz[id(i, j + 1)] * (1 - u) + luz[id(i + 1, j + 1)] * u) * w; };
  const BAY = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], claro = (x, y) => L4(x, y) > (BAY[(y & 3) * 4 + (x & 3)] + 2) / 13;
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const c = id(x, y), ch = v.chao[c], X = x * T, Y = y * T, via = v.via[c] && ch !== 'jardim'; let f;
    if (molha(ch) && !(via && ch !== 'lago')) { const s = ch === 'canal' || ch === 'lago' ? hash(x >> 1, y >> 1, 3) >= (ch === 'lago' ? .35 : 0) + limpo(v) : ch === 'piscina'; f = (i, j, a, b) => onda(a, b, t) ? (s ? N.sujaO : N.onda) : s ? N.suja : N.agua; }
    else if (v.tri[c] && via) { const hz = v.trilho[v.tri[c] - 1].h; f = (i, j) => { const u = hz ? j : i, w = hz ? i : j; return u === 4 || u === 11 ? N.trilho : w % 4 === 0 && u > 2 && u < 13 ? N.tronco : (i * 3 + j * 5) % 11 === 0 ? N.folha[0] : 0; }; }
    else if (via) { const av = v.via[c] === 2, fx = v.faixa[c]; f = (i, j, a, b) => av || fx ? (cunha(a, b) ? (claro(a, b) ? (fx ? N.faixaL : N.avL) : fx ? N.faixa : N.av) : 0) : xis(a, b) ? (claro(a, b) ? N.ruaL : N.rua) : 0; }
    else if (ch === 'jardim') f = (i, j, a, b) => { const q = hash(a >> 2, b >> 2, 8), u = a & 3, w = b & 3; return q < .5 && (u + w === 3 || (u === 3 && w < 2)) ? (!v.idade[c] ? N.lixo : claro(a, b) ? N.folhaL[0] : N.folha[1]) : 0; };
    else if (ch === 'aterro') f = (i, j, a, b) => { const q = hash(a >> 1, b >> 1, 9); return q < .22 ? N.lixo : q < .3 ? N.cinza : q < .315 ? N.brasa : 0; };
    else if (naPista(c)) f = (i, j, a, b) => (y === 3 && j < 2 && a % 16 < 2) || (y === 7 && j > 13 && a % 16 < 2) ? N.frio : y === 5 && j > 6 && j < 9 && a % 28 < 16 ? N.pedra : 0;
    else if (ch === 'patio') f = (i, j, a, b) => b % 4 === 1 && a % 3 === 0 ? N.cinzaE : 0;
    else f = (i, j, a, b) => { const q = hash(a >> 2, b >> 2, 12), u = a & 3, w = b & 3; return q < .1 && (u + w === 3 || (u === 3 && w === 1)) ? N.tufo2 : claro(a, b) && (a + b) % 4 === 0 && (a - b + 4096) % 4 === 0 ? N.halo : q > .93 && u === 1 && w === 1 ? N.tufo2 : 0; };
    g.cx(X, Y, T, T, f);
    ponte(g, v, c, X, Y, t, N.agua, N.onda);
    if ((ch === 'rio' && !via) || ch === 'lago') for (const [a, b, q] of [[0, -1, 0], [0, 1, 1], [-1, 0, 2], [1, 0, 3]]) { const n = id(Math.max(0, Math.min(L - 1, x + a)), Math.max(0, Math.min(H - 1, y + b))); if (!molha(v.chao[n])) { const m = (i, j, a, b) => xis(a, b) || hash(a, b, 4) < .2 ? (ch === 'rio' ? N.folhaL[1] : N.pedra) : 0; q < 2 ? g.cx(X, Y + q * 12, T, 4, m) : g.cx(X + (q - 2) * 12, Y, 4, T, m); } }
    if (ch === 'canal' && !via) { if (x === RIO0) g.cx(X, Y, 2, T, N.cinza); if (x === RIO1) g.cx(X + 14, Y, 2, T, N.cinza); }
    if (ag && ag[c] > 1 && !molha(ch)) { const q = +ag[c]; g.cx(X, Y, T, T, (i, j, a, b) => onda(a, b, t) ? N.cheiaO : q > 2 || (a + b) % 2 ? N.cheia : 0); }
    if (v.entulho[c] > .5) for (let q = 0; q < Math.min(14, 3 + v.entulho[c]); q++) g.cx(X + 1 + hash(c, q, 41) * 12 | 0, Y + 4 + hash(c, q, 42) * 9 | 0, 2, 2, q % 3 ? N.cinza : N.lixo);
    if (VIA[c]) { const z = VIA[c] === 1; g.cx(X, Y, T, T, (i, j) => { const u = z ? i : j, w = z ? j : i; return u === 1 || u === 14 ? (z ? N.vt : N.azul) : u === 5 || u === 10 ? N.trilho : u > 2 && u < 13 && w % 4 === 1 ? N.tronco : N.nada; }); }
    if (sobElevado(v, c)) g.cx(X, Y, T, T, (i, j, a, b) => i < 2 || i > 13 ? N.pedra : i === 7 && b % 8 < 4 ? N.avL : b % 32 < 2 ? N.brasa : (a + b) % 2 ? N.cinzaE : N.nada);
  }
  emPe(v, (n, p, x, b, w) => {
    const q = moram(v, n), dentro = q > 0 && !apaga[n], X = x + 1, Lg = w - 2;
    if (p.tipo === 'casa') { const k = hash(n, 3), al = k < .4 ? 8 : 9, pa = q ? N.parede : N.cinzaE, t0 = q ? N.paredeE : N.cinzaE; g.cx(X, b - al - 6, Lg, al + 6, 0); for (let j = 0; j < 6; j++) g.cx(X + (5 - j), b - al - 6 + j, Lg - 2 * (5 - j), 1, j % 2 ? N.nada : pa); g.cx(X + 1, b - al, Lg - 2, al, i => i % 2 ? t0 : N.nada); g.borda(X + 1, b - al, Lg - 2, al, pa); if (dentro) { g.cx(X + 3, b - al + 3, 3, 3, N.luz); g.cx(X + 9, b - 6, 3, 6, N.brasa); g.px(X + 9, b - 6, N.luz); } else g.cx(X + 9, b - 6, 3, 6, N.nada); return; }
    const h = alto(p), y = b - h; g.cx(X, y, Lg, h, N.nada);
    if (p.tipo === 'mansao') { for (let j = 0; j < 8; j++) g.cx(X + 7 - j, y + j, Lg - 2 * (7 - j), 1, j % 2 ? N.nada : N.brasa); g.cx(X + 1, y + 8, Lg - 2, h - 8, i => i % 2 ? N.paredeE : N.nada); g.borda(X + 1, y + 8, Lg - 2, h - 8, N.parede); if (dentro) for (let i = 4; i < Lg - 5; i += 7) g.cx(X + i, y + 11, 3, 4, N.luz); return; }
    const refo = v.refo[n], gp = p.tipo === 'galpao' || p.tipo === 'deposito', pa = refo ? N.brasa : gp ? N.cinza : p.casa ? N.parede : p.tipo === 'escritorio' || p.tipo === 'torre' ? N.frio : N.cinza, es = p.casa || refo ? N.paredeE : N.cinzaE;
    if (gp) { for (let i = 0; i < Lg; i++) { const s = i % 10 >> 1; g.cx(X + i, y + s, 1, h - s, i % 2 ? es : N.nada); g.px(X + i, y + s, pa); } g.cx(X, b - 1, Lg, 1, pa); } else { g.cx(X, y, Lg, h, i => i % 2 ? es : N.nada); g.borda(X, y, Lg, h, pa); }
    let k = 0; const cap = p.casa ? v.g.fam[n] : refo ? v.g.prot[n]?.cap || 1 : 1, parte = refo ? 1 : q / cap;
    if (p.tipo === 'vazio' || p.tipo === 'tapume' ? !refo : false) { for (let j = 4; j < h - 5; j += 5) for (let i = 4; i < Lg - 4; i += 5) g.borda(X + i, y + j, 3, 3, N.cinza); return; }
    for (let j = gp ? 8 : 4; j < h - 4; j += gp ? 9 : 4) for (let i = 3; i < Lg - 4; i += 4, k++) { const r = hash(n, k, 5); if (dentro ? r < .72 * parte : p.tipo === 'escritorio' && !apaga[n] ? r < .2 : false) g.cx(X + i, y + j, 2, 2, p.tipo === 'escritorio' ? N.frio : r < .2 ? N.brasa : N.luz); else if (!gp) g.cx(X + i, y + j, 2, 2, N.nada); }
  }, (c, s) => { const q = hash(c, 8), i = hash(c, 9) * 3 | 0; arvore(g, c, s, q < .1 ? { g: N.ipe, G: N.ipeL, t: N.tronco } : q < .17 ? { g: N.quar, G: N.quarL, t: N.tronco } : { g: N.folha[i], G: N.folhaL[i], t: N.tronco }); });
  return d;
}

// ================= GUIA DE RUAS =================
const G = pal({ papel: '#f7f1df', quadra: '#f0d9a8', quadra2: '#ecc98f', gris: '#d9d2c4', rua: '#fffdf5', meio: '#c9a97a', av: '#f8c928', avB: '#d8432f', marg: '#f08a3c', agua: '#74c3e6', onda: '#2f86bd', suja: '#b7b69a', sujaO: '#827a5e', casa: '#c0553f', casa2: '#d98055', favela: '#b98a3f', pred: '#8a5a86', esc: '#7d8b99', preto: '#26242c', branco: '#ffffff', verde: '#a6d08a', verde2: '#4f9d57', verde3: '#2f7a45', rosa: '#ec7fae', refo: '#1f9e9a', cheia: '#3c8fc9', rosaP: '#f3b6c4', azul: '#2458a6', lixo: '#a88d5e' });
function guia(v, ag, t) {
  const g = tela(), { d } = g; d.fill(G.papel);
  const e = (x, y) => x >= 0 && y >= 0 && x < L && y < H && v.via[id(x, y)] && v.chao[id(x, y)] !== 'jardim' ? v.via[id(x, y)] : 0;
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const c = id(x, y), ch = v.chao[c], X = x * T, Y = y * T, z = regiao(c), via = e(x, y); let f;
    if (molha(ch) && !(via && ch !== 'lago')) { const s = ch === 'canal' || ch === 'lago' ? hash(x >> 1, y >> 1, 3) >= (ch === 'lago' ? .35 : 0) + limpo(v) : ch === 'piscina'; f = (i, j, a, b) => onda(a, b, t) ? (s ? G.sujaO : G.onda) : s ? G.suja : G.agua; }
    else if (via) { const w = via === 2 ? (v.hor[c] ? G.av : G.marg) : G.rua, fx = v.faixa[c], tr = v.tri[c] && v.trilho[v.tri[c] - 1].h; f = (i, j) => v.tri[c] ? ((tr ? j : i) === 5 || (tr ? j : i) === 10 ? G.preto : (tr ? i : j) % 5 === 0 && (tr ? j : i) > 3 && (tr ? j : i) < 12 ? G.preto : G.verde) : fx && ((v.hor[c] ? j : i) === 7 || (v.hor[c] ? j : i) === 8) ? ((v.hor[c] ? i : j) % 8 < 5 ? G.avB : w) : w; }
    else if (ch === 'jardim') f = (i, j, a, b) => (a % 4 === 0 && b % 4 === 0) || (a % 4 === 2 && b % 4 === 2) ? G.verde2 : G.verde;
    else if (ch === 'aterro') f = (i, j, a, b) => (a + b) % 5 === 0 || (a - b + 4096) % 5 === 0 ? G.lixo : G.gris;
    else if (naPista(c)) f = (i, j, a, b) => y === 5 && j > 6 && j < 9 && a % 28 < 16 ? G.branco : G.esc;
    else if (ch === 'patio') f = (i, j, a, b) => (a + b) % 4 === 0 ? G.branco : G.gris;
    else { const q = [0, 3, 5, 6, 8, 10].includes(z) ? G.quadra : G.quadra2; f = (i, j, a, b) => a % 4 === 1 && b % 4 === 1 ? G.papel : q; }
    g.cx(X, Y, T, T, f);
    if (via && !molha(ch)) { const q = via === 2 ? G.avB : G.meio; for (const [a, b, r, s, m, n] of [[0, -1, 0, 0, T, 1], [0, 1, 0, 15, T, 1], [-1, 0, 0, 0, 1, T], [1, 0, 15, 0, 1, T]]) if (e(x + a, y + b) !== via && !(via === 2 && e(x + a, y + b))) if (!(via === 1 && e(x + a, y + b) === 2)) g.cx(X + r, Y + s, m, n, q); }
    ponte(g, v, c, X, Y, t, G.agua, G.onda);
    if (ch === 'rio' && !via) for (const [a, b, r, s, m, n] of [[0, -1, 0, 0, T, 2], [0, 1, 0, 14, T, 2], [-1, 0, 0, 0, 2, T], [1, 0, 14, 0, 2, T]]) { const k = id(Math.max(0, Math.min(L - 1, x + a)), Math.max(0, Math.min(H - 1, y + b))); if (!molha(v.chao[k])) g.cx(X + r, Y + s, m, n, G.onda); }
    if (v.entulho[c] > .5) for (let q = 0; q < Math.min(14, 3 + v.entulho[c]); q++) g.cx(X + 1 + hash(c, q, 41) * 12 | 0, Y + 2 + hash(c, q, 42) * 11 | 0, 2, 2, q % 2 ? G.preto : G.lixo);
  }
  v.predios.forEach((p, n) => { // visto de cima, com sombra impressa fora do registro
    if (!v.vivo[n]) return; const x = p.x * T, y = p.y * T, w = p.w * T, h = p.h * T, vz = mudou(v, n), fv = regiao(p.y * L + p.x) === 9;
    if (p.tipo === 'casa') { const m = hash(n, 4) * 3 | 0, k = fv ? 1 : 2; g.cx(x + k + 1, y + k + 1, 13 - m, 13, G.meio); g.cx(x + k, y + k, 12 - m, 12, vz ? G.branco : fv ? G.favela : hash(n, 3) < .6 ? G.casa : G.casa2); if (vz) g.borda(x + k, y + k, 12 - m, 12, G.casa); else g.cx(x + k, y + k + 5, 12 - m, 1, G.quadra); return; }
    const s = p.tipo === 'galpao' || p.tipo === 'deposito' ? 2 : p.tipo === 'mansao' ? 1 : 2 + (p.andares >> 1); for (let q = s; q > 0; q--) g.cx(x + 2 + q, y + 2 - q + 2, w - 4, h - 4, G.preto);
    const q = v.refo[n] ? G.refo : { galpao: G.gris, deposito: G.gris, mansao: G.casa2, garagem: G.esc, escritorio: G.esc, vazio: G.branco, tapume: G.branco, predio: G.pred, torre: G.rosa }[p.tipo] || G.esc;
    g.cx(x + 2, y + 2, w - 4, h - 4, (i, j, a, b) => p.tipo === 'galpao' && !v.refo[n] ? ((a + b) % 6 < 1 ? G.esc : q) : q); g.borda(x + 2, y + 2, w - 4, h - 4, G.preto);
    const mx = x + (w >> 1), my = y + (h >> 1);
    if (p.tipo === 'vazio' && !v.refo[n]) for (let i = 0; i < w - 6; i++) { const j = Math.round(i / (w - 7) * (h - 7)); g.cx(x + 3 + i, y + 3 + j, 1, 1, G.avB); g.cx(x + w - 4 - i, y + 3 + j, 1, 1, G.avB); }
    else if (p.tipo === 'garagem') g.sp(mx - 4, my - 5, ['bbbbbb..', 'bb...bb.', 'bb...bb.', 'bbbbbb..', 'bb......', 'bb......', 'bb......'], { b: G.branco });
    else if (v.refo[n] || p.casa) { g.cx(mx - 4, my - 1, 8, 5, G.branco); for (let i = 0; i < 4; i++) g.cx(mx - 5 + i, my - 2 - i, 10 - 2 * i, 1, G.branco); g.cx(mx - 1, my + 1, 2, 3, q); }
  });
  for (let c = 0; c < L * H; c++) { const x = c % L * T, y = (c / L | 0) * T;
    if (ag && ag[c] > 1 && !molha(v.chao[c])) { const q = +ag[c]; g.cx(x, y, T, T, (i, j, a, b) => onda(a, b, t) ? G.azul : (a + b) % 2 || q > 4 ? G.cheia : 0); }
    if (v.arv[c] && v.dono[c] < 0 && !VIA[c]) { const s = sombra(v.arv[c]), r = 2 + s * 5.5, f = hash(c, 8); for (let j = -8; j < 9; j++) for (let i = -8; i < 9; i++) { const m = Math.hypot(i, j); if (m <= r) g.px(x + 8 + i, y + 8 + j, m > r - 1.2 ? G.verde3 : f < .1 ? G.rosa : (i + j) % 3 === 0 && i < 1 ? G.verde : G.verde2); } }
    if (VIA[c] === 1) g.cx(x, y, T, T, (i, j, a, b) => i < 5 || i > 10 ? (i === 4 || i === 11 ? G.preto : G.branco) : b % 16 < 8 ? G.preto : G.branco);
    if (VIA[c] === 2) g.cx(x, y, T, T, (i, j) => j < 4 || j > 11 ? 0 : j < 6 || j > 9 ? G.branco : G.azul);
    if (sobElevado(v, c)) g.cx(x, y, T, T, (i, j, a, b) => i < 2 || i > 13 ? G.preto : i === 7 || i === 8 ? G.branco : G.avB);
  }
  LINHAS.forEach((l, k) => l.estacoes.forEach(s => { const c = l.via[s], x = c % L * T + 8, y = (c / L | 0) * T + 8; for (let j = -11; j < 12; j++) for (let i = -11; i < 12; i++) { const m = Math.hypot(i, j); if (m < 11) g.px(x + i, y + j, m > 8.5 ? G.branco : k ? G.azul : G.avB); } g.sp(x - 4, y - 4, k ? ['b......b', 'bb....bb', 'bbb..bbb', 'bbbbbbbb', 'bb.bb.bb', 'bb....bb', 'bb....bb', 'bb....bb'] : ['bbbbbbbb', 'bbbbbbbb', '...bb...', '...bb...', '...bb...', '...bb...', '...bb...', '...bb...'], { b: G.branco }); }));
  // a malha de busca do guia: A1, B1...
  const azul = mista(G.azul, G.papel, .35); for (let q = 1; q < 8; q++) for (let j = 0; j < A; j++) if (j % 6 < 3) g.px(q * 16 * T, j, azul); for (let q = 1; q < 6; q++) for (let i = 0; i < W; i++) if (i % 6 < 3) g.px(i, q * 16 * T, azul);
  for (let j = 0; j < 6; j++) for (let i = 0; i < 8; i++) rotulo(g, 'ABCDEFGH'[i] + (j + 1), (i + 1) * 16 * T - 34, j * 16 * T + 4, 16, G.azul, G.papel);
  return d;
}
export const ESTILOS = { carta, candeia, guia };
