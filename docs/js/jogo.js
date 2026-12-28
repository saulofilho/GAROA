import * as R from './sim/terreno.js';
import * as A from './sim/agua.js';
import * as D from './tela/pedra.js';
import * as Som from './tela/som.js';
import { letreiro } from '../moodboard/calcada.js';
const { L, id, hash } = R, { K, P, MOLD, S, N, T } = D;
const $ = s => document.querySelector(s), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
const cv = $('#vale'), ctx = cv.getContext('2d'); cv.width = cv.height = T;
const malha = D.tesselar(), img = ctx.createImageData(T, T), NN = N * N;
letreiro($('#nome'));

// ---------- estado: tudo sai da lista de acoes ----------
const CHAVE = 'garoa-vale-1';
let acoes = [], ano = 1, hist = [], v, verba, verbo = 'quebrar', ultima, fase = 'seca';
const guarda = () => { try { localStorage.setItem(CHAVE, JSON.stringify({ acoes, ano, hist })); } catch { /* sem disco, sem memoria */ } };
function refaz() { v = R.novoVale(); verba = 0; for (let a = 1; a <= ano; a++) { verba += A.VERBA; if (a > 1) R.envelhece(v); for (const [q, b, c] of acoes) if (q === a) { const r = R.aplica(v, b, c); if (r.ok) verba -= r.custo; } } }
function valeEm(a) { const w = R.novoVale(); for (let k = 1; k <= a; k++) { if (k > 1) R.envelhece(w); for (const [q, b, c] of acoes) if (q === k) R.aplica(w, b, c); } return w; }
try { const g = JSON.parse(localStorage.getItem(CHAVE)); if (g?.ano >= 1 && g.ano < 200 && Array.isArray(g.acoes) && Array.isArray(g.hist)) ({ acoes, ano, hist } = g); } catch { /* jogo novo */ }

// ---------- camada seca, com troca pedra a pedra ----------
let nova = null, velha = null, vez = new Float32Array(NN), teto, manchaDe = new Float32Array(NN);
function redesenha(de) {
  const c = D.cidade(v), t = performance.now() / 1000; velha = nova; teto = c.teto; nova = c.cor;
  if (velha) for (let k = 0; k < NN; k++) { const a = velha[k], b = nova[k]; vez[k] = a[0] === b[0] && a[1] === b[1] && a[2] === b[2] ? 0 : t + (de ? Math.min(1.1, Math.hypot(k % N - de[0], (k / N | 0) - de[1]) * .035) + hash(k, 9) * .22 : hash(k, 9) * .6); }
}
function marca(s) { for (let k = 0; k < NN; k++) manchaDe[k] = D.le(s.pico, k); }

// ---------- carros que boiam ----------
let carros = [];
function estaciona() {
  carros = [];
  for (let c = 0; c < L * L; c++) { if (v.dono[c] >= 0) continue; const h = hash(c, 21), ch = v.chao[c], x = c % L, y = c / L | 0; if ((ch === 'patio' && h < .5) || (ch === 'avenida' && h < .16) || (ch === 'rua' && h < .06)) carros.push({ x: x + .2, y: y + .2 + (ch === 'patio' ? 0 : hash(c, 22) * .3), deitado: ch === 'avenida' || (ch === 'rua' && [5, 10, 22, 27].includes(y)), cor: [K.branco, K.prata, K.verm, K.preto, K.branco][Math.floor(hash(c, 23) * 5)] }); }
}
function boia(s, dt) {
  for (const a of carros) {
    const cx = Math.floor(a.x + .3), cy = Math.floor(a.y + .3); if (cx < 0 || cy < 0 || cx >= L || cy >= L) continue;
    const c = id(cx, cy), d = s.d[c] - (v.chao[c] === 'rio' ? R.FUNDO_RIO : 0); if (d < .22) continue;
    const vx = (s.qx[c] || 0) / s.d[c], vy = (s.qy[c] || 0) / s.d[c], m = Math.hypot(vx, vy) || 1, f = Math.min(1, m) * .9 * dt / m;
    const vai = (x, y) => { const i = Math.floor(x + .3), j = Math.floor(y + .3); return i >= L || (i >= 0 && j >= 0 && j < L && v.dono[id(i, j)] < 0); };
    if (vai(a.x + vx * f, a.y)) a.x += vx * f; if (vai(a.x, a.y + vy * f)) a.y += vy * f;
  }
}

// ---------- pintura ----------
const ultimo = new Int32Array(S * S).fill(-1), sobre = new Array(NN), topo = new Uint8Array(NN);
function pinta(q, r, g, b) {
  r |= 0; g |= 0; b |= 0; const cod = r << 16 | g << 8 | b; if (ultimo[q] === cod) return; ultimo[q] = cod;
  const { junta, ini, lista } = malha, d = img.data, w = .93 + hash(q, 5) * .14;
  for (let k = ini[q]; k < ini[q + 1]; k++) { const p = lista[k], j = junta[p], o = p * 4; if (!j) { d[o] = r * .22 + 48; d[o + 1] = g * .22 + 47; d[o + 2] = b * .22 + 45; } else { const f = j === 1 ? w * .84 : j === 3 ? w * 1.07 : w; d[o] = r * f; d[o + 1] = g * f; d[o + 2] = b * f; } d[o + 3] = 255; }
}
for (let q = 0; q < S * S; q++) pinta(q, ...D.moldura(q));
let sim = null, escuta = 0, escutando = false, foco = null, mira = [N / 2, N / 2], garoa = false, breu = 0, quadroN = 0;
const prof = new Float64Array(L * L), dx = new Float64Array(L * L), dy = new Float64Array(L * L);
function quadro(t) {
  quadroN++; sobre.fill(null); topo.fill(0);
  const s = sim, forca = s ? A.pulso(s.t) / 1.57 : 0, chovendo = s ? forca : 0;
  for (const a of carros) { const x = Math.round(a.x * P), y = Math.round(a.y * P), w = a.deitado ? 4 : 2, h = a.deitado ? 2 : 4; for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const X = x + i, Y = y + j; if (X >= 0 && Y >= 0 && X < N && Y < N && !teto[Y * N + X]) { const m = a.deitado ? i : j; sobre[Y * N + X] = m === 1 ? (a.cor === K.preto ? K.cinza : K.preto) : a.cor; } } }
  if (s) {
    for (let c = 0; c < L * L; c++) { const d = s.d[c]; prof[c] = v.chao[c] === 'rio' ? Math.max(0, d - R.FUNDO_RIO) : d; const m = Math.hypot(s.qx[c], s.qy[c]) + 1e-6, f = Math.min(1, m / Math.max(d, .01)); dx[c] = s.qx[c] / m * f; dy[c] = s.qy[c] / m * f; }
    // quem mora em casa alagada sobe no telhado
    s.alagou.forEach((a, n) => { if (!a) return; const p = v.predios[n], i = p.x * P + (p.w * P >> 1) - (p.w > 1 ? 1 : 0), j = p.y * P + (p.h * P >> 1) - (p.h > 1 ? 1 : 0); const cor = [K.amar, K.branco][n & 1]; for (const [a2, b2, q] of [[0, 0, cor], [1, 0, cor], [0, -1, K.barroE], [1, -1, K.barroE]]) { const k = (j + b2) * N + i + a2; sobre[k] = q; topo[k] = 1; } if (Math.sin(t * 7 + n) > 0) { const k = (j - 2) * N + i - 1; if (k >= 0) { sobre[k] = cor; topo[k] = 1; } } });
  }
  breu += ((s ? .24 : 0) - breu) * .12; const luz = 1 - Math.round(breu * 50) / 50;
  escuta = escutando ? Math.min(N * 1.5, escuta + 9) : Math.max(0, escuta - 14);
  const alvo = foco && fase === 'seca' && !escutando ? R.avalia(v, verbo, foco.c) : null, cel = alvo ? new Set(alvo.celulas) : null, podeAlvo = alvo?.ok && alvo.custo <= verba;
  const mostraRio = verbo === 'abrir' && fase === 'seca', curva = D.curva(v.alt);
  for (let k = 0; k < NN; k++) {
    const i = k % N, j = k / N | 0, cx = i / P | 0, cy = j / P | 0, c = id(cx, cy); let q = nova[k];
    if (vez[k]) { if (t < vez[k]) q = velha[k]; else if (t < vez[k] + .13) q = [44, 42, 40]; else vez[k] = 0; }
    let r = q[0], g = q[1], b = q[2]; const rio = v.chao[c] === 'rio' && !vez[k], canal = rio && D.RIO.d[k] < .4;
    if (canal) { const f = Math.sin(D.RIO.d[k] * 26 - 2 + D.noise(D.RIO.s[k] * 1.3 - t * (s ? 1.5 : .6), D.RIO.d[k] * 5, 3) * 6), z = f > .5 ? K.azulC : f > -.4 ? K.azul : K.azulE; [r, g, b] = z; }
    else if (!s && !teto[k]) { const m = manchaDe[k] - .07 + (hash(k, 12) - .5) * .06; if (m > 0 && v.dono[c] < 0) { const a = Math.min(.62, .3 + m * .7) * (hash(k, 13) < .22 ? .3 : 1); r += (K.barro[0] - r) * a; g += (K.barro[1] - g) * a; b += (K.barro[2] - b) * a; } }
    if (sobre[k] && !topo[k] && !canal) [r, g, b] = sobre[k];
    if (s && !teto[k]) {
      const h = D.le(prof, k) + (hash(k, 14) - .5) * .02;
      if (h > .006) {
        const fx = D.le(dx, k), fy = D.le(dy, k), u = (t * .8 + D.noise(i * .06, j * .06, 15) * 4) % 4, m = D.noise((i - fx * u * 9) * .33, (j - fy * u * 9) * .33, 7 + Math.floor((t * .8 + D.noise(i * .06, j * .06, 15) * 4) / 4) % 5);
        if (h < .06) { if (h > .017 && m > .56) { r = K.barro2[0]; g = K.barro2[1]; b = K.barro2[2]; } else { const w = Math.min(1, h / .03) * .34; r *= 1 - w; g *= 1 - w; b *= 1 - w * .9; } }
        else if (!(sobre[k] && h < 1.4)) { const z = canal ? (m > .6 ? K.barro2 : m > .35 ? K.azul : K.barro) : h > .6 ? (m > .68 ? K.barro2 : m > .42 ? K.barro : K.barroE) : (m > .7 ? K.branco : m > .5 ? K.barro2 : K.barro); r = z[0]; g = z[1]; b = z[2]; if (z === K.branco) { r *= .82; g *= .74; b *= .6; } }
      }
    }
    if (topo[k]) [r, g, b] = sobre[k];
    r *= luz; g *= luz; b *= luz * (1 + breu * .1);
    if (!calmo) { const x = hash(k, quadroN >> 1, 31); if (chovendo && x < .003 + chovendo * .02) { r += (238 - r) * .8; g += (236 - g) * .8; b += (232 - b) * .8; } else if (garoa && !s && x < .0035) { r += (197 - r) * .7; g += (230 - g) * .7; b += (236 - b) * .7; } }
    const enterrado = R.NO_CORREGO[c] >= 0 && v.chao[c] !== 'rio' ? D.RIO.d[k] : 9;
    if (escuta && Math.hypot(i - mira[0], j - mira[1]) < escuta) {
      if (D.RIO.d[k] < .55) { const z = D.RIO.d[k] > .4 ? (v.chao[c] === 'rio' ? K.verde : K.branco) : Math.sin(D.RIO.s[k] * 5 - t * 5 + D.RIO.d[k] * 5) > .2 ? K.azulC : K.azul; r = z[0]; g = z[1]; b = z[2]; }
      else if (curva[k]) { r = 128; g = 130; b = 132; } else { r = r * .24 + 8; g = g * .24 + 9; b = b * .24 + 12; }
    } else if (mostraRio && enterrado < .4 && (i + j) % 2 === 0 && Math.sin(D.RIO.s[k] * 4 - t * 4) > -.5) { r = K.azulC[0]; g = K.azulC[1]; b = K.azulC[2]; }
    if (cel?.has(c)) { const x = i % P, y = j % P, fora = (a, b2) => a < 0 || b2 < 0 || a >= L || b2 >= L || !cel.has(id(a, b2)); if ((x === 0 && fora(cx - 1, cy)) || (x === 4 && fora(cx + 1, cy)) || (y === 0 && fora(cx, cy - 1)) || (y === 4 && fora(cx, cy + 1))) [r, g, b] = podeAlvo ? K.amar : K.verm; }
    pinta((j + MOLD) * S + i + MOLD, Math.min(255, r), Math.min(255, g), Math.min(255, b));
  }
  ctx.putImageData(img, 0, 0);
}

// ---------- painel ----------
const casas = n => n === 1 ? '1 casa' : `${n} casas`;
function painel() {
  const n = sim ? A.casasAlagadas(sim) : ultima ? A.casasAlagadas(ultima) : 0;
  $('#ano').textContent = `Ano ${ano}`; $('#fase').textContent = fase === 'chuva' ? 'Chuva' : garoa ? 'Garoa' : 'Seca';
  $('#num').textContent = n;
  $('#frase').textContent = fase === 'chuva' ? (n === 1 ? 'casa debaixo d’água' : 'casas debaixo d’água') : garoa ? 'casas alagadas. A garoa voltou.' : n === 1 ? 'casa alagou na última chuva' : 'casas alagaram na última chuva';
  $('#verba').replaceChildren(...Array.from({ length: Math.max(A.VERBA, verba) }, (_, i) => { const e = document.createElement('i'); if (i >= verba) e.className = 'gasta'; return e; })); $('#sobra').textContent = verba;
  document.querySelectorAll('[data-verbo]').forEach(b => { b.setAttribute('aria-pressed', b.dataset.verbo === verbo); b.disabled = fase !== 'seca'; });
  $('#desfaz').disabled = fase !== 'seca' || !acoes.some(a => a[0] === ano);
  $('#chove').textContent = fase === 'chuva' ? 'Pular para o fim' : 'Fazer chover'; $('#repete').disabled = fase !== 'seca' || !hist.length;
  const max = Math.max(1, ...hist); $('#hist').replaceChildren(...hist.slice(-16).map((h, i) => { const e = document.createElement('i'), a = Math.max(0, hist.length - 16) + i + 1; e.style.height = Math.max(3, h / max * 46) + 'px'; if (!h) e.className = 'zero'; e.title = `Ano ${a}: ${casas(h)}`; return e; }));
  $('#hist').setAttribute('aria-label', hist.length ? 'Casas alagadas por ano: ' + hist.join(', ') : 'Sem chuvas ainda'); $('#hbox').hidden = !hist.length;
}
function destino(s) {
  const c = s.conta, tot = c.chuva + c.chegou, partes = [['rua', c.sai - c.rio + A.guardada(s), '#7f5433', 'correu ou parou na rua'], ['cano', c.cano, '#46474a', 'coube no cano'], ['rio', c.rio, '#2b7fb0', 'saiu pelo rio aberto'], ['chao', c.solo, '#3f8a4b', 'entrou no chão']];
  $('#destino').replaceChildren(...partes.map(([, q, cor]) => { const e = document.createElement('i'); e.style.cssText = `flex:${q / tot};background:${cor}`; return e; }));
  $('#legenda').replaceChildren(...partes.map(([, q, cor, tx]) => { const e = document.createElement('li'), m = document.createElement('i'); m.style.background = cor; e.append(m, `${Math.round(q / tot * 100)}% ${tx}`); return e; }));
}
let avisoT = 0; function diz(t, dura = 0) { $('#diz').textContent = t; avisoT = dura ? performance.now() + dura : 0; }
const DICA = { quebrar: 'Clique ou arraste sobre rua, pátio ou quintal cimentado.', abrir: 'O pontilhado azul é o córrego no cano. Abra um trecho.', derrubar: 'Galpão, garagem e prédio vazio podem sair. O X marca os vazios.' };
function dica() {
  if (fase !== 'seca' || performance.now() < avisoT) return;
  if (!foco) return diz(DICA[verbo]); const a = R.avalia(v, verbo, foco.c);
  diz(!a.ok ? a.texto : a.custo > verba ? `Custa ${a.custo}. Sobram ${verba} este ano.` : `${a.texto} Custa ${a.custo}.`);
}
function faz(c) {
  const a = R.avalia(v, verbo, c); if (!a.ok || a.custo > verba) { dica(); return false; }
  R.aplica(v, verbo, c); verba -= a.custo; acoes.push([ano, verbo, c]); Som.toc(verbo === 'derrubar' ? 16 : verbo === 'abrir' ? 9 : 5, verbo === 'derrubar' ? 2.6 : verbo === 'abrir' ? 1.5 : 1);
  if (verbo !== 'quebrar' || v.chao[c] !== 'patio') carros = carros.filter(k => id(Math.floor(k.x + .3), Math.floor(k.y + .3)) !== c);
  redesenha([(c % L + .5) * P, ((c / L | 0) + .5) * P]); guarda(); painel(); dica(); return true;
}
function desfaz() { if (fase !== 'seca' || acoes.at(-1)?.[0] !== ano) return; const c = acoes.pop()[2]; refaz(); redesenha([(c % L + .5) * P, ((c / L | 0) + .5) * P]); estaciona(); Som.toc(4, .8); guarda(); painel(); dica(); }

// ---------- a chuva ----------
let rever = null, resto = 0;
function chover(repetir) {
  if (fase !== 'seca') return; Som.acorda(); escutando = false; garoa = false;
  if (repetir) { rever = v; v = valeEm(ano - 1); redesenha(); }
  estaciona(); fase = 'chuva'; sim = A.novaChuva(v); resto = 0; painel(); diz(repetir ? 'A última chuva, de novo.' : 'Agora é só olhar.');
}
function acabou() {
  const n = A.casasAlagadas(sim), antes = hist.length ? hist.at(-1) : A.casasAlagadas(ultima); ultima = sim; marca(sim); destino(sim); sim = null; fase = 'seca';
  if (rever) { v = rever; rever = null; }
  else { hist.push(n); ano++; verba += A.VERBA; R.envelhece(v); guarda(); }
  redesenha(); estaciona(); garoa = !A.casasAlagadas(ultima); painel();
  diz(n === 0 ? 'Nenhuma casa alagou. Escute: agora é só garoa.' : n < antes ? `${casas(antes - n)} a menos que na chuva anterior.` : n > antes ? `${casas(n - antes)} a mais que na chuva anterior. Para onde você mandou a água?` : 'Igual à chuva anterior. Siga a mancha marrom rua acima.', 9000);
}

// ---------- entrada ----------
const celula = e => { const r = cv.getBoundingClientRect(), x = Math.floor(((e.clientX - r.left) / r.width * S - MOLD) / P), y = Math.floor(((e.clientY - r.top) / r.height * S - MOLD) / P); mira = [(x + .5) * P, (y + .5) * P]; return x < 0 || y < 0 || x >= L || y >= L ? null : { c: id(x, y), x, y }; };
let pincel = null;
cv.onpointerdown = e => { Som.acorda(); foco = celula(e); if (!foco || fase !== 'seca' || escutando || e.button) return; avisoT = 0; pincel = new Set([foco.c]); faz(foco.c); };
cv.onpointermove = e => { const f = celula(e); if (f?.c === foco?.c) return; const de = foco || f; foco = f; avisoT = 0;
  if (pincel && f && verbo !== 'derrubar') { const n = Math.max(1, Math.abs(f.x - de.x), Math.abs(f.y - de.y)); for (let k = 0; k <= n; k++) { const c = id(Math.round(de.x + (f.x - de.x) * k / n), Math.round(de.y + (f.y - de.y) * k / n)); if (!pincel.has(c)) { pincel.add(c); faz(c); } } }
  dica(); };
addEventListener('pointerup', () => pincel = null); cv.onpointercancel = () => pincel = null; cv.onpointerleave = () => { foco = null; dica(); };
document.querySelectorAll('[data-verbo]').forEach(b => { b.onclick = () => { verbo = b.dataset.verbo; avisoT = 0; painel(); dica(); }; icone(b.querySelector('canvas'), b.dataset.verbo); b.querySelector('b').textContent = R.CUSTO[b.dataset.verbo]; });
const ouvir = l => { if (fase !== 'seca' && l) return; escutando = l; $('#escuta').classList.toggle('sim', l); if (l) { Som.acorda(); diz('O córrego corre aqui embaixo. As linhas são a altura do terreno.', 2500); } };
const be = $('#escuta'); be.onpointerdown = e => { be.setPointerCapture(e.pointerId); mira = [N / 2, N / 2]; ouvir(true); }; be.onpointerup = be.onpointercancel = be.onblur = () => ouvir(false); be.oncontextmenu = e => e.preventDefault();
be.onkeydown = e => { if (e.key === 'Enter') ouvir(true); }; be.onkeyup = () => ouvir(false);
$('#chove').onclick = () => { if (fase === 'chuva') { while (sim.t < A.DURACAO) A.passo(sim); acabou(); } else chover(false); };
$('#repete').onclick = () => chover(true); $('#desfaz').onclick = desfaz;
$('#som').onclick = () => { Som.acorda(); $('#som').textContent = Som.alterna() ? 'Som ligado' : 'Som desligado'; };
$('#zera').onclick = () => { if (fase !== 'seca' || !confirm('Voltar ao ano 1 e perder esta cidade?')) return; acoes = []; ano = 1; hist = []; garoa = false; comeca(); guarda(); };
// clique de mouse nao prende o foco: a barra de espaco continua sendo escutar
document.addEventListener('click', e => { if (e.detail) e.target.closest?.('button')?.blur(); });
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) { if (e.key === 'z') { e.preventDefault(); desfaz(); } return; }
  const nb = document.activeElement?.tagName === 'BUTTON';
  if (e.key === ' ') { if (nb && document.activeElement !== be) return; e.preventDefault(); if (!e.repeat) ouvir(true); }
  else if ('123'.includes(e.key)) document.querySelectorAll('[data-verbo]')[e.key - 1].click();
  else if (e.key === 'z') desfaz(); else if (e.key === 'c') chover(false);
  else if (document.activeElement === cv && e.key.startsWith('Arrow')) { e.preventDefault(); const f = foco || { x: 16, y: 16 }, x = Math.max(0, Math.min(L - 1, f.x + (e.key === 'ArrowRight') - (e.key === 'ArrowLeft'))), y = Math.max(0, Math.min(L - 1, f.y + (e.key === 'ArrowDown') - (e.key === 'ArrowUp'))); foco = { x, y, c: id(x, y) }; mira = [x * P, y * P]; avisoT = 0; dica(); }
  else if (document.activeElement === cv && e.key === 'Enter' && foco && fase === 'seca') faz(foco.c);
});
addEventListener('keyup', e => { if (e.key === ' ') ouvir(false); }); addEventListener('blur', () => ouvir(false));
function icone(c, qual) {
  const n = 8, e = 6; c.width = c.height = n * e; const g = c.getContext('2d');
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const m = Math.min(i, j, 7 - i, 7 - j); const q = qual === 'quebrar' ? (i + j < 7 + (hash(i, j) - .5) * 2 ? K.grafite : hash(i, j, 2) < .4 ? K.verdeC : K.verde) : qual === 'abrir' ? (Math.abs(j - 3.5 - Math.sin(i * .9)) < 2 ? ((i + j) % 3 ? K.azul : K.azulC) : K.verde) : m === 0 ? K.preto : Math.abs(i - j) < 1 || Math.abs(i + j - 7) < 1 ? K.preto : K.prata; g.fillStyle = `rgb(${q})`; g.fillRect(i * e + .5, j * e + .5, e - 1, e - 1); }
}

// ---------- vida ----------
function comeca() { refaz(); ultima = A.chove(ano === 1 ? R.novoVale() : valeEm(ano - 1)); marca(ultima); destino(ultima); garoa = ano > 1 && !A.casasAlagadas(ultima); nova = null; redesenha(); vez.fill(0); estaciona(); painel(); dica(); }
comeca();
let ant = 0; const RITMO = A.DURACAO / 26;
function vive(ms) {
  requestAnimationFrame(vive); const dt = Math.min(.1, (ms - ant) / 1000); if (dt < .036) return; ant = ms;
  if (sim) { resto += dt * RITMO / A.DT; for (; resto >= 1 && sim.t < A.DURACAO; resto--) A.passo(sim); boia(sim, dt); $('#num').textContent = A.casasAlagadas(sim); $('#hora').style.width = sim.t / A.DURACAO * 100 + '%'; }
  let agua = 0; if (sim) for (let c = 0; c < L * L; c++) agua += Math.abs(sim.qx[c]); Som.ambiente(sim ? A.pulso(sim.t) / 1.57 : garoa ? .1 : 0, escutando ? .5 : Math.min(1, agua / 160));
  quadro(ms / 1000); if (sim && sim.t >= A.DURACAO) { acabou(); $('#hora').style.width = 0; } if (!sim && avisoT && ms > avisoT) { avisoT = 0; dica(); }
}
requestAnimationFrame(vive);
window.garoaTeste = { faz: (b, c) => { verbo = b; return faz(c); }, get estado() { return { ano, verba, fase, hist, acoes: acoes.length, garoa }; }, quadro, ate(t) { while (sim && sim.t < t) A.passo(sim); } };
