import { L, H, hash, REGIOES, MEIO } from '../js/sim/mapa.js';
import { novaCidade, abre } from '../js/sim/gente.js';
import { LINHAS } from '../js/sim/trens.js';
import * as D from '../js/tela/pedra.js';
import { ESTILOS, placa, T, W, A } from '../js/tela/estilos.js';
const $ = s => document.querySelector(s), cv = $('#mapa'), ctx = cv.getContext('2d', { alpha: false }), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const FICHA = {
  calcada: ['Calçada', 'O mapa padrão: pedra portuguesa, visto de cima.', 'Ganha na água, que corre pedra por pedra. Perde nos prédios, que só aparecem pelo telhado e pela sombra.'],
  disquete: ['Disquete', 'Dezesseis cores, no espírito dos jogos de cidade de 1989. Azulejos desenhados aqui.', 'Ganha na memória: você já sabe ler esse mapa. Perde na delicadeza, porque tudo grita na mesma altura.'],
  carta: ['Carta', 'Mapa antigo em papel. A rua é hachura, o prédio aparece de perfil e a casa é um sinal pequeno.', 'Ganha na calma: o olho acha rio, prédio e árvore na hora. Perde no peso, porque a cidade ruim fica bonita demais.'],
  candeia: ['Candeia', 'A cidade à noite. Só há luz onde mora gente.', 'Ganha no sentido: família expulsa é janela apagada, e a enchente apaga a rua inteira. Perde em clareza de dia, com asfalto e lote quase iguais.'],
  guia: ['Guia de ruas', 'O guia de papel que ficava no porta-luvas, com quadra, avenida amarela e malha de busca.', 'Ganha na leitura: cada tipo de lugar tem a sua cor. Perde no clima, e a água disputa atenção com o amarelo.'],
};
const COR = { calcada: ['#c5c7ca', '#d0402f', '#3b8fc4', '#232326'], disquete: ['#ffffff', '#aa0000', '#0000aa', '#000000'], carta: ['#fbf8ef', '#a83c46', '#3f7392', '#26262a'], candeia: ['#c9c2b2', '#e07a2e', '#4f9db2', '#ffc35a'], guia: ['#ffffff', '#d8432f', '#2458a6', '#26242c'] };
let estilo = new URLSearchParams(location.search).get('mapa') || 'carta', corte = .5, cheia = false, zoom = innerWidth < 760 ? 1 : 2, camX = 46 * T, camY = 43 * T, sujo = true; if (!FICHA[estilo]) estilo = 'carta';
const dados = await (await fetch('cidade.json')).json(); await document.fonts.load('600 24px Plex'); 
const antes = novaCidade(dados.prefeito, dados.semente), depois = abre(JSON.stringify(dados.cidade));
const cidades = [antes, depois], folhas = new Map(); // so guarda o desenho que esta na tela
function folha(q, t) {
  const k = `${estilo}/${q}/${t}/${cheia}`; if (folhas.has(k)) return folhas.get(k); for (const x of folhas.keys()) if (!x.startsWith(estilo + '/') || !x.endsWith('/' + cheia)) folhas.delete(x);
  const c = document.createElement('canvas'); c.width = W; c.height = A; const d = ESTILOS[estilo](cidades[q], cheia ? dados.agua[q] : null, t); c.getContext('2d').putImageData(new ImageData(new Uint8ClampedArray(d.buffer), W, A), 0, 0); folhas.set(k, c); return c;
}
// a calcada de verdade: as mesmas pedras do jogo, desenhadas so na janela
const pedras = [null, null], miudo = [null, null], malhas = {};
function pedra(q) { if (!pedras[q]) { D.cidade(cidades[q]); pedras[q] = D.cor.slice(); } const m = `${q}/${cheia}`; if (miudo[q]?.m !== m) { const d = pedras[q].slice(); if (cheia) for (let k = 0; k < D.N * D.NH; k++) { const p = +dados.agua[q][((k / D.N | 0) / D.P | 0) * L + (k % D.N / D.P | 0)]; if (p > 1) { const f = Math.min(.92, .35 + p * .11), z = hash(k, 3) < .3 ? [146, 104, 62] : [110, 74, 42]; for (let n = 0; n < 3; n++) d[k * 3 + n] = d[k * 3 + n] * (1 - f) + z[n] * f; } } miudo[q] = { m, d }; } return miudo[q].d; }
const visto = [{}, {}];
function calcada(q, x0, larg) {
  const d = pedra(q), S = zoom * T / D.P, JW = Math.ceil(larg / S) + 2, JH = Math.ceil(cv.height / S) + 2, a = Math.floor((camX - cv.width / 2 / zoom + x0 / zoom) * D.P / T), b = Math.floor((camY - cv.height / 2 / zoom) * D.P / T), v = visto[q], E = D.E, k = JW + 'x' + JH, chave = [a, b, k, cheia].join();
  if (v.chave !== chave) { v.chave = chave; const m = malhas[k] ||= D.tesselar(JW, JH); if (v.k !== k) { v.k = k; v.c = document.createElement('canvas'); v.c.width = JW * E; v.c.height = JH * E; v.g = v.c.getContext('2d'); v.i = v.g.createImageData(JW * E, JH * E); v.i.data.fill(255); } const o = v.i.data;
    for (let s = 0; s < JW * JH; s++) { const i = s % JW + a, j = (s / JW | 0) + b, dentro = i >= 0 && j >= 0 && i < D.N && j < D.NH, n = (j * D.N + i) * 3, w = .93 + hash(i, j, 5) * .14, R = dentro ? d[n] : 27, G = dentro ? d[n + 1] : 29, B = dentro ? d[n + 2] : 34; for (let p = m.ini[s]; p < m.ini[s + 1]; p++) { const e = m.lista[p], u = m.junta[e], z = e * 4; if (!u) { o[z] = R * .22 + 48; o[z + 1] = G * .22 + 47; o[z + 2] = B * .22 + 45; } else { const f = u === 1 ? w * .84 : u === 3 ? w * 1.07 : w; o[z] = R * f; o[z + 1] = G * f; o[z + 2] = B * f; } } } v.g.putImageData(v.i, 0, 0); }
  ctx.imageSmoothingEnabled = true; ctx.drawImage(v.c, a * S - (camX * zoom - cv.width / 2), b * S - (camY * zoom - cv.height / 2), JW * S, JH * S);
}
function trens(t, ox, oy) { // os mesmos trens em qualquer desenho, seguindo a curva da linha
  const [claro, tr, me, esc] = COR[estilo]; LINHAS.forEach((l, i) => { const n = (l.via.length - 1) * T, u = (t * 60 + i * 700) % (n * 2), s = u < n ? u : 2 * n - u, em = q => { const k = Math.max(0, Math.min(l.via.length - 2, Math.floor(q / T))), f = Math.max(0, Math.min(1, q / T - k)), a = l.via[k], b = l.via[k + 1]; return [(a % L + (b % L - a % L) * f + .5) * T, ((a / L | 0) + ((b / L | 0) - (a / L | 0)) * f + .5) * T]; };
    for (let k = 0; k < 4; k++) { const q = s - k * 39; if (q < 36 || q > n) continue; const [x0, y0] = em(q - 34), [x1, y1] = em(q); ctx.save(); ctx.translate(ox + (x0 + x1) / 2 * zoom, oy + (y0 + y1) / 2 * zoom); ctx.rotate(Math.atan2(y1 - y0, x1 - x0)); ctx.scale(zoom, zoom); const r = (x, y, w, h) => ctx.fillRect(x - 18, y - 6, w, h); ctx.fillStyle = esc; r(0, 0, 36, 12); ctx.fillStyle = i ? me : tr; r(1, 1, 34, 10); ctx.fillStyle = claro; r(1, 3, 34, 6); ctx.fillStyle = esc; for (let w = 4; w < 32; w += 6) r(w, 5, 3, 2); ctx.restore(); } });
}
const placas = {}; function nomes(ox, oy) { const k = zoom < 1 ? 1.4 : 2; ctx.imageSmoothingEnabled = false; REGIOES.forEach((n, z) => { const c = placas[estilo + n] ||= placa(estilo, n); ctx.drawImage(c, Math.round(ox + MEIO[z][0] * T * zoom - c.width * k / 2), Math.round(oy + MEIO[z][1] * T * zoom - c.height * k / 2), c.width * k, c.height * k); }); }
let ondaV = 0;
function quadro(ms) {
  requestAnimationFrame(quadro); const t = ms / 1000, f = calmo || zoom < 1 ? 0 : Math.floor(t * 1.6) % 2; if (!sujo && calmo) return; if (!sujo && zoom < 1 && ms - ondaV < 200) return; ondaV = ms; sujo = false;
  const x = Math.round(cv.width * corte), ox = Math.round(cv.width / 2 - camX * zoom), oy = Math.round(cv.height / 2 - camY * zoom); ctx.fillStyle = getComputedStyle(document.body).backgroundColor; ctx.fillRect(0, 0, cv.width, cv.height);
  for (const q of [0, 1]) { const a = q ? x : 0, w = q ? cv.width - x : x; if (w <= 0) continue; ctx.save(); ctx.beginPath(); ctx.rect(a, 0, w, cv.height); ctx.clip();
    if (estilo === 'calcada') { if (zoom < 1) { const d = pedra(q), v = visto[q]; if (v.pq !== miudo[q].m) { v.pq = miudo[q].m; v.p = document.createElement('canvas'); v.p.width = D.N; v.p.height = D.NH; const g = v.p.getContext('2d'), m = g.createImageData(D.N, D.NH); for (let k = 0; k < D.N * D.NH; k++) { m.data[k * 4] = d[k * 3]; m.data[k * 4 + 1] = d[k * 3 + 1]; m.data[k * 4 + 2] = d[k * 3 + 2]; m.data[k * 4 + 3] = 255; } g.putImageData(m, 0, 0); } ctx.imageSmoothingEnabled = true; ctx.drawImage(v.p, ox, oy, W * zoom, A * zoom); } else calcada(q, a, w); }
    else { ctx.imageSmoothingEnabled = zoom < 1; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(folha(q, f), ox, oy, W * zoom, A * zoom); } trens(calmo ? 8 : t, ox, oy); ctx.restore(); }
  nomes(ox, oy);
}
const NIVEL = [.5, 1, 2, 3];
function prende() { const m = cv.width / 2 / zoom, n = cv.height / 2 / zoom, p = 60 / zoom; camX = m * 2 > W + p * 2 ? W / 2 : Math.max(m - p, Math.min(W - m + p, camX)); camY = n * 2 > A + p * 2 ? A / 2 : Math.max(n - p, Math.min(A - n + p, camY)); sujo = true; }
function mostra() {
  document.documentElement.dataset.e = estilo; const f = FICHA[estilo]; $('#texto h1').textContent = f[0]; $('#texto p').textContent = f[1]; $('#texto .mais').textContent = f[2];
  document.querySelectorAll('[data-e]').forEach(b => b.tagName === 'BUTTON' && b.setAttribute('aria-pressed', b.dataset.e === estilo)); document.querySelectorAll('[data-ano]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.ano === corte)); $('#chuva').setAttribute('aria-pressed', cheia); $('#mais').disabled = zoom === 3; $('#menos').disabled = zoom === .5;
  $('#corte').style.left = corte * 100 + '%'; $('#corte').style.display = corte > 0 && corte < 1 ? '' : 'none'; $('#a1').style.display = corte > .12 ? '' : 'none'; $('#a2').style.display = corte < .88 ? '' : 'none'; $('#a1').style.right = (1 - corte) * 100 + '%'; $('#a2').style.left = corte * 100 + '%'; $('#a1').style.marginRight = $('#a2').style.marginLeft = '10px'; prende();
}
for (const [k, f] of Object.entries(FICHA)) { const b = document.createElement('button'); b.dataset.e = k; b.textContent = f[0]; b.onclick = () => { estilo = k; history.replaceState(null, '', '?mapa=' + k); mostra(); }; $('#topo').append(b); }
document.querySelectorAll('[data-ano]').forEach(b => b.onclick = () => { corte = +b.dataset.ano; mostra(); }); $('#chuva').onclick = () => { cheia = !cheia; mostra(); };
const muda = (n, x = cv.width / 2, y = cv.height / 2) => { const z = NIVEL[Math.max(0, Math.min(3, NIVEL.indexOf(zoom) + n))]; if (z === zoom) return; camX += (x - cv.width / 2) * (1 / zoom - 1 / z); camY += (y - cv.height / 2) * (1 / zoom - 1 / z); zoom = z; mostra(); };
$('#mais').onclick = () => muda(1); $('#menos').onclick = () => muda(-1); let roda = 0; cv.onwheel = e => { e.preventDefault(); roda += e.deltaY; if (Math.abs(roda) > 60) { muda(roda < 0 ? 1 : -1, e.clientX, e.clientY); roda = 0; } };
let p0 = null; cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); p0 = [e.clientX, e.clientY]; }; cv.onpointermove = e => { if (!p0) return; camX -= (e.clientX - p0[0]) / zoom; camY -= (e.clientY - p0[1]) / zoom; p0 = [e.clientX, e.clientY]; prende(); }; cv.onpointerup = cv.onpointercancel = () => p0 = null;
const k = $('#corte'); k.onpointerdown = e => k.setPointerCapture(e.pointerId); k.onpointermove = e => { if (k.hasPointerCapture(e.pointerId)) { corte = Math.max(.02, Math.min(.98, e.clientX / innerWidth)); mostra(); } };
addEventListener('keydown', e => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key]; if (!d) return; e.preventDefault(); if (document.activeElement === k) { corte = Math.max(.02, Math.min(.98, corte + d[0] * .03)); return mostra(); } camX += d[0] * 80 / zoom; camY += d[1] * 80 / zoom; prende(); });
const cabe = () => { cv.width = innerWidth; cv.height = innerHeight; mostra(); }; addEventListener('resize', cabe); cabe(); requestAnimationFrame(quadro);
window.estudo = { vai(x, y, z, e, c = corte, ch = cheia) { camX = x * T; camY = y * T; zoom = z; estilo = e || estilo; corte = c; cheia = ch; mostra(); } };
