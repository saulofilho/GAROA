// A capital: contorno, distritos, rios, corregos, avenidas e trilhos vem de sp.js. O casario entre eles e inventado.
import { LARG, ALTU, REGIOES, DISTRITOS, DO_DISTRITO, DISTRITO, RIOS, REPRESA, CORREGOS_SP, AVENIDAS, MINHOCAO } from './sp.js';
export { REGIOES, DISTRITOS, DISTRITO, RIOS };
export const L = LARG, H = ALTU, TUDO = L * H, CEL = 10, AREA = CEL * CEL; // CEL: metros da conta de agua, nao do mapa
export const id = (x, y) => y * L + x;
export function hash(a, b = 0, c = 0) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483556);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export const dentro = c => DISTRITO[c] >= 0, regiao = c => DISTRITO[c] < 0 ? -1 : DO_DISTRITO[DISTRITO[c]], distrito = c => DISTRITOS[DISTRITO[c]] || '';
export const DENTRO = Int32Array.from({ length: TUDO }, (_, c) => c).filter(dentro);
export const CENTRO = REGIOES.indexOf('Centrão');
// onde escrever o nome de cada regiao: o meio da parte que tem gente
export const MEIO = REGIOES.map((_, z) => { let a = 0, b = 0, n = 0; for (const c of DENTRO) if (regiao(c) === z && (c / L | 0) < 112) { a += c % L; b += c / L | 0; n++; } return [a / n + .5, b / n + .5]; });

// ---------- agua ----------
export const CORREGOS = CORREGOS_SP.map(p => p.via), NOME_CORREGO = CORREGOS_SP.map(p => p.nome), CORREGO = CORREGOS.flat();
export const NO_CORREGO = (() => { const m = new Int16Array(TUDO).fill(-1); CORREGO.forEach((c, i) => m[c] = i); return m; })();
export const PROX = (() => { const r = []; for (const p of CORREGOS) p.forEach((_, i) => r.push(i < p.length - 1 ? r.length + 1 : -1)); return Int16Array.from(r); })(); // -1 quando desagua
const CANAL = new Uint8Array(TUDO), LAGO = new Uint8Array(TUDO); for (const r of RIOS) for (const c of r) CANAL[c] = 1; for (const c of REPRESA) if (!CANAL[c]) LAGO[c] = 1;
export const DESAGUA = CORREGOS.map(p => { const c = p.at(-1); return [c + 1, c - 1, c + L, c - L].find(k => CANAL[k] || LAGO[k]); });
export const SAIDA = RIOS[0].slice(0, 2), ENTRADA = RIOS[0].at(-1); // o Tiete vem de leste e sai por Osasco
export const ELEV = MINHOCAO.slice(0, 8), NO_ELEV = (() => { const m = new Int8Array(TUDO).fill(-1); ELEV.forEach((c, i) => m[c] = i); return m; })(); // quatro trechos de duas celulas
const DECLIVE = .02;
const BAIXA = 1.4; // as baixadas: onde o corrego enterrado sempre volta
const longe = (a, b) => Math.hypot(a % L - b % L, (a / L | 0) - (b / L | 0));
const RELEVO = (() => {
  const leito = new Map(), poe = (c, h) => { if (!leito.has(c) || leito.get(c) > h) leito.set(c, h); };
  RIOS[0].forEach((c, i) => poe(c, i * .012)); for (const r of RIOS.slice(1)) { const f = RIOS[0].reduce((m, c) => longe(c, r[0]) < longe(m, r[0]) ? c : m), h = leito.get(f); r.forEach((c, i) => poe(c, h + .01 + i * .012)); }
  CORREGOS.forEach((p, k) => { const h = leito.get(DESAGUA[k]) ?? .5; p.forEach((c, i) => poe(c, h + .12 + (p.length - 1 - i) * DECLIVE - BAIXA * Math.max(0, Math.sin((i + 9 * hash(k, 5)) * .62)) * (i < p.length - 2 ? 1 : 0))); }); for (const c of REPRESA) poe(c, .9);
  const alt = new Float64Array(TUDO).fill(99); for (const [c, h] of leito) { const x = c % L, y = c / L | 0; for (let j = Math.max(0, y - 18); j <= Math.min(H - 1, y + 18); j++) for (let i = Math.max(0, x - 18); i <= Math.min(L - 1, x + 18); i++) { const d = Math.hypot(i - x, j - y), q = h + .035 * d + .05 * Math.max(0, d - 2.2) ** 1.8, k = id(i, j); if (q < alt[k]) alt[k] = q; } }
  for (let c = 0; c < TUDO; c++) if (alt[c] > 12) alt[c] = 12 + 1.5 * hash(c % L >> 2, c / L >> 2, 3); return alt;
})();

// ---------- o jeito de cada distrito ----------
const JEITO = {}; for (const [j, l] of Object.entries({
  centro: 'Sé,República,Brás,Liberdade,Bela Vista', espigao: 'Jardim Paulista,Itaim Bibi,Pinheiros,Consolação', torre: 'Moema,Vila Mariana,Perdizes,Santa Cecília,Saúde,Tatuapé,Santana,Campo Belo,Vila Andrade,Água Rasa,Tucuruvi', muro: 'Alto de Pinheiros,Morumbi,Butantã',
  galpao: 'Barra Funda,Vila Leopoldina,Jaguara,Jaguaré,Mooca,Ipiranga,Vila Guilherme,Vila Maria,Bom Retiro,Pari,Cambuci,Santo Amaro,Campo Grande,Socorro,Lapa', morro: 'Brasilândia,Cachoeirinha,Jardim Ângela,Capão Redondo,Jardim São Luís,Grajaú,Pedreira,Cidade Ademar,Sapopemba,São Rafael,Iguatemi,Lajeado,Perus',
  conjunto: 'Cidade Tiradentes,José Bonifácio,Artur Alvim', mata: 'Marsilac,Parelheiros,Anhanguera',
})) for (const n of l.split(',')) JEITO[n] = j;
const jeito = DISTRITOS.map(n => JEITO[n] || 'bairro'); export const morro = c => jeito[DISTRITO[c]] === 'morro';
// lugares que todo mundo conhece, em celulas: x, y, raio
const PARQUES = [[14.6, 25, 3], [79.2, 54.4, 3.2], [38, 56.8, 2.1], [38, 47, 1]]; // Jaragua, Carmo, Ibirapuera, Trianon
const naMata = (x, y, c) => { const n = distrito(c), h = hash(x >> 1, y >> 1, 17); return n === 'Marsilac' || (n === 'Parelheiros' && h < .6 + (y - 110) * .02) || (n === 'Anhanguera' && h < .6) || (y < 24 && (n === 'Tremembé' || n === 'Mandaqui' || n === 'Cachoeirinha')) || (y < 21 && n === 'Brasilândia') || (n === 'Grajaú' && y > 104 && h < .55) || PARQUES.some(([a, b, r]) => Math.hypot(x + .5 - a, y + .5 - b) < r); };
const CONGONHAS = [36, 64, 4, 3], naPistaD = (x, y) => x >= CONGONHAS[0] && x < CONGONHAS[0] + 4 && y >= CONGONHAS[1] && y < CONGONHAS[1] + 3;
const LIXAO = [84, 66, 2.6]; // o morro do aterro, em Sao Mateus

// ---------- predios ----------
export const GENTE = { casa: 1, predio: 1, mansao: 1 };
export function novoMapa() {
  const n = TUDO, alt = RELEVO.slice(), chao = new Array(n).fill('fora'), dono = new Int16Array(n).fill(-1), idade = new Int16Array(n), via = new Uint8Array(n), hor = new Uint8Array(n), arv = new Uint8Array(n), predios = [];
  const pode = c => chao[c] === 'lote';
  for (const c of DENTRO) chao[c] = CANAL[c] ? 'canal' : LAGO[c] ? 'lago' : naMata(c % L, c / L | 0, c) ? 'mata' : 'lote';
  for (const [c, h] of AVENIDAS) if (chao[c] !== 'canal' && chao[c] !== 'lago') { via[c] = 2; hor[c] = h; }
  for (const c of ELEV) if (!via[c]) { via[c] = 2; hor[c] = 1; }
  // a malha miuda: uma rua a cada seis celulas, com um desvio por distrito para nao virar xadrez
  for (const c of DENTRO) { const x = c % L, y = c / L | 0, k = DISTRITO[c]; if (via[c] || !pode(c) || naPistaD(x, y) || Math.hypot(x - LIXAO[0], y - LIXAO[1]) < LIXAO[2]) continue; const ruim = jeito[k] === 'morro' || jeito[k] === 'mata', h = y % 6 === 2, q = x % 6 === 3; if (h && !(ruim && hash(x / 9 | 0, y, 6) < .3)) { via[c] = 1; hor[c] = 1; } else if (q && !(ruim && hash(x, y / 9 | 0, 7) < .3)) via[c] = 1; }
  for (let y = 100; y < 152; y++) { const c = id(24 + (y - 100) / 9 | 0, y); if (dentro(c) && chao[c] !== 'lago') { if (chao[c] === 'mata') chao[c] = 'lote'; via[c] = 2; hor[c] = 0; const b = c + 1; if (dentro(b) && id(24 + (y - 99) / 9 | 0, y) === b) { chao[b] = 'lote'; via[b] = 2; } } } // a estrada para Parelheiros e Marsilac
  // pontes: as ruas que chegam nos dois lados do rio se encontram
  for (const r of RIOS) r.forEach((c, i) => { if (i % 5 !== 2) return; const h = via[c - 1] && via[c + 1], q = via[c - L] && via[c + L]; if (h || q) { via[c] = 1; hor[c] = h && !q ? 1 : 0; } });
  for (const c of DENTRO) if (via[c] && chao[c] !== 'canal') chao[c] = via[c] === 2 ? 'avenida' : 'rua';
  const livre = (x, y, w, h, gente, noPatio) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) { const c = id(i, j); if (i < 0 || j < 0 || i >= L || j >= H || dono[c] >= 0 || (chao[c] !== 'lote' && !(noPatio && chao[c] === 'patio')) || (gente && NO_CORREGO[c] >= 0)) return false; } return true; };
  const poe = (tipo, x, y, w = 1, h = 1, andares = 1, noPatio = false) => {
    if (!livre(x, y, w, h, GENTE[tipo] || tipo === 'escritorio', noPatio)) return false;
    const k = predios.length; predios.push({ n: k, tipo, x, y, w, h, andares, casa: !!GENTE[tipo] }); for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dono[id(i, j)] = k; return true;
  };
  const patio = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i < L && j < H && chao[id(i, j)] === 'lote' && dono[id(i, j)] < 0) chao[id(i, j)] = 'patio'; };
  for (const c of DENTRO) { const x = c % L, y = c / L | 0; if (naPistaD(x, y) && pode(c)) chao[c] = 'patio'; else if (Math.hypot(x - LIXAO[0], y - LIXAO[1]) < LIXAO[2] && pode(c)) chao[c] = 'aterro'; }
  poe('galpao', CONGONHAS[0], CONGONHAS[1] + 2, 2, 1, 1, true);
  const beira = c => [1, -1, L, -L].some(d => via[c + d] && chao[c + d] !== 'canal');
  const varzea = c => [1, -1, L, -L].some(d => NO_CORREGO[c + d] >= 0); // a beira do corrego encheu de casa
  // primeiro o que e grande, depois o patio, por ultimo a casa
  const GRANDE = { // [tipo, chance, largura, altura, andares]
    centro: [['vazio', .16, 2, 2, 9], ['garagem', .05, 2, 2, 5], ['escritorio', .34, 1, 2, 12], ['predio', .2, 1, 2, 8]], espigao: [['escritorio', .28, 1, 2, 14], ['vazio', .05, 2, 2, 8], ['predio', .3, 1, 2, 9], ['garagem', .03, 2, 2, 4]], torre: [['predio', .36, 1, 2, 9], ['vazio', .035, 2, 2, 7], ['galpao', .02, 2, 2, 1]], muro: [['mansao', .34, 2, 2, 1], ['predio', .05, 1, 2, 7]],
    galpao: [['galpao', .2, 2, 2, 1], ['galpao', .12, 3, 2, 1], ['vazio', .05, 2, 2, 6], ['predio', .07, 1, 2, 6]], bairro: [['predio', .05, 1, 2, 6], ['galpao', .04, 2, 2, 1], ['vazio', .02, 2, 2, 5]], morro: [['galpao', .008, 2, 2, 1], ['vazio', .005, 2, 2, 5]], conjunto: [['predio', .45, 2, 1, 5], ['vazio', .012, 2, 2, 5]], mata: [],
  }, CASA = { centro: [.12, .02], espigao: [.3, .1], torre: [.36, .12], muro: [.15, .1], galpao: [.32, .08], bairro: [.72, .34], morro: [.95, .8], conjunto: [.3, .1], mata: [.16, .02] };
  for (const c of DENTRO) { if (!pode(c)) continue; let h = hash(c, 60); for (const [t, p, w, a, k] of GRANDE[jeito[DISTRITO[c]]]) { if (h < p) { const n = k > 1 ? k + (hash(c, 61) * k * .5 | 0) : 1; for (const [i, j] of [[w, a], [a, w], [1, 2], [2, 1], [1, 1]]) if (i <= Math.max(w, a) && poe(t, c % L, c / L | 0, i, j, n)) break; break; } h -= p; } }
  for (const c of DENTRO) if (pode(c) && hash(c, 62) < ({ morro: .006, mata: 0, muro: .01 }[jeito[DISTRITO[c]]] ?? .03)) patio(c % L, c / L | 0, 2, 2);
  for (const c of DENTRO) if (pode(c) && dono[c] < 0 && hash(c, 63) < (varzea(c) ? .82 : CASA[jeito[DISTRITO[c]]][beira(c) ? 0 : 1])) poe('casa', c % L, c / L | 0);
  for (const c of DENTRO) { const j = jeito[DISTRITO[c]], h = hash(c, 64); if (chao[c] === 'mata' || (dono[c] < 0 && chao[c] === 'lote' && ((j === 'muro' && h < .75) || (j === 'mata' && h < .8) || h < .03))) { const m = chao[c] === 'mata'; chao[c] = 'jardim'; idade[c] = 40; if (hash(c, 65) < (m ? .82 : .55)) arv[c] = 12; } else if (via[c] === 1 && chao[c] === 'rua' && h < { muro: .4, espigao: .14, torre: .1 }[j]) arv[c] = 12; }
  return { alt, chao, dono, idade, predios, via, hor, arv };
}

// ---------- caminhos que fazem curva: trilho, Elevado, bonde ----------
// mascara de vizinhas (1 leste, 2 oeste, 4 sul, 8 norte) e a distancia de um ponto da celula ate o eixo do caminho
export const mascara = via => { const m = new Uint8Array(TUDO), poe = (a, b) => { const d = b - a; m[a] |= d === 1 ? 1 : d === -1 ? 2 : d === L ? 4 : 8; }; via.forEach((c, i) => { if (i) poe(c, via[i - 1]); if (i < via.length - 1) poe(c, via[i + 1]); if (via.length > 1 && (!i || i === via.length - 1)) m[c] |= m[c] & 3 ? 3 : 12; }); return m; };
export const deitado = m => !(m & 12);
export function eixo(m, i, j, n) { // devolve de 0 (beira) ate o meio; negativo fora da pista
  const q = (n - 1) / 2, x = i - q, y = j - q; let d = 99; if (m & 1) d = Math.min(d, x >= 0 ? Math.abs(y) : Math.hypot(x, y)); if (m & 2) d = Math.min(d, x <= 0 ? Math.abs(y) : Math.hypot(x, y)); if (m & 4) d = Math.min(d, y >= 0 ? Math.abs(x) : Math.hypot(x, y)); if (m & 8) d = Math.min(d, y <= 0 ? Math.abs(x) : Math.hypot(x, y)); return Math.floor(q - d + .5 * (n % 2));
}
export const ELEV_M = mascara(ELEV), PISTA_Y = CONGONHAS[1], naPista = c => naPistaD(c % L, c / L | 0);
export const canal = c => c >= 0 && c < TUDO && CANAL[c] === 1;
