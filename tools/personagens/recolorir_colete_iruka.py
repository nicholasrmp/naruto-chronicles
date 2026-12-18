# Frente 1 (2026-12-07): devolve o verde ao colete do Iruka onde a importacao do ChatGPT deixou cinza/vermelho.
# Pula o terco de cima (rosto; env TOPO) e pixels a 2 px de pele. Rampa verde fixa do Iruka. Copiado do rascunho da sessao.
# colete.py <dir> <arquivos...> : pixel cinza/vermelho cercado de verde do colete -> verde da rampa (por luminância)
import sys, os
from PIL import Image
VERDES = [(22,35,21),(32,47,31),(59,84,56),(70,99,68),(85,121,81),(91,133,87),(120,158,117)]
def lum(p): return 0.3*p[0]+0.59*p[1]+0.11*p[2]
def verde(p): return p[1] > p[0] + 12 and p[1] > p[2] + 8
def pele(p): return p[0] > 140 and p[0] > p[1] + 35 and p[1] > p[2] + 10 and p[1] > 80
def suspeito(p):
    r,g,b = p[:3]; mx, mn = max(p[:3]), min(p[:3])
    cinza = mx - mn < 22 and 60 < lum(p) < 200
    verm = r > g + 50 and r > b + 20
    return cinza or verm
D = sys.argv[1]
for f in sys.argv[2:]:
    im = Image.open(os.path.join(D, f)).convert('RGBA'); px = im.load(); W, H = im.size; tot = 0
    bb = im.getbbox(); Y0 = bb[1] + int((bb[3] - bb[1]) * float(os.environ.get('TOPO', '0.30')))
    for _ in range(3):
        mud = []
        for y in range(Y0, H):
            for x in range(W):
                p = px[x, y]
                if not p[3] or not suspeito(p): continue
                v = o = 0
                if any(0 <= x+dx < W and 0 <= y+dy < H and px[x+dx, y+dy][3] and pele(px[x+dx, y+dy]) for dx in range(-2, 3) for dy in range(-2, 3)): continue
                for dy in range(-3, 4):
                    for dx in range(-3, 4):
                        if 0 <= x+dx < W and 0 <= y+dy < H:
                            q = px[x+dx, y+dy]
                            if q[3] and not suspeito(q):
                                if verde(q): v += 1
                                elif lum(q) > 25: o += 1
                if v >= 6 and v > 2 * o:
                    L = lum(p) * 0.75
                    mud.append((x, y, min(VERDES, key=lambda c: abs(lum(c) - L)) + (255,)))
        for x, y, c in mud: px[x, y] = c
        tot += len(mud)
        if not mud: break
    im.save(os.path.join(D, f)); print(f, tot)
