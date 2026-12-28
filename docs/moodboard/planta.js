// A planta do quarteirao: os mesmos dados para as duas direcoes.
// 18 x 18 unidades. x cresce para leste, y para o sul. Altura em pixels da maquete.
export const N = 18;

export function hash(a, b = 0, c = 0) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483647 - 91);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const lerp = (a, b, t) => a + (b - a) * t;
export function noise(x, y, s = 0) {
  const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j;
  const f = t => t * t * (3 - 2 * t);
  return lerp(lerp(hash(i, j, s), hash(i + 1, j, s), f(u)), lerp(hash(i, j + 1, s), hash(i + 1, j + 1, s), f(u)), f(v));
}

export const rioY = x => 10 + 0.62 * Math.sin(x * 0.55 + 0.4);
export const rioL = x => 0.95 + 0.18 * Math.sin(x * 1.25);
export const NIVEL_CHEIA = 6, NIVEL_RIO = -3;

// altura do chao
export function altura(x, y, ano) {
  const rua = x > 9 && x < 11;
  if (ano === 0) {
    if (y > 8 && y < 12) return 0;
    if (rua || y > 17) return 1;
    return 3;
  }
  const d = Math.abs(y - rioY(x)) - rioL(x);
  if (d < 0.75) return Math.round(lerp(-6, 3, Math.min(1, Math.max(0, d + 0.12) / 0.87)));
  return 3;
}
export function alagado(x, y) {
  const n = noise(x * 0.9, 3.3, 7) * 1.1, m = noise(x * 0.8, 9.1, 8) * 1.3;
  if (y > 6.5 + n && y < 12.7 + m) return true;
  return x > 9 && x < 11 && y > 4.9 + n * 0.5 && y < 15.2 + m * 0.5;
}
// tipo de chao
export function chao(x, y, ano) {
  const rua = x > 9 && x < 11;
  if (ano === 0) {
    if (y > 8 && y < 12) return 'avenida';
    if (y > 17) return 'rua';
    if (rua) return (y > 6.9 && y < 7.5) || (y > 12.6 && y < 13.2) ? 'faixa' : 'rua';
    if ((y > 7 && y <= 8) || (y >= 12 && y < 13) || y > 16.45) return 'calcada';
    if (x > 11.3 && y > 13) return 'patio';
    return 'lote';
  }
  const d = Math.abs(y - rioY(x)) - rioL(x);
  if (d < 0) return 'rio';
  if (d < 0.42) return 'margem';
  if (y > 7.15 && y < 8.25) return 'onibus';
  if (y > 6.6 && y <= 7.15) return 'calcada';
  if (y > 12.35 && y < 12.95) return 'ciclovia';
  if (y > 8.25 && y < 12.35) return 'gramado';
  if (y > 17) return 'calcadao';
  if (rua) return 'calcadao';
  if (y > 16.45) return 'calcada';
  if (x > 11.3 && y > 13) {
    if (Math.hypot((x - 16) / 1.5, (y - 15.5) / 1.3) < 1) return 'jardim';
    if (y > 13.4 && y < 14.9 && x < 14.7) return 'praca';
    return 'gramado';
  }
  if (x > 14.2 && y > 3.7 && y <= 6.6) return Math.abs(x - 16 - Math.sin(y * 1.4) * 0.4) < 0.35 ? 'calcadao' : 'gramado';
  if (x < 9 && y > 13 && y < 13.6) return 'gramado';
  return 'lote';
}

const c = (id, x0, y0, x1, y1, z0, h, mais = {}) => ({ id, x0, y0, x1, y1, z0, h, ...mais });
export function volumes(ano) {
  const v = [
    // ficam nos dois anos: ninguem foi embora
    c('torre', 0.5, 1.4, 3.6, 5.2, 3, 98),
    c('predio', 4.3, 2.6, 8.4, 6.2, 3, 58),
    c('residencial', 11.7, 1.3, 14, 4.6, 3, 80),
    c('casa', 0.5, 13.7, 2.6, 16.3, 3, 15, { cor: 0 }),
    c('casa', 2.75, 13.7, 4.85, 16.3, 3, 15, { cor: 1 }),
    c('casa', 5.0, 13.7, 7.1, 16.3, 3, 15, { cor: 2 }),
    c('bar', 7.25, 13.9, 8.8, 16.3, 3, 13),
  ];
  if (ano === 0) {
    v.push(c('garagem', 14.5, 1.8, 17.6, 6.6, 3, 18), c('vidro', 14.8, 2.1, 17.4, 6.1, 21, 50));
    v.push(c('viaduto', 0, 9, 18, 11, 27, 4));
    for (const x of [1.9, 6.3, 12.4, 16.2]) v.push(c('pilar', x, 9.6, x + 0.55, 10.4, 0, 27));
    v.push(c('guarita', 11.5, 16.0, 12.2, 16.7, 3, 11));
  } else {
    v.push(c('novo', 14.6, 0.7, 17.6, 3.4, 3, 36));
    v.push(c('mirante', 12.0, 11.35, 14.6, 12.3, 27, 4));
    v.push(c('pilar', 12.3, 11.6, 12.8, 12.1, 3, 24), c('pilar', 13.8, 11.6, 14.3, 12.1, 3, 24));
    v.push(c('ponte', 9.25, 8.5, 10.75, 12.0, 5, 2));
    v.push(c('ponto', 5.2, 6.65, 7.0, 7.1, 14, 2));
    [[11.7, 13.5], [12.75, 13.5], [13.8, 13.5], [11.7, 14.35], [12.75, 14.35]].forEach(([x, y], i) =>
      v.push(c('barraca', x, y, x + 0.8, y + 0.55, 10, 2, { cor: i }), c('banca', x + 0.05, y + 0.1, x + 0.75, y + 0.45, 3, 3, { cor: i })));
  }
  return v;
}

// carros: [x, y, z, comprimento ao longo de x?, cor]
export function carros(ano) {
  const l = [];
  if (ano === 0) {
    for (let i = 0; i < 12; i++) l.push([0.25 + i * 1.5 + hash(i, 1) * 0.25, 9.2, 31, 1, Math.floor(hash(i, 2) * 5)]);
    for (let i = 0; i < 12; i++) l.push([0.1 + i * 1.5 + hash(i, 3) * 0.25, 10.25, 31, 1, Math.floor(hash(i, 4) * 5)]);
    for (const [x, y, k] of [[0.7, 11.2, 1], [3.1, 8.3, 3], [5, 11.1, 0], [12.7, 11.3, 2], [15.1, 11.1, 4], [16.7, 8.4, 1]]) l.push([x, y, 2, 1, k]);
    for (let r = 0; r < 3; r++) for (let i = 0; i < 6; i++)
      if (hash(i, r, 9) > 0.12 && !(r === 2 && i === 0)) l.push([11.65 + i * 1.0, 13.35 + r * 1.4, 3, 0, Math.floor(hash(i, r, 5) * 5)]);
    l.push([9.3, 1.2, 1, 0, 2], [9.3, 2.9, 1, 0, 0], [10.2, 0.6, 1, 0, 4], [10.2, 2.2, 1, 0, 1]);
    l.push([3.2, 17.3, 1, 1, 3]);
  }
  return l;
}
export const onibus = ano => ano === 0 ? [[7.4, 11.15, 1]] : [[1.2, 7.3, 3], [12.0, 7.3, 3]];

// arvores: [x, y, z do chao, tamanho, especie]
export function arvores(ano) {
  if (ano === 0) return [[8.75, 16.72, 3, 0.36, 'seca']];
  const l = [
    [0.9, 12.75, 3, .95, 'verde'], [3.5, 12.9, 3, .5, 'verde'], [6.2, 12.85, 3, .55, 'rosa'], [8.5, 12.75, 3, .5, 'verde'],
    [1.6, 8.6, 3, .55, 'verde'], [4.4, 8.55, 3, .6, 'escura'], [8.3, 8.6, 3, .5, 'verde'], [11.3, 8.55, 3, .5, 'verde'], [16.9, 8.5, 3, .55, 'escura'],
    [15.6, 13.3, 3, .75, 'amarela'],
    [15.0, 4.6, 3, .85, 'verde'], [17.0, 5.6, 3, .95, 'rosa'], [17.2, 4.2, 3, .7, 'escura'], [14.8, 6.0, 3, .6, 'verde'],
    [17.4, 14.2, 3, .6, 'verde'], [14.2, 16.5, 3, .8, 'verde'], [12.0, 16.3, 3, .65, 'escura'], [17.2, 16.9, 3, .7, 'amarela'], [13.2, 17.2, 3, .6, 'verde'],
    [9.45, 1.4, 3, .6, 'verde'], [10.6, 3.2, 3, .6, 'amarela'], [9.45, 5, 3, .6, 'verde'], [10.55, 14.4, 3, .55, 'verde'], [9.4, 16.2, 3, .6, 'rosa'],
    [8.75, 16.72, 3, .85, 'verde'], [3.9, 6.2, 3, .55, 'verde'], [8.75, 1.6, 3, .7, 'verde'], [4.0, 1.2, 3, .8, 'escura'], [11.3, 0.7, 3, .6, 'verde'],
    [12.5, 11.7, 31, .42, 'verde'], [14.2, 11.8, 31, .36, 'escura'],
  ];
  return l;
}
// gente: [x, y, z, cor, guarda-chuva]
export function gente(ano) {
  if (ano === 0) return [[8.0, 11.3, 14, 0, 0], [8.6, 11.35, 14, 3, 0], [9.2, 11.35, 14, 1, 0], [1.4, 16.8, 3, 2, 1], [6.6, 16.8, 3, 1, 1], [11.2, 13.1, 3, 4, 1], [7.9, 16.7, 3, 0, 0], [5.0, 6.9, 6, 2, 1]];
  const l = [[5.5, 6.95, 3, 0, 0], [6.0, 6.95, 3, 2, 0], [6.6, 6.95, 3, 4, 0], [9.7, 9.4, 7, 3, 0], [10.2, 10.6, 7, 1, 1], [13.1, 12.1, 31, 0, 0], [13.6, 12.1, 31, 2, 0],
    [1.2, 16.8, 3, 1, 0], [3.7, 16.8, 3, 4, 0], [6.4, 16.8, 3, 3, 0], [7.5, 16.75, 3, 0, 0], [8.1, 16.85, 3, 2, 0], [10.0, 17.3, 3, 1, 0], [5.0, 17.5, 3, 0, 0], [2.4, 17.6, 3, 3, 0],
    [12.4, 14.15, 3, 0, 0], [13.5, 14.2, 3, 4, 0], [14.6, 14.2, 3, 2, 0], [12.0, 15.1, 3, 3, 1], [13.1, 15.15, 3, 1, 0], [11.4, 14.1, 3, 2, 0], [10.2, 6.3, 3, 1, 0], [9.9, 13.3, 3, 4, 0], [16.0, 5, 3, 0, 0], [15.9, 6.2, 3, 3, 0], [14.1, 15.4, 3, 0, 0]];
  return l;
}
export const capivaras = [[5.6, 11.35], [6.3, 11.45], [6.75, 11.6]];

// sombra: caminha do ponto ate o sol. s = direcao, dz em pixels por unidade
const S = [-0.62, 0.5, 15];
export function sombra(x, y, z, vs, as) {
  for (const b of vs) {
    if (z >= b.z0 + b.h - 0.01) continue;
    let t0 = 0.03, t1 = 40;
    const eixo = (p, d, a, c2) => { let u = (a - p) / d, w = (c2 - p) / d; if (u > w) [u, w] = [w, u]; t0 = Math.max(t0, u); t1 = Math.min(t1, w); };
    eixo(x, S[0], b.x0, b.x1); eixo(y, S[1], b.y0, b.y1); eixo(z, S[2], b.z0, b.z0 + b.h);
    if (t0 < t1) return true;
  }
  for (const [ax, ay, az, r] of as) {
    const cz = az + 6 + r * 11, k = 1 / 11;
    const ox = x - ax, oy = y - ay, oz = (z - cz) * k, dx = S[0], dy = S[1], dz = S[2] * k;
    const a = dx * dx + dy * dy + dz * dz, B = ox * dx + oy * dy + oz * dz, C = ox * ox + oy * oy + oz * oz - r * r * .9;
    const D = B * B - a * C;
    if (D > 0 && (-B + Math.sqrt(D)) / a > 0.05 && C > 0) return true;
  }
  return false;
}
export const LETRAS = {
  G: ['01110', '10001', '10000', '10111', '10001', '10001', '01110'],
  A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  R: ['11110', '10001', '10001', '11110', '10100', '10010', '10001'],
  O: ['01110', '10001', '10001', '10001', '10001', '10001', '01110'],
};
