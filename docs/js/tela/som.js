// Chuva e pedra, sintetizadas. Nada toca antes do primeiro gesto.
let ac, ruido, ganhoChuva, ganhoRio, mestre; export let ligado = true;
export function acorda() {
  if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
  try { ac = new AudioContext(); } catch { return; }
  mestre = ac.createGain(); mestre.gain.value = ligado ? .7 : 0; mestre.connect(ac.destination);
  ruido = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate); const d = ruido.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const canal = (tipo, f, q) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; s.loop = true; b.type = tipo; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(mestre); s.start(0, Math.random() * 2); return g; };
  ganhoChuva = canal('highpass', 2300, .3); ganhoRio = canal('lowpass', 420, .8);
}
export function ambiente(chuva, rio) { if (!ac) return; ganhoChuva.gain.setTargetAtTime(chuva * .13, ac.currentTime, .3); ganhoRio.gain.setTargetAtTime(rio * .4, ac.currentTime, .4); }
export function toc(n = 1, grave = 1) {
  if (!ac) return;
  for (let i = 0; i < n; i++) { const t = ac.currentTime + i * .028 + Math.random() * .02, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = ruido; b.type = 'bandpass'; b.frequency.value = (900 + Math.random() * 1700) / grave; b.Q.value = 7; g.gain.setValueAtTime(.55, t); g.gain.exponentialRampToValueAtTime(.001, t + .06 * grave); s.connect(b).connect(g).connect(mestre); s.start(t, Math.random() * 2, .09 * grave); }
}
export function alterna() { ligado = !ligado; if (mestre) mestre.gain.setTargetAtTime(ligado ? .7 : 0, ac.currentTime, .05); return ligado; }
// quatro assobios de sabia, de vez em quando
export function canta() {
  if (!ac || !ligado) return; const t0 = ac.currentTime + .05;
  [[0, 2100, 2500], [.22, 2600, 2300], [.42, 2000, 2050], [.7, 2450, 2900]].forEach(([d, a, b]) => { const o = ac.createOscillator(), g = ac.createGain(), t = t0 + d + Math.random() * .03; o.frequency.setValueAtTime(a, t); o.frequency.linearRampToValueAtTime(b, t + .14); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.05, t + .03); g.gain.linearRampToValueAtTime(0, t + .17); o.connect(g).connect(mestre); o.start(t); o.stop(t + .2); });
}
