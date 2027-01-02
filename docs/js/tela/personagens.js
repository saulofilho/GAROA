// Pixel art de bichos, insetos e gente: volumes com luz de cima e poucos tons por material, com trama entre eles.
// O jeito e o dos retratos renderizados de 1997, em 48 x 48; os personagens sao daqui.
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const R = Object.fromEntries(Object.entries({ // do escuro ao claro
  casco: '#2a0f0a #5a2412 #8f431c #c26a2c #eda65a', rato: '#1c1a20 #3a3640 #5e5862 #8b838a #bdb4b4', pele: '#5a2a2c #97555a #c98683 #e9b4aa #ffe0d2', verde: '#0e2a1a #1d5a34 #3f8f45 #84c455 #d2f08a', roxo: '#1e1436 #44307a #7a56b8 #ab8ae0 #e2d2ff',
  prata: '#23262c #4b515b #7d8590 #b2b8be #eef0ee', amar: '#5a3408 #a4660f #dc9a1e #f6cb4a #fff0a8', verm: '#3a0c10 #7a1a1c #b8392b #e2683f #ffb07c', azul: '#0c2438 #174e74 #2b7fb0 #69b4d6 #c8ecf4', branco: '#5c5a5e #908c8c #c0bab2 #e6e0d2 #ffffff', preto: '#08080b #17171c #2a2a31 #44454f #6c6e7a', barro: '#2a1a10 #54341e #855832 #b48250 #dcb684', moreno: '#3a1c14 #6e3a24 #a0623c #cc9060 #f0c494',
}).map(([k, v]) => [k, v.split(' ').map(hex)]));
const B4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(n => (n + .5) / 16 - .5);
export function tela(w, h) {
  const px = new Array(w * h).fill(null), poe = (x, y, q) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < w && y < h) px[y * w + x] = q; return T; };
  const tom = (r, l, x, y) => { const n = l * 4.4 + B4[(y & 3) * 4 + (x & 3)] * .9; return R[r][Math.max(0, Math.min(4, Math.round(n)))]; };
  const T = {
    w, h, px, poe,
    // elipse com volume; giro em radianos; corta(dx, dy) tira pedacos
    bola(cx, cy, rx, ry, r, o = {}) {
      const c = Math.cos(o.giro || 0), s = Math.sin(o.giro || 0), m = Math.max(rx, ry) + 1;
      for (let y = Math.floor(cy - m); y <= cy + m; y++) for (let x = Math.floor(cx - m); x <= cx + m; x++) {
        const dx = x - cx, dy = y - cy, u = (dx * c + dy * s) / rx, v = (dy * c - dx * s) / ry, d = u * u + v * v; if (d > 1 || o.corta?.(dx, dy)) continue;
        const z = Math.sqrt(1 - d), nx = (u * c - v * s), ny = (v * c + u * s), l = Math.max(0, -.5 * nx - .62 * ny + .6 * z) * .92 + .1 + (o.luz || 0); poe(x, y, d > .8 && !o.semBorda ? R[r][Math.min(1, l > .75 ? 1 : 0)] : tom(r, l, x, y));
      } return T;
    },
    // membro: linha grossa com volume de cilindro
    traco(x0, y0, x1, y1, g, r, luz = 0) { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0) * 2) || 1; for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, y = y0 + (y1 - y0) * i / n; if (g < 1.2) poe(x, y, R[r][Math.max(0, Math.min(4, 2 + luz))]); else for (let b = -g; b <= g; b++) for (let a = -g; a <= g; a++) if (a * a + b * b <= g * g) poe(x + a, y + b, tom(r, .5 - (a + b) / g * .32 + luz * .1, Math.round(x + a), Math.round(y + b))); } return T; },
    caixa(x, y, a, b, r, l = .5) { for (let j = 0; j < b; j++) for (let i = 0; i < a; i++) poe(x + i, y + j, i === 0 || j === 0 ? tom(r, l + .25, x + i, y + j) : i === a - 1 || j === b - 1 ? tom(r, l - .35, x + i, y + j) : tom(r, l, x + i, y + j)); return T; },
    pinta(lista, r, n) { for (const [x, y] of lista) poe(x, y, R[r][n]); return T; },
    olho(x, y, g, cor = 'preto', dx = 0, dy = 0) { T.bola(x, y, g, g, 'branco', { luz: .3 }); poe(x + dx, y + dy, R[cor][0]); if (g > 2) { poe(x + dx + 1, y + dy, R[cor][0]); poe(x + dx, y + dy + 1, R[cor][0]); poe(x + dx + 1, y + dy + 1, R[cor][1]); } return T; },
    contorno(q = [12, 11, 14]) { const c = px.slice(); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (!c[y * w + x] && [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => x + a >= 0 && x + a < w && y + b >= 0 && y + b < h && c[(y + b) * w + x + a])) px[y * w + x] = q; return T; },
  };
  return T;
}
const linha = (x0, x1, y) => Array.from({ length: x1 - x0 + 1 }, (_, i) => [x0 + i, y]);

// ---------- retratos, 48 x 48 ----------
const QUEM = {
  // Jussara da Van: agente de saude. Lenco amarelo, colete azul, cracha e uma garrafa de cafe
  saude(T) {
    T.bola(24, 52, 20, 17, 'azul').caixa(17, 36, 14, 12, 'branco', .5).bola(14, 43, 6, 8, 'azul').bola(34, 43, 6, 8, 'azul'); T.traco(24, 30, 24, 36, 4, 'moreno');
    T.bola(24, 20, 13, 14, 'preto').bola(24, 21, 10.5, 12, 'moreno', { luz: .1 }).bola(24, 9, 13, 7, 'verm', { luz: .1 }).bola(36, 12, 4, 3, 'verm').pinta([[17, 7], [22, 5], [27, 7], [32, 6], [20, 10], [26, 11], [31, 10]], 'branco', 4).pinta(linha(12, 36, 14), 'verm', 0);
    T.olho(19.5, 20, 2.4, 'preto', 0, 0).olho(28.5, 20, 2.4, 'preto', 0, 0).pinta([...linha(17, 21, 16), ...linha(27, 31, 16)], 'preto', 1).bola(24, 24, 2, 1.6, 'moreno', { luz: .2 }).pinta(linha(20, 28, 28), 'verm', 1).pinta(linha(21, 27, 29), 'branco', 4);
    T.caixa(26, 39, 7, 6, 'branco', .8).pinta([[29, 40], [29, 41], [29, 42], [29, 43], [28, 41], [30, 41], [28, 42], [30, 42]], 'verde', 2); T.caixa(5, 33, 7, 12, 'verm', .5).caixa(6, 30, 5, 3, 'prata', .6).bola(9, 45, 4, 3, 'moreno');
  },
  // Dona Cascuda: sindica do esgoto. Bobes no lugar das antenas de baixo, cigarro, brinco e molho de chaves
  barata(T) {
    T.bola(24, 52, 21, 18, 'casco').bola(24, 47, 13, 10, 'casco', { luz: .12 });
    for (let k = 0; k < 4; k++) T.pinta(linha(13 + k, 35 - k, 42 + k * 2), 'casco', 0);
    T.traco(9, 41, 3, 33, 1.6, 'casco').traco(3, 33, 7, 27, 1.3, 'casco').traco(39, 42, 45, 36, 1.6, 'casco').traco(45, 36, 40, 31, 1.3, 'casco');
    T.traco(19, 10, 9, 2, .8, 'casco', 1).traco(9, 2, 2, 5, .8, 'casco', 1).traco(29, 10, 38, 1, .8, 'casco', 1).traco(38, 1, 46, 4, .8, 'casco', 1);
    T.bola(24, 22, 15, 14, 'casco', { luz: .08 }).bola(24, 12, 12, 5, 'roxo');
    for (const x of [14, 20, 27, 33]) T.bola(x, 9 + Math.abs(x - 24) * .16, 3.4, 2.7, 'pele'), T.pinta(linha(x - 2, x + 2, 9), 'pele', 1);
    T.bola(17, 21, 5.2, 5.6, 'branco', { luz: .2 }).bola(31, 21, 5.2, 5.6, 'branco', { luz: .2 });
    for (const x of [17, 31]) { T.bola(x, 18, 5.4, 3.4, 'azul', { corta: (a, b) => b > 1 }); T.bola(x + 1, 22, 1.8, 2, 'preto'); T.poe(x, 21, [255, 255, 255]); }
    T.pinta([...linha(11, 14, 14), ...linha(34, 37, 14), [13, 13], [35, 13]], 'casco', 0);
    T.traco(18, 31, 23, 33, 1, 'verm', 1).traco(23, 33, 30, 30, 1, 'verm', 1).pinta(linha(19, 29, 32), 'verm', 0).pinta([[21, 33], [26, 33]], 'branco', 4);
    T.traco(29, 32, 39, 34, .9, 'branco', 2).pinta([[40, 34], [41, 34]], 'verm', 3).pinta([[42, 31], [43, 29], [42, 27], [44, 25], [43, 23]], 'prata', 3);
    T.bola(10, 28, 1.8, 2.2, 'amar').bola(38, 27, 1.8, 2.2, 'amar');
    T.bola(41, 44, 3, 3, 'amar', { corta: (a, b) => a * a + b * b < 2 }).traco(41, 46, 39, 47, .8, 'prata', 1);
  },
  // Tonico Ratazana: corretor de entulho. Boina, dente de ouro, terno risca de giz e uma placa de vende-se
  rato(T) {
    T.bola(24, 54, 22, 17, 'preto', { luz: .05 }); for (let x = 5; x < 45; x += 4) T.traco(x, 40 + Math.abs(x - 24) * .22, x + (x - 24) * .1, 48, .5, 'prata', -1);
    T.bola(24, 44, 6, 5, 'branco').traco(24, 41, 23, 47, 1.7, 'verm').traco(17, 38, 21, 47, 1.8, 'preto', 2).traco(31, 38, 27, 47, 1.8, 'preto', 2);
    T.bola(8, 16, 7.5, 8, 'rato').bola(8.5, 17, 4.8, 5.4, 'pele').bola(40, 15, 7.5, 8, 'rato').bola(39.5, 16, 4.8, 5.4, 'pele');
    T.bola(24, 21, 15, 13, 'rato').bola(24, 30, 9.5, 8, 'rato', { luz: .12 });
    T.bola(24, 9, 17, 6.6, 'barro').bola(24, 13, 19, 3, 'barro', { luz: -.14 }).pinta([...linha(12, 36, 8)].filter((_, i) => i % 3 === 0), 'barro', 1).bola(24, 3, 1.8, 1.4, 'barro');
    T.olho(17, 20, 3.8, 'preto', 1, 0).olho(31, 20, 3.8, 'preto', -1, 0).bola(17, 17, 4.4, 2.6, 'rato', { luz: -.2, corta: (a, b) => b > 1 }).bola(31, 17, 4.4, 2.6, 'rato', { luz: -.2, corta: (a, b) => b > 1 });
    T.bola(24, 27, 3.6, 2.6, 'pele', { luz: .1 }).poe(23, 26, [255, 240, 235]);
    T.pinta(linha(17, 31, 33), 'preto', 0).pinta([...linha(18, 30, 34)], 'preto', 1).caixa(21, 33, 3, 3, 'branco', .9).caixa(24, 33, 3, 3, 'amar', .8).pinta([[16, 32], [32, 32]], 'preto', 0);
    for (const [y, a] of [[28, -3], [30, 0], [32, 3]]) T.traco(14, y, 3, y + a, .5, 'prata', 1).traco(34, y, 45, y + a, .5, 'prata', 1);
    T.caixa(33, 37, 14, 9, 'branco', .75).pinta([...linha(35, 44, 40), ...linha(35, 41, 42)], 'verm', 2).bola(33, 43, 2.8, 2.4, 'pele').traco(40, 46, 40, 47, 1, 'barro');
  },
  // Fiscal Zorb: vistoria interplanetaria. Capacete de obra, prancheta e tres olhos
  alien(T) {
    T.bola(24, 54, 17, 15, 'prata').traco(24, 41, 24, 47, .8, 'preto').bola(24, 42, 5, 3, 'roxo'); T.pinta([[14, 45], [15, 45], [14, 46]], 'verm', 3).pinta([[17, 45], [18, 45]], 'verde', 4);
    T.bola(24, 24, 17, 15, 'verde', { luz: .08 }).bola(24, 34, 9, 6, 'verde', { luz: .04 }).traco(7, 25, 2, 21, 1.4, 'verde').traco(41, 25, 46, 21, 1.4, 'verde').bola(2, 20, 2, 2, 'verde', { luz: .3 }).bola(46, 20, 2, 2, 'verde', { luz: .3 });
    T.bola(24, 10, 17, 9.5, 'amar', { corta: (a, b) => b > 3 }).bola(24, 13, 21, 2.6, 'amar', { luz: -.1 }).traco(24, 1, 24, 11, 1.6, 'amar', 2).traco(14, 5, 13, 11, .8, 'amar', -1).traco(34, 5, 35, 11, .8, 'amar', -1);
    T.bola(11.5, 23, 5.4, 6, 'preto', { giro: .4 }).bola(36.5, 23, 5.4, 6, 'preto', { giro: -.4 }).bola(24, 22, 5, 5.8, 'preto'); for (const x of [10, 23, 35]) T.pinta([[x, 20], [x + 1, 20], [x, 21]], 'azul', 4).pinta([[x + 3, 26]], 'azul', 2);
    T.pinta([[22, 30], [26, 30]], 'verde', 0).traco(18, 35, 30, 34, .8, 'verde', -2).pinta([[30, 33], [31, 32]], 'verde', 0);
    for (const [x, y] of [[13, 31], [16, 33], [34, 31], [32, 29]]) T.poe(x, y, R.verde[1]);
    T.caixa(29, 36, 14, 11, 'barro', .6).caixa(31, 38, 10, 9, 'branco', .85).caixa(34, 35, 4, 2, 'prata', .7); for (const y of [40, 42, 44]) T.pinta(linha(35, 39, y), 'preto', 2).pinta([[32, y], [33, y]], y === 42 ? 'verde' : 'verm', 2); T.traco(27, 44, 31, 42, 1.3, 'verde').traco(27, 47, 31, 45, 1.3, 'verde');
  },
  furacao(T) { for (let k = 0; k < 9; k++) T.bola(24 + Math.sin(k * 1.1) * 3.4 * (1 - k / 10), 7 + k * 4.4, 20 - k * 2.1, 4 - k * .22, k % 2 ? 'prata' : 'azul', { luz: k % 2 ? 0 : .08 }); T.olho(18, 11, 3.6, 'preto', 1, 0).olho(30, 11, 3.6, 'preto', -1, 0).traco(13, 5, 21, 8, .9, 'preto').traco(35, 5, 27, 8, .9, 'preto').bola(24, 19, 5, 2.6, 'preto'); T.caixa(3, 30, 6, 5, 'verm', .6).traco(41, 24, 44, 33, 1, 'barro').bola(41, 22, 3.6, 3, 'verde').caixa(37, 40, 7, 3, 'amar', .6); },
  terremoto(T) { T.bola(24, 28, 22, 20, 'barro').traco(24, 6, 20, 15, 1, 'preto').traco(20, 15, 27, 22, 1, 'preto').traco(27, 22, 23, 28, 1, 'preto').traco(8, 25, 14, 28, .8, 'preto').traco(41, 20, 36, 25, .8, 'preto'); T.olho(15, 24, 4.4, 'preto', 1, 1).olho(33, 24, 4.4, 'preto', -1, 1).traco(9, 18, 20, 21, 1.5, 'barro', -3).traco(39, 18, 28, 21, 1.5, 'barro', -3); T.bola(24, 37, 10, 5, 'preto'); for (const [x, y, h] of [[17, 33, 4], [22, 33, 3], [27, 33, 4], [31, 34, 3], [20, 39, 3], [26, 39, 3]]) T.caixa(x, y, 3, h, 'branco', .8); T.caixa(4, 1, 7, 11, 'prata', .5).caixa(37, 3, 6, 9, 'verm', .5).pinta([[6, 4], [8, 4], [6, 7], [8, 7]], 'amar', 3); },
  granizo(T) { T.bola(14, 15, 11, 9, 'prata').bola(33, 14, 12, 10, 'prata').bola(23, 11, 13, 10, 'prata', { luz: .1 }).bola(24, 20, 20, 7, 'prata', { luz: -.1 }).olho(18, 16, 3.4, 'preto', 0, 1).olho(30, 16, 3.4, 'preto', 0, 1).traco(13, 10, 21, 13, 1, 'preto').traco(35, 10, 27, 13, 1, 'preto').traco(20, 23, 28, 23, .8, 'preto'); for (const [x, y, g] of [[8, 33, 3], [17, 38, 4], [27, 32, 3.4], [37, 37, 4], [12, 45, 2.6], [30, 45, 3], [42, 29, 2.4]]) T.bola(x, y, g, g, 'azul', { luz: .3 }), T.traco(x + 1, y - g - 6, x, y - g - 2, .5, 'azul', 1); },
  // Ze Faisca: maquinista de pane. Quepe chamuscado, oculos de solda e um fio na mao
  faisca(T) {
    T.bola(24, 54, 21, 16, 'azul', { luz: -.05 }).traco(16, 39, 22, 47, 1.8, 'azul', 1).traco(32, 39, 26, 47, 1.8, 'azul', 1).bola(24, 42, 5, 4, 'branco'); T.pinta([[24, 45], [24, 47], [15, 44], [16, 44]], 'amar', 3);
    T.bola(9, 24, 3.4, 4.6, 'pele').bola(39, 24, 3.4, 4.6, 'pele').bola(24, 25, 14.5, 14, 'pele').bola(24, 34, 9, 5.4, 'pele', { luz: .04 });
    for (const [x, y, a, b] of [[9, 17, 3, 12], [12, 15, 7, 7], [38, 16, 44, 10], [36, 14, 41, 5], [8, 20, 1, 19], [40, 19, 47, 17]]) T.traco(x, y, a, b, 1.3, 'preto', 1);
    T.bola(24, 10, 16, 7.5, 'azul').bola(24, 14, 18, 3, 'preto', { luz: .08 }).caixa(20, 7, 9, 5, 'amar', .7).pinta([[24, 8], [23, 9], [24, 9], [25, 9], [24, 10], [22, 9]], 'preto', 0).pinta([[33, 5], [34, 6], [35, 6], [34, 4]], 'preto', 1);
    for (const x of [17, 31]) T.bola(x, 23, 5.6, 5.4, 'prata').bola(x, 23, 4, 3.8, 'verde', { luz: .2 }).pinta([[x - 2, 21], [x - 1, 21], [x - 2, 22]], 'branco', 4); T.pinta([...linha(22, 26, 22), ...linha(22, 26, 23)], 'prata', 1);
    T.bola(24, 28, 3.4, 2.8, 'pele', { luz: .14 }).pinta([...linha(17, 31, 33), ...linha(18, 30, 34)], 'preto', 0); for (const x of [18, 21, 27, 30]) T.caixa(x, 33, 2, 2, 'branco', .9); T.pinta([[12, 28], [13, 29], [12, 30], [35, 29], [34, 31], [36, 31], [16, 37], [29, 38]], 'preto', 2);
    T.traco(46, 47, 41, 39, 1.2, 'verm').traco(41, 39, 43, 34, 1.2, 'verm').bola(42, 41, 3, 2.6, 'pele'); for (const [x, y, a, b] of [[43, 32, 40, 28], [40, 28, 44, 27], [44, 27, 41, 22], [44, 32, 47, 28]]) T.traco(x, y, a, b, .7, 'amar', 2); T.pinta([[38, 31], [46, 24], [39, 25]], 'branco', 4);
  },
  // ---------- candidatos ----------
  // Tia Enxurrada: guarda-chuva virado, galocha na mao, capa amarela
  chao(T) {
    T.bola(24, 54, 21, 17, 'amar').traco(24, 40, 24, 47, .8, 'amar', -2).pinta([[27, 43], [27, 46]], 'preto', 1).bola(24, 40, 7, 4, 'amar', { luz: -.1 });
    T.bola(24, 16, 17, 14, 'prata').bola(9, 23, 5, 8, 'prata').bola(39, 23, 5, 8, 'prata').bola(24, 25, 12.5, 13.5, 'moreno', { luz: .06 });
    T.bola(24, 10, 14, 6, 'prata', { luz: .12 }).bola(13, 13, 4, 4, 'prata').bola(35, 13, 4, 4, 'prata').bola(33, 7, 4.4, 3.8, 'pele').bola(33, 7, 1.6, 1.4, 'amar').bola(38, 9, 3, 2, 'verde', { giro: .5 });
    for (const x of [18, 30]) T.bola(x, 24, 5, 4.6, 'azul', { luz: .1, corta: (a, b) => a * a + b * b < 11 }).bola(x, 24, 3.2, 3, 'branco', { luz: .25, semBorda: true }).bola(x, 24.6, 1.4, 1.5, 'preto'); T.pinta(linha(22, 26, 23), 'azul', 1);
    T.pinta([...linha(14, 20, 18), ...linha(28, 34, 18)], 'prata', 0).bola(24, 28.5, 3, 2.6, 'moreno', { luz: .16 }).traco(18, 33, 24, 35, 1, 'verm', 0).traco(24, 35, 31, 32, 1, 'verm', 0).pinta(linha(20, 29, 33), 'branco', 4).pinta([[13, 30], [35, 30], [14, 32], [34, 32]], 'moreno', 1);
    T.bola(12, 33, 1.6, 2.4, 'verde').bola(36, 33, 1.6, 2.4, 'verde');
  },
  // Doutor Betoneira: capacete, bigode de broxa, gravata de tijolo, queixo de concreto
  concreto(T) {
    T.bola(24, 55, 23, 18, 'azul', { luz: -.1 }).bola(24, 42, 7, 7, 'branco').caixa(21, 40, 6, 8, 'verm', .55).pinta([...linha(21, 26, 42), ...linha(21, 26, 45), [23, 41], [25, 43], [25, 44], [22, 46]], 'verm', 0).traco(14, 40, 20, 47, 2, 'azul', -1).traco(34, 40, 28, 47, 2, 'azul', -1);
    T.bola(8, 25, 3.6, 5, 'pele').bola(40, 25, 3.6, 5, 'pele').bola(24, 24, 15, 13, 'pele').bola(24, 34, 13.5, 8, 'prata', { luz: .06 }).pinta([[24, 38], [24, 39], [17, 36], [31, 37], [19, 39]], 'prata', 1);
    T.bola(24, 11, 18, 10.5, 'amar', { corta: (a, b) => b > 3 }).bola(24, 14, 22, 2.8, 'amar', { luz: -.08 }).traco(24, 1, 24, 12, 2, 'amar', 2).caixa(20, 6, 9, 5, 'branco', .8).pinta([[22, 8], [23, 8], [25, 8], [26, 8]], 'verm', 2);
    T.olho(17, 22, 3.6, 'preto', 1, 0).olho(31, 22, 3.6, 'preto', 1, 0).traco(12, 18, 21, 19, 1.4, 'barro', -2).traco(36, 17, 27, 19, 1.4, 'barro', -2).bola(24, 26.5, 4, 3.4, 'pele', { luz: .14 });
    T.bola(17, 31, 7, 2.8, 'barro', { giro: .2, luz: -.1 }).bola(31, 31, 7, 2.8, 'barro', { giro: -.2, luz: -.1 }).pinta(linha(20, 28, 34), 'preto', 0).pinta([[21, 34], [22, 34], [26, 34]], 'branco', 4).pinta([[24, 34]], 'amar', 3);
  },
};
export const FICHA = {
  saude: ['Jussara da Van', 'Agente de saúde', 'Eu sei o nome de cada um que dorme aqui. Quem manda a tropa não sabe nenhum.', ''],
  barata: ['Dona Cascuda', 'Síndica do esgoto', 'Moro aqui desde antes do asfalto. Quem sobe à noite sou eu, quem paga condomínio é você.', 'Sai do córrego que ainda está no cano. O aluguel em volta cai por 2 anos.'],
  rato: ['Tonico Ratazana', 'Corretor de entulho', 'Caçamba na porta? Vista privilegiada. Em dois anos eu derrubo qualquer aluguel.', 'Sai do entulho mais perto do alvo. O aluguel em volta cai por 2 anos.'],
  alien: ['Fiscal Zorb', 'Vistoria interplanetária', 'Prédio vazio com gente na rua. No meu planeta isso é crime. Vou recolher as provas.', 'Leva os 6 prédios vazios mais perto do alvo, sem deixar entulho.'],
  furacao: ['Ventania', 'Destelhadora autônoma', 'Árvore, galpão, outdoor de candidato. Eu não escolho lado.', 'Cruza a cidade na altura do alvo. Derruba árvores e galpões.'],
  faisca: ['Zé Faísca', 'Maquinista de pane', 'Eu avisei na escala, avisei no rádio e avisei no grupo. Agora desce todo mundo.', 'Para a linha mais perto do alvo: uma vez é pane, na outra é fogo, depois descarrila.'],
  terremoto: ['Seu Abalo', 'Demolição sem alvará', 'Trinco o cano, solto o rio e nem peço nota fiscal.', 'Racha o cano, abre trechos do córrego e derruba prédio vazio. Deixa muito entulho.'],
  granizo: ['Pedrita Gelada', 'Terceirizada do clima', 'Muda nova é a minha preferida. Capô de carro também.', 'Mata mudas em volta do alvo e entope bueiros.'],
};

// ---------- bichos de corpo inteiro, 48 x 36 ----------
const CORPO = {
  'Vira-lata'(T) { T.traco(8, 17, 3, 8, 1.6, 'amar').traco(13, 24, 12, 33, 1.9, 'barro').traco(18, 24, 19, 33, 1.9, 'amar').traco(29, 24, 28, 33, 1.9, 'barro').traco(33, 23, 34, 33, 1.9, 'amar').bola(21, 20, 14, 7, 'amar').bola(17, 17, 6, 3.6, 'barro', { semBorda: true }).bola(23, 24, 8, 2.6, 'branco', { semBorda: true }).bola(37, 12, 7.4, 6.4, 'amar').bola(43, 15, 4, 3, 'branco').bola(31, 9, 2.8, 5.4, 'barro', { giro: .5 }).bola(40, 6, 2.4, 3.6, 'barro', { giro: -.5 }).bola(46, 13, 1.6, 1.4, 'preto').olho(39, 11, 1.8, 'preto', 0, 0).traco(43, 18, 44, 21, 1.1, 'verm', 1).traco(31, 17, 36, 19, 1, 'verm'); },
  Sapo(T) { T.bola(9, 26, 8, 6, 'verde').bola(39, 26, 8, 6, 'verde').bola(24, 23, 15, 10.5, 'verde').bola(24, 28, 11, 6.5, 'amar', { luz: .1, semBorda: true }).bola(14, 11, 5.6, 5.6, 'verde').bola(34, 11, 5.6, 5.6, 'verde').olho(14, 10, 3.8, 'preto', 0, 0).olho(34, 10, 3.8, 'preto', 0, 0).traco(12, 21, 24, 24, .8, 'verde', -2).traco(24, 24, 36, 21, .8, 'verde', -2).pinta([[22, 18], [26, 18]], 'verde', 0); for (const [x, y] of [[18, 15], [29, 16], [8, 24], [40, 24], [23, 14]]) T.bola(x, y, 1.6, 1.2, 'verde', { luz: -.25 }); for (const x of [5, 9, 13, 35, 39, 43]) T.traco(x + 1, 31, x, 34, 1, 'verde', 1); },
  'Garça'(T) { T.traco(22, 26, 21, 35, .8, 'preto', 1).traco(27, 26, 28, 35, .8, 'preto', 1).pinta([...linha(18, 24, 35), ...linha(26, 32, 35)], 'preto', 1).bola(22, 21, 12, 6, 'branco', { giro: .25 }).bola(16, 21, 9, 3.4, 'prata', { giro: .35, luz: .2 }).traco(30, 18, 34, 11, 2, 'branco').traco(34, 11, 30, 6, 1.8, 'branco').bola(32, 4.5, 4, 3, 'branco').traco(35, 5, 46, 7, 1, 'amar', 1).poe(33, 4, [10, 10, 12]).traco(28, 4, 22, 7, .6, 'branco', 1); },
  'Sabiá'(T) { T.traco(1, 32, 47, 30, 1.6, 'barro').traco(24, 26, 23, 31, .8, 'barro', 1).traco(28, 26, 29, 31, .8, 'barro', 1).traco(13, 22, 3, 28, 2, 'barro').bola(25, 19, 12, 9, 'barro', { giro: .3 }).bola(29, 21, 9, 7.4, 'verm', { luz: .14, semBorda: true }).bola(19, 18, 9, 4.6, 'barro', { giro: .5, luz: -.12 }).bola(35, 9, 6.6, 6, 'barro').bola(38, 13, 3, 2.4, 'branco', { semBorda: true }).traco(41, 9, 46, 7, 1, 'amar', 1).traco(41, 10, 45, 12, .8, 'amar').olho(37, 8, 1.8, 'preto', 0, 0).pinta([[45, 2], [45, 3], [46, 1], [47, 2]], 'preto', 3).bola(3, 30, 3, 2, 'verde').bola(43, 33, 3.4, 2, 'verde'); },
  Maritaca(T) { T.traco(1, 31, 47, 32, 1.6, 'barro').traco(14, 24, 5, 34, 2, 'verde').traco(16, 25, 9, 35, 1.4, 'azul').bola(23, 20, 9.6, 11, 'verde', { giro: .4 }).bola(18, 21, 7, 9, 'verde', { giro: .5, luz: -.14 }).bola(16, 25, 3, 4, 'verm', { giro: .5, semBorda: true }).bola(32, 10, 7.6, 7, 'verde', { luz: .08 }).bola(36, 7, 3.6, 2.4, 'azul', { semBorda: true }).bola(39, 11, 3.4, 4.4, 'amar', { corta: (a, b) => a < -1 && b > 2 }).olho(34, 9, 2.4, 'preto', 0, 0).traco(24, 29, 24, 31, 1, 'prata').traco(28, 28, 29, 31, 1, 'prata'); },
  Capivara(T) { for (const x of [11, 17, 30, 35]) T.traco(x, 25, x, 33, 2, 'barro', -1); T.bola(20, 19, 17, 10, 'barro').bola(37, 13, 9, 7.4, 'barro', { luz: .06 }).bola(43, 15, 4.4, 5.4, 'barro', { luz: -.1 }).bola(32, 6, 2.4, 2.2, 'barro').bola(37, 5.6, 2, 2, 'barro').traco(36, 11, 39, 11, .8, 'preto').pinta([[45, 13], [46, 14]], 'preto', 0).traco(41, 19, 45, 19, .6, 'preto', 1).bola(15, 7.4, 2.6, 2.4, 'amar', { luz: .1 }).traco(17, 7, 19, 7, .6, 'verm', 2).pinta([[15, 6]], 'preto', 0); for (const [x, y] of [[9, 15], [14, 13], [21, 13], [26, 16], [12, 21], [22, 22]]) T.traco(x, y, x - 2, y + 1, .5, 'barro', -1); },
  Lontra(T) { T.bola(24, 32, 23, 4, 'azul', { luz: .08 }).traco(10, 26, 1, 29, 2.2, 'barro', -1).bola(20, 24, 13, 6, 'barro', { giro: -.2 }).bola(24, 26, 8, 3.4, 'barro', { luz: .22, semBorda: true }).bola(34, 14, 8, 7, 'barro').bola(38, 17, 4.6, 3.6, 'barro', { luz: .26 }).bola(28, 8, 2, 2, 'barro').bola(38, 7.4, 2, 2, 'barro').bola(41, 15, 1.8, 1.4, 'preto').pinta([[33, 12], [34, 12], [33, 13], [38, 12], [39, 12]], 'preto', 0).traco(38, 19, 47, 17, .5, 'branco').traco(38, 20, 46, 21, .5, 'branco').traco(28, 22, 33, 25, 1.8, 'barro').bola(37, 25, 5, 2.4, 'prata', { luz: .15 }).bola(43, 25, 2, 2.6, 'prata').poe(33, 24, [20, 20, 24]); for (const x of [4, 16, 30, 40]) T.traco(x, 32, x + 5, 32, .5, 'branco', 1); },
  'Jataí'(T) { T.bola(19, 10, 11, 5, 'azul', { giro: .5, luz: .32 }).bola(30, 8, 11, 4.6, 'azul', { giro: -.5, luz: .36 }).bola(13, 22, 10, 7, 'amar', { giro: -.3 }).traco(11, 17, 15, 28, 1.1, 'preto').traco(6, 19, 9, 28, 1.1, 'preto').traco(17, 16, 20, 26, 1.1, 'preto').bola(26, 18, 7, 6.6, 'amar', { luz: -.05 }).bola(37, 17, 7, 6.4, 'amar').bola(39, 15.5, 3, 3.6, 'verde', { luz: .05 }).pinta([[38, 14]], 'branco', 4).traco(38, 11, 41, 4, .6, 'preto', 1).traco(41, 11, 46, 6, .6, 'preto', 1).traco(23, 23, 19, 32, .7, 'preto', 1).traco(27, 24, 27, 33, .7, 'preto', 1).traco(31, 22, 35, 31, .7, 'preto', 1).bola(19, 32, 2.6, 2.2, 'verm', { luz: .25 }); },
  'Vaga-lume'(T) { T.bola(9, 23, 9, 8, 'verde', { luz: .4, semBorda: true }).bola(9, 23, 6, 5, 'amar', { luz: .45, semBorda: true }).bola(18, 11, 10, 4, 'azul', { giro: .45, luz: .2 }).bola(22, 19, 12, 6.6, 'preto', { luz: .12 }).traco(12, 17, 32, 16, .6, 'barro', 1).bola(33, 19, 5.4, 5.6, 'verm').bola(39, 19, 4.4, 4.2, 'preto', { luz: .1 }).olho(40, 18, 1.8, 'preto', 0, 0).traco(41, 15, 46, 9, .6, 'preto', 2).traco(39, 15, 41, 7, .6, 'preto', 2).traco(20, 25, 17, 32, .7, 'preto', 2).traco(26, 25, 26, 33, .7, 'preto', 2).traco(32, 24, 36, 32, .7, 'preto', 2); for (const [x, y] of [[4, 6], [44, 29], [31, 4]]) T.pinta([[x, y], [x + 1, y], [x, y + 1], [x + 1, y + 1]], 'amar', 4); },
};
// o trem visto de lado, 96 x 40, para a janela Trens: 'trem-ok', 'metro-fogo'...
function deLado(T, linha, estado) {
  const cor = linha === 'trem' ? 'verm' : 'azul', torto = estado === 'descarrila';
  T.caixa(0, 33, 96, 3, 'prata', .5); for (let x = 1; x < 96; x += 6) T.caixa(x, 36, 3, 3, 'barro', .4);
  const vagao = (x, y, frente, giro = 0) => { const V = tela(44, 24); V.caixa(1, 2, 42, 17, 'prata', .72).caixa(1, 12, 42, 4, cor, .6).caixa(2, 0, 40, 3, 'prata', .3); for (const a of frente ? [5, 13, 21] : [4, 12, 28, 36]) V.caixa(a, 5, 6, 5, 'azul', estado === 'fogo' ? .1 : .75); for (const a of frente ? [28] : [20]) V.caixa(a, 4, 6, 14, 'prata', .35); if (frente) V.caixa(36, 4, 7, 7, 'preto', .5).caixa(40, 13, 3, 2, 'amar', .9); for (const a of [7, 13, 30, 36]) V.bola(a, 20, 2.6, 2.6, 'preto'); V.contorno();
    const c = Math.cos(giro), s = Math.sin(giro); for (let j = -4; j < 34; j++) for (let i = -4; i < 52; i++) { const u = Math.round((i - 22) * c + (j - 12) * s + 22), w = Math.round((j - 12) * c - (i - 22) * s + 12); if (u >= 0 && w >= 0 && u < 44 && w < 24 && V.px[w * 44 + u]) T.poe(x + i, y + j, V.px[w * 44 + u]); } };
  vagao(3, torto ? 8 : 11, false, torto ? -.16 : 0); vagao(torto ? 49 : 48, torto ? 12 : 11, true, torto ? .3 : 0);
  if (estado === 'pane') { T.pinta([[90, 6], [91, 6], [90, 7], [91, 7]], 'amar', 4); for (const [x, q] of [[8, 'verm'], [20, 'amar'], [33, 'azul'], [60, 'verde'], [74, 'roxo'], [84, 'branco']]) T.bola(x, 26, 2, 2, 'moreno').caixa(x - 2, 28, 4, 5, q, .6).traco(x - 1, 33, x - 2, 36, .5, 'preto').traco(x + 1, 33, x + 2, 36, .5, 'preto'); }
  if (estado === 'fogo') { for (const [x, y, g] of [[30, 6, 6], [40, 3, 6], [52, 4, 5], [62, 3, 4]]) T.bola(x, y, g * 1.3, g, 'preto', { luz: .1, semBorda: true }); for (const [x, h, g] of [[22, 9, 4], [30, 14, 6], [39, 11, 5], [47, 15, 5], [56, 9, 4]]) { T.bola(x, 14, g, h * .8, 'verm', { luz: .35, semBorda: true }).bola(x, 17, g * .7, h * .5, 'amar', { luz: .3, semBorda: true }); } }
  if (torto) for (const [x, y] of [[44, 31], [48, 34], [52, 30], [40, 35], [90, 34], [2, 34]]) T.bola(x, y, 2, 1.6, 'barro');
}
export const NOMES = Object.keys(CORPO);
const prontos = {};
export function figura(nome) { if (prontos[nome]) return prontos[nome]; const tr = nome.split('-'), eTrem = tr[0] === 'trem' || tr[0] === 'metro', T = eTrem ? tela(96, 40) : QUEM[nome] ? tela(48, 48) : tela(48, 36); if (eTrem) deLado(T, ...tr); else (QUEM[nome] || CORPO[nome])(T); return prontos[nome] = T.contorno(); }
// num canvas; fundo: 'visor' (tela verde quadriculada, como um radio de obra), 'ceu', 'chao', 'concreto' ou nada
export function mostra(cv, nome, fundo) {
  const f = figura(nome), { w, h, px } = f; cv.width = w; cv.height = h; const g = cv.getContext('2d'), d = g.createImageData(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const k = y * w + x, b = B4[(y & 3) * 4 + (x & 3)]; let q = px[k];
    if (!q) q = fundo === 'visor' ? (x % 8 === 7 || y % 8 === 7 ? [14, 62, 58] : (y / h + b * .3) > .5 ? [6, 26, 28] : [8, 36, 37]) : fundo === 'chao' ? ((y / h + b * .2) > .55 ? [31, 90, 55] : [63, 138, 74]) : fundo === 'concreto' ? ((y / h + b * .2) > .55 ? [164, 102, 15] : [220, 154, 30]) : fundo === 'ceu' ? ((y / h + b * .25) > .72 ? [31, 90, 55] : (y / h + b * .25) > .4 ? [105, 180, 214] : [43, 127, 176]) : null;
    if (q) { d.data[k * 4] = q[0]; d.data[k * 4 + 1] = q[1]; d.data[k * 4 + 2] = q[2]; d.data[k * 4 + 3] = 255; }
  }
  g.putImageData(d, 0, 0);
}
// a mesma figura, menor, para andar no mapa: cada pedra fica com a cor mais comum do seu pedaco, sem misturar
export function reduz(nome, w) {
  const f = figura(nome), e = f.w / w, h = Math.round(f.h / e), r = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = {}; let n = 0, t = 0, m = null; for (let j = Math.floor(y * e); j < (y + 1) * e && j < f.h; j++) for (let i = Math.floor(x * e); i < (x + 1) * e && i < f.w; i++) { t++; const q = f.px[j * f.w + i]; if (!q) continue; n++; const k = q.join(), z = c[k] ||= [0, q]; z[0] += q[0] + q[1] + q[2] < 60 ? .6 : 1; if (!m || z[0] > m[0]) m = z; } if (n >= t * .5) r.push([x - (w >> 1), y - h + 1, m[1]]); }
  return r;
}
