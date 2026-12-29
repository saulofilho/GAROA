// Instalar o jogo como app. O navegador que sabe instalar avisa antes; nos outros, o botao ensina o caminho.
const naTela = () => ['fullscreen', 'standalone', 'minimal-ui'].some(m => matchMedia(`(display-mode: ${m})`).matches && !document.fullscreenElement) || navigator.standalone === true;
const android = /Android/.test(navigator.userAgent), apple = !android && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)), safari = /Safari/.test(navigator.userAgent) && !/Chrome|Chromium|Edg|Android/.test(navigator.userAgent);
const caminho = () => apple ? 'Toque em Compartilhar e depois em Adicionar à Tela de Início.' : safari ? 'No menu Arquivo, escolha Adicionar ao Dock.' : android ? 'Abra o menu do navegador e toque em Instalar app.' : 'Procure Instalar no menu do navegador. Se não houver, abra o jogo no Chrome ou no Edge.';
export function instala() {
  const botoes = [...document.querySelectorAll('.instala')], ajudas = [...document.querySelectorAll('.comoInstala')], some = s => { botoes.forEach(b => b.hidden = s); if (s) ajudas.forEach(p => p.hidden = true); };
  some(naTela()); addEventListener('appinstalled', () => { window.convite = null; some(true); navigator.storage?.persist?.(); });
  botoes.forEach(b => b.onclick = async () => {
    const c = window.convite; if (c) { window.convite = null; c.prompt(); await c.userChoice; return; }
    const p = b.parentElement.querySelector('.comoInstala') || b.closest('section').querySelector('.comoInstala'); p.textContent = caminho(); p.hidden = !p.hidden;
  });
  if ('serviceWorker' in navigator && isSecureContext) navigator.serviceWorker.register('sw.js').catch(() => { /* sem copia guardada, o jogo segue pelo site */ });
}
