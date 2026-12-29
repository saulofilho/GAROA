// Quem esta jogando agora. Roda no Cloudflare Workers (plano gratis) e nao grava nada:
// cada partida aberta mantem um fio ligado, e a unica coisa que conta de si e o fuso horario do aparelho.
const SITES = [/^https:\/\/saulofilho\.github\.io$/, /^http:\/\/(localhost|127\.0\.0\.1):\d+$/], ZONA = /^[A-Z][A-Za-z]+(\/[A-Za-z0-9_+-]+){1,2}$/;
const LOTACAO = 3000, CALADO = 100e3; // quem fica 100 s sem dar sinal caiu

export default {
  fetch(req, env) {
    if (!SITES.some(s => s.test(req.headers.get('Origin') || ''))) return new Response('Só o jogo entra aqui.', { status: 403 });
    if (req.headers.get('Upgrade') !== 'websocket') return new Response('Aqui se conta quem joga CIDADE DA GAROA.', { status: 426 });
    return env.SALA.get(env.SALA.idFromName('planeta')).fetch(req);
  },
};
export class Sala {
  constructor(ctx) { this.ctx = ctx; ctx.setWebSocketAutoResponse(new WebSocketRequestResponsePair('oi', 'oi')); }
  async fetch(req) {
    if (this.ctx.getWebSockets().length >= LOTACAO) return new Response('Cheio.', { status: 503 });
    const z = new URL(req.url).searchParams.get('z') || '', [cliente, servidor] = Object.values(new WebSocketPair());
    this.ctx.acceptWebSocket(servidor); servidor.serializeAttachment({ z: z.length < 41 && ZONA.test(z) ? z : '?', t: Date.now() });
    await this.avisa(); return new Response(null, { status: 101, webSocket: cliente });
  }
  // varias entradas e saidas juntas viram um aviso so
  async avisa() { const a = await this.ctx.storage.getAlarm(); if (a === null || a > Date.now() + 1000) await this.ctx.storage.setAlarm(Date.now() + 1000); }
  async alarm() {
    const vivos = this.ctx.getWebSockets().filter(w => { if ((w.readyState ?? 1) !== 1) return false; const s = w.deserializeAttachment(), t = Math.max(s.t, this.ctx.getWebSocketAutoResponseTimestamp(w)?.getTime() || 0); if (Date.now() - t < CALADO) return true; try { w.close(1001, 'calado'); } catch { /* ja foi */ } return false; });
    const zonas = {}; for (const w of vivos) { const { z } = w.deserializeAttachment(); zonas[z] = (zonas[z] || 0) + 1; }
    const recado = JSON.stringify({ n: vivos.length, zonas }); for (const w of vivos) try { w.send(recado); } catch { /* ja foi */ }
    if (vivos.length) await this.ctx.storage.setAlarm(Date.now() + 60e3);
  }
  webSocketMessage(w) { w.close(1008, 'aqui so se escuta'); }
  webSocketClose() { return this.avisa(); }
  webSocketError() { return this.avisa(); }
}
