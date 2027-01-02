// O jogo sem internet. Com rede, vale sempre a versao do site e a copia guardada se renova; sem rede, vale a copia.
// tools/teste-app.mjs confere se esta lista tem todos os arquivos do jogo.
const CAIXA = 'garoa-jogo-1';
const ARQUIVOS = ['./', 'app.webmanifest', 'app/icone-64.png', 'app/icone-192.png', 'capa-noite.webp',
  'moodboard/calcada.js', 'moodboard/planta.js', 'moodboard/fonts/ibm-plex-sans-latin-400-normal.woff2', 'moodboard/fonts/ibm-plex-sans-latin-600-normal.woff2',
  'js/jogo.js', 'js/textos.js',
  ...['agua', 'bichos', 'calor', 'crime', 'crises', 'eleicao', 'gente', 'mapa', 'prefeitos', 'propostas', 'rua', 'sp', 'terreno', 'trens', 'viagem'].map(n => `js/sim/${n}.js`),
  ...['app', 'bonus', 'capa', 'estilos', 'guia', 'pedra', 'planeta', 'personagens', 'som', 'terra', 'trens', 'zonas'].map(n => `js/tela/${n}.js`)];
self.addEventListener('install', e => e.waitUntil(caches.open(CAIXA).then(c => c.addAll(ARQUIVOS.map(a => new Request(a, { cache: 'reload' })))).then(() => self.skipWaiting())));
// outros projetos dividem este endereco: so mexe no que e deste
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(n => n.startsWith('garoa-jogo-') && n !== CAIXA).map(n => caches.delete(n)))).then(() => self.clients.claim())));
const nosso = new Set(ARQUIVOS.map(a => new URL(a, self.registration.scope).href));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url), chave = u.origin + u.pathname; if (e.request.method !== 'GET' || !nosso.has(chave)) return;
  e.respondWith((async () => {
    try { const r = await fetch(e.request); if (r.ok) { const copia = r.clone(); e.waitUntil(caches.open(CAIXA).then(c => c.put(chave, copia))); } return r; }
    catch (erro) { const r = await (await caches.open(CAIXA)).match(chave); if (r) return r; throw erro; }
  })());
});
