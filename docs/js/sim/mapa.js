// A cidade inventada: doze regioes de 32 x 32, quatro de largura por tres de altura. Aqui so se desenha o ano 0.
export const L = 128, H = 96, TUDO = L * H, COLS = 4, CEL = 10, AREA = CEL * CEL, LADO = 32; // largura, altura
export const id = (x, y) => y * L + x;
export function hash(a, b = 0, c = 0) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483556);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const REGIOES = ['Jardins murados', 'Centro', 'Galpões', 'Aeroporto', 'Espigão', 'Elevado', 'Várzea', 'Conjuntos', 'Fundão', 'Encosta', 'Represa', 'Aterro'];
export const [JARDINS, CENTRO, GALPOES, AEROPORTO, ESPIGAO, ELEVADO, VARZEA, CONJUNTOS, FUNDAO, ENCOSTA, REPRESA, ATERRO] = REGIOES.map((_, i) => i);
export const naPista = c => { const x = c % L, y = c / L | 0; return x > 101 && x < 127 && y > 2 && y < 8; }; // pista de pouso
export const regiao = c => ((c / L / LADO) | 0) * COLS + ((c % L) / LADO | 0);
export const RUAS_X = [4, 11, 18, 25], RUAS_Y = [5, 10, 22, 27];
export const RIO0 = 78, RIO1 = 80, LAGO0 = 76; // o rio grande, reto, entre as marginais; a represa comeca em y = 76
export const ELEV_X = 50, ELEV_Y = 32; // corre de sul a norte, para o Centro: quatro trechos de oito celulas

// ---------- agua ----------
const SORTE = [0, 1, 2, 9, 3, 4, 5, 10, 6, 7, 8, 11]; // a semente de cada regiao: as nove primeiras ficam como eram
const eixo = (r, x) => r * 32 + 16 + 2.3 * Math.sin((x - 32) * .34 + .5 + r * 1.7 - 1.7);
export const noLago = (x, y) => y >= LAGO0 && Math.hypot((x - 79) * .95, (y - 86) * .9) < 8.2 + 1.8 * Math.sin(Math.atan2(y - 86, x - 79) * 3 + 1);
// seis corregos enterrados: um por fileira em cada margem, todos descendo para o rio grande
const OESTE = [0, 1, 2].map(r => {
  const p = []; let y = Math.round(eixo(r, 3));
  for (let x = 3; x < RIO0; x++) {
    const alvo = Math.round(eixo(r, x)); if (noLago(x, y)) break; p.push(id(x, y));
    while (y !== alvo) { y += Math.sign(alvo - y); if (noLago(x, y)) break; p.push(id(x, y)); }
  }
  return p;
}), LESTE = [0, 1, 2].map(r => {
  const p = []; let y = Math.round(eixo(r, 124));
  for (let x = 124; x > RIO1; x--) {
    const alvo = Math.round(eixo(r, x)); if (noLago(x, y)) break; p.push(id(x, y));
    while (y !== alvo) { y += Math.sign(alvo - y); if (noLago(x, y)) break; p.push(id(x, y)); }
  }
  return p;
});
export const CORREGOS = [...OESTE, ...LESTE];
export const CORREGO = CORREGOS.flat();
export const NO_CORREGO = (() => { const m = new Int16Array(TUDO).fill(-1); CORREGO.forEach((c, i) => m[c] = i); return m; })();
// posicao seguinte de cada trecho de cano; -1 quando desagua
export const PROX = (() => { const r = []; for (const p of CORREGOS) p.forEach((_, i) => r.push(i < p.length - 1 ? r.length + 1 : -1)); return Int16Array.from(r); })();
export const DESAGUA = CORREGOS.map((p, i) => p.at(-1) + (i < 3 ? 1 : -1));
export const ANTIGO = Array.from({ length: 79 }, (_, y) => [79.5 + 6.5 * Math.sin(y * .23 + .6) * Math.min(1, (79 - y) / 12), y]); // o leito de antes da retificacao

function relevo(x, y) {
  const r = y / 32 | 0, leito = x < 32 ? 2.6 + (32 - x) * .12 : x < 64 ? .5 + (64 - x) * .066 : x < 81 ? Math.max(0, (78 - x) / 28) : x < 96 ? Math.max(0, (x - 82) / 28) : .5 + (x - 96) * .066;
  const morro = r === 2 ? 1 + .9 * Math.max(0, 1 - ((x - 47.5) / 19) ** 4) : 1; let m = 1e9;
  for (const q of [r - 1, r, r + 1]) if (q >= 0 && q < 3) { const d = Math.abs(y - eixo(q, x)); m = Math.min(m, leito + (.05 * d + .062 * Math.max(0, d - 2) ** 1.9) * morro); }
  const d = Math.max(0, Math.abs(x - 79) - 2);
  if (r === 2 && x > 96) m += 5 * Math.max(0, 1 - Math.hypot(x - 113, y - 71) / 8.5); // o morro do aterro
  return Math.min(m, .1 + .035 * d + .05 * Math.max(0, d - 6) ** 1.8) + .7 * y / 95;
}

// ---------- predios ----------
export const GENTE = { casa: 1, predio: 1, mansao: 1 };
export function novoMapa() {
  const n = TUDO, alt = new Float64Array(n), chao = new Array(n), dono = new Int16Array(n).fill(-1), idade = new Int16Array(n), via = new Uint8Array(n), hor = new Uint8Array(n), arv = new Uint8Array(n), predios = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < L; x++) {
    const c = id(x, y), tx = x % 32, ty = y % 32, g = regiao(c); alt[c] = relevo(x, y); chao[c] = 'lote';
    const voo = g === AEROPORTO && ty < 15 && ty > 0, monte = g === ATERRO && Math.hypot(x - 113, y - 71) < 8.5;
    const beira = x >= 74 && x <= 84 && y < LAGO0 + 2, marg = (x === 76 || x === 77 || x === 81 || x === 82) && y < LAGO0;
    const av = ty >= 15 && ty <= 17, ruaY = RUAS_Y.includes(ty) && !(g === ENCOSTA && (ty === 5 || ty === 27)) && !voo && !monte, ruaX = RUAS_X.includes(tx) && !beira && !(g === ENCOSTA && (tx === 11 || tx === 25)) && !(g === JARDINS && tx === 11) && !(voo && tx > 4) && !monte;
    if (noLago(x, y)) { chao[c] = 'lago'; continue; }
    if (av || ruaY) { via[c] = av ? 2 : 1; hor[c] = 1; } else if (marg) via[c] = 2; else if (ruaX) via[c] = 1;
    if (monte) chao[c] = 'aterro'; else if (voo && tx > 5 && tx < 31) chao[c] = 'patio';
    if (via[c]) chao[c] = via[c] === 2 ? 'avenida' : 'rua';
    if (x >= RIO0 && x <= RIO1 && y < LAGO0 + 3) { chao[c] = 'canal'; if (!hor[c]) via[c] = 0; }
  }
  const livre = (x, y, w, h, gente, tipo0) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const c = id(i, j); if (i < 0 || j < 0 || i >= L || j >= H || dono[c] >= 0 || (chao[c] !== 'lote' && !(tipo0 && chao[c] === 'patio')) || (gente && NO_CORREGO[c] >= 0)) return false; } return true; };
  const poe = (tipo, x, y, w = 1, h = 1, andares = 1, noPatio = false) => {
    if (!livre(x, y, w, h, GENTE[tipo] || tipo === 'escritorio', noPatio)) return false;
    const n = predios.length; predios.push({ n, tipo, x, y, w, h, andares, casa: !!GENTE[tipo] });
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dono[id(i, j)] = n; return true;
  };
  const patio = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i < L && j < H && chao[id(i, j)] === 'lote' && dono[id(i, j)] < 0) chao[id(i, j)] = 'patio'; };
  const cada = (g, f) => { const x0 = g % COLS * 32, y0 = (g / COLS | 0) * 32, g0 = SORTE[g]; for (let y = y0; y < y0 + 32; y++) for (let x = x0; x < x0 + 32; x++) f(x, y, hash(x, y, 60 + g0), hash(x, y, 90 + g0)); };
  const beiraRua = (x, y) => [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => { const a = x + i, b = y + j; return a >= 0 && b >= 0 && a < L && b < H && via[id(a, b)] && chao[id(a, b)] !== 'canal'; });
  const casas = (g, p, dentro = 0) => cada(g, (x, y, h) => { if (h < (beiraRua(x, y) ? p : dentro)) poe('casa', x, y); });

  // Elevado: o vale das primeiras fases; o viaduto agora vai para o Centro, em cima de uma rua estreita
  { const X = 32, Y = 32, q = (t, x, y, ...r) => poe(t, X + x, Y + y, ...r), a = (x, y, w, h) => patio(X + x, Y + y, w, h);
    q('galpao', 5, 18, 3, 3); q('garagem', 12, 18, 3, 2, 4); q('galpao', 20, 12, 3, 3); q('vazio', 26, 13, 2, 2, 9); q('galpao', 0, 18, 3, 2); q('vazio', 8, 12, 2, 3, 7);
    a(5, 12, 3, 3); a(15, 18, 3, 3); a(20, 18, 4, 2); a(28, 18, 4, 3); a(29, 12, 3, 3); a(12, 1, 4, 3); a(20, 28, 4, 3); a(1, 28, 3, 3); a(27, 6, 3, 3);
    q('galpao', 27, 28, 3, 3); q('vazio', 6, 28, 2, 2, 8);
    for (const [x, y, k] of [[6, 1, 9], [21, 1, 11], [1, 7, 8], [13, 7, 10], [22, 24, 9], [9, 24, 8], [28, 24, 10], [16, 29, 7], [1, 23, 6], [2, 1, 8]]) q('predio', x, y, 2, 2, k); }
  // Centro: escritorio, garagem e predio vazio; pouca gente dorme aqui
  cada(CENTRO, (x, y, h, k) => { if (h < .05) poe('vazio', x, y, 2, 2 + (k < .4), 7 + (k * 6 | 0)); else if (h < .085) poe('garagem', x, y, 3, 2, 5); else if (h < .26) poe('escritorio', x, y, 2, k < .5 ? 2 : 3, 9 + (k * 9 | 0)); else if (h < .3) poe('predio', x, y, 2, 2, 7 + (k * 5 | 0)); });
  cada(CENTRO, (x, y, h) => { if (h > .93) patio(x, y, 3, 2); });
  // Espigao: tudo construido, a agua desce daqui
  cada(ESPIGAO, (x, y, h, k) => { const perto = Math.abs(y - 48) < 7; if (perto && h < .24) poe('escritorio', x, y, 2, 2 + (k < .5), 10 + (k * 10 | 0)); else if (h < .035) poe('garagem', x, y, 3, 2, 4); else if (h < .05) poe('vazio', x, y, 2, 2, 8); else if (h < .08) poe('predio', x, y, 2, 2, 7 + (k * 5 | 0)); });
  cada(ESPIGAO, (x, y, h) => { if (h > .95) patio(x, y, 3, 3); });
  // Jardins murados: casa grande, arvore sobrando
  cada(JARDINS, (x, y, h) => { if (h < .14) poe('mansao', x, y, 2, 2); });
  // Galpoes: terreno enorme e parado
  cada(GALPOES, (x, y, h, k) => { if (h < .11) poe('galpao', x, y, 3, k < .6 ? 3 : 2); else if (h < .12) poe('vazio', x, y, 2, 2, 6); });
  cada(GALPOES, (x, y, h) => { if (h > .93) patio(x, y, 4, 3); });
  // Varzea: garagem, patio e casa onde o rio deveria encher
  cada(VARZEA, (x, y, h, k) => { if (h < .045) poe('galpao', x, y, 3, 3); else if (h < .06) poe('garagem', x, y, 3, 2, 3); else if (h < .068) poe('predio', x, y, 2, 2, 6 + (k * 4 | 0)); });
  cada(VARZEA, (x, y, h) => { if (h > .955) patio(x, y, 4, 3); });
  cada(FUNDAO, (x, y, h, k) => { if (h < .012) poe('predio', x, y, 2, 2, 5); else if (h < .02) poe('galpao', x, y, 3, 2); else if (h < .026) poe('vazio', x, y, 2, 2, 5); });
  cada(FUNDAO, (x, y, h) => { if (h > .97) patio(x, y, 3, 3); });
  cada(ENCOSTA, (x, y, h) => { if (h < .006) poe('galpao', x, y, 3, 2); else if (h > .985) patio(x, y, 2, 2); });
  cada(REPRESA, (x, y, h) => { if (h < .008) poe('galpao', x, y, 3, 2); });
  // Aeroporto: pista, hangar vazio e casa colada no barulho
  for (const x of [103, 108, 113, 118]) poe('galpao', x, 11, 3, 3, 1, true); poe('escritorio', 122, 10, 4, 3, 4, true); poe('garagem', 98 + 1, 11, 3, 2, 3, true);
  cada(AEROPORTO, (x, y, h) => { if (y > 17 && h < .02) poe('galpao', x, y, 3, 2); else if (y > 17 && h > .985) patio(x, y, 4, 3); });
  // Conjuntos: o mesmo predio, muitas vezes, longe de tudo
  for (let y = 33; y < 64; y += 3) for (let x = 97; x < 127; x++) if (!via[id(x, y)] && hash(x, y, 70) < .5) poe('predio', x, y, 3, 2, 5);
  cada(CONJUNTOS, (x, y, h, k) => { if (h < .012) poe('vazio', x, y, 2, 2, 5 + (k * 3 | 0)); else if (h < .02) poe('galpao', x, y, 3, 2); else if (h > .97) patio(x, y, 3, 3); });
  cada(ATERRO, (x, y, h) => { if (h < .02) poe('galpao', x, y, 3, 2); else if (h > .98) patio(x, y, 3, 3); });
  // a varzea dos corregos do leste encheu de casa
  for (const [g, a, b, p] of [[AEROPORTO, 18, 22, .8], [CONJUNTOS, 43, 53, .7], [ATERRO, 75, 85, .75]]) cada(g, (x, y, h, k) => { if (y >= a && y <= b && k < p && chao[id(x, y)] === 'lote') poe('casa', x, y); });
  casas(AEROPORTO, .6); casas(CONJUNTOS, .3); casas(ATERRO, .45);
  casas(ELEVADO, .8); casas(CENTRO, .12); casas(ESPIGAO, .3); casas(GALPOES, .28); casas(VARZEA, .5); casas(FUNDAO, .85, .2); casas(ENCOSTA, .95, .8); casas(REPRESA, .42);
  // verde que ja existe: atras dos muros e em volta da represa
  const verde = (c, h) => { chao[c] = 'jardim'; idade[c] = 20; if (h < .62) arv[c] = 20; };
  cada(JARDINS, (x, y, h, k) => { const c = id(x, y); if (chao[c] === 'lote' && dono[c] < 0 && k < .8) verde(c, h); else if (via[c] === 1 && h < .3) arv[c] = 20; });
  cada(REPRESA, (x, y, h, k) => { const c = id(x, y); if (chao[c] === 'lote' && dono[c] < 0 && k < (Math.hypot(x - 79, y - 86) < 14 ? .75 : .3)) verde(c, h * .8); });
  return { alt, chao, dono, idade, predios, via, hor, arv };
}
