// Roda servidor/planeta.js nesta maquina, sem conta nem pacote: imita o pouco do Cloudflare que ele usa.
// Uso: node tools/planeta-local.mjs   (porta 9644; o jogo em localhost ja procura aqui)
import { createServer } from 'node:http'; import { createHash } from 'node:crypto'; import { pathToFileURL } from 'node:url';
class Fio { // um lado de WebSocket sobre o socket cru
  constructor() { this.fila = []; } serializeAttachment(d) { this.dado = structuredClone(d); } deserializeAttachment() { return this.dado; }
  escreve(op, b) { const c = b.length < 126 ? Buffer.from([128 | op, b.length]) : Buffer.from([128 | op, 126, b.length >> 8, b.length & 255]), q = Buffer.concat([c, b]); if (this.s) this.s.write(q); else this.fila.push(q); }
  send(t) { this.escreve(1, Buffer.from(t)); } close(n = 1000) { this.escreve(8, Buffer.from([n >> 8, n & 255])); this.s?.end(); }
  liga(s, sala, ctx) { this.s = s; this.fila.forEach(q => s.write(q)); let b = Buffer.alloc(0), fim = false; const sai = () => { if (fim) return; fim = true; ctx.fios.delete(this); sala.webSocketClose(this); };
    s.on('close', sai); s.on('error', sai); s.on('data', d => { b = Buffer.concat([b, d]); while (b.length >= 6) { let l = b[1] & 127, i = 2; if (l > 125) { l = b.readUInt16BE(2); i = 4; } if (b.length < i + 4 + l) return; const m = b.subarray(i, i + 4), p = Buffer.from(b.subarray(i + 4, i + 4 + l)).map((x, k) => x ^ m[k & 3]), op = b[0] & 15; b = b.subarray(i + 4 + l); if (op === 8) { s.end(); sai(); } else if (op === 1) { if (String(p) === ctx.auto) { this.visto = new Date(); this.send(ctx.auto); } else sala.webSocketMessage(this, String(p)); } } }); }
}
class Resposta extends Response { constructor(b, o = {}) { super(b, { ...o, status: o.status === 101 ? 200 : o.status || 200 }); this.troca = o.status === 101; this.webSocket = o.webSocket; } }
globalThis.Response = Resposta; globalThis.WebSocketPair = class { constructor() { this[0] = new Fio(); this[1] = new Fio(); this[0].par = this[1]; } }; globalThis.WebSocketRequestResponsePair = class { constructor(p) { this.p = p; } };
const { default: porta, Sala } = await import('../servidor/planeta.js');
export function abre(n = 9644) {
  let hora = null, rel; const ctx = { fios: new Set(), setWebSocketAutoResponse(p) { this.auto = p.p; }, getWebSockets() { return [...this.fios]; }, acceptWebSocket(w) { this.fios.add(w); }, getWebSocketAutoResponseTimestamp: w => w.visto || null, storage: { getAlarm: async () => hora, setAlarm: async t => { hora = t; clearTimeout(rel); rel = setTimeout(() => { hora = null; sala.alarm(); }, t - Date.now()); } } };
  const sala = new Sala(ctx), env = { SALA: { idFromName: x => x, get: () => sala } }, pede = q => porta.fetch({ url: `http://x${q.url}`, headers: { get: h => q.headers[h.toLowerCase()] ?? null } }, env);
  const srv = createServer(async (q, r) => { const a = await pede(q); r.writeHead(a.status, { 'content-type': 'text/plain; charset=utf-8' }).end(await a.text()); });
  srv.on('upgrade', async (q, s) => { const a = await pede(q); if (!a.troca) return s.end(`HTTP/1.1 ${a.status} Nao\r\nConnection: close\r\n\r\n`); s.write(`HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: ${createHash('sha1').update(q.headers['sec-websocket-key'] + '258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')}\r\n\r\n`); a.webSocket.par.liga(s, sala, ctx); });
  return new Promise(ok => srv.listen(n, '127.0.0.1', () => ok({ ctx, sala, fecha() { clearTimeout(rel); srv.close(); srv.closeAllConnections(); for (const f of ctx.fios) f.s?.destroy(); } })));
}
if (import.meta.url === pathToFileURL(process.argv[1]).href) { await abre(+process.env.PORT || 9644); console.log('planeta em ws://localhost:9644'); }
