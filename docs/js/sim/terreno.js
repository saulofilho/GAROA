// O estado da cidade e o que cada verbo faz com ela. Regras puras, sem tela.
import { novos } from './trens.js';
import { L, H, TUDO, DENTRO, id, hash, novoMapa, NO_CORREGO, CORREGO, PROX, ELEV, NO_ELEV, regiao } from './mapa.js';
export { L, H, TUDO, CEL, AREA, id, hash, regiao, distrito, dentro, DENTRO, REGIOES, MEIO, CORREGO, CORREGOS, NO_CORREGO, PROX, DESAGUA, ELEV, NO_ELEV, morro } from './mapa.js';
export const FUNDO = { rio: 2.2, canal: 2.4, lago: 3, piscina: 3.5 };
export function novaTerra() {
  const m = novoMapa(), n = TUDO, luz = new Uint8Array(n); for (const c of DENTRO) luz[c] = hash(c % L >> 2, c / L >> 2, 91) < .3 ? 1 : 0;
  return { ...m, vivo: m.predios.map(() => true), refo: m.predios.map(() => false), entulho: new Int16Array(n), faixa: new Uint8Array(n), trilho: [], tri: new Uint8Array(n), luz, elev: [true, true, true, true], extra: { ol: 0, sn: 0 }, bichos: 0, pragas: [], trens: novos(), falhas: 0 };
}
export const mora = (v, n) => v.predios[n].casa || v.refo[n];
export const montes = v => v.entulho.reduce((a, b) => a + b, 0);

export const CUSTO = { quebrar: 2, abrir: 5, derrubar: 5, reformar: 6, levar: 1, plantar: 2, faixa: 1, trilho: 24, elevado: 6, dedetizar: 4, iluminar: 1 };
export const OBRA_TRILHO = 14, ENT_ELEV = 10;
export const sobElevado = (v, c) => NO_ELEV[c] >= 0 && v.elev[pecaElev(c)];
const pecaElev = c => NO_ELEV[c] >> 1, celElev = s => ELEV.slice(s * 2, s * 2 + 2);
// a faixa se pinta em trechos de quatro celulas, no sentido da rua; o trilho segue a avenida por ate 16
const linha = (v, c, n) => { const x = c % L, y = c / L | 0, h = v.hor[c]; return Array.from({ length: n }, (_, k) => h ? id(x - x % n + k, y) : id(x, y - y % n + k)); };
// a avenida real faz curva: o trilho anda por ela, celula a celula, para os dois lados
export const avenida = (v, c, n = 16) => { const r = [c], em = new Set(r); for (let i = 0; i < r.length && r.length < n; i++) for (const d of [1, -1, L, -L]) { const k = r[i] + d; if (r.length < n && !em.has(k) && v.via[k] === 2 && v.chao[k] === 'avenida') { em.add(k); r.push(k); } } return r; };
export const trecho = (v, c) => linha(v, c, 4).filter(q => v.via[q] && v.chao[q] !== 'jardim' && v.hor[q] === v.hor[c]);
export const trilhoPronto = (v, c) => v.tri[c] && v.trilho[v.tri[c] - 1].falta <= 0;
export const CACAMBA = 10, BASE = 2; // o que o aterro leva por obra, o que cada jardim usa de base
export const sobra = p => p.w * p.h * (p.tipo === 'galpao' ? 1 : 3);
const OCUPADO = { escritorio: 'Trabalha gente aqui.', torre: 'Condomínio novo, vendido na planta.', deposito: 'Centro de distribuição. Tem contrato de 30 anos.', tapume: 'Prédio vazio, vendido a um fundo. Não está mais à sua disposição.' };
const NOME = { galpao: 'Galpão parado', garagem: 'Edifício-garagem', vazio: 'Prédio vazio' };

// uma obra pega a vizinhanca: cruz de cinco para quebrar e plantar, tres celulas de corrego para abrir
const um = (v, verbo, c) => { const x = avalia(v, verbo, c, true); return x.ok; };
const cruz = (v, verbo, c) => [c, c + 1, c - 1, c + L, c - L].filter(k => k === c || (k >= 0 && k < TUDO && Math.abs(k % L - c % L) < 2 && um(v, verbo, k)));
const rioAbaixo = (v, c) => { const r = [c], i = NO_CORREGO[c]; for (let k = PROX[i]; k >= 0 && r.length < 3 && um(v, 'abrir', CORREGO[k]); k = PROX[k]) r.push(CORREGO[k]); for (let k = i - 1; k >= 0 && PROX[k] === k + 1 && r.length < 3 && um(v, 'abrir', CORREGO[k]); k--) r.push(CORREGO[k]); return r; };
// o que aconteceria: { ok, custo, celulas, texto }
export function avalia(v, verbo, c, so = false) {
  const d = v.dono[c], p = d >= 0 ? v.predios[d] : null, ch = v.chao[c], nao = texto => ({ ok: false, celulas: p ? celulasDe(p) : [c], texto });
  const rua = v.via[c] && ch !== 'jardim';
  if (ch === 'fora') return { ok: false, celulas: [], texto: 'Aqui já é outra cidade. O prefeito é outro.' };
  const agua = q => q === 'rio' || q === 'canal' || q === 'lago' || q === 'piscina';
  if (verbo === 'faixa') {
    if (!rua) return nao('Faixa de ônibus só em rua ou avenida.');
    if (sobElevado(v, c)) return nao('Embaixo do Elevado só cabem os pilares. Use a rua do lado.');
    if (v.tri[c]) return nao('O trilho passa aqui.');
    const r = trecho(v, c); return r.every(k => v.faixa[k]) ? nao('Aqui já tem faixa.') : { ok: true, custo: CUSTO.faixa, celulas: r, texto: 'O ônibus sai do congestionamento. O carro perde uma pista.' };
  }
  if (verbo === 'trilho') {
    if (!rua || v.via[c] !== 2 || ch !== 'avenida') return nao('O trilho corre em avenida.');
    const l = avenida(v, c), no = t => ({ ok: false, celulas: l, texto: t });
    if (v.tri[c]) return no('Já tem trilho nesta avenida.');
    if (l.length < 8) return no('Esta avenida é curta demais para um trilho.');
    return { ok: true, custo: CUSTO.trilho, celulas: l, texto: `Segue a avenida e emenda com o trecho vizinho. Pronto em ${OBRA_TRILHO} meses.` };
  }
  if (verbo === 'derrubar' && sobElevado(v, c)) { return { ok: true, custo: CUSTO.elevado, celulas: celElev(pecaElev(c)), texto: `Um trecho do Elevado. ${v.elev.every(Boolean) ? 'Sem ele, a pista toda fecha.' : 'A pista já está fechada.'}` }; }
  if (verbo === 'quebrar' && sobElevado(v, c)) return nao('Embaixo do Elevado não bate sol. Nada cresce.');
  if (verbo === 'quebrar' && v.tri[c]) return nao('O trilho passa aqui.');
  if (verbo === 'plantar') {
    if (p) return nao(mora(v, d) ? 'Mora gente aqui. A muda vai na calçada.' : 'Tem um prédio aqui.');
    if (v.arv[c]) return nao(v.arv[c] > 8 ? 'Árvore crescida. Dá sombra inteira.' : `Muda de ${(v.arv[c] - 1) * 4} meses. Sombra inteira aos 3 anos.`);
    if (agua(ch)) return nao(ch === 'piscina' ? 'O piscinão. Segura a chuva, e só.' : 'Aqui é água.');
    if (sobElevado(v, c)) return nao('Embaixo do Elevado não bate sol. Nada cresce.');
    if (v.tri[c]) return nao('O trilho passa aqui.');
    return { ok: true, custo: CUSTO.plantar, celulas: so ? [c] : cruz(v, verbo, c), texto: ch === 'jardim' ? 'Mudas em terra boa. Sombra inteira em 3 anos.' : 'Mudas na calçada. Uma em cada quatro morre cedo.' };
  }
  if (verbo === 'iluminar') return !rua ? nao('Poste vai na rua.') : v.luz[c] > 0 ? nao('Este poste está aceso.') : { ok: true, custo: CUSTO.iluminar, celulas: noClarao(c), texto: 'Troca as lâmpadas em volta. Rua clara tem menos assalto.' };
  if (verbo === 'dedetizar') { const q = pragaEm(v, c); return q < 0 ? nao('Não há rato nem barata aqui.') : { ok: true, custo: CUSTO.dedetizar, celulas: [c], texto: v.pragas[q].tipo === 'rato' ? 'Ninho de ratos. Sem limpar o entulho, eles voltam.' : 'Baratas do cano. Com o córrego aberto, elas não voltam.' }; }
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
    return { ok: true, custo: CUSTO.quebrar, celulas: so ? [c] : cruz(v, verbo, c), texto: 'A chuva passa a entrar no chão.' };
  }
  if (ch === 'rio') return nao('Aqui o rio já está aberto.');
  if (agua(ch)) return nao('Este já corre a céu aberto. Os enterrados são os córregos.');
  if (NO_CORREGO[c] < 0) return nao('O córrego não passa aqui embaixo.');
  return { ok: true, custo: CUSTO.abrir, celulas: so ? [c] : rioAbaixo(v, c), texto: 'O córrego está neste ponto, dentro do cano.' };
}
export const CLARAO = 3, noClarao = c => { const r = []; for (let j = -CLARAO; j <= CLARAO; j++) for (let i = -CLARAO; i <= CLARAO; i++) { const x = c % L + i, y = (c / L | 0) + j; if (x >= 0 && y >= 0 && x < L && y < H && regiao(id(x, y)) >= 0) r.push(id(x, y)); } return r; };
export const pragaEm = (v, c) => { let m = 1e9, r = -1; v.pragas.forEach((p, i) => { for (const q of p.cano || [p.c]) { const d = Math.hypot(q % L - c % L, (q / L | 0) - (c / L | 0)); if (d < m && d <= Math.max(2, p.r)) { m = d; r = i; } } }); return r; };
export const celulasDe = p => { const r = []; for (let j = p.y; j < p.y + p.h; j++) for (let i = p.x; i < p.x + p.w; i++) r.push(id(i, j)); return r; };
const v0 = c => regiao(c) >= 0;
// a celula mais perto que serve, em aneis; o caminhao nao atravessa a cidade
const pertoDe = (c, serve, max = 14) => { const x0 = c % L, y0 = c / L | 0; let m = 1e9, r = -1; for (let a = 0; a <= max && a * a <= m; a++) for (let y = y0 - a; y <= y0 + a; y++) for (let x = x0 - a; x <= x0 + a; x += (y === y0 - a || y === y0 + a || !a) ? 1 : 2 * a) { if (x < 0 || y < 0 || x >= L || y >= H) continue; const k = id(x, y), d = (x - x0) ** 2 + (y - y0) ** 2; if (d < m && v0(k) && serve(k)) { m = d; r = k; } } return r; };
const seco = v => k => v.dono[k] < 0 && !FUNDO[v.chao[k]];
export function aplica(v, verbo, c) {
  const a = avalia(v, verbo, c); if (!a.ok) return a;
  if (verbo === 'levar') v.entulho[c] -= Math.min(CACAMBA, v.entulho[c]);
  else if (verbo === 'plantar') for (const k of a.celulas) v.arv[k] = 1;
  else if (verbo === 'iluminar') for (const k of a.celulas) v.luz[k] = 1;
  else if (verbo === 'dedetizar') v.pragas.splice(pragaEm(v, c), 1);
  else if (verbo === 'reformar') v.refo[v.dono[c]] = true;
  else if (verbo === 'faixa') for (const k of a.celulas) v.faixa[k] = 1;
  else if (verbo === 'trilho') { v.trilho.push({ falta: OBRA_TRILHO, de: c, via: a.celulas }); for (const k of a.celulas) { v.faixa[k] = 0; v.arv[k] = 0; if (!v.tri[k]) v.tri[k] = v.trilho.length; } }
  else if (verbo === 'derrubar' && v.dono[c] < 0) { const s = pecaElev(c); v.elev[s] = false; for (let i = 0; i < ENT_ELEV; i++) { const k = pertoDe(celElev(s)[i % 2], seco(v)); if (k >= 0) v.entulho[k]++; } }
  else if (verbo === 'derrubar') { const q = sobra(v.predios[v.dono[c]]) / a.celulas.length; v.vivo[v.dono[c]] = false; for (const k of a.celulas) { v.dono[k] = -1; v.chao[k] = 'lote'; v.entulho[k] += q; } }
  else if (verbo === 'abrir') for (const c of a.celulas) { v.chao[c] = 'rio'; v.arv[c] = 0; v.idade[c] = 0; const q = v.entulho[c] + 2; v.entulho[c] = 0; const k = pertoDe(c, seco(v)); if (k >= 0) v.entulho[k] += q; }
  else for (const c of a.celulas) { v.chao[c] = 'jardim'; v.faixa[c] = 0; v.idade[c] = 0; if (!v.arv[c] && hash(c, 77) < .3) v.arv[c] = 1; for (let falta = BASE; falta > 0;) { const k = pertoDe(c, k => v.entulho[k] > 0); if (k < 0) break; const q = Math.min(falta, v.entulho[k]); v.entulho[k] -= q; falta -= q; } }
  return a;
}
// o tempo do verde: chamado a cada quatro meses. Muda em calcada sofre
export function cresce(v, sorte) {
  for (const c of DENTRO) {
    if ((v.chao[c] === 'jardim' || v.chao[c] === 'rio') && v.idade[c] < 200) v.idade[c]++;
    if (!v.arv[c]) continue; if (v.arv[c] < 60) v.arv[c]++;
    if (v.arv[c] < 5 && hash(c, sorte, 300) < (v.chao[c] === 'jardim' ? .02 : .09)) v.arv[c] = 0;
  }
}
