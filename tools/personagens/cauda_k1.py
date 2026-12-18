# Frente 1 — cauda do Manto da Raposa desenhada pelo jogo (3ª rodada, 2026-12-03).
# Os juízes reprovaram a cauda das tiras porque o gerador a redesenha com outra forma a cada quadro.
# Este script (1) separa a cauda de cada quadro de uma tira k1, (2) grava a tira SEM cauda e
# (3) mede a âncora da raiz da cauda (x, y no quadro) e o ângulo da base, para o jogo prender ali uma cauda animada própria.
#   python tools/personagens/cauda_k1.py separar <tira.png> <largura_quadro> <saida_sem_cauda.png> <saida_ancoras.json>
#   python tools/personagens/cauda_k1.py folha <tira_de_origem.png> <largura_quadro> <indice_quadro> <saida_cauda.png> [--quadros 8]
import sys, json, math, colorsys
from collections import deque
from PIL import Image

def eh_chakra(p):
    r, g, b, a = p
    if not a: return False
    h, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, b / 255)
    return (h < 0.035 or h > 0.95) and s > 0.45 and v > 0.3

def comps(mask, W, H):
    vis = set(); out = []
    for y in range(H):
        for x in range(W):
            if mask[y][x] and (x, y) not in vis:
                q = deque([(x, y)]); vis.add((x, y)); c = []
                while q:
                    a, b = q.popleft(); c.append((a, b))
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            u, v = a + dx, b + dy
                            if 0 <= u < W and 0 <= v < H and mask[v][u] and (u, v) not in vis: vis.add((u, v)); q.append((u, v))
                out.append(c)
    return out

def analisar(fr):
    """Devolve (pixels_da_cauda, raiz(x,y), angulo_base_graus) de um quadro RGBA."""
    W, H = fr.size; px = fr.load()
    nao = [[px[x, y][3] > 0 and not eh_chakra(px[x, y]) for x in range(W)] for y in range(H)]
    # corpo = a maior mancha não vermelha (ilhas marrons dentro da cauda não contam como corpo)
    cc = comps(nao, W, H); grande = max(cc, key=len) if cc else []
    corpo = [[False] * W for _ in range(H)]
    for (x, y) in grande: corpo[y][x] = True
    for c2 in cc:
        if c2 is not grande and len(c2) >= 60:
            for (x, y) in c2: corpo[y][x] = True
    # corpo dilatado 2 px: o contorno vermelho colado ao corpo fica
    dil = [[False] * W for _ in range(H)]
    for y in range(H):
        for x in range(W):
            if corpo[y][x]:
                for dy in range(-2, 3):
                    for dx in range(-2, 3):
                        u, v = x + dx, y + dy
                        if 0 <= u < W and 0 <= v < H: dil[v][u] = True
    livre = [[px[x, y][3] > 0 and not dil[y][x] for x in range(W)] for y in range(H)]
    cs = comps(livre, W, H)
    xs = [x for y in range(H) for x in range(W) if corpo[y][x]]
    ys = [y for y in range(H) for x in range(W) if corpo[y][x]]
    if not xs: return [], None, 0
    cx = sum(xs) / len(xs); topo = min(ys)
    # cauda = maior componente cujo centro fica atrás (à esquerda) do centro do corpo e que não é orelha (no alto à direita)
    cand = []
    for c in cs:
        mx = sum(p[0] for p in c) / len(c); my = sum(p[1] for p in c) / len(c)
        if len(c) >= 40 and mx < cx: cand.append((len(c), c))
    if not cand: return [], None, 0
    cauda = max(cand, key=lambda t: t[0])[1]
    # pedaços soltos da cauda (fiapos, bolhas atrás do quadril e abaixo das orelhas) saem junto
    resto = [p for c in cs if c is not cauda and sum(q[0] for q in c) / len(c) < cx and sum(q[1] for q in c) / len(c) > topo + 12 for p in c]
    # raiz: pixels da cauda encostados no corpo dilatado
    borda = [(x, y) for (x, y) in cauda if any(0 <= x + dx < W and 0 <= y + dy < H and dil[y + dy][x + dx] for dx in (-1, 0, 1) for dy in (-1, 0, 1))]
    if not borda: borda = sorted(cauda, key=lambda p: -p[0])[:10]
    rx = sum(p[0] for p in borda) / len(borda); ry = sum(p[1] for p in borda) / len(borda)
    perto = [p for p in cauda if 8 <= math.hypot(p[0] - rx, p[1] - ry) <= 16] or cauda
    ax = sum(p[0] for p in perto) / len(perto) - rx; ay = sum(p[1] for p in perto) / len(perto) - ry
    return cauda + resto, (round(rx, 1), round(ry, 1)), round(math.degrees(math.atan2(ay, ax)), 1)

def separar(tira, lq, saida, sjson):
    t = Image.open(tira).convert('RGBA'); n = t.width // lq; out = t.copy(); po = out.load(); anc = []
    for k in range(n):
        fr = t.crop((k * lq, 0, k * lq + lq, t.height))
        cauda, raiz, ang = analisar(fr)
        for (x, y) in cauda: po[k * lq + x, y] = (0, 0, 0, 0)
        anc.append([raiz[0], raiz[1], ang] if raiz else None)
    out.save(saida); json.dump(anc, open(sjson, 'w'))
    print(f'{tira}: {n} quadros, âncoras {anc}')

def folha(tira, lq, idx, saida, nq=8):
    """Cauda de referência (do quadro idx) -> folha de nq quadros ondulando, pivô (raiz) no ponto (P, P) de cada quadro."""
    t = Image.open(tira).convert('RGBA'); fr = t.crop((idx * lq, 0, idx * lq + lq, t.height))
    cauda, raiz, ang = analisar(fr); px = fr.load()
    P = 72; L = max(math.hypot(x - raiz[0], y - raiz[1]) for x, y in cauda)
    base = {(x - raiz[0], y - raiz[1]): px[x, y] for x, y in cauda}
    # gira a cauda para a base apontar para a esquerda (180°), o jogo gira pelo ângulo de cada quadro
    rot0 = math.radians(180 - ang)
    pts = {}
    for (dx, dy), c in base.items():
        a = math.atan2(dy, dx) + rot0; r = math.hypot(dx, dy); pts[(r * math.cos(a), r * math.sin(a))] = c
    S = 2 * P; folha = Image.new('RGBA', (S * nq, S), (0, 0, 0, 0))
    for q in range(nq):
        fase = 2 * math.pi * q / nq; img = Image.new('RGBA', (S, S), (0, 0, 0, 0)); pi = img.load()
        # mapeamento inverso: para cada pixel de saída, desfaz a curvatura da onda (ângulo cresce com a distância à raiz)
        src = {}
        for (x, y), c in pts.items(): src[(round(x), round(y))] = c
        for oy in range(S):
            for ox in range(S):
                dx, dy = ox - P, oy - P; r = math.hypot(dx, dy)
                if r > L + 2: continue
                s = r / L; th = 0.22 * math.sin(fase - 2.2 * s) * s + 0.06 * math.sin(fase) * s
                a = math.atan2(dy, dx) - th; c = src.get((round(r * math.cos(a)), round(r * math.sin(a))))
                if c: pi[ox, oy] = c
        folha.alpha_composite(img, (q * S, 0))
    folha.save(saida); print(f'cauda: {nq} quadros de {S}x{S}, pivô ({P},{P}), comprimento {L:.0f} px, ângulo de origem {ang}°')

if __name__ == '__main__':
    a = sys.argv
    if a[1] == 'separar': separar(a[2], int(a[3]), a[4], a[5])
    elif a[1] == 'folha': folha(a[2], int(a[3]), int(a[4]), a[5], int(a[a.index('--quadros') + 1]) if '--quadros' in a else 8)

# ---------- cauda desenhada (sem furos): forma fixa, só a linha do meio ondula ----------
COR = {'contorno': (129, 24, 12, 255), 'escuro': (164, 25, 21, 255), 'base': (178, 40, 29, 255), 'meio': (190, 54, 39, 255),
       'luz': (212, 69, 54, 255), 'bolha': (201, 73, 53, 255)}   # v2: paleta do contorno/chakra do corpo, bolhas discretas

def desenhar(saida, nq=8, L=40, S=120, P=(100, 84)):
    """Folha de nq quadros SxS. Raiz no pivô P; a cauda sai para a ESQUERDA e sobe em arco, ondulando.
    Cada coluna da cauda reta é deslocada na vertical pela linha do meio, então a forma nunca se desmancha."""
    def esp(s):   # meia-espessura ao longo do comprimento (0 = raiz, 1 = ponta)
        if s < 0: return max(1.0, 4.5 + s * 30)   # raiz afunila dentro do quadril (sem degrau retangular quando o corpo sobe)
        return max(1.5, 3.8 + 5.5 * math.sin(math.pi * min(1.0, s * 1.05)) ** 0.75 - 2.5 * s ** 3)
    folha = Image.new('RGBA', (S * nq, S), (0, 0, 0, 0))
    bolhas = [(0.35, -0.2), (0.55, 0.25), (0.75, -0.1)]
    for q in range(nq):
        fase = 2 * math.pi * q / nq; img = Image.new('RGBA', (S, S), (0, 0, 0, 0)); pi = img.load()
        def meio(s):  # linha do meio: arco para cima + onda que corre da raiz para a ponta
            s = max(0.0, s)
            return -0.85 * L * s ** 2.3 + 7.0 * math.sin(fase - 2.2 * math.pi * s) * s ** 1.1 + 1.5 * math.sin(fase) * s
        cols = []
        for i in range(-6, L + 1):   # começa 6 px dentro do quadril (fica escondido atrás do corpo)
            s = i / L; cols.append((P[0] - i, P[1] + meio(s), esp(s)))
        for x, yc, e in cols:
            top, bot = round(yc - e), round(yc + e)
            for y in range(top, bot + 1):
                if not (0 <= x < S and 0 <= y < S): continue
                t = (y - top) / max(1, bot - top)          # 0 em cima, 1 embaixo
                c = COR['luz'] if t < 0.2 else COR['meio'] if t < 0.45 else COR['base'] if t < 0.75 else COR['escuro']
                if 0.42 < t < 0.5 and (x + y) % 2: c = COR['luz']          # textura leve (pontilhado) para não parecer lâmina lisa
                if 0.72 < t < 0.8 and (x + y) % 2: c = COR['escuro']
                pi[x, y] = c
        # bolhas que acompanham a onda
        for bs, bo in bolhas:
            i = round(bs * L) + 6; x, yc, e = cols[i]; cy = round(yc + bo * e)
            for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1), (-1, 0), (0, -1)):
                u, v = x + dx, cy + dy
                if 0 <= u < S and 0 <= v < S and pi[u, v][3]: pi[u, v] = COR['bolha']
        # contorno de 1 px por fora (como o resto do manto)
        a = img.getchannel('A'); al = a.load(); cont = []
        for y in range(S):
            for x in range(S):
                if not al[x, y] and any(0 <= x + dx < S and 0 <= y + dy < S and al[x + dx, y + dy] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    cont.append((x, y))
        for x, y in cont:
            if x < P[0] - 1: pi[x, y] = COR['contorno']
        folha.alpha_composite(img, (q * S, 0))
    folha.save(saida); print(f'cauda desenhada: {nq} quadros {S}x{S}, pivô {P}, comprimento {L}')

if __name__ == '__main__' and sys.argv[1] == 'desenhar':
    desenhar(sys.argv[2])
