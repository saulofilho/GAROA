// O mandato: a cidade que o prefeito recebe ja quebrada, e o que acontece com ela mes a mes, faca ele algo ou nao.
// Tudo o que e sorteado sai de v.semente, para a mesma partida poder ser repetida nos testes.
import { V, transito } from './viagem.js';
import { calor } from './calor.js';
import { PROPOSTAS, sorteia } from './propostas.js';
import { vePorPerto } from './bichos.js';
import { base, campanha, cobra, pesquisa, retrato } from './eleicao.js';
import { roda, revisa, atraso, custoRevisao } from './trens.js';
import { CRISES, nojo, alastra } from './crises.js';
import { novoCrime, mesDeCrime, media as crimeMedio, policia, MENSAL_BASE, BASES } from './crime.js';
import { mesDaRua, rua, gente as naRua, OPERACAO, CUIDAR, MENSAL_CUIDAR, CHEIA } from './rua.js';
import { PREFEITOS } from './prefeitos.js';
import { L, H, TUDO, DENTRO, CORREGO, novaTerra, hash, aplica, avalia, cresce, regiao, trilhoPronto, ELEV, montes, CUSTO, REGIOES } from './terreno.js';
export { PREFEITOS };
export const REGRA = { jardim: 4, rio: 4, teto: 75, alaga: 22, sobe: 14, desce: 9, folga: 50, volta: 25, longe: 12, luz: 8, trilho: 8, sombra: .8, torre: 45 };
export const VEREADORES = 55, MAIORIA = 28, TERCO = 19, MANDATO = 48, FIM = 96, ELEICAO = 45, MINIMO = 42; // meses; TERCO: com menos que isto o impeachment passa
export const FRESCO = 43.2, SECO = 25, MEDO = 40; // as metas: calor, casas alagadas, crime
const meio = p => [p.x + p.w / 2, p.y + p.h / 2], prende = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));

export function novaCidade(prefeito = 0, semente = 1) {
  const v = novaTerra(), pf = PREFEITOS[prefeito];
  v.g = { fam: [], aluguel: [], renda: [], aviso: [], sairam: [], prot: {}, fora: 0 }; v.predios.forEach((p, n) => { v.g.fam[n] = p.casa ? p.andares : 0; });
  v.g.base = perto(v).map(q => q?.b || 0);
  v.predios.forEach((p, n) => { v.g.aluguel[n] = 100; v.g.renda[n] = Math.round(108 + REGRA.folga * hash(n, 41) + Math.min(11, v.alt[p.y * L + p.x]) * 2) + (p.tipo === 'mansao' ? 90 : 0); v.g.aviso[n] = 0; v.g.sairam[n] = 0; });
  Object.assign(v, { prefeito, semente, dado: 0, mes: 0, caixa: pf.caixa, apoio: pf.apoio, camara: pf.camara, gula: pf.gula, repasse: 0, roubado: 0, vermelho: 0, crise: 0, agua: 40, comicios: [], promessa: null, mandatos: 1, carta: null, viu: [], aceitas: [], usou: {}, ult: null, hist: [], alagou: {}, fim: null, contas: null, crises: 0, viaturas: 3, temporal: 0, focos: [] });
  // a cidade ja chega no caos: lixo na rua, rato, barata e um sentimento geral de que alguem sumiu com o dinheiro
  for (const c of DENTRO) if (v.dono[c] < 0 && (v.via[c] || v.chao[c] === 'lote') && v.chao[c] !== 'canal' && hash(c, semente, 90) < .034) v.entulho[c] = 1 + (hash(c, 92) * 3 | 0);
  v.crime = novoCrime(v); const m = DENTRO.filter(c => v.entulho[c]), a = m[hash(semente, 93) * m.length | 0], b = hash(semente, 94) * (CORREGO.length - 14) | 0;
  v.pragas.push({ tipo: 'rato', c: a, r: 5, mes: 0 }, { tipo: 'barata', c: CORREGO[b], r: 0, mes: 0, cano: CORREGO.slice(b, b + 14) }); return v;
}
export const sorte = v => hash(v.semente, v.dado++, 777);
export const vagas = v => Object.values(v.g.prot).reduce((s, p) => s + p.cap - p.tem, 0);

// ---------- aluguel ----------
function perto(v) {
  const bom = new Float32Array(TUDO); for (const c of DENTRO) if (v.dono[c] < 0) bom[c] = (v.chao[c] === 'rio' ? REGRA.rio : v.chao[c] === 'jardim' && v.idade[c] > 0 ? REGRA.jardim : 0) + (v.arv[c] > 8 ? REGRA.sombra : 0);
  const prot = Object.keys(v.g.prot).map(n => meio(v.predios[n])), torres = v.predios.filter(p => p.tipo === 'torre').map(meio), semVia = ELEV.filter((_, i) => !v.elev[i >> 1]), bonde = new Uint8Array(TUDO); for (const t of v.trilho) if (t.falta <= 0) for (const c of t.via) for (let k = -3; k <= 3; k++) for (const q of [c + k, c + k * L]) if (q >= 0 && q < TUDO) bonde[q] = 1;
  return v.predios.map((p, n) => {
    if (!v.g.fam[n] || v.g.prot[n]) return null; const [x, y] = meio(p); let b = 0, s = 0;
    for (let j = Math.max(0, Math.floor(y - 5)); j < Math.min(H, y + 5); j++) for (let i = Math.max(0, Math.floor(x - 5)); i < Math.min(L, x + 5); i++) { const q = bom[j * L + i]; if (!q) continue; const d = Math.hypot(i + .5 - x, j + .5 - y); if (d < 4.5) b += q * (1 - d / 5.5); }
    for (const [a, c] of prot) s = Math.max(s, 1 - Math.hypot(a - x, c - y) / 9);
    if (semVia.some(c => Math.hypot(c % L + .5 - x, (c / L | 0) + .5 - y) < 4)) b += REGRA.luz; // sem viaduto na janela
    if (bonde[(y | 0) * L + (x | 0)]) b += REGRA.trilho;
    for (const [a, c] of torres) b += REGRA.torre * Math.max(0, 1 - Math.hypot(a - x, c - y) / 9);
    return { b: Math.min(REGRA.teto, Math.max(0, b - (v.g.base?.[n] || 0))) - (v.pragas.length ? nojo(v, x, y) : 0), s };
  });
}
export function previsao(v) {
  return perto(v).map((q, n) => { if (!q) return null; const alvo = 100 + q.b * (1 - .55 * Math.max(0, q.s)) - (v.alagou[n] > v.mes - 12 ? REGRA.alaga : 0), a = v.g.aluguel[n]; return a + Math.max(-REGRA.desce, Math.min(REGRA.sobe, alvo - a)); });
}
function reforma(v, n) { const p = v.predios[n]; v.g.prot[n] = { cap: p.tipo === 'vazio' ? p.andares : 4, tem: 0 }; }
// a cada seis meses o aluguel e revisto. Quem recebe o segundo aviso vai embora, a nao ser que haja moradia protegida
export function viraAluguel(v) {
  const g = v.g, prev = previsao(v), r = { sairam: [], abrigadas: 0, voltaram: 0, avisos: 0 };
  const abriga = (x, y, q) => { let ok = 0; const l = Object.entries(g.prot).filter(([, p]) => p.tem < p.cap).map(([n, p]) => [Math.hypot(meio(v.predios[n])[0] - x, meio(v.predios[n])[1] - y), p]).sort((a, b) => a[0] - b[0]); for (const [d, p] of l) while (d <= REGRA.longe && p.tem < p.cap && ok < q) { p.tem++; ok++; } return ok; };
  v.predios.forEach((p, n) => {
    if (prev[n] == null) return; g.aluguel[n] = prev[n]; const quer = g.fam[n] - g.sairam[n]; if (!quer || prev[n] <= g.renda[n]) { g.aviso[n] = 0; return; }
    if (!g.aviso[n]) { g.aviso[n] = 1; r.avisos++; return; }
    const q = p.tipo === 'casa' ? 1 : Math.min(quer, Math.ceil(g.fam[n] / 3)), ok = abriga(...meio(p), q); g.sairam[n] += q; g.fora += q - ok; r.abrigadas += ok; if (q > ok) r.sairam.push([n, q - ok]);
  });
  for (const p of Object.values(g.prot)) while (g.fora > 0 && p.tem < p.cap && r.voltaram < REGRA.volta) { p.tem++; g.fora--; r.voltaram++; }
  r.foi = r.sairam.reduce((s, x) => s + x[1], 0); return r;
}

// ---------- como a cidade estava no primeiro dia ----------
const inicio = novaCidade();
export const FAMILIAS = inicio.g.fam.reduce((a, b) => a + b, 0), TOLERA = Math.round(FAMILIAS * .03);
export const HOJE = transito(inicio).dia, QUENTE = calor(inicio).max, CRIME0 = Math.round(crimeMedio(inicio)), VIAGEM = HOJE - 2;
export const ALAGA0 = [0, 14, 0, 4, 0, 4, 0, 2, 3, 0, 4, 0], N0 = ALAGA0.reduce((a, b) => a + b, 0), ANTES = retrato(inicio, null).map((r, z) => ({ ...r, alaga: ALAGA0[z] }));

// ---------- dinheiro ----------
export const preco = (v, verbo, custo) => { const p = PREFEITOS[v.prefeito], verde = ['abrir', 'plantar', 'quebrar'].includes(verbo) ? p.verde : 1; return Math.round(custo * verde * (1 + p.sobre + v.gula * .003) * 10) / 10; };
// o extrato do mes, em milhoes: o que entra, o que a cidade gasta so para ficar de pe, e o que some no caminho
export function extrato(v) {
  const imposto = 46 * (1 - v.g.fora / FAMILIAS) * (.82 + .0032 * v.apoio), repasse = v.repasse ? 0 : 7, conta = 13.5 + .15 * (v.mes / 12) * (v.mes / 12) + Math.min(8, montes(v) * .012) + crimeMedio(v) * .045 + MENSAL_BASE * v.crime.base.reduce((a, b) => a + b, 0) + v.pragas.length * .4 + MENSAL_CUIDAR * v.focos.filter(f => f.cuida).length + 1.5 * v.trens.filter(t => t.falha).length;
  const roubo = (imposto + repasse) * (.06 + .42 * v.gula / 100); return { imposto, repasse, conta, roubo, saldo: imposto + repasse - conta - roubo };
}

// ---------- o que o prefeito faz ----------
export const ORDENS = ['base', 'fecha', 'comum', 'limpa'], CAMARA = { auditar: 8, emenda: 12, denunciar: 0 }, ESPERA = 4;
export const emCampanha = v => v.mandatos === 1 && v.mes >= ELEICAO - 6 && v.mes < ELEICAO && !v.fim;
export const faltaEsperar = (v, q) => Math.max(0, (v.usou[q] ?? -99) + ESPERA - v.mes);
const somaCamara = (v, n) => { v.camara = Math.round(prende(v.camara + n, 0, VEREADORES)); }, somaApoio = (v, n) => { v.apoio = prende(v.apoio + n); }, somaGula = (v, n) => { v.gula = prende(v.gula + n, 3, 100); };
// quanto custa hoje, sem fazer: { ok, custo, texto, celulas }
export function veja(v, verbo, c) { const a = avalia(v, verbo, c); return a.ok ? { ...a, custo: preco(v, verbo, a.custo) } : a; }
export function obra(v, verbo, c) {
  const nao = texto => ({ ok: false, custo: 0, celulas: [], texto }), paga = a => { if (a.ok) v.caixa -= a.custo; return a; }; if (v.fim) return nao('Seu mandato acabou.');
  if (verbo === 'aceitar' || verbo === 'recusar') return responde(v, verbo === 'aceitar');
  if (verbo === 'comicio' || verbo === 'promessa') { if (verbo === 'comicio' && v.caixa < 6) return nao('Não há dinheiro para isto.'); return paga(campanha(v, verbo, c, emCampanha(v))); }
  if (verbo === 'revisao') { if (custoRevisao(v.trens[c]) > v.caixa) return nao('Não há dinheiro para isto.'); return paga(revisa(v, c)); }
  if (verbo === 'operacao' || verbo === 'cuidar') { const f = verbo === 'operacao' ? faltaEsperar(v, verbo) : 0; if (f) return nao('Ainda é cedo para repetir isto.'); if ((verbo === 'operacao' ? OPERACAO : CUIDAR) > v.caixa) return nao('Não há dinheiro para isto.'); const a = rua(v, verbo, c); if (a.ok && verbo === 'operacao') v.usou.operacao = v.mes; return paga(a); }
  if (ORDENS.includes(verbo)) { const w = { crime: structuredClone(v.crime), camara: v.camara }, a = policia(w, verbo, c); if (!a.ok) return a; if (a.custo > v.caixa) return nao('Não há dinheiro para isto.'); v.crime = w.crime; v.camara = w.camara; return paga(a); }
  if (verbo in CAMARA) {
    const f = faltaEsperar(v, verbo); if (f) return nao('Ainda é cedo para repetir isto.'); if (CAMARA[verbo] > v.caixa) return nao('Não há dinheiro para isto.'); v.usou[verbo] = v.mes; v.caixa -= CAMARA[verbo];
    if (verbo === 'auditar') { const volta = Math.round(v.roubado * .12); somaGula(v, -14); somaCamara(v, -5); v.caixa += volta; v.roubado -= volta; return { ok: true, custo: CAMARA.auditar - volta, celulas: [], texto: `A auditoria achou R$ ${volta} mi dentro de uma empresa de brindes. Cinco vereadores romperam com você.` }; }
    if (verbo === 'emenda') { somaGula(v, 5); somaCamara(v, 7); return { ok: true, custo: CAMARA.emenda, celulas: [], texto: 'Sete vereadores descobriram que sempre acreditaram em você.' }; }
    somaApoio(v, 4); somaGula(v, -6); somaCamara(v, -4); v.repasse = Math.max(v.repasse, 5); return { ok: true, custo: 0, celulas: [], texto: 'O povo aplaudiu. O repasse do estado parou por 5 meses.' };
  }
  const p = veja(v, verbo, c); if (!p.ok) return p; if (p.custo > v.caixa) return nao('Não há dinheiro para isto.');
  const n = v.dono[c], a = aplica(v, verbo, c); if (verbo === 'reformar') reforma(v, n); v.caixa -= p.custo; return { ...a, custo: p.custo };
}
// o jogador viu o assalto a tempo e mandou a viatura
export const VIATURAS = 3; // por mes
export function viatura(v, r) {
  if (!(v.viaturas > 0)) return { ok: false, falta: true, texto: 'Não há viatura livre este mês.' }; v.viaturas--;
  const k = v.crime; if (r.arrego) { somaApoio(v, -.6); k.podre[r.z] = Math.min(100, k.podre[r.z] + 1); return { ok: false, texto: 'A viatura parou, conversou e deixou a moto ir. Teve arrego.' }; }
  k.indice[r.z] = Math.max(4, k.indice[r.z] - 2.5); somaApoio(v, .5); return { ok: true, texto: 'A viatura chegou a tempo. O celular voltou para o dono.' };
}

// ---------- quem bate na porta ----------
// cada carta tem duas respostas; quem nao responde em tres meses fica com a segunda
export const PRAZO_CARTA = 3;
const CARTAS = {
  emenda: { quem: 'Líder do governo', titulo: 'Os vereadores querem conversar', peso: 3, abre: (v, h) => ({ valor: 8 + Math.round(h * 8 + v.gula * .08) }), texto: k => `Pedem R$ ${k.valor} mi em emendas para uma praça que já existe. Sem isso, votam contra.`, sim: k => `Pagar R$ ${k.valor} mi`, nao: 'Recusar',
    aceita: (v, k) => { v.caixa -= k.valor; somaCamara(v, 5); somaGula(v, 5); return 'A praça ganhou uma segunda inauguração.'; }, recusa: (v) => { somaCamara(v, -3); somaApoio(v, 2); return 'Três vereadores passaram a fazer discurso contra você.'; } },
  repasse: { quem: 'Deputado do partido', titulo: 'O repasse do estado empacou', peso: 2.2, quando: v => !v.repasse, abre: (v, h) => ({ valor: 7 + Math.round(h * 6) }), texto: k => `Os deputados seguram a verba até sair R$ ${k.valor} mi para o instituto do cunhado de um deles.`, sim: k => `Pagar R$ ${k.valor} mi`, nao: 'Não pagar',
    aceita: (v, k) => { v.caixa -= k.valor; somaGula(v, 7); return 'O repasse andou. O instituto também.'; }, recusa: v => { v.repasse = 6; somaApoio(v, 2); return 'Sem repasse por 6 meses.'; } },
  desvio: { quem: 'Controladoria', titulo: 'Sumiu dinheiro da obra', peso: 2.4, abre: (v, h) => { const x = Math.min(Math.max(2, Math.round(4 + h * 8 + v.gula * .1)), Math.max(2, Math.round(v.caixa * .3))); v.caixa -= x; v.roubado += x; return { valor: x }; }, texto: k => `R$ ${k.valor} mi saíram do caixa para uma empresa aberta ontem. A empresa é de um assessor de vereador.`, sim: () => 'Abrir processo', nao: 'Deixar quieto',
    aceita: (v, k) => { const x = Math.round(k.valor * .5); v.caixa += x; v.roubado -= x; somaGula(v, -6); somaCamara(v, -4); return `Voltaram R$ ${x} mi. Quatro vereadores ficaram ofendidos.`; }, recusa: v => { somaGula(v, 6); somaApoio(v, -3); return 'Ficou quieto. O jornal, não.'; } },
  arrego: { quem: 'Comando da região', titulo: 'A delegacia pediu um agrado', peso: 2, abre: (v, h) => ({ valor: 5 + Math.round(h * 4), z: v.crime.podre.indexOf(Math.max(...v.crime.podre)) }), texto: k => `Em ${REGIOES[k.z]}, a ronda só sai com R$ ${k.valor} mi por fora. Sem isso, a rua fica por conta das motos.`, sim: k => `Pagar R$ ${k.valor} mi`, nao: 'Recusar',
    aceita: (v, k) => { v.caixa -= k.valor; v.crime.indice[k.z] = Math.max(4, v.crime.indice[k.z] - 12); v.crime.podre[k.z] = Math.min(100, v.crime.podre[k.z] + 18); return 'A ronda saiu. Mês que vem o preço é outro.'; }, recusa: (v, k) => { v.crime.indice[k.z] = Math.min(96, v.crime.indice[k.z] + 9); return 'A ronda não saiu, e os assaltos subiram.'; } },
  gravacao: { quem: 'Jornal da noite', titulo: 'Vazou um áudio seu', peso: 0, texto: () => 'Uma voz muito parecida com a sua combina o preço do cimento. O jornal quer ouvir você antes de publicar.', abre: (v, h) => ({ valor: 12 + Math.round(h * 8) }), sim: k => `Calar por R$ ${k.valor} mi`, nao: 'Negar tudo',
    aceita: (v, k) => { v.caixa -= k.valor; somaGula(v, 5); return 'O áudio sumiu. Você deve um favor.'; }, recusa: v => { somaApoio(v, -9); return 'Ninguém acreditou que era montagem.'; } },
  projeto: { peso: 3, abre: (v, h) => sorteia(v, () => sorte(v)), sim: k => `Aceitar: R$ ${PROPOSTAS[k.i].obras} mi`, nao: 'Recusar',
    aceita: (v, k) => { const p = PROPOSTAS[k.i]; p.faz(v, k.celulas); v.caixa += p.obras; v.viu.push(k.i); v.aceitas.push(k.i); somaCamara(v, 6); somaGula(v, 6); somaApoio(v, 2); return p.depois; }, recusa: (v, k) => { v.viu.push(k.i); somaCamara(v, PREFEITOS[v.prefeito].recusa); return 'Recusado. A Câmara vai lembrar disso.'; } },
};
// o que a tela mostra da carta aberta
export function carta(v) { const k = v.carta; if (!k) return null; const t = CARTAS[k.tipo], p = k.tipo === 'projeto' ? PROPOSTAS[k.i] : null; return { tipo: k.tipo, quem: p ? p.quem : t.quem, titulo: p ? p.titulo : t.titulo, texto: p ? p.texto : t.texto(k), sim: t.sim(k), nao: t.nao, celulas: k.celulas, caro: !p && k.tipo !== 'desvio' && k.valor > v.caixa, prazo: k.ate - v.mes }; }
export function responde(v, sim) { const k = v.carta; if (!k) return { ok: false, custo: 0, celulas: [], texto: '' }; const c = carta(v); if (sim && c.caro) return { ok: false, custo: 0, celulas: [], texto: 'Não há dinheiro para isto.' }; v.carta = null; return { ok: true, custo: 0, celulas: k.celulas || [], tipo: k.tipo, texto: CARTAS[k.tipo][sim ? 'aceita' : 'recusa'](v, k) }; }
export function poeCarta(v, tipo) { const k = CARTAS[tipo].abre(v, sorte(v)); if (!k) return false; v.carta = { tipo, ate: v.mes + PRAZO_CARTA, ...k }; return true; }
function baterNaPorta(v) {
  if (v.carta || v.mes < 1) return; const pf = PREFEITOS[v.prefeito]; if (pf.escandalo && sorte(v) < pf.escandalo * pf.ritmo) return poeCarta(v, 'gravacao'); if (sorte(v) > .34) return;
  const l = Object.entries(CARTAS).filter(([, t]) => t.peso && (!t.quando || t.quando(v))); let x = sorte(v) * l.reduce((s, [, t]) => s + t.peso, 0); for (const [n, t] of l) if ((x -= t.peso) < 0) return poeCarta(v, n);
}

// ---------- o mes ----------
const CHOVE = [.8, .75, .6, .28, .12, .08, .06, .07, .2, .4, .5, .7]; // a chance de temporal em cada mes
export const anoDe = v => v.mes / 12 | 0;
const entre = x => Math.max(-1, Math.min(1, x));
// o que a cidade acha, de 0 a 100. O apoio anda devagar para la
export const humor = (v, h) => prende(56 + 15 * (1 - 2 * Math.min(1, v.agua / 42)) + 14 * entre((HOJE - h.dia) / 22) + 10 * entre((QUENTE - h.grau) / 2.4) + 16 * entre((CRIME0 - h.crime) / 18) + 1.2 * v.bichos - 22 * Math.min(1, v.g.fora / (TOLERA * 2)) - Math.min(8, 2 * v.pragas.length) - Math.min(12, naRua(v) / 25) - Math.min(7, montes(v) / 60) - (v.caixa < 0 ? 6 : 0));
// as cinco metas da garoa
export const metas = (v, h) => [['agua', v.agua <= SECO, Math.round(v.agua)], ['fora', v.g.fora <= TOLERA, v.g.fora], ['dia', h.dia <= VIAGEM, h.dia], ['grau', h.grau <= FRESCO, h.grau], ['crime', h.crime <= MEDO, Math.round(h.crime)]];
export const olha = v => ({ dia: transito(v).dia, grau: calor(v).max, crime: crimeMedio(v) });
// o temporal acabou: quem alagou, e a lama que ficou
export function depoisDaChuva(v, al, mm) {
  let n = 0; al.forEach((a, k) => { if (a) { v.alagou[k] = v.mes; n++; } }); v.agua += (n - v.agua) * (mm > 95 ? .45 : .2); let lama = 0;
  al.forEach((a, k) => { if (!a) return; const p = v.predios[k], c = [L, -L, 1, -1].map(d => p.y * L + p.x + d).find(q => v.dono[q] < 0 && v.via[q] && v.chao[q] !== 'canal'); if (c != null && hash(c, v.mes, 95) < .6) { v.entulho[c]++; lama++; } });
  const multa = Math.round(n * .25 * 10) / 10; v.caixa -= multa; somaApoio(v, -Math.min(6, n * .09)); return { n, lama, multa };
}
export const mmDoMes = (v, h) => Math.round(60 + 54 * h + 3.5 * anoDe(v) + ([0, 1, 11].includes(v.mes % 12) ? 14 : 0));
// vira o mes. h: { dia, grau, crime } medidos agora. Devolve o que aconteceu; o temporal, a tela e que roda
export function viraMes(v, h = olha(v)) {
  const r = { crises: [], roubos: [], falhas: [], chuva: 0, avisos: [] }, pf = PREFEITOS[v.prefeito]; if (v.fim) return r; const e = extrato(v);
  v.contas = e; v.caixa += e.saldo; v.roubado += e.roubo; v.mes++; if (v.repasse) v.repasse--;
  // o que piora sozinho: lixo, lampada, gula e fidelidade
  somaGula(v, .4 * pf.ritmo); { const x = sorte(v), quer = 6 + v.apoio * .42; if (x < .7) somaCamara(v, v.camara > quer ? -1 : v.camara < quer - 2 ? 1 : 0); } const y = anoDe(v); // vereador segue pesquisa
  for (let i = 0; i < 4 + y; i++) { const c = DENTRO[sorte(v) * DENTRO.length | 0]; if (v.dono[c] < 0 && v.via[c] && v.chao[c] !== 'jardim' && v.chao[c] !== 'canal') v.entulho[c] += 1 + (sorte(v) * 2 | 0); }
  for (const c of DENTRO) if (v.luz[c] && hash(c, v.mes, v.semente) < .004) v.luz[c] = 0;
  for (const t of v.trilho) t.falta--; if (v.mes % 4 === 0) cresce(v, v.mes); alastra(v); r.falhas = roda(v, () => sorte(v)); r.roubos = mesDeCrime(v, () => sorte(v), pf.ritmo); r.rua = mesDaRua(v, () => sorte(v));
  if (v.mes % 6 === 0) r.aluguel = viraAluguel(v);
  // o que cai do ceu, do cano ou do espaco
  if (v.mes === 1 || sorte(v) < CHOVE[(v.mes - 1) % 12]) r.chuva = v.mes === 1 ? 112 : mmDoMes(v, sorte(v)); else v.agua *= .985;
  if (v.mes > 2 && sorte(v) < .26 + .025 * y) { const l = CRISES.filter(q => q.peso && (!q.so || q.so.includes((v.mes - 1) % 12)) && (v.pragas.length < 6 || !['rato', 'barata'].includes(q.id))); let x = sorte(v) * l.reduce((s, q) => s + q.peso, 0), q = l.find(k => (x -= k.peso) < 0); if (q) r.crises.push(solta(v, q.id)); }
  if (v.carta && v.mes >= v.carta.ate) r.venceu = responde(v, false); baterNaPorta(v);
  // a politica
  v.bichos = vePorPerto(v).filter(b => b.veio).length; v.apoio = prende(v.apoio + (humor(v, h) - v.apoio) * .06);
  if (v.promessa && v.mes === v.promessa.mes + 14) r.promessa = cobra(v, { ...h, n: Math.round(v.agua) });
  v.vermelho = v.caixa < 0 ? v.vermelho + 1 : 0; v.crise = v.camara < TERCO && v.apoio < 27 ? v.crise + 1 : 0;
  if (v.mes === ELEICAO && v.mandatos === 1) { r.urna = pesquisa(v, { al: alagadasNoAno(v) }, ANTES, MINIMO); r.eleicao = r.urna.total >= 50; v.comicios = []; if (r.eleicao) v.mandatos = 2; else v.fim = 'cassado'; }
  if (!v.fim && v.vermelho >= 5) v.fim = 'falencia'; if (!v.fim && v.crise >= 4) v.fim = 'impeachment'; if (!v.fim && v.mes >= FIM) v.fim = final(v, h);
  if (v.mes % 3 === 0 || v.fim) v.hist.push({ mes: v.mes, agua: Math.round(v.agua), fora: v.g.fora, dia: h.dia, grau: +h.grau.toFixed(1), crime: Math.round(h.crime), caixa: Math.round(v.caixa), apoio: Math.round(v.apoio) });
  v.ult = base(v, { ...h, n: Math.round(v.agua) }); return r;
}
export const alagadasNoAno = v => { const a = []; for (const n in v.alagou) if (v.alagou[n] > v.mes - 12) a[n] = 1; return a; };
export function solta(v, qual, c) {
  const q = CRISES.find(k => k.id === qual); if (c == null) { const vivas = DENTRO.filter(k => k < 100 * L); c = vivas[sorte(v) * vivas.length | 0]; if (qual === 'rato') { const m = DENTRO.filter(k => v.entulho[k] > 0); if (m.length) c = m[sorte(v) * m.length | 0]; } }
  const r = q.faz(v, c, sorte(v)); v.crises++; if (r.multa) v.caixa -= r.multa; if (r.apoio) somaApoio(v, r.apoio); return { id: qual, c, ...r };
}
// como a historia acaba no mes 96
export const DEMAIS = 5;
export function final(v, h) { if (v.aceitas.length >= DEMAIS) return 'mais'; const m = Object.fromEntries(metas(v, h).map(([n, ok]) => [n, ok])); return !m.agua ? 'enchente' : !m.fora ? 'condominio' : !m.crime ? 'medo' : !m.dia ? 'travada' : !m.grau ? 'estufa' : naRua(v) >= CHEIA ? 'calcada' : 'garoa'; }

// ---------- guardar e abrir ----------
const FORA = ['alt']; // o relevo nunca muda
export function guarda(v) { const o = {}; for (const [k, x] of Object.entries(v)) if (!FORA.includes(k)) o[k] = ArrayBuffer.isView(x) ? { t: x.constructor.name, d: aperta(x) } : k === 'chao' ? { t: 'chao', d: aperta(x) } : x; return JSON.stringify(o); }
const aperta = a => { const r = []; let n = 0; for (let i = 0; i < a.length; i++) { n++; if (a[i] !== a[i + 1]) { r.push(a[i], n); n = 0; } } return r; }, solto = d => { const r = []; for (let i = 0; i < d.length; i += 2) for (let k = 0; k < d[i + 1]; k++) r.push(d[i]); return r; };
const TIPOS_A = { Uint8Array, Int8Array, Int16Array, Float32Array, Float64Array };
export function abre(s) { const o = JSON.parse(s), v = { alt: novaTerra().alt }; for (const [k, x] of Object.entries(o)) v[k] = x && x.t === 'chao' ? solto(x.d) : x && TIPOS_A[x.t] ? TIPOS_A[x.t].from(solto(x.d)) : x; v.focos ||= []; /* partida de antes da epidemia */ for (const k of ['aluguel', 'renda']) v.g[k] = v.g[k].map(Number); return v; }
