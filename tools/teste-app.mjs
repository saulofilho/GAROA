// O app abre sem internet? Confere se o sw.js guarda todo arquivo que o jogo pede, e se o manifesto aponta para icones do tamanho certo.
import { readFileSync, existsSync } from 'node:fs';
const raiz = new URL('../docs/', import.meta.url), ler = f => readFileSync(new URL(f, raiz), 'utf8'); let erros = 0; const ok = (c, t) => { console.log((c ? 'ok    ' : 'ERRO  ') + t); if (!c) erros++; };
const self = { addEventListener() {}, registration: { scope: 'https://x/' } }, lista = new Function('self', ler('sw.js') + ';return ARQUIVOS')(self), tem = new Set(lista);
const pede = new Set(['js/jogo.js']); for (const f of pede) for (const m of ler(f).matchAll(/(?:from|import)\s*\(?'(\.[^']+)'/g)) pede.add(new URL(m[1], new URL(f, 'https://x/')).pathname.slice(1));
const h = ler('index.html'); for (const m of h.matchAll(/url\(([^)#]+)\)|<link[^>]*href="([^"]+)"/g)) pede.add(m[1] || m[2]); for (const f of pede) for (const m of f.endsWith('.js') ? ler(f).matchAll(/new URL\('([^']+)', import\.meta\.url\)/g) : []) pede.add(new URL(m[1], new URL(f, 'https://x/')).pathname.slice(1)); pede.delete('app/apple-192.png'); // so o iPhone pede, na hora de instalar
const falta = [...pede].filter(f => !tem.has(f)), some = lista.filter(f => f !== './' && !existsSync(new URL(f, raiz)));
ok(!falta.length, `${pede.size} arquivos que o jogo pede estao guardados ${falta}`); ok(!some.length, `nada na lista deixou de existir ${some}`);
const m = JSON.parse(ler('app.webmanifest')); ok(m.icons.every(i => { const b = readFileSync(new URL(i.src, raiz)); return `${b.readUInt32BE(16)}x${b.readUInt32BE(20)}` === i.sizes; }), 'icones no tamanho que o manifesto diz'); ok(m.icons.some(i => i.purpose === 'maskable'), 'ha icone para recorte');
process.exit(erros ? 1 : 0);
