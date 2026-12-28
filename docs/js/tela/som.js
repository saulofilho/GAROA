// Todo som e sintetizado aqui. Nada toca antes do primeiro gesto.
// Trilha: dark ambient. Zumbido grave, sala enorme, metal ao longe. Clareia quando a cidade melhora.
let ac, ruido, mestre, fx, trilha, sala, canais = {}, vozes = null; export let modo = 0; // 0 tudo, 1 so a cidade, 2 nada
const vol = () => modo === 2 ? 0 : .7, a = (min, max) => min + Math.random() * (max - min);
export function monta(contexto) {
  ac = contexto; mestre = ac.createGain(); mestre.gain.value = vol(); const lim = ac.createDynamicsCompressor(); lim.threshold.value = -10; lim.ratio.value = 8; mestre.connect(lim).connect(ac.destination); fx = ac.createGain(); fx.gain.value = 2.8; fx.connect(mestre);
  ruido = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const n = ac.sampleRate * 5, eco = ac.createBuffer(2, n, ac.sampleRate); for (let c = 0; c < 2; c++) { const e = eco.getChannelData(c); let y = 0; for (let i = 0; i < n; i++) { const k = i / n; y += (Math.random() * 2 - 1 - y) * (.5 * (1 - k) ** 2 + .04); e[i] = y * (1 - k) ** 2.6; } }
  sala = ac.createConvolver(); sala.buffer = eco; trilha = ac.createGain(); trilha.gain.value = modo ? 0 : .5; sala.connect(trilha).connect(mestre);
  const canal = (tipo, f, q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; s.loop = true; b.type = tipo; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(mestre); s.start(0, Math.random() * 2); return g; };
  canais = { chuva: canal('highpass', 2300, .3), rio: canal('lowpass', 420, .8), corrego: canal('bandpass', 1150, .9), motor: canal('lowpass', 130, 1.2) };
}
export function acorda() { if (ac) { if (ac.state === 'suspended' && !document.hidden) ac.resume(); return; } try { monta(new AudioContext()); } catch { ac = null; } }
if (typeof document !== 'undefined') document.addEventListener('visibilitychange', () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });
const leva = (g, v, t = .4) => g.gain.setTargetAtTime(v, ac.currentTime, t);
export function ambiente(chuva, rio, corrego = 0, motor = 0) { if (!ac) return; leva(canais.chuva, chuva * .13, .3); leva(canais.rio, rio * .4); leva(canais.corrego, corrego * (.16 + .06 * Math.random()), .25); leva(canais.motor, motor * .8, 1.5); }

// ---------- a trilha ----------
const TONS = [36.71, 34.65, 41.2, 32.7, 38.89]; let tom = 0, troca = 0, metal = 0, sopro = 0;
function voz(tipo, forca) { const o = ac.createOscillator(), o2 = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain(), l = ac.createOscillator(), lg = ac.createGain(); o.type = o2.type = tipo; o.frequency.value = o2.frequency.value = 73; f.type = 'lowpass'; f.frequency.value = 160; f.Q.value = 2; l.frequency.value = a(.03, .09); lg.gain.value = 50; l.connect(lg).connect(f.frequency); g.gain.value = 0; o.connect(f); o2.connect(f); f.connect(g); g.connect(sala); g.connect(trilha); for (const q of [o, o2, l]) q.start(); return { o, o2, f, g, forca }; }
// claro: 0 cidade como veio, 1 cidade desfeita direito. tenso: chuva forte
export function musica(claro, tenso) {
  if (!ac || modo) return; const t = ac.currentTime;
  if (!vozes) { vozes = [voz('sawtooth', .10), voz('sawtooth', .07), voz('triangle', .10), voz('sawtooth', .035)]; metal = t + 4; sopro = t + 9; }
  if (t > troca) { troca = t + a(22, 34); let n; do n = Math.random() * TONS.length | 0; while (n === tom); tom = n; const r = TONS[tom] * 2, int = claro > .75 ? [1, 1.5, 2.25, 3] : claro > .4 ? [1, 1.5, 2.378, 3] : [1, 1.4142, 2.119, 2.997];
    vozes.forEach((v, i) => { const f = r * int[i]; v.o.frequency.setTargetAtTime(f, t, 3); v.o2.frequency.setTargetAtTime(f * a(1.002, 1.007), t, 3); }); }
  vozes.forEach((v, i) => { v.f.frequency.setTargetAtTime((190 + i * 90) * (1 + claro * 1.3) * (1 - tenso * .35), t, 2); leva(v.g, v.forca * (1 + tenso * .5) * (i === 3 ? .5 + claro : 1) / (1 + claro * 1.8), 3); });
  if (t > metal) { metal = t + a(9, 20) * (1 + claro * .4); const f = TONS[tom] * (claro > .6 ? [6, 8, 9, 12] : [5.66, 6.73, 8.48, 11.3])[Math.random() * 4 | 0], g = ac.createGain(), d = a(3, 6), k = a(.012, .03); g.connect(sala); [1, 2.76, 5.4, 8.93].forEach((m, i) => { const o = ac.createOscillator(), e = ac.createGain(); o.frequency.value = f * m * a(.997, 1.003); e.gain.setValueAtTime(0, t); e.gain.linearRampToValueAtTime(k / (i + 1), t + a(.01, .5)); e.gain.exponentialRampToValueAtTime(.00001, t + d / (1 + i * .6) + .6); o.connect(e).connect(g); o.start(t); o.stop(t + d + 1); }); }
  if (t > sopro) { sopro = t + a(16, 32); const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(), f = a(160, 420), d = a(5, 9); s.buffer = ruido; s.loop = true; b.type = 'bandpass'; b.Q.value = 9; b.frequency.setValueAtTime(f, t); b.frequency.linearRampToValueAtTime(f * a(.6, 1.5), t + d); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.16, t + d * .45); g.gain.linearRampToValueAtTime(0, t + d); s.connect(b).connect(g).connect(sala); s.start(t); s.stop(t + d); }
}

// ---------- sons curtos ----------
function sopra(t, tipo, f0, f1, q, dur, g0, ataque = .004) { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; s.loop = true; b.type = tipo; b.Q.value = q; b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(g0, t + ataque); g.gain.exponentialRampToValueAtTime(.0005, t + dur); s.connect(b).connect(g).connect(fx); s.start(t, Math.random() * 2); s.stop(t + dur + .05); }
function nota(t, tipo, f0, f1, dur, g0, destino = fx) { const o = ac.createOscillator(), g = ac.createGain(); o.type = tipo; o.frequency.setValueAtTime(f0, t); o.frequency.linearRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(g0, t + Math.min(.03, dur * .2)); g.gain.linearRampToValueAtTime(0, t + dur); o.connect(g).connect(destino); o.start(t); o.stop(t + dur + .03); }
export function toc(n = 1, grave = 1) { if (!ac) return; for (let i = 0; i < n; i++) sopra(ac.currentTime + i * .028 + Math.random() * .02, 'bandpass', (900 + Math.random() * 1700) / grave, (800 + Math.random() * 1200) / grave, 7, .07 * grave, .5); }
export function alterna() { modo = (modo + 1) % 3; if (ac) { leva(mestre, vol(), .05); leva(trilha, modo ? 0 : .5, .3); } return modo; }
export function trovao() { if (!ac || modo === 2) return; const t = ac.currentTime + a(.1, .8); sopra(t, 'lowpass', a(260, 420), 50, .7, a(2.5, 4), .9, .03); sopra(t + a(.3, .7), 'lowpass', 160, 40, .7, 3, .6, .2); }
// quatro assobios de sabia, de vez em quando
export function canta() { if (!ac || modo === 2) return; const t0 = ac.currentTime + .05, k = a(.94, 1.06); [[0, 2100, 2500], [.22, 2600, 2300], [.42, 2000, 2050], [.7, 2450, 2900]].forEach(([d, f, g]) => nota(t0 + d + a(0, .03), 'sine', f * k, g * k, .17, a(.035, .055))); }
export function coaxa() { if (!ac || modo === 2) return; const t = ac.currentTime + .05, n = 2 + Math.random() * 3 | 0, f = a(150, 210); for (let i = 0; i < n; i++) for (let k = 0; k < 6; k++) sopra(t + i * .32 + k * .022, 'bandpass', f * 4, f * 3.4, 6, .03, .9); }
export function buzina() { if (!ac || modo === 2) return; const t = ac.currentTime + .05, f = a(330, 440), d = a(.12, .5); for (const m of [1, 1.26]) nota(t, 'square', f * m, f * m * .995, d, .06, sala); }
export function moto() { if (!ac || modo === 2) return; const t = ac.currentTime + .02; nota(t, 'sawtooth', 90, 190, .5, .05); nota(t + .45, 'sawtooth', 130, 250, .7, .045); nota(t + 1.1, 'sawtooth', 170, 110, .8, .03); }
export function sirene(ok) { if (!ac || modo === 2) return; const t = ac.currentTime + .02; for (let i = 0; i < (ok ? 5 : 2); i++) nota(t + i * .28, 'triangle', i % 2 ? 620 : 930, i % 2 ? 930 : 620, .28, .06, sala); }
export function falha(tipo) {
  if (!ac || modo === 2) return; const t = ac.currentTime + .05; for (let i = 0; i < 9; i++) nota(t + i * .1, 'sawtooth', 2300 - i * 90, 1900 - i * 90, .16, .03); // o freio
  if (tipo === 'descarrila') { sopra(t + .9, 'lowpass', 300, 60, 1.5, 2.6, 1.3, .05); for (let i = 0; i < 26; i++) sopra(t + .9 + Math.random() * 2, 'bandpass', a(500, 2600), a(300, 1200), 11, a(.08, .3), a(.1, .4)); }
  if (tipo === 'fogo') { sopra(t + 1, 'bandpass', 500, 300, .8, 5, .4, 1.5); for (let i = 0; i < 60; i++) sopra(t + 1 + Math.random() * 5, 'highpass', 2500, 1800, 2, .02, a(.05, .25)); }
  if (tipo !== 'pane') for (let i = 0; i < 6; i++) nota(t + 2.4 + i * .5, 'triangle', i % 2 ? 660 : 880, i % 2 ? 880 : 660, .5, .05, sala); else for (const [d, f] of [[1.6, 784], [1.95, 622]]) nota(t + d, 'sine', f, f, .5, .1, sala);
}
export function bonus(qual) {
  if (qual === 'faisca') return;
  if (!ac || modo === 2) return; const t = ac.currentTime + .05;
  if (qual === 'alien') for (let i = 0; i < 26; i++) { nota(t + i * .33, 'sine', i % 2 ? 620 : 410, i % 2 ? 410 : 620, .34, .07); nota(t + i * .33, 'triangle', i % 2 ? 207 : 139, i % 2 ? 139 : 207, .34, .06); }
  else if (qual === 'furacao') { sopra(t, 'bandpass', 180, 900, 2.5, 4, .9, 3.5); sopra(t + 3.4, 'bandpass', 900, 150, 2.5, 4.4, .9, .5); sopra(t, 'lowpass', 90, 160, 1, 7.5, .9, 3); }
  else if (qual === 'terremoto') { sopra(t, 'lowpass', 90, 45, 2, 4.6, 1.4, .3); for (let i = 0; i < 46; i++) sopra(t + .3 + Math.random() ** 1.6 * 3.6, 'bandpass', a(200, 1500), a(120, 700), 5, a(.06, .25), a(.1, .4)); }
  else if (qual === 'granizo') for (let i = 0; i < 230; i++) sopra(t + 3 + (Math.random() + Math.random() - 1) * 2.9, 'bandpass', a(1800, 6200), a(1500, 4000), 9, a(.02, .06), a(.05, .3));
  else if (qual === 'rato') { for (let i = 0; i < 34; i++) { const f = a(3200, 5200); nota(t + a(0, 5.2), 'sine', f, f * a(.8, 1.25), a(.03, .09), a(.02, .06)); } for (let i = 0; i < 90; i++) sopra(t + a(0, 5.4), 'highpass', 3000, 2600, 2, .02, a(.03, .09)); }
  else for (let i = 0; i < 260; i++) sopra(t + a(0, 5.4), 'bandpass', a(4000, 9000), a(3500, 7000), 12, a(.008, .02), a(.2, .7));
}
