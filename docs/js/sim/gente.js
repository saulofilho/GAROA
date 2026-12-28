// Quem mora no vale, quanto paga e quem precisa sair.
// O aluguel sobe quando o lugar melhora. Quem recebe o segundo aviso vai embora, a nao ser que haja moradia protegida.
import { V, transito } from './viagem.js';
import { calor } from './calor.js';
import { sorteia, responde } from './propostas.js';
import { vePorPerto } from './bichos.js';
import { PARTIDOS, base, campanha, cobra, pesquisa, retrato } from './eleicao.js';
import { roda, revisa } from './trens.js';
import { BONUS, solta, nojo } from './bonus.js';
import { L, H, TUDO, novaTerra, hash, aplica, envelhece, regiao, trilhoPronto, ELEV_X, ELEV_Y } from './terreno.js';
export const REGRA = { jardim: 4, rio: 5, teto: 75, alaga: 22, sobe: 14, desce: 9, folga: 50, volta: 40, longe: 10, luz: 8, trilho: 8, sombra: .8, torre: 45 };
export const VERBA = 146, PISO = 73, FRESCO = 43.5; // obras por ano na cidade inteira; o calor que ainda se aguenta

const meio = p => [p.x + p.w / 2, p.y + p.h / 2];

export function novaCidade() {
  const v = novaTerra();
  v.g = { fam: [], aluguel: [], renda: [], aviso: [], sairam: [], prot: {}, fora: 0 }; v.predios.forEach((p, n) => { v.g.fam[n] = p.casa ? 1 : 0; });
  v.g.base = perto(v).map(q => q?.b || 0);
  v.predios.forEach((p, n) => {
    const h = Math.min(11, v.alt[p.y * L + p.x]);
    v.g.fam[n] = p.casa ? p.andares : 0;
    v.g.aluguel[n] = 100; v.g.renda[n] = Math.round(106 + REGRA.folga * hash(n, 41) + h * 2.2) + (p.tipo === 'mansao' ? 90 : 0); v.g.aviso[n] = 0; v.g.sairam[n] = 0;
  });
  return v;
}
const total0 = novaCidade().g.fam.reduce((a, b) => a + b, 0);
export const FAMILIAS = total0;
export const vagas = v => Object.values(v.g.prot).reduce((s, p) => s + p.cap - p.tem, 0);

// quanto o lugar melhorou, visto da porta de cada casa
function perto(v) {
  const bom = new Float32Array(TUDO); for (let c = 0; c < TUDO; c++) if (v.dono[c] < 0) bom[c] = (v.chao[c] === 'rio' ? REGRA.rio : v.chao[c] === 'jardim' && v.idade[c] > 0 ? REGRA.jardim : 0) + (v.arv[c] > 8 ? REGRA.sombra : 0);
  const prot = Object.keys(v.g.prot).map(n => meio(v.predios[n])), torres = v.predios.filter(p => p.tipo === 'torre').map(meio);
  return v.predios.map((p, n) => {
    if (!v.g.fam[n] || v.g.prot[n]) return null; const [x, y] = meio(p); let b = 0, s = 0;
    for (let j = Math.max(0, Math.floor(y - 5)); j < Math.min(H, y + 5); j++) for (let i = Math.max(0, Math.floor(x - 5)); i < Math.min(L, x + 5); i++) { const q = bom[j * L + i]; if (!q) continue; const d = Math.hypot(i + .5 - x, j + .5 - y); if (d < 4.5) b += q * (1 - d / 5.5); }
    for (const [a, c] of prot) s = Math.max(s, 1 - Math.hypot(a - x, c - y) / 9);
    if (Math.abs(x - ELEV_X - .5) < 3.6 && y >= ELEV_Y && y < ELEV_Y + 32 && !v.elev[(y - ELEV_Y) >> 3]) b += REGRA.luz; // sem viaduto na janela
    const cx = x | 0, cy = y | 0; let tr = false; for (let k = -3; k <= 3 && !tr; k++) tr = !!((cy + k >= 0 && cy + k < H && trilhoPronto(v, (cy + k) * L + cx)) || (cx + k >= 0 && cx + k < L && trilhoPronto(v, cy * L + cx + k)));
    if (tr) b += REGRA.trilho;
    for (const [a, c] of torres) b += REGRA.torre * Math.max(0, 1 - Math.hypot(a - x, c - y) / 9);
    return { b: Math.min(REGRA.teto, Math.max(0, b - (v.g.base?.[n] || 0))) - (v.pragas.length ? nojo(v, x, y) : 0), s };
  });
}
// para onde o aluguel vai no proximo ano
export function previsao(v, alagou) {
  return perto(v).map((q, n) => { if (!q) return null; const alvo = 100 + q.b * (1 - .55 * Math.max(0, q.s)) - (alagou?.[n] ? REGRA.alaga : 0), a = v.g.aluguel[n]; return a + Math.max(-REGRA.desce, Math.min(REGRA.sobe, alvo - a)); });
}
function reforma(v, n) { const p = v.predios[n]; v.g.prot[n] = { cap: p.tipo === 'vazio' ? p.andares : 4, tem: 0 }; }

// vira o ano. Devolve o que aconteceu, para a tela contar
export function viraAno(v, alagou) {
  const g = v.g, prev = previsao(v, alagou), r = { sairam: [], abrigadas: 0, voltaram: 0, avisos: 0 };
  const abriga = (x, y, q) => { let ok = 0; const l = Object.entries(g.prot).filter(([, p]) => p.tem < p.cap).map(([n, p]) => [Math.hypot(meio(v.predios[n])[0] - x, meio(v.predios[n])[1] - y), p]).sort((a, b) => a[0] - b[0]); for (const [d, p] of l) while (d <= REGRA.longe && p.tem < p.cap && ok < q) { p.tem++; ok++; } return ok; };
  v.predios.forEach((p, n) => {
    if (prev[n] == null) return; g.aluguel[n] = prev[n]; const quer = g.fam[n] - g.sairam[n];
    if (!quer || prev[n] <= g.renda[n]) { g.aviso[n] = 0; return; }
    if (!g.aviso[n]) { g.aviso[n] = 1; r.avisos++; return; }
    const q = p.tipo === 'casa' ? 1 : Math.min(quer, Math.ceil(g.fam[n] / 3)), ok = abriga(...meio(p), q);
    g.sairam[n] += q; g.fora += q - ok; r.abrigadas += ok; if (q > ok) r.sairam.push([n, q - ok]);
  });
  for (const p of Object.values(g.prot)) while (g.fora > 0 && p.tem < p.cap && r.voltaram < REGRA.volta) { p.tem++; g.fora--; r.voltaram++; }
  r.foi = r.sairam.reduce((s, x) => s + x[1], 0);
  return r;
}
// vizinho expulso ou preso no transito nao apoia obra; cada trecho de Elevado derrubado poupa manutencao
export const verbaDoAno = (r, v, dia) => Math.max(PISO, VERBA + PARTIDOS[v.partido].extra + 2 * v.elev.filter(e => !e).length - Math.ceil((r?.foi || 0) / 2) - 3 * Math.max(0, Math.floor((dia - V.limite) / 5)));
export const TOLERA = Math.round(FAMILIAS * .03), SECO = 5;
const inicio = novaCidade();
export const HOJE = transito(inicio).dia, QUENTE = calor(inicio).max;
// casas alagadas, tempo por dia e calor da pior regiao
export const desfecho = (casas, v, dia, grau) => casas > SECO ? null : v.g.fora > TOLERA ? 'condominio' : dia > V.limite ? 'travada' : dia >= HOJE ? 'mesmo' : grau > FRESCO ? 'estufa' : 'garoa';
export function obra(v, verbo, c) {
  if (verbo === 'aceitar' || verbo === 'recusar') return responde(v, verbo === 'aceitar', PARTIDOS[v.partido].recusa);
  if (verbo === 'partido' || verbo === 'comicio' || verbo === 'promessa') return campanha(v, verbo, c, emCampanha(v));
  if (verbo === 'revisao') return revisa(v, c);
  if (BONUS.some(b => b.id === verbo)) return solta(v, verbo, c);
  const n = v.dono[c], a = aplica(v, verbo, c); if (a.ok && verbo === 'reformar') reforma(v, n); return a;
}

// ---------- apoio e eleicao ----------
export const emCampanha = v => v.ano % MANDATO === 0 && v.ano < PRAZO;
export const MANDATO = 4, PRAZO = 20, MINIMO = 40, N0 = 55; // eleicao a cada 4 anos; N0: casas alagadas no ano 0
const entre = x => Math.max(-1, Math.min(1, x));
// o que a cidade acha, de 0 a 100. O apoio anda devagar para la
export const humor = (v, h, foi = 0) => 38 + 30 * entre((N0 - h.n) / N0) + 18 * entre((HOJE - h.dia) / 30) + 14 * entre((QUENTE - h.grau) / 2.6) + 1.5 * v.bichos - .6 * foi - 30 * Math.min(1, v.g.fora / (TOLERA * 2));
// fecha o ano: h = { n, al: quem alagou, dia, grau }. Um lugar so, para jogo, desfazer e robos darem o mesmo resultado
export function fechaAno(v, h) {
  if (v.prop) responde(v, false, PARTIDOS[v.partido].recusa); // quem nao responde, recusou
  const r = viraAno(v, h.al); r.verba = verbaDoAno(r, v, h.dia); r.antes = v.apoio;
  v.apoio = Math.max(0, Math.min(100, v.apoio + (humor(v, h, r.foi) - v.apoio) * .3));
  if (v.ano % MANDATO === 0) r.promessa = cobra(v, h);
  r.falhas = roda(v);
  if (emCampanha(v)) { r.urna = pesquisa(v, h, ANTES, MINIMO); r.eleicao = r.urna.total >= 50; if (!r.eleicao) v.cassado = true; }
  v.comicios = []; v.ult = base(v, h);
  envelhece(v); v.bichos = vePorPerto(v).filter(b => b.veio).length; sorteia(v); return r;
}
// como a historia acaba no ano 20, ou antes
export const DEMAIS = 5; // aceitar tantas propostas assim ja e mais do mesmo
export const final = (v, h) => v.cassado ? 'cassado' : v.aceitas.length >= DEMAIS ? 'mais' : desfecho(h.n, v, h.dia, h.grau) || 'enchente';
// o retrato do ano 0, para o eleitor comparar; as casas alagadas vem da chuva original
export const ALAGA0 = [0, 0, 4, 0, 0, 8, 8, 3, 0, 27, 5, 0], ANTES = retrato(inicio, null).map((r, z) => ({ ...r, alaga: ALAGA0[z] }));
