// Quem esta jogando agora, num globo de pixels. O lugar vem do fuso do aparelho; nada de localizacao nem de cadastro.
import { isLand } from './terra.js'; import { ZONAS, CIDADE, EM_PT, acha } from './zonas.js'; import { idioma } from '../textos.js';
const LOCAL = /^(localhost|127\.0\.0\.1)$/.test(location.hostname);
// endereco do servidor (servidor/planeta.js). Vazio no site publicado: a janela avisa que a contagem esta em obras
// (em localhost, ?obras mostra como fica no site)
const SERVIDOR = LOCAL && !/[?&]obras/.test(location.search) ? 'ws://localhost:9644' : '';
const N = 168, C = N / 2, R = 72, RAD = Math.PI / 180, BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(v => (v + .5) / 16);
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
// ---------- o chao da Terra, 2 graus por ladrilho ----------
const MW = 240, MH = 120, chao = new Uint8Array(MW * MH), rnd = (a, b) => { let n = Math.imul(a, 374761393) ^ Math.imul(b, 668265263); n = Math.imul(n ^ n >>> 13, 1274126177); return ((n ^ n >>> 16) >>> 0) / 4294967296; };
// 0 mar fundo, 1 mar raso, 2 mata, 3 campo, 4 deserto, 5 taiga, 6 gelo
const seca = [[-17, 35, 14, 32], [35, 60, 13, 35], [60, 75, 24, 45], [75, 110, 36, 47], [115, 142, -31, -20], [13, 25, -30, -18], [-116, -102, 24, 40], [-71, -67, -30, -18]], mata = [[-78, -48, -14, 6], [9, 30, -6, 6], [95, 150, -10, 20], [-54, -39, -30, -14], [-92, -77, 8, 18]], cai = (l, x, y) => l.some(b => x > b[0] && x < b[1] && y > b[2] && y < b[3]);
function pinta() {
  const terra = (i, j) => isLand(((i + MW) % MW + .5) * 1.5 - 180, 90 - (Math.max(0, Math.min(MH - 1, j)) + .5) * 1.5);
  for (let j = 0; j < MH; j++) for (let i = 0; i < MW; i++) { const x = (i + .5) * 1.5 - 180, y = 90 - (j + .5) * 1.5, r = rnd(i, j), q = (r - .5) * 7;
    chao[j * MW + i] = terra(i, j) ? (y < -62 || y + q > 73 || (x > -56 && x < -20 && y > 61) ? 6 : cai(seca, x + q, y + q) ? 4 : cai(mata, x + q, y + q) ? 2 : y + q > 54 ? 5 : r < .4 ? 2 : 3) : Math.abs(y) > 80 && r < .7 ? 6 : terra(i - 1, j) || terra(i + 1, j) || terra(i, j - 1) || terra(i, j + 1) ? 1 : 0; }
}
const DIA = ['#1a6aa0', '#3aa0e0', '#2c6d49', '#6f9a45', '#d8b469', '#4d7d63', '#f3edda'].map(hex), NOITE = ['#101a3c', '#1a2b58', '#1d3a3f', '#27463f', '#474058', '#23404a', '#5b6690'].map(hex);
// o ponto da Terra que tem o sol a pino agora
export function sol(d = new Date()) { const ano = (d - Date.UTC(d.getUTCFullYear(), 0, 1)) / 864e5; return [180 - (d.getUTCHours() + d.getUTCMinutes() / 60) * 15, -23.44 * Math.cos((ano + 10) / 365.25 * 2 * Math.PI)]; }
let ctx, img, lon = -46, lat = -12, puxa = null, solta = 0, ultimo = 0, roda = 0, pronto = false;
const vetor = (lo, la) => { const a = lo * RAD, b = la * RAD; return [Math.cos(b) * Math.sin(a), Math.sin(b), Math.cos(b) * Math.cos(a)]; };
function naTela(lo, la, alto = 1) { const [x, y, z] = vetor(lo - lon, la), s = Math.sin(lat * RAD), c = Math.cos(lat * RAD); return [C + x * R * alto, C - (y * c - z * s) * R * alto, y * s + z * c]; }
function globo(t) {
  if (!pronto) { pinta(); pronto = true; } const d = img.data, s = Math.sin(lat * RAD), c = Math.cos(lat * RAD), [sx, sy] = sol(), S = vetor(sx - lon, sy);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) {
    const x = (i + .5 - C) / R, y = (C - j - .5) / R, q = x * x + y * y, o = (j * N + i) * 4, b = BAYER[(j & 3) * 4 + (i & 3)]; let cor = null;
    if (q < 1) { const z = Math.sqrt(1 - q), Y = y * c + z * s, Z = z * c - y * s, la = Math.asin(Y) / RAD, lo = Math.atan2(x, Z) / RAD + lon;
      const luz = x * S[0] + Y * S[1] + Z * S[2], k = chao[Math.min(MH - 1, (90 - la) / 1.5 | 0) * MW + ((lo + 540) % 360 / 1.5 | 0)]; cor = (luz * 3.2 + .5 > b ? DIA : NOITE)[k]; const f = q > .86 && (q - .86) / .14 > b ? .72 : 1; if (f < 1) cor = [cor[0] * f, cor[1] * f, cor[2] * f + 12]; }
    else if (q < 1.13 && (1.13 - q) / .13 > b * 1.25) cor = x * S[0] + y * (S[1] * c - S[2] * s) > -.2 ? [92, 160, 214] : [38, 52, 104];
    else if (rnd(i, j + 999) > .994) cor = rnd(j, i) > .5 && Math.sin(t / 900 + i) > .3 ? [255, 243, 220] : [122, 128, 170];
    else cor = [13, 15, 34];
    d[o] = cor[0]; d[o + 1] = cor[1]; d[o + 2] = cor[2]; d[o + 3] = 255;
  }
  ctx.putImageData(img, 0, 0); const caixa = (x, y, w, h, k) => { ctx.fillStyle = k; ctx.fillRect(Math.round(x), Math.round(y), w, h); };
  const eu = minha(), l = Object.entries(gente.zonas).map(([z, n]) => [acha(z), n]).filter(p => p[0]).map(([z, n]) => { const p = ZONAS.get(z); return { z, n, a: naTela(p.lo, p.la) , p }; }).filter(p => p.a[2] > .06).sort((a, b) => a.a[2] - b.a[2]);
  for (const { z, n, a, p } of l) { // um pino por fuso: quanto mais gente, mais alto
    const h = 6 + Math.min(16, Math.round(Math.log2(n) * 3)), topo = naTela(p.lo, p.la, 1 + h / R), meu = z === eu, k = meu ? '#f0bf3a' : '#ff5a4e', x = Math.round(a[0]), y = Math.round(a[1]), X = Math.round(topo[0]), Y = Math.round(topo[1]);
    const fase = calmo ? .4 : (t / 1600 + rnd(p.la * 10 | 0, p.lo * 10 | 0)) % 1, r = 2 + Math.round(fase * 5); if (fase < .75) for (let g = 0; g < 16; g++) caixa(x + Math.cos(g / 8 * Math.PI) * r, y + Math.sin(g / 8 * Math.PI) * r * .7, 1, 1, k);
    const passos = Math.max(Math.abs(X - x), Math.abs(Y - y), 1); for (let g = 0; g <= passos; g++) caixa(x + (X - x) * g / passos, y + (Y - y) * g / passos, 1, 1, '#fff3dc'); caixa(X - 2, Y - 2, 5, 5, '#0d0f22'); caixa(X - 1, Y - 1, 3, 3, k); caixa(X - 1, Y - 1, 1, 1, '#fff3dc');
  }
}
// ---------- o fio com o servidor ----------
const gente = { ligado: false, n: 0, zonas: {} }; let fio = null, tenta = 0, espera = 0, sinal = 0, sumiu = 0, avisa = () => {};
const meuFuso = () => { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch { return ''; } }, minha = () => acha(meuFuso());
function liga() {
  clearTimeout(espera); if (!SERVIDOR || fio || document.hidden || navigator.onLine === false) return; const w = fio = new WebSocket(`${SERVIDOR}/?z=${encodeURIComponent(minha() || '')}`);
  w.onopen = () => { clearInterval(sinal); sinal = setInterval(() => w.send('oi'), 30e3); };
  w.onmessage = e => { if (e.data === 'oi') return; try { const r = JSON.parse(e.data); if (!Number.isInteger(r.n) || typeof r.zonas !== 'object') return; gente.ligado = true; gente.n = r.n; gente.zonas = r.zonas; tenta = 0; avisa(); } catch { /* recado estranho */ } };
  w.onclose = () => { if (fio !== w) return; clearInterval(sinal); fio = null; gente.ligado = false; gente.zonas = {}; gente.n = 0; avisa(); espera = setTimeout(liga, Math.min(300e3, 4e3 * 2 ** tenta++) * (.7 + Math.random() * .6)); };
}
const desliga = () => { const w = fio; clearTimeout(espera); w?.close(); };
// ---------- a janela ----------
const PAIS = (() => { try { const d = new Intl.DisplayNames([idioma === 'en' ? 'en' : 'pt-BR'], { type: 'region' }); return p => d.of(p); } catch { return p => p; } })(), nome = z => { const c = z.split('/').pop().replace(/_/g, ' '); return CIDADE[c] || (idioma === 'pt' && EM_PT[c]) || c; };
export function paises(zonas) { const m = new Map(); let fora = 0; for (const [q, n] of Object.entries(zonas)) { const z = acha(q); if (!z) { fora += n; continue; } const p = ZONAS.get(z).pais, r = m.get(p) || { pais: p, n: 0, zonas: [] }; r.n += n; r.zonas.push([z, n]); m.set(p, r); } return { lista: [...m.values()].sort((a, b) => b.n - a.n || PAIS(a.pais).localeCompare(PAIS(b.pais))), fora }; }
export function planeta() {
  const jan = document.querySelector('[data-janela=planeta]'), bot = document.querySelector('[data-abre=planeta]');
  const cv = jan.querySelector('canvas'), frase = jan.querySelector('#quantos'), lista = jan.querySelector('#paises'), eu = minha(); cv.width = cv.height = N; ctx = cv.getContext('2d'); img = ctx.createImageData(N, N); if (eu) { const p = ZONAS.get(eu); lon = p.lo; lat = Math.max(-35, Math.min(35, p.la * .7)); }
  jan.querySelector('#obras').hidden = !!SERVIDOR; if (!SERVIDOR && eu) gente.zonas = { [eu]: 1 }; // sem servidor, o globo mostra so voce
  avisa = () => {
    bot.lastElementChild.textContent = gente.ligado ? gente.n : ''; if (jan.hidden) return;
    frase.hidden = !SERVIDOR; frase.textContent = gente.ligado ? (gente.n < 2 ? 'Só você está jogando agora.' : `${gente.n} pessoas estão jogando agora.`) : navigator.onLine === false ? 'Sem internet, não dá para ver quem mais joga.' : 'Procurando outros prefeitos.';
    const { lista: l, fora } = paises(gente.zonas), li = (a, n, b, z) => { const e = document.createElement(z ? 'button' : 'div'), s = document.createElement('strong'), q = document.createElement('b'), p = document.createElement('span'); s.textContent = a; q.textContent = n; p.textContent = b; e.append(s, q, p); if (z) e.onclick = () => { const o = ZONAS.get(z); vai = [o.lo, Math.max(-50, Math.min(50, o.la * .8))]; solta = performance.now(); }; const r = document.createElement('li'); r.append(e); return r; };
    lista.replaceChildren(...l.slice(0, 40).map(p => { const z = p.zonas.sort((a, b) => b[1] - a[1]); return li(PAIS(p.pais), p.n, z.slice(0, 3).map(([q]) => nome(q) + (q === eu ? (idioma === 'en' ? ' (you)' : ' (você)') : '')).join(', ') + (z.length > 3 ? ` +${z.length - 3}` : ''), z[0][0]); }), ...(fora ? [li(idioma === 'en' ? 'Somewhere' : 'Em algum lugar', fora, '')] : []));
  };
  let vai = null; const quadro = t => { roda = 0; if (jan.hidden) return; if (t - ultimo > 60) { const dt = Math.min(200, t - ultimo); ultimo = t; if (vai) { const dl = ((vai[0] - lon + 540) % 360) - 180, da = vai[1] - lat, f = calmo ? 1 : 1 - Math.exp(-dt / 260); lon += dl * f; lat += da * f; if (Math.abs(dl) + Math.abs(da) < .5) vai = null; } else if (!puxa && !calmo && t - solta > 4000) lon += dt * .004; lon = (lon + 540) % 360 - 180; globo(t); } roda = requestAnimationFrame(quadro); };
  cv.onpointerdown = e => { cv.setPointerCapture(e.pointerId); vai = null; puxa = [e.clientX, e.clientY, lon, lat]; }; cv.onpointermove = e => { if (!puxa) return; const k = 90 / (cv.clientWidth * R / N); lon = (puxa[2] - (e.clientX - puxa[0]) * k + 900) % 360 - 180; lat = Math.max(-70, Math.min(70, puxa[3] + (e.clientY - puxa[1]) * k)); }; cv.onpointerup = cv.onpointercancel = () => { puxa = null; solta = performance.now(); };
  cv.onkeydown = e => { const m = { ArrowLeft: [-12, 0], ArrowRight: [12, 0], ArrowUp: [0, 10], ArrowDown: [0, -10] }[e.key]; if (!m) return; e.preventDefault(); e.stopPropagation(); lon = (lon + m[0] + 540) % 360 - 180; lat = Math.max(-70, Math.min(70, lat + m[1])); solta = performance.now(); };
  // so conta quem esta com o jogo na frente: um minuto escondido e a pessoa sai da conta
  document.addEventListener('visibilitychange', () => { clearTimeout(sumiu); if (document.hidden) sumiu = setTimeout(desliga, 60e3); else { tenta = 0; liga(); } }); addEventListener('online', () => { tenta = 0; liga(); }); addEventListener('offline', () => avisa()); liga();
  return () => { solta = performance.now(); avisa(); if (!roda) roda = requestAnimationFrame(quadro); };
}
