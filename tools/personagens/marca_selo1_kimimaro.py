# Frente 1 — desenha a marca do Selo Amaldiçoado da Terra nível 1 do Kimimaro (como no anime, ep. ~130):
# linhas pretas finas em ângulo reto, paralelas e "contorcidas" (tipo circuito) sobre a pele do rosto, peito e braços,
# mais placas brancas de osso furando a pele. A marca nasce do selo no alto do peito (manúbrio) e se espalha.
# uso: python tools/personagens/marca_selo1_kimimaro.py <entrada.png> <saida.png> [raio=999]
#   raio: só desenha até essa distância (px) do selo — use valores crescentes na transformação.
import sys, random, math
from PIL import Image

LINHA = (34, 26, 34, 255)
OSSO, OSSO_SOMBRA = (246, 244, 236, 255), (176, 170, 160, 255)


def pele(p):
    r, g, b, a = p
    return a and r > 140 and 95 < g < 225 and 65 < b < 200 and r > g and r - b > 20


def textura(semente=7, passo=3):
    """Linhas quase paralelas na vertical (uma a cada `passo` px) que dão degraus em ângulo reto para o lado,
    ligadas por traços horizontais curtos: o desenho de 'circuito' do selo da Terra no anime."""
    rnd = random.Random(semente); t = set()
    for c in range(-30, 31):
        x = c * passo + rnd.randint(0, 1); y = -110
        while y < 110:
            L = rnd.randint(3, 7)
            for _ in range(L):
                t.add((x, y)); y += 1
            if rnd.random() < 0.55:
                d = rnd.choice((-1, 1)) * rnd.randint(1, 2)
                for _ in range(abs(d)):
                    x += 1 if d > 0 else -1; t.add((x, y))
            if rnd.random() < 0.3:
                for k in range(1, passo):
                    t.add((x + k, y))
            if rnd.random() < 0.12:
                y += rnd.randint(2, 4)
    return t


TEX = textura()
PLACAS = [(-8, -3), (8, -4), (-13, 8), (13, 6), (-3, 13), (17, 14), (-17, 18), (5, 22)]


def selo(im):
    """Ponto do selo: alto do peito = centro da pele entre 30% e 45% da altura da pele do tronco."""
    px = im.load(); W, H = im.size
    pts = [(x, y) for y in range(H) for x in range(W) if pele(px[x, y])]
    if not pts:
        return None
    ys = sorted(y for _, y in pts); y0, y1 = ys[0], ys[-1]
    alvo = y0 + (y1 - y0) * 0.32
    faixa = [(x, y) for x, y in pts if abs(y - alvo) < 4]
    if not faixa:
        faixa = pts
    xs = sorted(x for x, _ in faixa)
    return xs[len(xs) // 2], round(alvo)


def marcar(im, raio=999, ancora=None):
    im = im.copy(); px = im.load(); W, H = im.size
    s = ancora or selo(im)
    if not s:
        return im
    sx, sy = s
    verde = [(x, y) for y in range(H) for x in range(W) if px[x, y][3] and px[x, y][1] > px[x, y][0] + 25 and px[x, y][1] > px[x, y][2] + 10]
    def perto_olho(x, y):
        return any(abs(x - a) <= 1 and abs(y - b) <= 1 for a, b in verde)
    def borda(x, y):
        return any(not (0 <= x + dx < W and 0 <= y + dy < H) or px[x + dx, y + dy][3] == 0 or sum(px[x + dx, y + dy][:3]) < 150
                   for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
    # cinto (corda roxa): nada abaixo dele (pés e canelas ficam limpos)
    roxo = [y for y in range(sy, H) for x in range(max(0, sx - 22), min(W, sx + 22))
            if px[x, y][3] and px[x, y][2] > px[x, y][0] + 15 and px[x, y][2] > px[x, y][1] + 25]
    cinto = (min(roxo) + 20) if roxo else H
    pintar = []
    for (tx, ty) in TEX:
        x, y = sx + tx, sy + ty
        if 0 <= x < W and 0 <= y < cinto and pele(px[x, y]) and math.hypot(tx, ty) <= raio and not borda(x, y) and not perto_olho(x, y):
            pintar.append((x, y))
    for p in pintar:
        px[p] = LINHA
    if raio >= 14:
        usados = []
        def ok(x, y):
            viz = [(x + a, y + b) for a in (-1, 0, 1, 2) for b in (-1, 0, 1)]
            return all(0 <= q[0] < W and 0 <= q[1] < cinto for q in viz) and \
                sum(1 for q in viz if pele(px[q]) or px[q] == LINHA) >= 9 and not any(px[q][3] == 0 for q in viz)
        for ox, oy in PLACAS:
            if math.hypot(ox, oy) > raio:
                continue
            achou = None
            for r in range(0, 6):
                for a in range(-r, r + 1):
                    for b in range(-r, r + 1):
                        x, y = sx + ox + a, sy + oy + b
                        if not achou and ok(x, y) and all(abs(x - u) + abs(y - v) > 7 for u, v in usados):
                            achou = (x, y)
                if achou:
                    break
            if not achou:
                continue
            x, y = achou; usados.append(achou)
            for a, b in ((0, -1), (1, -1), (-1, 0), (0, 0), (1, 0), (2, 0), (0, 1), (1, 1)):
                px[x + a, y + b] = OSSO
            for a, b in ((-1, 1), (2, 1), (2, -1)):
                px[x + a, y + b] = OSSO_SOMBRA
    return im


if __name__ == '__main__':
    a = sys.argv
    out = marcar(Image.open(a[1]).convert('RGBA'), float(a[3]) if len(a) > 3 else 999)
    out.save(a[2])
