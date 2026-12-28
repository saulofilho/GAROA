// Toda frase do jogo tem versao em ingles?
import { readFileSync } from 'node:fs';
import { traduz, faltam } from '../docs/js/textos.js';
import { novaCidade, obra, fechaAno } from '../docs/js/sim/gente.js';
import { avalia, L, TUDO, CUSTO, envelhece } from '../docs/js/sim/terreno.js';
import { PROPOSTAS } from '../docs/js/sim/propostas.js';
import { BICHOS } from '../docs/js/sim/bichos.js';
import { BONUS } from '../docs/js/sim/bonus.js';
import { PARTIDOS, PROMESSAS } from '../docs/js/sim/eleicao.js';
import { FICHA } from '../docs/js/tela/personagens.js';
import { REGIOES } from '../docs/js/sim/terreno.js';
import { PASSOS } from '../docs/js/tela/guia.js';
const DESENHO = [...readFileSync(new URL('../docs/js/tela/estilos.js', import.meta.url), 'utf8').matchAll(/nome: '([^']+)', frase: '([^']+)'/g)];
let n = 0; const ve = s => { n++; traduz(String(s)); }, textos = new Set();
const olha = v => { for (const q of Object.keys(CUSTO)) if (q !== 'elevado') for (let c = 0; c < TUDO; c++) { const t = avalia(v, q, c).texto; textos.add(t.replace(/\d+/g, '7')); if (/ 1 ano/.test(t)) textos.add(t); } };
const v = novaCidade(); olha(v);
for (let c = 0; c < TUDO; c += 3) { const q = ['quebrar', 'abrir', 'plantar', 'derrubar', 'reformar', 'faixa'][c / 3 % 6]; if (avalia(v, q, c).ok) obra(v, q, c); } for (let c = 0; c < TUDO; c++) if (avalia(v, 'trilho', c).ok) { obra(v, 'trilho', c); break; } for (let c = 0; c < TUDO; c++) if (avalia(v, 'abrir', c).ok) obra(v, 'abrir', c);
olha(v); for (let i = 0; i < 9; i++) { envelhece(v); if (i === 1) olha(v); } olha(v);
for (const p of PROPOSTAS) { [p.quem, p.titulo, p.texto, p.depois].forEach(ve); const l = p.acha(v); if (l) p.faz(v, l); } olha(v); for (const t of textos) ve(t);
for (const b of BICHOS) { ve(b.nome); ve(` 3${b.un || ''} de ${b.meta}${b.un || ''} ${b.quer}.`); }
for (const b of BONUS) { const w = novaCidade(); ve(b.nome); ve(obra(w, b.id, 4600).texto); ve(obra(w, b.id, 4600).texto); } { const w = novaCidade(); w.entulho[50] = 3; ve(obra(w, 'rato', 60).texto); }
for (const r of REGIOES) ve(r); for (const p of PARTIDOS) [p.nome, p.quem, p.lema, p.regra, `${p.quem} venceu com 60%. Mais 4 anos.`, `${p.quem} venceu com 60%. Você perdeu a eleição.`].forEach(ve); for (const p of PROMESSAS) ve(p.texto);
for (const f of Object.values(FICHA)) { f.forEach(ve); ve(`Clique no mapa: onde ${f[0]} deve agir?`); }
{ const w = novaCidade(); for (const [q, c] of [['comicio', 1], ['partido', 1]]) ve(obra(w, q, c).texto); w.ano = 4; w.ult = {}; for (const [q, c] of [['comicio', 1], ['comicio', 1], ['comicio', 1], ['comicio', 1], ['promessa', 0], ['promessa', 1], ['partido', 1]]) ve(obra(w, q, c).texto); }
['Campanha aberta. Clique numa região para fazer comício: 1 de 3, 4 obras cada.', 'Pesquisa de hoje. A campanha abre em 1 ano.', 'Pesquisa de hoje. A campanha abre em 3 anos.', 'Eleição depois desta chuva. Pesquisa: 51%.', ' Eleição: você ficou, com 60% dos votos.', ' Mas a urna deu 40%, e era preciso metade dos votos.', 'Uma promessa rende 4 pontos agora. Cumprida, vale 8 de apoio; quebrada, tira 12.'].forEach(ve);
for (const d of DESENHO) { ve(d[1]); ve(d[2]); } if (DESENHO.length !== 5) throw Error('faltou mapa'); ve('Continuar no ano 3'); ve('Apagar a cidade do ano 3?');
for (const p of PASSOS) { ve(p.titulo); ve(p.texto); if (p.sim) ve(p.sim); }
const h = readFileSync(new URL('../docs/index.html', import.meta.url), 'utf8').replace(/<(style|script|head)[^]*?<\/\1>/g, ''); for (const m of h.slice(h.indexOf('<header')).matchAll(/>([^<>]+)</g)) ve(m[1]); for (const m of h.matchAll(/(?:title|aria-label)="([^"]+)"/g)) ve(m[1]);
// as frases fixas do jogo: aspas simples que comecam com maiuscula ou parecem frase
const j = readFileSync(new URL('../docs/js/jogo.js', import.meta.url), 'utf8'); for (const m of j.matchAll(/'([^'\n]{3,})'/g)) { const s = m[1].trim(); if (/^[A-ZÁÉÍÓÚÂÊÔ][^=<>{}();]*[a-zà-ú.?!]$/.test(s) && !/^(BUTTON|Arrow|Enter|Escape|English|Português)/.test(s) && /[a-zà-ú]{3}/.test(s) && !/^Pode(m)?$/.test(s)) ve(s); }
console.log(faltam.size ? `ERRO  ${faltam.size} frases sem ingles:\n` + [...faltam].join('\n') : `ok    ${n} textos, todos com ingles`); process.exit(faltam.size ? 1 : 0);
