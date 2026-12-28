// Direcao A: maquete isometrica em pixel art, com corte do subsolo.
import * as P from './planta.js';
const { N, hash, noise } = P;
export const W = 308, H = 292;
const OX = 154, OY = 118, FUNDO = -26;
const hex = h => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const PAL = ('#15161b #24262d #363941 #4b4f57 #646870 #80848a #9da0a2 #bcbdbb #dad9d3 #f3f1e8 ' + // concreto
  '#3a2417 #5c3a22 #7d5230 #9c6d42 #bd9060 #d9b98a ' +                    // terra e enchente
  '#5e1a1c #a32a26 #e0442f #f58a5c #f7c948 #fdeb9b ' +                    // lanterna, telha, ipe
  '#15331f #22552f #37803b #63a845 #9fce5c #d4e88a ' +                    // verde
  '#123a52 #1d6283 #3597b0 #7ccdd0 #c5eee6 ' +                            // agua
  '#7c3a5c #cf6f9b #f3b4c9 #8f7c6c #56688a #8ba0bd').split(' ').map(hex);
const cache = new Map();
function perto(r, g, b) {
  const k = (r >> 2) << 12 | (g >> 2) << 6 | (b >> 2);
  let v = cache.get(k);
  if (v === undefined) {
    let m = 1e9;
    PAL.forEach((p, i) => { const R = (r + p[0]) / 2, a = r - p[0], c = g - p[1], e = b - p[2]; const d = (2 + R / 256) * a * a + 4 * c * c + (3 - R / 256) * e * e; if (d < m) { m = d; v = i; } });
    cache.set(k, v);
  }
  return PAL[v];
}
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16 - .5);
const C = {}; for (const [k, v] of Object.entries({
  preto: '#24262d', asfalto: '#4b4f57', asfalto2: '#43474f', calc: '#9da0a2', calc2: '#8d9093', lote: '#80848a', branco: '#f3f1e8', claro: '#dad9d3', cinza: '#9da0a2', cinza2: '#80848a',
  escuro: '#363941', janela: '#24262d', luz: '#fdeb9b', luz2: '#f7c948', verm: '#e0442f', verm2: '#a32a26', telha: '#b5523a', telha2: '#a32a26', terra: '#7d5230', terra2: '#5c3a22',
  verde: '#37803b', verde2: '#63a845', verde3: '#9fce5c', verdeE: '#22552f', agua: '#3597b0', agua2: '#7ccdd0', aguaE: '#1d6283', lama: '#7d5230', lama2: '#9c6d42', lamaE: '#5c3a22',
  rosa: '#cf6f9b', azul: '#56688a', azulC: '#8ba0bd', madeira: '#bd9060', ocre: '#d9b98a', laranja: '#f58a5c' })) C[k] = hex(v);

export function desenhar(ano) {
  const n = W * H, cor = new Float32Array(n * 3), prof = new Float32Array(n).fill(-1e9), wx = new Float32Array(n), wy = new Float32Array(n), wz = new Float32Array(n), nor = new Uint8Array(n), mat = new Uint8Array(n);
  // nor: 1 topo, 2 face sul (esquerda), 3 face leste (direita), 4 ja iluminado. mat: 1 agua, 2 luz
  function por(px, py, x, y, z, c, f, m = 0) {
    if (px < 0 || py < 0 || px >= W || py >= H || !c) return;
    const i = py * W + px, d = x + y + z / 4;
    if (d < prof[i]) return;
    prof[i] = d; cor[i * 3] = c[0]; cor[i * 3 + 1] = c[1]; cor[i * 3 + 2] = c[2]; wx[i] = x; wy[i] = y; wz[i] = z; nor[i] = f; mat[i] = m;
  }
  function topo(x0, y0, x1, y1, z, tex, m = 0) {
    for (let px = Math.floor(OX + (x0 - y1) * 8); px <= OX + (x1 - y0) * 8; px++) for (let py = Math.floor(OY + (x0 + y0) * 4 - z); py <= OY + (x1 + y1) * 4 - z; py++) {
      const a = (px + .5 - OX) / 8, b = (py + .5 - OY + z) / 4, x = (a + b) / 2, y = (b - a) / 2;
      if (x < x0 || x >= x1 || y < y0 || y >= y1) continue;
      const c = tex(x, y); if (c) por(px, py, x, y, z, c, 1, m);
    }
  }
  function sul(x0, x1, y, z0, h, tex, m = 0) {
    const a = Math.round(OX + (x0 - y) * 8), b = Math.round(OX + (x1 - y) * 8);
    for (let px = a; px < b; px++) { const x = (px + .5 - OX) / 8 + y, base = Math.floor((x + y) * 4 + OY - z0); for (let v = 0; v < h; v++) { const c = tex(px - a, v, x, b - a); if (c) por(px, base - v - 1, x, y, z0 + v, c, 2, c.luz ? 2 : m); } }
  }
  function leste(y0, y1, x, z0, h, tex, m = 0) {
    const a = Math.round(OX + (x - y1) * 8), b = Math.round(OX + (x - y0) * 8);
    for (let px = a; px < b; px++) { const y = x - (px + .5 - OX) / 8, base = Math.floor((x + y) * 4 + OY - z0); for (let v = 0; v < h; v++) { const c = tex(px - a, v, y, b - a); if (c) por(px, base - v - 1, x, y, z0 + v, c, 3, c.luz ? 2 : m); } }
  }
  const liso = c => () => c;
  function caixa(x0, y0, x1, y1, z0, h, t, s, l = s) { topo(x0, y0, x1, y1, z0 + h, t); sul(x0, x1, y1, z0, h, s); leste(y0, y1, x1, z0, h, l); }
  const L = c => { const r = c.slice(); r.luz = true; return r; };
  const LUZ = L(C.luz), LUZ2 = L(C.luz2), LVER = L(C.verm);

  // ------- chao em camadas -------
  const chaoCor = (x, y) => {
    const t = P.chao(x, y, ano), g = hash(x * 8, y * 8, 1);
    switch (t) {
      case 'avenida': if (Math.abs(y - 10) < .06) return C.luz2; if ((Math.abs(y - 9) < .07 || Math.abs(y - 11) < .07) && (x % 1.2) < .6) return C.claro; return g < .1 ? C.asfalto2 : C.asfalto;
      case 'rua': if (x > 9 && x < 11 && Math.abs(x - 10) < .06 && (y % 1.2) < .6 && y < 17) return C.claro; return g < .1 ? C.asfalto2 : C.asfalto;
      case 'faixa': return (x * 3 % 1) < .5 ? C.branco : C.asfalto;
      case 'calcada': return ((Math.floor(x * 2) + Math.floor(y * 2)) & 1) ? C.calc : C.calc2;
      case 'patio': { const r = (y - 13.1) % 1.4; return r > .05 && ((x - 11.45) % 1) < .09 && r < 1.15 ? C.claro : g < .16 ? C.asfalto2 : C.asfalto; }
      case 'lote': return g < .12 ? C.cinza : C.lote;
      case 'onibus': return Math.abs(y - 7.22) < .05 || Math.abs(y - 8.18) < .05 ? C.branco : g < .1 ? C.telha2 : C.telha;
      case 'ciclovia': return Math.abs(y - 12.65) < .04 && (x % 1) < .5 ? C.branco : C.telha;
      case 'calcadao': { const i = Math.floor(x * 3), j = Math.floor(y * 3); return ((i + 2 * (j >> 1)) % 4 < 2) !== ((j % 4) < 2) ? C.claro : C.cinza; }
      case 'praca': return ((Math.floor(x * 2) + Math.floor(y * 2)) & 1) ? C.claro : C.ocre;
      case 'rio': return C.aguaE;
      case 'margem': return g < .35 ? C.verdeE : g < .5 ? C.terra : C.verde;
      case 'jardim': return g < .3 ? C.verdeE : g < .42 ? C.agua : g < .5 ? C.rosa : g < .56 ? C.luz2 : C.verde;
      case 'gramado': { const m = noise(x * 1.3, y * 1.3, 4); return g < .05 ? C.luz : g < .3 ? C.verde : m > .55 ? C.verde3 : C.verde2; }
    }
  };
  for (let z = -6; z <= 3; z++) topo(0, 0, N, N, z, (x, y) => { const h = P.altura(x, y, ano); if (h < z) return null; if (h > z && (x > N - .3 || y > N - .3)) return null; return h === z ? chaoCor(x, y) : (ano ? C.verdeE : C.cinza2); });
  if (ano) topo(0, 0, N, N, P.NIVEL_RIO, (x, y) => P.altura(x, y, ano) < P.NIVEL_RIO ? C.agua : null, 1);
  else topo(0, 0, N, N, P.NIVEL_CHEIA, (x, y) => P.alagado(x, y) ? C.lama2 : null, 1);

  // ------- corte do subsolo -------
  const solo = (u, z, q) => {
    const k = z - noise(u * .06, 1, q) * 5;
    const g = hash(u, z, q);
    if (k > -6) return g < .15 ? C.terra2 : C.terra;
    if (g > .965) return C.cinza2;
    return k > -17 ? (g < .2 ? C.preto : C.terra2) : (g < .2 ? C.terra2 : C.escuro);
  };
  function cobertura(x, y, z, h) { if (z >= h - 2) { const t = P.chao(x, y, ano); return ['gramado', 'margem', 'jardim', 'rio'].includes(t) ? C.verdeE : z === h - 1 ? C.cinza2 : C.preto; } }
  sul(0, N, N - .001, FUNDO, 30, (u, v, x) => { const z = FUNDO + v, h = P.altura(x, N - .01, ano); return z < h ? cobertura(x, N - .01, z, h) || solo(u, z, 1) : null; });
  leste(0, N, N - .001, FUNDO, 36, (u, v, y) => {
    const z = FUNDO + v, h = P.altura(N - .01, y, ano);
    if (z >= h) return null;
    if (!ano) { // o rio no cano
      const d = Math.hypot((y - 10) * 8, (z + 13) * .92);
      if (d < 9.5) return d > 7.4 ? (d > 8.8 ? C.escuro : C.claro) : z < -9 ? (hash(u, z) < .3 ? C.lama2 : C.lama) : C.preto;
      if (z > -3 && Math.abs(y - 13.4) < .15) return C.escuro;
    }
    return cobertura(N - .01, y, z, h) || solo(u, z, 2);
  });
  if (!ano) leste(0, N, N - .001, 0, 6, (u, v, y) => P.alagado(N - .02, y) && v >= P.altura(N - .01, y, 0) ? (v > 4 ? C.ocre : hash(u, v) < .4 ? C.lama2 : C.lama) : null);
  else leste(0, N, N - .001, -6, 3, (u, v, y) => -6 + v >= P.altura(N - .01, y, 1) ? (v > 1 ? C.agua2 : C.agua) : null);

  // ------- predios -------
  const MARCA = 6; // marca da agua na parede
  const sujo = (c, z) => !ano && z < MARCA ? C.lama : c;
  const janelas = (parede, { px = 6, pz = 8, lar = 3, alt = 4, acesas = .4, s = 1, base = 0 } = {}) => (u, v, _, larg) => {
    if (v < base) return null;
    const i = Math.floor((u - 1) / px), j = Math.floor(v / pz), a = (u - 1) - i * px, b = v % pz;
    if (u > 0 && u < larg - 2 && a >= 1 && a < 1 + lar && b >= 2 && b < 2 + alt) return hash(i, j, s) < acesas ? (hash(i, j, s + 1) < .5 ? LUZ : LUZ2) : b === 1 + alt ? C.escuro : C.janela;
    return parede;
  };
  const beira = (x0, y0, x1, y1, a, b) => (x, y) => x - x0 < .16 || y - y0 < .16 || x1 - x < .16 || y1 - y < .16 ? a : b;
  const caixaDagua = (x, y, z) => { caixa(x, y, x + .7, y + .7, z, 6, liso(C.claro), liso(C.cinza)); };
  const PIXO = ['1010111010010', '1110010101110', '1010110110010', '1011010100111'];
  for (const b of P.volumes(ano)) {
    const { x0, y0, x1, y1, z0, h } = b, t = z0 + h;
    if (b.id === 'torre') {
      const p = ano ? C.claro : C.cinza2, viga = ano ? C.branco : C.cinza;
      const f = s => (u, v, _, lg) => {
        const j = Math.floor(v / 8), k = v % 8;
        if (v < 7) return ano ? (u % 6 < 4 && v < 5 ? LUZ : C.telha) : (hash(u >> 2, 3, s) < .5 ? C.escuro : C.cinza2);
        if (k < 2) return viga;
        const i = Math.floor((u - 1) / 5), a = (u - 1) % 5;
        if (u === 0 || u >= lg - 1 || a === 4) return p;
        if (ano) {
          if (k === 2 && hash(i, j, s + 5) < .3) return hash(i, j, 8) < .5 ? C.verde2 : C.rosa;   // vaso, roupa
          return hash(i, j, s) < .55 ? (hash(i, j, 3) < .6 ? LUZ : LUZ2) : C.azul;
        }
        if (j === 9 || j === 6) { const l = PIXO[(j + s) % 4]; if (l[(u + k) % 13] === '1' && k < 7) return C.preto; return C.cinza2; }
        return hash(i, j, s) < .14 ? C.cinza : hash(u, v, s) < .08 ? C.escuro : C.janela;
      };
      caixa(x0, y0, x1, y1, z0, h, beira(x0, y0, x1, y1, viga, ano ? C.verde2 : C.lote), f(1), f(2));
      caixa(x0 + 1, y0 + 1, x0 + 2.2, y0 + 2.2, t, 8, liso(viga), liso(p));
      if (ano) for (let i = 0; i < 4; i++) caixa(x0 + 2.45, y0 + .4 + i * .8, x0 + 2.8, y0 + .9 + i * .8, t, 2, liso(i % 2 ? C.verde : C.verde3), liso(C.terra));
      else caixaDagua(x0 + .3, y0 + 2.7, t);
    } else if (b.id === 'predio') {
      const p = ano ? C.ocre : hex('#9a8b78'), j = janelas(p, { acesas: ano ? .55 : .3, s: 11 });
      const f = (u, v, w, lg) => v % 8 === 0 ? (ano ? C.branco : C.cinza2) : !ano && v > 18 && v < 34 && hash(u, v >> 2, 6) < .28 ? C.cinza2 : !ano && v < 3 ? C.lama : j(u, v, w, lg);
      caixa(x0, y0, x1, y1, z0, h, beira(x0, y0, x1, y1, C.claro, ano ? C.cinza : C.lote), f);
      // ar-condicionado
      for (let i = 0; i < 9; i++) { const u = x0 + .55 + (i * 1.5) % 3.4, z = z0 + 10 + Math.floor(hash(i, 5) * 5) * 8; caixa(u, y1, u + .3, y1 + .15, z, 2, liso(C.claro), liso(C.cinza)); }
      caixaDagua(x0 + .5, y0 + .5, t); caixaDagua(x0 + 1.4, y0 + .5, t);
      if (ano) for (let i = 0; i < 3; i++) caixa(x0 + 2.4, y0 + .5 + i, x0 + 3.7, y0 + 1.1 + i, t + 1, 1, liso(C.azul), liso(C.azulC));
    } else if (b.id === 'residencial') {
      const p = ano ? C.branco : C.claro;
      const f = s => (u, v, _, lg) => { const j = Math.floor(v / 8), k = v % 8, i = Math.floor(u / 9), a = u % 9; if (v < 7) return a < 5 && v < 5 ? C.janela : p; if (a > 1 && a < 7) { if (k < 3) return ano && hash(i, j, 40) < .45 && k === 2 ? C.verde2 : C.cinza2; if (k < 7) return hash(i, j, s) < .5 ? LUZ : C.janela; } return p; };
      caixa(x0, y0, x1, y1, z0, h, beira(x0, y0, x1, y1, p, C.lote), f(21), f(22));
      caixa(x0 + .5, y0 + .6, x0 + 1.6, y0 + 1.8, t, 7, liso(C.claro), liso(C.cinza));
      caixa(x0 + 1.9, y0 + 2.4, x0 + 2, y0 + 2.5, t, 14, liso(C.verm), liso(C.escuro));
    } else if (b.id === 'garagem') {
      const f = (u, v) => v % 6 < 2 ? C.cinza : (u % 7 === 0 ? C.cinza : v % 6 === 2 && u % 7 < 4 && hash(u / 7, v / 6) < .7 ? C.verm2 : C.preto);
      caixa(x0, y0, x1, y1, z0, h, liso(C.cinza), f);
    } else if (b.id === 'vidro') {
      const f = s => (u, v) => v % 5 === 0 ? C.escuro : u % 4 === 0 ? C.azul : (u + v * 1.4 + s * 9) % 34 < 7 ? C.azulC : hash(u >> 2, Math.floor(v / 5), s) < .1 ? LUZ : C.azul;
      caixa(x0, y0, x1, y1, z0, h, beira(x0, y0, x1, y1, C.escuro, C.cinza2), f(1), f(2));
      caixa(x0 + .7, y0 + 1, x0 + 1.9, y0 + 2.4, t, 5, liso(C.cinza), liso(C.cinza2));
    } else if (b.id === 'casa') {
      const p = [C.ocre, C.azulC, hex('#e3a89a')][b.cor];
      const f = (u, v) => v < 1 && !ano ? C.lama : (u > 2 && u < 6 && v < 7) ? (b.cor === 1 ? C.telha2 : C.terra2) : (u > 8 && u < 14 && v > 2 && v < 7) ? (u === 11 ? C.branco : LUZ) : v > 9 && v < 13 && ((u > 2 && u < 6) || (u > 9 && u < 13)) ? (hash(u >> 2, b.cor) < .5 ? LUZ : C.janela) : v === 8 ? C.branco : p;
      sul(x0, x1, y1, z0, h, f); leste(y0, y1, x1, z0, h, (u, v) => u > 8 && u < 12 && v > 8 && v < 12 ? C.janela : p);
      const m = (y0 + y1) / 2, k = (y1 - y0) / 2 + .15; // telhado de duas aguas
      for (let i = 0; i < 9; i++) { const r = k * (1 - i / 9); topo(x0 - .08, m - r, x1 + .08, m + r, t + i, (x, y) => i === 8 ? C.laranja : (Math.floor(x * 8) % 3 === 0) === !!ano ? C.telha2 : ano ? C.telha : hex('#5e1a1c')); }
      if (ano && b.cor === 1) for (let i = 2; i < 6; i++) topo(x0 + .5, m, x1 - .4, m + k * (1 - i / 9), t + i + .1, x => x * 4 % 1 < .2 ? C.azulC : C.azul);
    } else if (b.id === 'bar') {
      caixa(x0, y0, x1, y1, z0, h, beira(x0, y0, x1, y1, C.branco, C.lote), (u, v) => v < 6 && u > 1 && u < 11 ? LUZ : v > 8 && v < 12 && u > 0 && u < 12 ? (v === 10 && u % 3 ? C.luz : C.verm2) : C.branco, liso(C.claro));
      topo(x0, y1, x1, y1 + .5, z0 + 8, x => x * 4 % 1 < .5 ? C.verm : C.branco);
      caixaDagua(x0 + .3, y0 + .4, t);
      if (ano) for (const x of [7.3, 8.1]) { caixa(x, 17.1, x + .35, 17.45, 5, 1, liso(C.luz2), liso(C.luz2)); }
    } else if (b.id === 'viaduto') {
      caixa(x0, y0, x1, y1, z0, h, (x, y) => Math.abs(y - 10) < .14 ? C.cinza : y < 9.09 || y > 10.92 ? C.claro : C.asfalto, (u, v) => v === 0 ? C.escuro : hash(u >> 1, 0, 3) < .22 && v < 3 ? C.cinza2 : v === 3 ? C.claro : C.cinza);
      sul(x0, x1, y1, z0 + h, 2, u => u % 2 ? C.claro : C.cinza);
    } else if (b.id === 'pilar') {
      const f = (u, v) => ano ? (hash(u, v, 5) < .6 ? C.verde : C.verdeE) : v < 4 ? C.lama : hash(u, v >> 1, 9) < .2 ? C.escuro : C.cinza2;
      caixa(x0, y0, x1, y1, z0, h, liso(C.cinza), f);
    } else if (b.id === 'guarita') { caixa(x0, y0, x1, y1, z0, h, liso(C.verm), (u, v) => v > 4 && v < 9 ? LUZ : C.branco); caixa(11.5, 16.95, 11.6, 17.05, 3, 24, liso(C.verm), liso(C.escuro)); caixa(11.2, 16.95, 12.4, 17.1, 24, 11, liso(C.branco), (u, v) => v === 0 || v === 10 ? C.verm2 : (['111', '101', '111', '100', '100'][8 - v] || '')[u - 3] === '1' ? C.branco : C.verm); }
    else if (b.id === 'novo') {
      const f = s => (u, v, _, lg) => { const j = Math.floor(v / 9), k = v % 9, i = Math.floor(u / 6), a = u % 6; if (k < 2) return C.branco; if (a > 0 && a < 5 && k < 7) return k === 2 && hash(i, j, 3) < .5 ? C.verde2 : hash(i, j, s) < .55 ? LUZ : C.janela; return [C.laranja, C.ocre, C.telha, C.laranja][(j + s) % 4]; };
      caixa(x0, y0, x1, y1, z0, h, beira(x0, y0, x1, y1, C.branco, C.verde2), f(1), f(2));
    } else if (b.id === 'mirante') {
      caixa(x0, y0, x1, y1, z0, h, (x, y) => y > 11.95 ? C.ocre : hash(x * 8, y * 8) < .3 ? C.verde : C.verde2, (u, v) => hash(u, 2) > v / 5 ? C.cinza : hash(u, v) < .7 ? C.verde : C.verde3);
      for (let i = 0; i < 9; i++) caixa(14.6 + i * .19, 11.6, 14.8 + i * .19, 12.1, 28 - i * 3, 2, liso(C.claro), liso(C.cinza2));
    } else if (b.id === 'ponte') {
      caixa(x0, y0, x1, y1, z0, h, (x, y) => y * 4 % 1 < .25 ? C.terra : C.madeira, liso(C.terra));
      for (const x of [x0, x1 - .06]) leste(y0, y1, x + .06, z0 + h, 4, (u, v) => v === 3 || u % 4 === 0 ? C.branco : null);
    } else if (b.id === 'ponto') { caixa(x0, y0, x1, y1, z0, h, liso(C.verde2), liso(C.branco)); for (const x of [x0 + .1, x1 - .2]) caixa(x, y0 + .2, x + .1, y0 + .3, 3, 11, liso(C.escuro), liso(C.escuro)); }
    else if (b.id === 'barraca') { const k = [C.verm, C.azul, C.luz2, C.verde, C.laranja][b.cor]; caixa(x0, y0, x1, y1, z0, h, x => (x - x0) * 5 % 1 < .5 ? k : C.branco, u => u % 2 ? k : C.branco); caixa(x0, y1 - .06, x0 + .06, y1, 3, 7, liso(C.escuro), liso(C.escuro)); caixa(x1 - .06, y1 - .06, x1, y1, 3, 7, liso(C.escuro), liso(C.escuro)); }
    else if (b.id === 'banca') caixa(x0, y0, x1, y1, z0, h, x => [C.luz2, C.verm, C.verde3, C.laranja, C.rosa][Math.floor((x + b.cor) * 5) % 5], liso(C.madeira));
  }
  // ------- carros e onibus -------
  const CC = [C.branco, C.cinza, C.preto, C.verm2, C.claro];
  const verdeCarro = CC;
  for (const [x, y, z, h, k] of P.carros(ano)) {
    const q = verdeCarro[k], lx = h ? 1.12 : .56, ly = h ? .56 : 1.12;
    caixa(x, y, x + lx, y + ly, z, 4, liso(q), u => !h && (u === 0 || u === 3) ? LVER : q, u => h && (u === 0 || u === 3) ? LVER : q);
    const g = u => u % 4 === 0 ? q : C.janela;
    if (h) caixa(x + .25, y + .07, x + .85, y + .5, z + 4, 3, liso(q), g); else caixa(x + .07, y + .25, x + .5, y + .85, z + 4, 3, liso(q), g);
  }
  for (const [x, y, z] of P.onibus(ano)) {
    const q = ano ? C.luz2 : C.cinza, comp = ano ? 3.4 : 2.7;
    caixa(x, y, x + comp, y + .8, z, 12, (a, b) => Math.abs(b - y - .4) < .15 && a * 1.1 % 1 < .4 ? C.claro : ano ? C.luz2 : C.branco, (u, v) => v < 1 ? C.preto : v > 5 && v < 10 ? (u % 5 === 0 ? q : ano ? LUZ : C.janela) : v < 5 || ano ? q : C.branco, (u, v) => v > 4 && v < 10 && u > 0 && u < 6 ? C.janela : v < 3 && (u === 0 || u === 6) ? LVER : q);
  }
  // ------- arvores -------
  const FOLHA = { verde: ['verdeE', 'verde', 'verde2', 'verde3'], escura: ['verdeE', 'verdeE', 'verde', 'verde2'], amarela: ['terra', 'luz2', 'luz2', 'luz'], rosa: [hex('#7c3a5c'), 'rosa', 'rosa', hex('#f3b4c9')] };
  function bola(cx, cy, cz, r, pal, s) {
    const R = r * 11.3, sx = OX + (cx - cy) * 8, sy = OY + (cx + cy) * 4 - cz;
    for (let py = Math.floor(sy - R); py <= sy + R; py++) for (let px = Math.floor(sx - R); px <= sx + R; px++) {
      const dx = px + .5 - sx, dy = py + .5 - sy, d2 = dx * dx + dy * dy, rr = R * (.86 + .2 * hash(px, py, s));
      if (d2 > rr * rr) continue;
      const t = Math.sqrt(Math.max(0, R * R - d2)), l = (-.55 * dx - .68 * dy + .48 * t) / R + (hash(px >> 1, py, s + 1) - .5) * .5;
      const k = pal[l < -.1 ? 0 : l < .36 ? 1 : l < .74 ? 2 : 3];
      por(px, py, cx + dx / 16 + t * .055, cy - dx / 16 + t * .055, cz + .44 * t - dy, typeof k === 'string' ? C[k] : k, 4);
    }
  }
  P.arvores(ano).forEach(([x, y, z, r, e], i) => {
    if (e === 'seca') { caixa(x, y, x + .1, y + .1, z, 13, liso(C.terra2), liso(C.terra2)); for (const [a, b] of [[-2, 14], [3, 15], [-3, 16], [2, 11], [4, 16]]) { const px = Math.round(OX + (x - y) * 8) + a, py = Math.round(OY + (x + y) * 4 - z) - b; por(px, py, x, y, z + b, C.terra2, 4); por(px + (a > 0 ? -1 : 1), py + 1, x, y, z + b, C.terra2, 4); } return; }
    const tr = 4 + r * 5; caixa(x - .09, y - .09, x + .09, y + .09, z, tr, liso(C.terra2), liso(C.terra2));
    const cz = z + tr + r * 7;
    bola(x, y, cz, r * .78, FOLHA[e], i);
    for (let k = 0; k < 5; k++) { const a = k * 1.257 + hash(i, k) * 1.2; bola(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, cz + (hash(k, i) - .35) * r * 9, r * (.42 + hash(i, k, 3) * .2), FOLHA[e], i * 7 + k); }
  });
  // ------- gente e bicho -------
  const ROUPA = [C.verm, C.luz2, C.branco, C.azulC, C.laranja], PELE = [hex('#5c3a22'), hex('#9c6d42'), hex('#d9b98a')];
  P.gente(ano).forEach(([x, y, z, k, g], i) => {
    const px = Math.round(OX + (x - y) * 8), py = Math.round(OY + (x + y) * 4 - z), p = (a, b, c) => por(px + a, py - b, x + .1, y + .1, z + b, c, 4);
    p(0, 1, C.preto); p(1, 1, C.preto); p(0, 2, C.azul); p(1, 2, C.azul); for (let b = 3; b < 6; b++) { p(0, b, ROUPA[k]); p(1, b, ROUPA[k]); } p(0, 6, PELE[i % 3]); p(1, 6, PELE[i % 3]); p(0, 7, C.preto); p(1, 7, C.preto);
    if (g) { const q = ano ? C.luz2 : C.preto; for (let a = -2; a < 4; a++) p(a, 9, q); for (let a = -1; a < 3; a++) p(a, 10, q); }
  });
  if (ano) for (const [x, y] of P.capivaras) { const px = Math.round(OX + (x - y) * 8), z = P.altura(x, y, 1), py = Math.round(OY + (x + y) * 4 - z), p = (a, b, c) => por(px + a, py - b, x + .1, y + .1, z + b, c, 4); for (let a = 0; a < 6; a++) for (let b = 1; b < 4; b++) p(a, b, b === 1 && a % 4 ? null : C.terra); for (let b = 2; b < 6; b++) { p(6, b, C.lama2); p(7, b, b < 5 ? C.terra : null); } p(6, 5, C.preto); }

  // ------- luz -------
  const vs = P.volumes(ano), as = P.arvores(ano), base = new Uint8ClampedArray(n * 4), agua = [];
  for (let py = 0; py < H; py++) for (let px = 0; px < W; px++) {
    const i = py * W + px, o = i * 4, b = BAYER[(py & 3) * 4 + (px & 3)];
    if (prof[i] < -1e8) continue;
    let r = cor[i * 3], g = cor[i * 3 + 1], a = cor[i * 3 + 2], k = 1;
    const f = nor[i];
    if (mat[i] !== 2) {
      if (ano) {
        const lum = f === 3 ? false : wz[i] < -7 ? true : !P.sombra(wx[i], wy[i], wz[i] + .5, vs, f === 4 ? [] : as);
        k = f === 4 ? (lum ? 1.02 : .8) : lum ? (f === 2 ? 1 : 1.06) : (f === 3 ? .74 : .66);
        if (!lum) { r *= k * .92; g *= k; a *= k * 1.12; } else { r *= k * 1.03; g *= k * 1.01; a *= k * .95; }
      } else { k = f === 1 ? .92 : f === 2 ? .82 : f === 3 ? .62 : .85; if (f === 1 && wz[i] < 9 && wy[i] > 8.6 && wy[i] < 11.2) k *= .72; r *= k; g *= k; a *= k; }
    }
    const q = perto(Math.min(255, Math.max(0, r + b * 5)), Math.min(255, Math.max(0, g + b * 5)), Math.min(255, Math.max(0, a + b * 5)));
    base[o] = q[0]; base[o + 1] = q[1]; base[o + 2] = q[2]; base[o + 3] = 255;
    if (mat[i] === 1) agua.push([i, wx[i], wy[i], k]);
  }
  return { base, agua, ano, altura: wz, prof };
}

const LAMA = ['#5c3a22', '#7d5230', '#9c6d42', '#bd9060'].map(hex), RIO = ['#123a52', '#1d6283', '#3597b0', '#7ccdd0', '#c5eee6'].map(hex);
export function quadro(cena, ctx, t) {
  const img = ctx.createImageData(W, H), d = img.data, ano = cena.ano;
  d.set(cena.base);
  for (const [i, x, y, k] of cena.agua) {
    const corre = ano ? noise(x * 2.2 - t * 1.6, (y - P.rioY(x)) * 5, 2) : noise(x * 1.5 - t * 1.1, y * 3.4, 2) * .7 + noise(x * 3 - t * 1.7, y * 6, 3) * .3;
    const p = ano ? RIO : LAMA; let j = ano ? (corre < .22 ? 1 : corre < .72 ? 2 : corre < .88 ? 3 : 4) : (corre < .3 ? 0 : corre < .58 ? 1 : corre < .8 ? 2 : 3);
    if (k < .75) j = Math.max(0, j - 1);
    d[i * 4] = p[j][0]; d[i * 4 + 1] = p[j][1]; d[i * 4 + 2] = p[j][2];
  }
  const por = (x, y, c, a = 255) => { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= W || y >= H) return; const o = (y * W + x) * 4; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = a; };
  if (!ano) {
    for (let i = 0; i < 230; i++) { const v = 260 + hash(i, 1) * 120, y = (hash(i, 2) * 400 + t * v) % 400 - 50, x = hash(i, 3) * 420 - y * .28, c = i % 3 ? PAL[6] : PAL[8]; for (let k = 0; k < 9; k++) por(x - k * .28, y + k, c); }
    for (let i = 0; i < 70 && cena.agua.length; i++) { const f = t * 3 + hash(i, 4), a = cena.agua[Math.floor(hash(i, Math.floor(f), 5) * cena.agua.length)][0], x = a % W, y = a / W | 0, r = (f % 1) * 3 | 0; por(x - r, y, LAMA[3]); por(x + r, y, LAMA[3]); if (!r) por(x, y - 2, PAL[9]); }
  } else {
    for (let i = 0; i < 170; i++) { const y = (hash(i, 2) * 330 + t * (26 + hash(i, 1) * 14)) % 330 - 20, x = hash(i, 3) * 340 + Math.sin(t * .7 + i) * 4 - y * .12; por(x, y, i % 2 ? PAL[32] : PAL[9]); if (i % 3 === 0) por(x, y + 1, PAL[32]); }
  }
  ctx.putImageData(img, 0, 0);
}
export function letreiro(cv) {
  const e = 4, lg = 5 * 6 * e + 8; cv.width = lg; cv.height = 7 * e + 12; const g = cv.getContext('2d');
  [...'GAROA'].forEach((l, i) => P.LETRAS[l].forEach((r, y) => [...r].forEach((b, x) => { if (b !== '1') return; const X = (i * 6 + x) * e, Y = y * e; g.fillStyle = '#24262d'; for (let k = 1; k < 5; k++) g.fillRect(X + k, Y + k, e, e); })));
  [...'GAROA'].forEach((l, i) => P.LETRAS[l].forEach((r, y) => [...r].forEach((b, x) => { if (b !== '1') return; const X = (i * 6 + x) * e, Y = y * e; for (let a = 0; a < e; a++) for (let c = 0; c < e; c++) { const v = (i * 6 + x) / 29 + (hash(X + a, Y + c) - .5) * .35; g.fillStyle = v < .38 ? '#80848a' : v < .55 ? '#9da0a2' : v < .72 ? '#37803b' : '#63a845'; g.fillRect(X + a, Y + c, 1, 1); } if (y === 6 && hash(i, x) < .7) { g.fillStyle = '#3597b0'; g.fillRect(X + 2, Y + e + 5, 1, 2); } })));
}
