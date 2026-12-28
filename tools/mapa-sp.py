#!/usr/bin/env python3
"""Vira a cidade de Sao Paulo em grade: 104 x 160 celulas de 462 m. Saida: docs/js/sim/sp.js
Entrada (pasta com os arquivos): contorno do IBGE (sp.json) e dados do OpenStreetMap (ODbL):
subs.json (distritos), rios.json, represas.json, corregos.json, trilhos.json, avs.json.
Uso: mapa-sp.py PASTA SAIDA [PROVA.png]"""
import json, math, sys, heapq, struct, zlib
G, OUT = sys.argv[1], sys.argv[2]
L, H, KM = 104, 160, .462
LO0, LA0 = -46.8262, -23.3575
KX = 111.32 * math.cos(math.radians(23.68)) / KM; KY = 110.75 / KM
xy = lambda p: ((p[0] - LO0) * KX + 1, (LA0 - p[1]) * KY + 1.6)
J = lambda f: json.load(open(f'{G}/{f}'))['elements']
pt = lambda q: xy((q['lon'], q['lat']))
idx = lambda x, y: int(y) * L + int(x)
def dentro(polys, x, y):  # par ou impar
    r = False
    for p in polys:
        for (x0, y0), (x1, y1) in p:
            if (y0 > y) != (y1 > y) and x < (x1 - x0) * (y - y0) / (y1 - y0) + x0: r = not r
    return r
def lados(e):
    r = []
    for m in (e.get('members') or [e]):
        g = [pt(q) for q in m.get('geometry') or [] if q]
        if m.get('type', 'way') == 'way' and len(g) > 1 and m.get('role') != 'label':
            r.append(list(zip(g, g[1:])) + ([(g[-1], g[0])] if e['type'] == 'way' and e is m else []))
    return r
cont = [xy(p) for p in json.load(open(f'{G}/sp.json'))['features'][0]['geometry']['coordinates'][0]]
CONT = [list(zip(cont, cont[1:]))]
DIST = '''Peru Longe:Anhanguera Perus Jaraguá Pirituba São_Domingos
Norte Perdido:Brasilândia Freguesia_do_Ó Cachoeirinha Casa_Verde Limão Mandaqui Santana Tucuruvi Tremembé Jaçanã Vila_Medeiros Vila_Maria Vila_Guilherme
Centrão:Bela_Vista Bom_Retiro Brás Cambuci Consolação Liberdade Pari República Santa_Cecília Sé
Solapa:Lapa Barra_Funda Perdizes Vila_Leopoldina Jaguara Jaguaré
Sem Pinheiros:Pinheiros Alto_de_Pinheiros Itaim_Bibi Jardim_Paulista
Cobra Criada:Butantã Morumbi Raposo_Tavares Rio_Pequeno Vila_Sônia
Grito Rouco:Vila_Mariana Moema Saúde Cursino Sacomã Ipiranga Jabaquara
Penhasco:Mooca Belém Tatuapé Água_Rasa Carrão Vila_Formosa Aricanduva Vila_Matilde Penha Cangaíba Artur_Alvim Vila_Prudente São_Lucas Sapopemba
Itaquase:Itaquera Cidade_Líder José_Bonifácio Parque_do_Carmo Ponte_Rasa Ermelino_Matarazzo São_Miguel Jardim_Helena Vila_Jacuí Itaim_Paulista Vila_Curuçá Guaianases Lajeado Cidade_Tiradentes São_Mateus São_Rafael Iguatemi
Santo Amargo:Santo_Amaro Campo_Belo Campo_Grande Cidade_Ademar Pedreira
Cadê o Campo:Campo_Limpo Capão_Redondo Vila_Andrade Jardim_São_Luís Jardim_Ângela
Graja-Uau:Socorro Cidade_Dutra Grajaú Parelheiros Marsilac'''.split('\n')
nomes, reg = [], []
for r, l in enumerate(DIST):
    for d in l.split(':')[1].split(): nomes.append(d.replace('_', ' ')); reg.append(r)
subs = {e['tags']['name']: lados(e) for e in J('subs.json') if e['tags'].get('admin_level') == '9' and e['tags'].get('name') in nomes}
assert len(nomes) == 96 and not set(nomes) - set(subs), set(nomes) - set(subs)
caixas = {n: (min(a[0] for p in s for l in p for a in l), max(a[0] for p in s for l in p for a in l), min(a[1] for p in s for l in p for a in l), max(a[1] for p in s for l in p for a in l)) for n, s in subs.items()}
D = [-1] * (L * H)
for y in range(H):
    for x in range(L):
        X, Y = x + .5, y + .5
        if not dentro(CONT, X, Y): continue
        for k, n in enumerate(nomes):
            a, b, c, d = caixas[n]
            if a <= X <= b and c <= Y <= d and dentro(subs[n], X, Y): D[y * L + x] = k; break
for _ in range(9):  # buraco dentro do contorno pega o vizinho
    for c in range(L * H):
        if D[c] < 0 and dentro(CONT, c % L + .5, c // L + .5):
            v = [D[c + d] for d in (1, -1, L, -L) if 0 <= c + d < L * H and D[c + d] >= 0]
            if v: D[c] = v[0]
lago = set()
for e in J('represas.json'):
    s = lados(e)
    for y in range(90, H):
        for x in range(L):
            if D[y * L + x] >= 0 and dentro(s, x + .5, y + .5): lago.add(y * L + x)
def rasga(ways):  # celulas tocadas, com vizinhanca de quatro
    adj, us = {}, set()
    def liga(a, b, w):
        if a != b: adj.setdefault(a, {}); adj.setdefault(b, {}); adj[a][b] = min(w, adj[a].get(b, 99)); adj[b][a] = adj[a][b]
    for g in ways:
        ant = None
        for (x0, y0), (x1, y1) in zip(g, g[1:]):
            n = max(1, int(max(abs(x1 - x0), abs(y1 - y0)) * 6))
            for i in range(n + 1):
                x, y = x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n
                if not (0 <= x < L and 0 <= y < H): ant = None; continue
                c = idx(x, y); us.add(c); adj.setdefault(c, {})
                if ant is not None and ant != c: liga(ant, c, 1 if abs(ant - c) in (1, L) else 1.5)
                ant = c
    l = sorted(us)
    for a in l:  # costura as falhas do cadastro
        for b in l:
            d = abs(a % L - b % L) + abs(a // L - b // L)
            if a < b and 1 <= d <= 7 and b not in adj[a]: liga(a, b, d * (1.2 if d < 3 else 2.4))
    return adj
def anda(adj, de):
    t, p, q = {de: 0}, {de: None}, [(0, de)]
    while q:
        d, a = heapq.heappop(q)
        if d > t[a]: continue
        for b, w in adj[a].items():
            if d + w < t.get(b, 1e9): t[b] = d + w; p[b] = a; heapq.heappush(q, (d + w, b))
    return t, p
def degraus(l):  # caminho em passos de uma celula, sem repetir
    r = [l[0]]
    for b in l[1:]:
        while r[-1] != b:
            a = r[-1]; dx, dy = b % L - a % L, b // L - a // L
            r.append(a + ((dx > 0) - (dx < 0)) if abs(dx) >= abs(dy) else a + L * ((dy > 0) - (dy < 0)))
    s, em = [], {}
    for c in r:
        if c in em: s = s[:em[c] + 1]; em = {k: i for i, k in enumerate(s)}
        else: em[c] = len(s); s.append(c)
    return s
def longo(ways, de=None):  # o caminho mais comprido; de: ponto por onde comeca
    adj = rasga(ways); a = de(adj) if de else next(iter(adj))
    if not de: t, _ = anda(adj, a); a = max(t, key=t.get)
    t, p = anda(adj, a); b = max(t, key=t.get); r = []
    while b is not None: r.append(b); b = p[b]
    return degraus(r[::-1])
def ways(f, *ns): return [[pt(q) for q in e['geometry']] for e in J(f) if e['type'] == 'way' and 'geometry' in e and any(n.lower() in e.get('tags', {}).get('name', '').lower() for n in ns)]
perto = lambda alvo: lambda adj: min(adj, key=lambda c: min((c % L - a % L) ** 2 + (c // L - a // L) ** 2 for a in alvo))
# rios grandes, da foz para a nascente
rio_t = longo(ways('rios.json', 'Rio Tietê')); rio_t = rio_t if rio_t[0] % L < rio_t[-1] % L else rio_t[::-1]
perto_da_cidade = lambda c, r=1: any(0 <= c % L + i < L and 0 <= c // L + j < H and D[(c // L + j) * L + c % L + i] >= 0 for i in range(-r, r + 1) for j in range(-r, r + 1))
ini = next(i for i, c in enumerate(rio_t) if perto_da_cidade(c, 0)); fim = max(i for i, c in enumerate(rio_t) if perto_da_cidade(c, 0)); rio_t = rio_t[ini:fim + 1]
rio_p = longo(ways('rios.json', 'Rio Pinheiros'), perto(rio_t)); rio_m = longo(ways('rios.json', 'Rio Tamanduateí'), perto(rio_t))
rio_m = [c for c in rio_m if perto_da_cidade(c, 0)]
def emenda(p, alvo):  # leva a ponta de baixo ate encostar no rio
    a = p[0]; b = min(alvo, key=lambda c: abs(c % L - a % L) + abs(c // L - a // L)); return degraus([b] + p)[1:]
rio_p, rio_m = emenda(rio_p, rio_t), emenda(rio_m, rio_t)
rios = [rio_t, rio_p, rio_m]
for c in rio_t + rio_p + rio_m:
    if D[c] < 0:
        for r in range(1, 9):
            v = [D[(c // L + j) * L + c % L + i] for j in range(-r, r + 1) for i in range(-r, r + 1) if 0 <= c // L + j < H and 0 <= c % L + i < L and D[(c // L + j) * L + c % L + i] >= 0]
            if v: D[c] = v[0]; break
grande = set(rio_t + rio_p + rio_m)
CORR = [('Pacaembu', ['Pacaembu'], rio_t), ('Água Preta', ['Água Preta'], rio_t), ('Mandaqui', ['Mandaqui'], rio_t), ('Cabuçu de Baixo', ['Cabuçu de Baixo'], rio_t), ('Tiquatira', ['Tiquatira', 'Franquinho'], rio_t), ('Aricanduva', ['Aricanduva'], rio_t), ('Itaquera', ['Ribeirão Itaquera', 'Rio Itaquera'], rio_t),
        ('Anhangabaú', ['Anhangabaú', 'Saracura'], rio_m), ('Ipiranga', ['do Ipiranga'], rio_m), ('Mooca', ['da Mooca'], rio_m),
        ('Verde', ['Verde I', 'Ribeirão Verde'], rio_p), ('Jaguaré', ['Jaguaré'], rio_p), ('Pirajuçara', ['Pirajuçara'], rio_p), ('Água Espraiada', ['Água Espraiada'], rio_p), ('Cordeiro', ['Cordeiro'], rio_p), ('Morro do S', ['Morro do S'], rio_p), ('Zavuvus', ['Zavuvus'], rio_p)]
corr, usados = [], set(grande)
for n, ns, foz in CORR:
    p = emenda(longo(ways('corregos.json', *ns), perto(foz)), foz); lim = []
    for c in p:
        if c in usados or D[c] < 0 or c in lago:
            if len(lim) > 3: break
            continue
        if lim and abs(lim[-1] - c) not in (1, L): break
        lim.append(c)
    if len(lim) < 4: print('curto', n, len(lim)); continue
    usados |= set(lim); corr.append((n, lim[::-1])); print(n, len(lim), 'desagua a', min(abs(lim[0] % L - a % L) + abs(lim[0] // L - a // L) for a in foz))
AVS = ['Paulista', 'Vinte e Três de Maio|Rubem Berta|Moreira Guimarães|Washington Luís', 'Alcântara Machado|Conde de Frontin|José Pinheiro Borges', 'Rebouças|Francisco Morato|Rua da Consolação', 'Santo Amaro|Nove de Julho', 'Faria Lima', 'dos Bandeirantes|Abraão de Morais', 'Avenida Aricanduva', 'Sapopemba', 'Interlagos|Teotônio Vilela', 'Boi Mirim', 'Inajar de Souza', 'Cruzeiro do Sul', 'Raimundo Pereira', 'Avenida Tiradentes', 'Anhaia Mello', 'Ragueb', 'Marechal Tito', 'Corifeu', 'Estrada do Campo Limpo|Estrada de Itapecerica', 'Jacu-Pêssego', 'Avenida Itaquera', 'Sumaré', 'Celso Garcia', 'Cupecê', 'Guapira', 'Roberto Marinho']
av = {}
for a in AVS:
    p = longo(ways('avs.json', *a.split('|')))
    for i, c in enumerate(p):
        if D[c] < 0 or c in lago: continue
        q0, q1 = p[max(0, i - 2)], p[min(len(p) - 1, i + 2)]; av.setdefault(c, 1 if abs(q1 % L - q0 % L) >= abs(q1 // L - q0 // L) else 0)
for r in (rio_t, rio_p, rio_m):  # as marginais, uma de cada lado
    for i, c in enumerate(r):
        q0, q1 = r[max(0, i - 3)], r[min(len(r) - 1, i + 3)]; h = 1 if abs(q1 % L - q0 % L) >= abs(q1 // L - q0 // L) else 0
        for d in (-1, 1, -L, L, -L - 1, -L + 1, L - 1, L + 1):
            k = c + d
            if 0 <= k < L * H and k not in grande and D[k] >= 0 and k not in lago and (r is not rio_m or abs(d) in (1, L)): av.setdefault(k, h)
elev = [c for c in longo(ways('avs.json', 'Elevado Presidente'))]; elev = elev if elev[0] % L < elev[-1] % L else elev[::-1]
def linha(n):
    p = longo(ways('trilhos.json', n)); p = [c for c in p if D[c] >= 0]; return degraus(p)
trem, l3, l1 = linha('Esmeralda'), linha('Vermelha'), linha('Azul')
print('elevado', len(elev), 'trem', len(trem), 'L3', len(l3), 'L1', len(l1), 'dentro', sum(d >= 0 for d in D), 'lago', len(lago), 'avenida', len(av), 'corregos', sum(len(p) for _, p in corr), 'rios', [len(r) for r in rios])
linhas = [''.join('~' if D[y * L + x] < 0 else chr(40 + D[y * L + x]) if D[y * L + x] < 80 and chr(40 + D[y * L + x]) != '\\' else chr(200 + D[y * L + x]) for x in range(L)) for y in range(H)]
js = lambda o: json.dumps(o, ensure_ascii=False, separators=(',', ':'))
open(OUT, 'w').write(f'''// Sao Paulo em grade de {L} x {H}, celulas de 462 m. Feito por tools/mapa-sp.py; nao editar a mao.
// Contorno: IBGE. Distritos, rios, corregos, avenidas e trilhos: © colaboradores do OpenStreetMap, ODbL.
export const LARG = {L}, ALTU = {H};
export const REGIOES = {js([l.split(':')[0] for l in DIST])};
export const DISTRITOS = {js(nomes)}, DO_DISTRITO = {js(reg)};
const T = {js(linhas)}; // um sinal por distrito; ~ e outra cidade
export const DISTRITO = Int8Array.from({{ length: {L * H} }}, (_, c) => {{ const n = T[c / {L} | 0].charCodeAt(c % {L}); return n === 126 ? -1 : n < 200 ? n - 40 : n - 200; }});
export const RIOS = {js(rios)}; // Tiete, Pinheiros e Tamanduatei, da foz para a nascente
export const REPRESA = {js(sorted(lago))};
export const CORREGOS_SP = {js([{'nome': n, 'via': p} for n, p in corr])}; // da nascente para a foz
export const AVENIDAS = {js(sorted([c, h] for c, h in av.items()))}; // celula, 1 se deitada
export const MINHOCAO = {js(elev)}, TREM = {js(trem)}, METRO = {js(l3)}, METRO1 = {js(l1)};
''')
if len(sys.argv) > 3:
    Z = 6; im = [(16, 17, 22)] * (L * H); pal = [(120 + 90 * ((i * 37) % 7) // 7, 120 + 90 * ((i * 53) % 5) // 5, 110 + 100 * ((i * 71) % 6) // 6) for i in range(12)]
    for c in range(L * H):
        if D[c] >= 0: k = pal[reg[D[c]]]; s = .86 + .14 * (D[c] % 3) / 2; im[c] = tuple(int(v * s) for v in k)
    for c in lago: im[c] = (30, 90, 160)
    for c in av: im[c] = (70, 70, 76)
    for _, p in corr:
        for c in p: im[c] = (60, 210, 230)
    for c in grande: im[c] = (20, 60, 200)
    for c in l1: im[c] = (250, 250, 250)
    for c in l3: im[c] = (230, 40, 40)
    for c in trem: im[c] = (240, 200, 40)
    for c in elev: im[c] = (255, 0, 255)
    raw = b''.join(b'\0' + b''.join(bytes(im[y * L + x]) * Z for x in range(L)) for y in range(H) for _ in range(Z)); ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
    open(sys.argv[3], 'wb').write(b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', L * Z, H * Z, 8, 2, 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw)) + ch(b'IEND', b''))
