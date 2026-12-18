# Frente 1 (2026-12-07): tira a boca sorrindo da mascara do Haku (a mascara de Kiri nao tem boca), a pedido do usuario.
# Mascara = maior ilha clara; pixel escuro com mascara acima e (abaixo ou dos dois lados) e "dentro". As linhas com pixel
# "dentro" formam faixas: a 1a faixa e o olho (fica), as de baixo sao a boca (viram a cor da mascara ao redor).
import sys, os
from collections import Counter
from PIL import Image
DQ, SAIDA = sys.argv[1], sys.argv[2]; arqs = sys.argv[3:]
L = lambda p: 0.3*p[0]+0.59*p[1]+0.11*p[2]
masc = lambda p: p[3] and L(p) > 175 and max(p[:3]) - min(p[:3]) < 40
def ilhas(px, W, H, b):
    visto = set(); out = []
    for y in range(b[1], b[3]):
        for x in range(b[0], b[2]):
            if (x, y) in visto or not masc(px[x, y]): continue
            pil = [(x, y)]; visto.add((x, y)); pts = []
            while pil:
                c = pil.pop(); pts.append(c)
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        n = (c[0]+dx, c[1]+dy)
                        if 0 <= n[0] < W and 0 <= n[1] < H and n not in visto and masc(px[n]): visto.add(n); pil.append(n)
            out.append(pts)
    return out
for f in arqs:
    im = Image.open(os.path.join(DQ, f)).convert('RGBA'); px = im.load(); W, H = im.size; b = im.getbbox()
    cs = ilhas(px, W, H, b)
    if not cs: print(f, 'sem mascara'); continue
    pr = max(cs, key=len)
    if len(pr) < 30: print(f, 'mascara pequena'); continue
    mx0 = min(x for x, _ in pr); mx1 = max(x for x, _ in pr); my0 = min(y for _, y in pr); my1 = max(y for _, y in pr)
    mset = set(pr); pr_fim = my1
    for c in cs:  # pedaco do queixo separado pela boca
        if c is pr or len(c) < 4: continue
        cy0, cy1 = min(y for _, y in c), max(y for _, y in c)
        # so o queixo: pedaco pequeno, logo abaixo, que nao desce alem de 5 px do fim da mascara (a gola branca fica de fora)
        if cy0 > my0 + 3 and cy0 <= pr_fim + 3 and cy1 <= pr_fim + 5 and len(c) <= 40 and min(x for x, _ in c) >= mx0 - 2 and max(x for x, _ in c) <= mx1 + 2:
            mset |= set(c); my1 = max(my1, cy1)
    dentro = []
    for y in range(my0, my1 + 1):
        for x in range(mx0 - 1, mx1 + 2):
            p = px[x, y]
            if not p[3] or (x, y) in mset or L(p) > 150: continue
            cima = any((x, y-k) in mset for k in (1, 2, 3))
            baixo = any((x+d, y+k) in mset for k in (1, 2, 3) for d in (-1, 0, 1))
            lados = any((x-k, y) in mset for k in range(1, 7)) and any((x+k, y) in mset for k in range(1, 7))
            if cima and (baixo or lados): dentro.append((x, y))
    linhas = sorted({y for _, y in dentro}); faixas = []
    for y in linhas:
        if faixas and y - faixas[-1][-1] <= 1: faixas[-1].append(y)
        else: faixas.append([y])
    if len(faixas) < 2: print(f, 'uma faixa so - nada'); continue
    olho_fim = faixas[0][-1]
    troca = [q for q in dentro if q[1] > olho_fim + 1]
    cor = Counter(px[q][:3] for q in mset).most_common(1)[0][0]
    for q in sorted(troca, key=lambda t: t[1]):
        viz = [px[q[0]+dx, q[1]+dy][:3] for dx in (-1, 0, 1) for dy in (-1, 0, 1) if masc(px[q[0]+dx, q[1]+dy])]
        px[q] = (Counter(viz).most_common(1)[0][0] if viz else cor) + (255,)
    im.save(os.path.join(SAIDA, f)); print(f, 'olho', faixas[0][0], olho_fim, 'boca', len(troca))
