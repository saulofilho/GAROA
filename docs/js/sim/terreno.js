// O estado da cidade e o que cada verbo faz com ela. Regras puras, sem tela.
import { novos } from './trens.js';
import { L, H, TUDO, id, hash, novoMapa, NO_CORREGO, ELEV_X, ELEV_Y } from './mapa.js';
export { L, H, TUDO, COLS, CEL, AREA, id, hash, regiao, REGIOES, CORREGO, CORREGOS, NO_CORREGO, PROX, DESAGUA, ELEV_X, ELEV_Y } from './mapa.js';
export const FUNDO = { rio: 2.2, canal: 2.4, lago: 3, piscina: 3.5 };
export function novaTerra() {
  const m = novoMapa(), n = TUDO;
  return { ...m, vivo: m.predios.map(() => true), refo: m.predios.map(() => false), entulho: new Int16Array(n), faixa: new Uint8Array(n), trilho: [], tri: new Uint8Array(n), plantio: new Uint8Array(n), elev: [true, true, true, true], ano: 1, apoio: 50, extra: { ol: 0, sn: 0 }, partido: 0, comicios: [], promessa: null, ult: null, prop: null, viu: [], aceitas: [], bichos: 0, cassado: false, bonus: 0, bonusAno: 0, pragas: [], trens: novos(), falhas: 0 };
}
export const mora = (v, n) => v.predios[n].casa || v.refo[n];
export const montes = v => v.entulho.reduce((a, b) => a + b, 0);

export const CUSTO = { quebrar: 1, abrir: 4, derrubar: 5, reformar: 6, levar: 1, plantar: 1, faixa: 1, trilho: 24, elevado: 6 };
export const OBRA_TRILHO = 3, ENT_ELEV = 10;
export const sobElevado = (v, c) => c % L === ELEV_X && c >= ELEV_Y * L && c < (ELEV_Y + 32) * L && v.elev[pecaElev(c)];
const pecaElev = c => ((c / L | 0) - ELEV_Y) >> 3, celElev = s => Array.from({ length: 8 }, (_, k) => id(ELEV_X, ELEV_Y + s * 8 + k));
// a faixa se pinta em trechos de quatro celulas, no sentido da rua; o trilho, em trechos de 32
const linha = (v, c, n) => { const x = c % L, y = c / L | 0, h = v.hor[c]; return Array.from({ length: n }, (_, k) => h ? id(x - x % n + k, y) : id(x, y - y % n + k)); };
export const trecho = (v, c) => linha(v, c, 4).filter(q => v.via[q] && v.chao[q] !== 'jardim' && v.hor[q] === v.hor[c]);
export const trilhoPronto = (v, c) => v.tri[c] && v.trilho[v.tri[c] - 1].falta <= 0;
export const CACAMBA = 8, BASE = 2; // o que o aterro leva por obra, o que cada jardim usa de base
export const sobra = p => p.w * p.h * (p.tipo === 'galpao' ? 1 : 3);
const OCUPADO = { escritorio: 'Trabalha gente aqui.', torre: 'Condomínio novo, vendido na planta.', deposito: 'Centro de distribuição. Tem contrato de 30 anos.', tapume: 'Prédio vazio, vendido a um fundo. Não está mais à sua disposição.' };
const NOME = { galpao: 'Galpão parado', garagem: 'Edifício-garagem', vazio: 'Prédio vazio' };

// o que aconteceria: { ok, custo, celulas, texto }
export function avalia(v, verbo, c) {
  const d = v.dono[c], p = d >= 0 ? v.predios[d] : null, ch = v.chao[c], nao = texto => ({ ok: false, celulas: p ? celulasDe(p) : [c], texto });
  const rua = v.via[c] && ch !== 'jardim';
  const agua = q => q === 'rio' || q === 'canal' || q === 'lago' || q === 'piscina';
  if (verbo === 'faixa') {
    if (!rua) return nao('Faixa de ônibus só em rua ou avenida.');
    if (sobElevado(v, c)) return nao('Embaixo do Elevado só cabem os pilares. Use a rua do lado.');
    if (v.tri[c]) return nao('O trilho passa aqui.');
    const r = trecho(v, c); return r.every(k => v.faixa[k]) ? nao('Aqui já tem faixa.') : { ok: true, custo: CUSTO.faixa, celulas: r, texto: 'O ônibus sai do congestionamento. O carro perde uma pista.' };
  }
  if (verbo === 'trilho') {
    if (!rua) return nao('O trilho corre em rua ou avenida.');
    const l = linha(v, c, 32), no = t => ({ ok: false, celulas: l, texto: t });
    if (l.every(k => v.tri[k])) return no('Já tem trilho nesta rua.');
    if (l.some(k => sobElevado(v, k)) && !v.hor[c]) return no('Os pilares do Elevado estão no caminho.');
    if (l.some(k => v.chao[k] === 'jardim')) return no('Tem jardim no caminho do trilho.');
    if (l.some(k => !v.via[k])) return no('Esta rua não atravessa a região inteira.');
    return { ok: true, custo: CUSTO.trilho, celulas: l, texto: `Atravessa a região e emenda com o trecho vizinho. Pronto em ${OBRA_TRILHO} anos.` };
  }
  if (verbo === 'derrubar' && sobElevado(v, c)) { return { ok: true, custo: CUSTO.elevado, celulas: celElev(pecaElev(c)), texto: `Um trecho do Elevado. ${v.elev.every(Boolean) ? 'Sem ele, a pista toda fecha.' : 'A pista já está fechada.'}` }; }
  if (verbo === 'quebrar' && sobElevado(v, c)) return nao('Embaixo do Elevado não bate sol. Nada cresce.');
  if (verbo === 'quebrar' && v.tri[c]) return nao('O trilho passa aqui.');
  if (verbo === 'plantar') {
    if (p) return nao(mora(v, d) ? 'Mora gente aqui. A muda vai na calçada.' : 'Tem um prédio aqui.');
    if (v.arv[c]) return nao(v.arv[c] > 8 ? 'Árvore crescida. Dá sombra inteira.' : `Muda de ${v.arv[c] - 1} ${v.arv[c] === 2 ? 'ano' : 'anos'}. Sombra inteira aos 8.`);
    if (agua(ch)) return nao(ch === 'piscina' ? 'O piscinão. Segura a chuva, e só.' : 'Aqui é água.');
    if (sobElevado(v, c)) return nao('Embaixo do Elevado não bate sol. Nada cresce.');
    if (v.tri[c]) return nao('O trilho passa aqui.');
    return { ok: true, custo: CUSTO.plantar, celulas: [c], texto: ch === 'jardim' ? 'Uma muda em terra boa. Sombra inteira em 8 anos.' : 'Uma muda na calçada. Uma em cada quatro morre cedo.' };
  }
  if (verbo === 'levar') return v.entulho[c] ? { ok: true, custo: CUSTO.levar, celulas: [c], texto: `${v.entulho[c]} caçambas aqui. O caminhão leva até ${CACAMBA}.` } : nao('Não há entulho aqui.');
  if (verbo === 'reformar') {
    if (!p) return nao('Não há prédio para reformar.');
    if (v.refo[d]) return nao('Já é moradia protegida.');
    if (OCUPADO[p.tipo]) return nao(OCUPADO[p.tipo]);
    if (p.casa) return nao('Já tem gente morando.');
    if (p.tipo === 'garagem') return nao('Garagem não tem janela. Só dá para derrubar.');
    return { ok: true, custo: CUSTO.reformar, celulas: celulasDe(p), texto: `${NOME[p.tipo]}. Vira moradia para ${p.tipo === 'vazio' ? p.andares : 4} famílias, com aluguel protegido.` };
  }
  if (verbo === 'derrubar') {
    if (!p) return nao('Não há prédio aqui.');
    if (OCUPADO[p.tipo]) return nao(OCUPADO[p.tipo]);
    if (mora(v, d)) return nao('Mora gente aqui. Casa com gente não se derruba.');
    return { ok: true, custo: CUSTO.derrubar, celulas: celulasDe(p), texto: `${NOME[p.tipo]}. Ninguém mora. Deixa ${sobra(p)} caçambas de entulho.` };
  }
  if (p) return nao(mora(v, d) ? 'Mora gente aqui.' : OCUPADO[p.tipo] ? OCUPADO[p.tipo] : `${NOME[p.tipo]} no caminho. Dá para derrubar.`);
  if (verbo === 'quebrar') {
    if (agua(ch)) return nao(ch === 'canal' ? 'O rio grande, numa calha de concreto. Solte as margens dele.' : ch === 'piscina' ? 'O piscinão. Segura a chuva, e só.' : 'Aqui é água.');
    if (ch === 'jardim') return nao('Aqui a chuva já entra no chão.');
    return { ok: true, custo: CUSTO.quebrar, celulas: [c], texto: 'A chuva passa a entrar no chão.' };
  }
  if (ch === 'rio') return nao('Aqui o rio já está aberto.');
  if (agua(ch)) return nao('Este já corre a céu aberto. Os enterrados são os córregos.');
  if (NO_CORREGO[c] < 0) return nao('O córrego não passa aqui embaixo.');
  return { ok: true, custo: CUSTO.abrir, celulas: [c], texto: 'O córrego está neste ponto, dentro do cano.' };
}
export const celulasDe = p => { const r = []; for (let j = p.y; j < p.y + p.h; j++) for (let i = p.x; i < p.x + p.w; i++) r.push(id(i, j)); return r; };
// a celula mais perto que serve, em aneis; o caminhao nao atravessa a cidade
const pertoDe = (c, serve, max = 14) => { const x0 = c % L, y0 = c / L | 0; let m = 1e9, r = -1; for (let a = 0; a <= max && a * a <= m; a++) for (let y = y0 - a; y <= y0 + a; y++) for (let x = x0 - a; x <= x0 + a; x += (y === y0 - a || y === y0 + a || !a) ? 1 : 2 * a) { if (x < 0 || y < 0 || x >= L || y >= H) continue; const k = id(x, y), d = (x - x0) ** 2 + (y - y0) ** 2; if (d < m && serve(k)) { m = d; r = k; } } return r; };
const seco = v => k => v.dono[k] < 0 && !FUNDO[v.chao[k]];
export function aplica(v, verbo, c) {
  const a = avalia(v, verbo, c); if (!a.ok) return a;
  if (verbo === 'levar') v.entulho[c] -= Math.min(CACAMBA, v.entulho[c]);
  else if (verbo === 'plantar') { v.arv[c] = 1; v.plantio[c] = v.ano; }
  else if (verbo === 'reformar') v.refo[v.dono[c]] = true;
  else if (verbo === 'faixa') for (const k of a.celulas) v.faixa[k] = 1;
  else if (verbo === 'trilho') { v.trilho.push({ falta: OBRA_TRILHO, de: a.celulas[0], h: v.hor[c] }); for (const k of a.celulas) { v.faixa[k] = 0; v.arv[k] = 0; if (!v.tri[k]) v.tri[k] = v.trilho.length; } }
  else if (verbo === 'derrubar' && v.dono[c] < 0) { const s = pecaElev(c); v.elev[s] = false; for (let i = 0; i < ENT_ELEV; i++) { const k = pertoDe(celElev(s)[i % 8], seco(v)); if (k >= 0) v.entulho[k]++; } }
  else if (verbo === 'derrubar') { const q = sobra(v.predios[v.dono[c]]) / a.celulas.length; v.vivo[v.dono[c]] = false; for (const k of a.celulas) { v.dono[k] = -1; v.chao[k] = 'lote'; v.entulho[k] += q; } }
  else if (verbo === 'abrir') { v.chao[c] = 'rio'; v.arv[c] = 0; v.idade[c] = 0; const q = v.entulho[c] + 2; v.entulho[c] = 0; const k = pertoDe(c, seco(v)); if (k >= 0) v.entulho[k] += q; }
  else { v.chao[c] = 'jardim'; v.faixa[c] = 0; v.idade[c] = 0; if (!v.arv[c] && hash(c, 77) < .3) { v.arv[c] = 1; v.plantio[c] = v.ano; } for (let falta = BASE; falta > 0;) { const k = pertoDe(c, k => v.entulho[k] > 0); if (k < 0) break; const q = Math.min(falta, v.entulho[k]); v.entulho[k] -= q; falta -= q; } }
  return a;
}
export function envelhece(v) {
  v.ano++; for (const t of v.trilho) t.falta--;
  for (let c = 0; c < TUDO; c++) {
    if (v.chao[c] === 'jardim' || v.chao[c] === 'rio') v.idade[c]++;
    if (!v.arv[c]) continue; if (v.arv[c] < 60) v.arv[c]++;
    if (v.arv[c] < 5 && hash(c, v.arv[c], v.plantio[c] + 300) < (v.chao[c] === 'jardim' ? .02 : .09)) v.arv[c] = 0; // muda na calcada sofre
  }
}
