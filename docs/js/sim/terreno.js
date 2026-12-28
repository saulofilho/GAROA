// O vale: 32 x 32 celulas de 10 m. Regras puras, sem tela.
export const L = 32, CEL = 10, AREA = CEL * CEL, FUNDO_RIO = 2.2;
export const id = (x, y) => y * L + x;

export function hash(a, b = 0, c = 0) {
  let h = Math.imul(a | 0, 374761393) ^ Math.imul(b | 0, 668265263) ^ Math.imul(c | 0, 2147483556);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
const eixo = x => 16 + 2.3 * Math.sin(x * 0.34 + 0.5);

// caminho antigo do corrego, celula a celula, da nascente para a foz
export const CORREGO = (() => {
  const p = []; let y = Math.round(eixo(0));
  for (let x = 0; x < L; x++) {
    const alvo = Math.round(eixo(x));
    p.push(id(x, y));
    while (y !== alvo) { y += Math.sign(alvo - y); p.push(id(x, y)); }
  }
  return p;
})();
export const NO_CORREGO = (() => { const m = new Int16Array(L * L).fill(-1); CORREGO.forEach((c, i) => m[c] = i); return m; })();

function relevo(x, y) {
  const d = Math.abs(y - eixo(x));
  const encosta = 0.05 * d + 0.062 * Math.max(0, d - 2) ** 1.9;
  const calha = 2.2 * (1 - x / 31);
  const aterro = x > 28 ? 0.35 * (x - 28) : 0; // a pista nova, rio abaixo, segura a agua
  return encosta + calha + aterro;
}
const RUAS_X = [4, 11, 18, 25], RUAS_Y = [5, 10, 22, 27];

// tipos de chao: rua, avenida, patio, lote, jardim, rio. Predios ficam por cima.
export function novoVale() {
  const alt = new Float64Array(L * L), chao = new Array(L * L), dono = new Int16Array(L * L).fill(-1), idade = new Int16Array(L * L), predios = [];
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    alt[id(x, y)] = relevo(x, y);
    chao[id(x, y)] = y >= 15 && y <= 17 ? 'avenida' : RUAS_X.includes(x) || RUAS_Y.includes(y) ? 'rua' : 'lote';
  }
  const poe = (tipo, x, y, w = 1, h = 1, andares = 1) => {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (i >= L || j >= L || dono[id(i, j)] >= 0 || chao[id(i, j)] !== 'lote') return;
    const n = predios.length; predios.push({ n, tipo, x, y, w, h, andares, casa: tipo === 'casa' || tipo === 'predio' });
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) dono[id(i, j)] = n;
  };
  const patio = (x, y, w, h) => { for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) if (chao[id(i, j)] === 'lote') chao[id(i, j)] = 'patio'; };
  // beira do corrego: o que se derruba
  poe('galpao', 5, 18, 3, 3); poe('garagem', 12, 18, 3, 2, 4); poe('galpao', 20, 12, 3, 3); poe('vazio', 26, 13, 2, 2, 9); poe('galpao', 0, 18, 3, 2); poe('vazio', 8, 12, 2, 3, 7);
  patio(5, 12, 3, 3); patio(15, 18, 3, 3); patio(20, 18, 4, 2); patio(28, 18, 4, 3); patio(29, 12, 3, 3);
  // no alto: asfalto facil
  patio(12, 1, 4, 3); patio(20, 28, 4, 3); patio(1, 28, 3, 3); patio(27, 6, 3, 3);
  poe('galpao', 27, 28, 3, 3); poe('vazio', 6, 28, 2, 2, 8);
  // predios com gente
  for (const [x, y, a] of [[6, 1, 9], [21, 1, 11], [1, 7, 8], [13, 7, 10], [22, 24, 9], [9, 24, 8], [28, 24, 10], [16, 29, 7], [1, 23, 6], [2, 1, 8]]) poe('predio', x, y, 2, 2, a);
  // casas de frente para a rua
  for (let y = 0; y < L; y++) for (let x = 0; x < L; x++) {
    if (chao[id(x, y)] !== 'lote' || dono[id(x, y)] >= 0 || NO_CORREGO[id(x, y)] >= 0) continue;
    const frente = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([i, j]) => { const a = x + i, b = y + j; return a >= 0 && b >= 0 && a < L && b < L && (chao[id(a, b)] === 'rua' || chao[id(a, b)] === 'avenida'); });
    if (frente && hash(x, y, 3) < .8) poe('casa', x, y);
  }
  return { alt, chao, dono, idade, predios, vivo: predios.map(() => true) };
}
export const clona = v => ({ alt: v.alt, chao: v.chao.slice(), dono: v.dono.slice(), idade: v.idade.slice(), predios: v.predios, vivo: v.vivo.slice() });

export const CUSTO = { quebrar: 1, abrir: 4, derrubar: 5 };
const NOME = { galpao: 'Galpão parado', garagem: 'Edifício-garagem', vazio: 'Prédio vazio' };

// o que aconteceria: { ok, custo, celulas, texto }
export function avalia(v, verbo, c) {
  const d = v.dono[c], p = d >= 0 ? v.predios[d] : null, ch = v.chao[c], nao = texto => ({ ok: false, celulas: p ? celulasDe(p) : [c], texto });
  if (verbo === 'derrubar') {
    if (!p) return nao('Não há prédio aqui.');
    if (p.casa) return nao('Mora gente aqui. Casa com gente não se derruba.');
    return { ok: true, custo: CUSTO.derrubar, celulas: celulasDe(p), texto: `${NOME[p.tipo]}. Ninguém mora.` };
  }
  if (p) return nao(p.casa ? 'Mora gente aqui.' : `${NOME[p.tipo]} no caminho. Dá para derrubar.`);
  if (verbo === 'quebrar') {
    if (ch === 'rio') return nao('Aqui o rio já está aberto.');
    if (ch === 'jardim') return nao('Aqui a chuva já entra no chão.');
    return { ok: true, custo: CUSTO.quebrar, celulas: [c], texto: 'A chuva passa a entrar no chão.' };
  }
  if (ch === 'rio') return nao('Aqui o rio já está aberto.');
  if (NO_CORREGO[c] < 0) return nao('O córrego não passa aqui embaixo.');
  return { ok: true, custo: CUSTO.abrir, celulas: [c], texto: 'O córrego está neste ponto, dentro do cano.' };
}
export const celulasDe = p => { const r = []; for (let j = p.y; j < p.y + p.h; j++) for (let i = p.x; i < p.x + p.w; i++) r.push(id(i, j)); return r; };
export function aplica(v, verbo, c) {
  const a = avalia(v, verbo, c); if (!a.ok) return a;
  if (verbo === 'derrubar') { v.vivo[v.dono[c]] = false; for (const k of a.celulas) { v.dono[k] = -1; v.chao[k] = 'lote'; } }
  else { v.chao[c] = verbo === 'abrir' ? 'rio' : 'jardim'; v.idade[c] = 0; }
  return a;
}
export function envelhece(v) { for (let c = 0; c < L * L; c++) if (v.chao[c] === 'jardim' || v.chao[c] === 'rio') v.idade[c]++; }
