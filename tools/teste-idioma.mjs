// Toda frase do jogo tem versao em ingles? Varre as frases fixas dos arquivos, preenche as que tem variavel e joga um mandato.
import { readFileSync } from 'node:fs';
import { traduz, faltam } from '../docs/js/textos.js';
import * as G from '../docs/js/sim/gente.js';
import { avalia, TUDO, CUSTO, cresce, REGIOES } from '../docs/js/sim/terreno.js';
import { PROPOSTAS } from '../docs/js/sim/propostas.js';
import { BICHOS } from '../docs/js/sim/bichos.js';
import { CRISES } from '../docs/js/sim/crises.js';
import * as Rua from '../docs/js/sim/rua.js';
import { PREFEITOS } from '../docs/js/sim/prefeitos.js';
import { FICHA } from '../docs/js/tela/personagens.js';
import { PASSOS } from '../docs/js/tela/guia.js';
const ler = f => readFileSync(new URL('../docs/' + f, import.meta.url), 'utf8');
let n = 0; const ve = s => { n++; traduz(String(s)); }, frase = s => /^[A-ZÁÉÍÓÚÂÊÔ][^=<>{};$]*[a-zà-ú.?!°%]$/.test(s) && /[a-zà-ú]{3}/.test(s) && !/^(BUTTON|Arrow|Enter|Escape|English|Português|Plex|MacIntel|Uint|Int|Float|Pode)/.test(s);
// ---------- o que esta escrito nos arquivos ----------
const h = ler('index.html').replace(/<(style|script|head)[^]*?<\/\1>/g, ''); for (const m of h.slice(h.indexOf('<header')).matchAll(/>([^<>]+)</g)) ve(m[1]); for (const m of h.matchAll(/(?:title|aria-label)="([^"]+)"/g)) ve(m[1]);
for (const f of ['js/jogo.js', 'js/tela/app.js', 'js/tela/planeta.js', 'js/sim/gente.js', 'js/sim/crime.js', 'js/sim/eleicao.js', 'js/sim/trens.js', 'js/sim/crises.js', 'js/sim/terreno.js']) {
  const s = ler(f).replace(/^\s*\/\/.*$/gm, ''); for (const m of s.matchAll(/'([^'\n]{3,})'/g)) if (frase(m[1].trim())) ve(m[1].trim());
  for (const m of s.matchAll(/`((?:[^`$]|\$\{(?:[^{}`]|`[^`]*`)*\})+)`/g)) { // as frases com variavel, no singular e no plural
    if (!/^[A-ZÁÉÍÓÚÂÊÔ]/.test(m[1]) || !/[a-zà-ú]{3}/.test(m[1].replace(/\$\{[^}]*\}/g, ''))) continue;
    for (const um of [0, 1]) { const t = m[1].replace(/\$\{((?:[^{}`]|`[^`]*`)*)\}/g, (_, e) => { const p = /plural\([^']*'([^']*)', '([^']*)'\)/.exec(e); return p ? (um ? '1 ' + p[1] : '7 ' + p[2]) : /data\(/.test(e) ? 'março de 2029' : /REGIOES|NOME_CRISE/.test(e) ? 'Solapa' : /relogio/.test(e) ? '2h38' : /\?|\.texto|FALHOU|SE\[|\.quem|\bnome\b|\.erro|Object|NOME/.test(e) ? '§' : '7'; }); if (!t.includes('§') && !/[<>=]/.test(t)) ve(t.trim()); }
  }
}
for (const m of ler('js/tela/estilos.js').matchAll(/nome: '([^']+)', frase: '([^']+)'/g)) { ve(m[1]); ve(m[2]); }
for (const p of PASSOS) [p.titulo, p.texto, p.sim || ''].forEach(ve); for (const r of REGIOES) ve(r);
for (const f of Object.values(FICHA)) f.slice(0, 3).forEach(ve);
for (const p of PREFEITOS) [p.nome, p.quem, p.lema, p.bom, p.ruim, ...Object.keys(p.atributos), `${p.quem} venceu com 60%. Mais 4 anos.`, `${p.quem} venceu com 60%. Você perdeu a eleição.`].forEach(ve);
for (const p of PROPOSTAS) [p.quem, p.titulo, p.texto, p.depois].forEach(ve); for (const b of BICHOS) { ve(b.nome); ve(` 3${b.un || ''} de ${b.meta}${b.un || ''} ${b.quer}.`); } for (const q of CRISES) ve(q.nome);
for (const t of ['Jussara da Van, Agente de saúde', 'Solapa: 60 pessoas na calçada. Mês que vem, mais 7.', 'Solapa: 60 pessoas na calçada. Mês que vem, menos 7.', 'O que empurra: 1 prédio abandonado e 60% das ruas no escuro.', 'O que empurra: 3 prédios abandonados e 60% das ruas no escuro.', 'Cuidar: R$ 12 mi', 'Mandar a polícia: R$ 4 mi', 'Mandar a polícia: espere 1 mês', 'Mandar a polícia: espere 3 meses', 'Revisar: R$ 5 mi', '96% das ruas no escuro', '1 prédio abandonado', '6 prédios abandonados', '1 família expulsa', '3 famílias expulsas', '1 caçamba de entulho na rua', '2 caçambas de entulho na rua', 'Abrir base: R$ 12 mi', 'Abrir a quadra à noite: R$ 10 mi', 'Chamar a corregedoria: R$ 20 mi', '0 de 8 bases abertas. Base com delegacia comprada protege pouco; acima de 65%, atrapalha.', 'Fechar a base', 'Solapa, há 1 mês.', 'Solapa, há 3 meses.', 'Solapa, desde este mês.', ' 7 famílias, 1 casa alagada, 2h38 por dia, 40°, crime 50', ' 1 família, 7 casas alagadas, 2h38 por dia, 40°, crime 50', 'março de 2029: 7 casas alagadas, crime 40, apoio 50%', 'Auditar contratos: R$ 8 mi', 'Liberar emendas: R$ 12 mi', 'Denunciar os deputados: espere 3 meses', 'Auditar contratos: espere 1 mês', 'Liberar emendas: espere 2 meses', '15 de 55 vereadores votam com você. Faltam 4 para barrar um impeachment.', '7 famílias. Aluguel 100, vai a 110. Podem pagar 120.', '1 família. Aluguel 100, vai a 110. Pode pagar 120.', 'A chuva passa a entrar no chão. Custa R$ 2,3 mi.', 'Aluga-se: 7 endereços no último aviso. 6 vagas protegidas.', 'O prazo acabou. Recusado. A Câmara vai lembrar disso.', 'Meses sem revisão. Risco em um ano: 7%.', '2 anos sem revisão.', '7 casas alagaram. A prefeitura pagou R$ 7 mi de prejuízo.', '1 casa alagou.', 'até 73', '25 de 100', 'Índice de crime', 'Milhões desviados', 'Projetos da Câmara aceitos', 'no bairro mais quente', 'índice de crime', 'Apetite dos vereadores: 48 de 100. Já levaram R$ 36 mi.', 'A campanha abre em 36 meses.', 'A campanha abre em 1 mês.', 'até 2h35', 'até 43,2°', 'R$ 90 mi', 'Sobra R$ 2,5 mi por mês', 'Perde R$ 22 mi por mês', 'Eleição em 1 mês.', 'Segundo mandato. Faltam 7 meses.', 'Segundo mandato. Falta 1 mês.', 'Repasse do estado, preso por 7 meses', 'Repasse do estado, preso por 1 mês', '50% ficou na rua, no rio e na represa', '3% desceu pelo cano', '3% saiu pelo rio, sem passar no cano', '3% entrou no chão', '7 famílias não conseguiram pagar o aluguel e saíram do bairro.', '1 família não conseguiu pagar o aluguel e saiu do bairro.']) ve(t);
// ---------- dois mandatos de verdade, com todas as respostas ----------
for (const pf of [0, 1]) {
  const v = G.novaCidade(pf, 5), textos = new Set(), olha = () => { for (const q of Object.keys(CUSTO)) if (q !== 'elevado') for (let c = pf; c < TUDO; c += 2) textos.add(avalia(v, q, c).texto.replace(/\d+/g, '7')); };
  olha(); for (let c = 0; c < TUDO; c += 5) { const q = ['quebrar', 'abrir', 'plantar', 'derrubar', 'reformar', 'faixa', 'trilho', 'iluminar'][c / 5 % 8]; if (avalia(v, q, c).ok) { v.caixa = 999; textos.add(G.obra(v, q, c).texto); } } for (let i = 0; i < 9; i++) cresce(v, i); olha();
  for (const q of CRISES) { const r = G.solta(v, q.id); textos.add(r.texto); textos.add(G.solta(v, q.id).texto); }
  for (const t of ['emenda', 'repasse', 'desvio', 'arrego', 'gravacao', 'projeto']) for (const s of [true, false]) { v.carta = null; v.caixa = 999; G.poeCarta(v, t); const k = G.carta(v); if (!k) continue; [k.quem, k.titulo, k.texto, k.sim, k.nao].forEach(x => textos.add(x)); textos.add(G.responde(v, s).texto); }
  for (const q of ['auditar', 'emenda', 'denunciar']) { textos.add(G.obra(v, q).texto); textos.add(G.obra(v, q).texto); } for (const q of G.ORDENS) for (const z of [1, 1, 2]) textos.add(G.obra(v, q, z).texto);
  for (let i = 0; i < 3; i++) { v.caixa = 999; v.focos = []; v.usou = {}; const f = Rua.comeca(v, .3, .5); for (const o of ['operacao', 'cuidar', 'cuidar']) textos.add(G.obra(v, o, f.z).texto); f.n = 13; f.cuida = true; v.focos = [f]; for (let k = 0; k < 9; k++) for (const q of Rua.mesDaRua(v, () => 0)) textos.add(q.texto); } v.focos = []; v.mes = 50; v.paz = 0; for (const q of Rua.mesDaRua(v, () => 0)) textos.add(q.texto);
  for (const arrego of [true, false, false, false]) textos.add(G.viatura(v, { z: 1, arrego }).texto); for (const t of textos) if (t) ve(t);
}
console.log(faltam.size ? `ERRO  ${faltam.size} frases sem ingles:\n` + [...faltam].join('\n') : `ok    ${n} textos, todos com ingles`); process.exit(faltam.size ? 1 : 0);
