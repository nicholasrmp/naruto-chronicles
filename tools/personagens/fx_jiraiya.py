# Frente 1 — efeitos do Jiraiya desenhados em código (2026-12-14). Pixel art de bordas duras, sem semitransparência.
# uso: python tools/personagens/fx_jiraiya.py [pasta de saída]   (padrão: assets/fx/)
import math, os, random, sys
from PIL import Image, ImageDraw

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = sys.argv[1] if len(sys.argv) > 1 else os.path.join(RAIZ, 'assets', 'fx')

FOGO = [(120, 24, 18), (196, 46, 22), (238, 104, 28), (252, 168, 44), (255, 226, 96), (255, 250, 214)]
OLEO = [(92, 58, 18), (150, 100, 26), (204, 150, 40), (240, 204, 92), (255, 240, 170)]
LAMA = [(46, 30, 26), (72, 48, 36), (102, 72, 48), (132, 98, 64), (80, 66, 96)]
AZUL = [(24, 52, 140), (40, 96, 206), (92, 162, 244), (176, 222, 255), (255, 255, 255)]
ACO = [(60, 70, 90), (130, 146, 170), (200, 214, 230), (250, 252, 255)]
SABIO = [(150, 70, 20), (232, 132, 34), (255, 200, 90), (255, 244, 200)]
SOM = [(70, 40, 110), (130, 80, 180), (110, 190, 90), (210, 250, 190)]
CONTORNO = (28, 16, 14)


def novo(w, h):
    return Image.new('RGBA', (w, h), (0, 0, 0, 0))


def contornar(im, cor=CONTORNO):
    """1 px de contorno escuro em volta de tudo (só nos pixels vazios vizinhos)."""
    w, h = im.size
    src = im.load()
    out = im.copy()
    o = out.load()
    for y in range(h):
        for x in range(w):
            if src[x, y][3]:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h and src[nx, ny][3]:
                    o[x, y] = cor + (255,)
                    break
    return out


def margem(im):
    """Garante 1 px vazio na borda do quadro."""
    px = im.load()
    w, h = im.size
    for x in range(w):
        px[x, 0] = px[x, h - 1] = (0, 0, 0, 0)
    for y in range(h):
        px[0, y] = px[w - 1, y] = (0, 0, 0, 0)
    return im


def tira(quadros):
    w, h = quadros[0].size
    t = novo(w * len(quadros), h)
    for i, q in enumerate(quadros):
        t.alpha_composite(margem(q), (i * w, 0))
    return t


def elipse(d, cx, cy, rx, ry, cor):
    if rx < 0.5 or ry < 0.5:
        return
    d.ellipse([round(cx - rx), round(cy - ry), round(cx + rx), round(cy + ry)], fill=cor + (255,))


def cometa(w, h, cab, raio, quadro, semente, pal, cauda=1.0):
    """Bola com cauda de chamas apontando para a direita (projétil em laço)."""
    rnd = random.Random(semente * 100 + quadro)
    im = novo(w, h)
    d = ImageDraw.Draw(im)
    cy = h / 2
    camadas = len(pal)
    for k, cor in enumerate(pal):
        f = 1 - k / (camadas + 0.6)
        r = raio * f
        # cauda: várias elipses decrescentes para trás, com tremor
        n = 9
        for j in range(n):
            t = j / (n - 1)
            x = cab - t * (cab - 4) * cauda * (0.75 + 0.25 * f)
            rr = r * (1 - t * 0.85)
            yy = cy + math.sin(t * 7 + quadro * 1.6 + k) * raio * 0.28 * t + rnd.uniform(-1, 1) * t
            elipse(d, x, yy, rr * 1.05, rr, cor)
        elipse(d, cab, cy, r, r * 0.95, cor)
    # línguas soltas de chama atrás
    for _ in range(3):
        x = rnd.uniform(6, cab - raio)
        y = cy + rnd.uniform(-raio, raio) * 0.8
        elipse(d, x, y, rnd.uniform(1.5, 3), rnd.uniform(1, 2), pal[2])
    return contornar(im)


def esfera(w, raio, quadro, n, pal, faixas=3):
    """Esfera de chakra girando (Rasengan): anéis + riscos de giro."""
    im = novo(w, w)
    d = ImageDraw.Draw(im)
    c = w / 2
    for k, cor in enumerate(pal[:-1]):
        elipse(d, c, c, raio * (1 - k * 0.22), raio * (1 - k * 0.22), cor)
    ang0 = quadro / n * 2 * math.pi
    for f in range(faixas):
        a = ang0 + f * 2 * math.pi / faixas
        pts = []
        for s in range(9):
            t = s / 8
            rr = raio * (0.25 + 0.72 * t)
            aa = a + t * 2.4
            pts.append((c + math.cos(aa) * rr, c + math.sin(aa) * rr * 0.9))
        d.line(pts, fill=pal[-1] + (255,), width=max(1, round(raio / 9)))
    elipse(d, c, c, raio * 0.22, raio * 0.22, pal[-1])
    return contornar(im, (14, 20, 60))


def salvar(nome, quadros):
    os.makedirs(SAIDA, exist_ok=True)
    t = tira(quadros)
    t.save(os.path.join(SAIDA, f'{nome}.png'))
    print(nome, t.size, len(quadros), 'quadros de', quadros[0].size)


# 1. Katon Endan: bala de fogo cuspida (laço)
salvar('jiraiya_endan', [cometa(72, 40, 56, 14, i, 1, FOGO) for i in range(4)])

# 2. Teppōdama de óleo: bala de óleo (laço) + poça de óleo no chão (cresce, base)
salvar('jiraiya_oleo', [cometa(44, 26, 33, 9, i, 2, OLEO, 0.8) for i in range(4)])


def poca(i, n, w, h, pal, bolhas=False, semente=3):
    rnd = random.Random(semente * 10 + i)
    im = novo(w, h)
    d = ImageDraw.Draw(im)
    f = min(1, (i + 1) / 3)
    cx, cy = w / 2, h - 2 - (h - 4) / 2
    for k, cor in enumerate(pal[:4]):
        elipse(d, cx, cy, (w / 2 - 2) * f * (1 - k * 0.18), (h / 2 - 2) * (1 - k * 0.22), cor)
    if bolhas and i >= 2:
        for _ in range(4):
            bx = cx + rnd.uniform(-0.6, 0.6) * (w / 2 - 6) * f
            by = cy + rnd.uniform(-0.3, 0.3) * (h / 2 - 3)
            r = rnd.choice([1.5, 2, 2.5])
            elipse(d, bx, by, r, r * 0.8, pal[3])
            d.point((round(bx - r / 2), round(by - r / 2)), fill=pal[-1] + (255,))
    return contornar(im)


salvar('jiraiya_oleo_poca', [poca(i, 5, 84, 16, OLEO) for i in range(5)])

# 3. Yomi Numa: pântano de lama (abre e borbulha, base, 140x28)
salvar('jiraiya_pantano', [poca(i, 6, 140, 28, LAMA, bolhas=True, semente=4) for i in range(6)])

# 4. Rasengan de uma mão (laço) e Chō Ōdama Rasengan (laço, grande)
salvar('jiraiya_rasengan', [esfera(30, 12, i, 6, AZUL) for i in range(6)])
salvar('jiraiya_odama', [esfera(84, 38, i, 6, AZUL, 4) for i in range(6)])


def impacto_odama(i):
    w, h = 136, 72
    im = novo(w, h)
    d = ImageDraw.Draw(im)
    cx, base = w / 2, h - 3
    raio = [20, 36, 50, 60, 64, 66][i]
    for k, cor in enumerate(AZUL[:-1] if i < 4 else AZUL[:2]):
        elipse(d, cx, base, raio * (1 - k * 0.2), raio * 0.95 * (1 - k * 0.2), cor)
    if i >= 3:   # o domo se abre por dentro e vira um anel no chão
        elipse(d, cx, base, raio * 0.7, raio * 0.62, (0, 0, 0))
        im2 = im.load()
        for y in range(h):
            for x in range(w):
                if im2[x, y][:3] == (0, 0, 0) and im2[x, y][3]:
                    im2[x, y] = (0, 0, 0, 0)
    rnd = random.Random(50 + i)
    for _ in range(6 if i >= 2 else 0):   # pedras do chão
        x = cx + rnd.uniform(-1, 1) * raio
        y = base - rnd.uniform(4, raio * 0.9)
        elipse(d, x, y, 2, 1.5, (110, 90, 70))
    # corta o que passou do chão
    px = im.load()
    for y in range(base + 1, h):
        for x in range(w):
            px[x, y] = (0, 0, 0, 0)
    return contornar(im, (14, 20, 60))


salvar('jiraiya_odama_impacto', [impacto_odama(i) for i in range(6)])

# 5. Agulha de cabelo (Hari Jizō / Kebari Senbon): projétil fino branco (2 quadros de brilho)
def agulha(i):
    im = novo(24, 7)
    d = ImageDraw.Draw(im)
    d.line([(2, 3), (21, 3)], fill=(236, 236, 240, 255))
    d.line([(2, 4), (17, 4)], fill=(176, 176, 190, 255))
    d.point((21 if i == 0 else 19, 3), fill=(255, 255, 255, 255))
    return contornar(im, (40, 40, 52))


salvar('jiraiya_agulha', [agulha(i) for i in range(2)])

# 6. Gamaken: o sapo-espadachim invocado varre com a espada (arco de lâmina grande) e some
def arco_espada(i):
    w, h = 132, 100
    im = novo(w, h)
    d = ImageDraw.Draw(im)
    cx, cy = 66, h - 8
    ini, fim = -170, [-130, -80, -30, 10, 15, 15][i]
    largura = [10, 16, 18, 14, 9, 4][i]
    pal = ACO if i < 4 else ACO[1:3]
    for k, cor in enumerate(pal):
        r = 60 - k * 3
        ww = max(1, largura - k * 4)
        d.arc([cx - r, cy - r, cx + r, cy + r], ini, fim, fill=cor + (255,), width=ww)
    if i <= 2:   # gume da lâmina na ponta do arco
        a = math.radians(fim)
        px, py = cx + math.cos(a) * 57, cy + math.sin(a) * 57
        elipse(d, px, py, 5, 5, ACO[3])
    return contornar(im, (20, 26, 40))


salvar('jiraiya_gamaken', [arco_espada(i) for i in range(6)])

# 7. Secreto Gamayu Endan: torrente de fogo + óleo do Gamabunta (cresce, queima, some). Base, 232x112.
def onda_fogo(i, n, w, h, pal, semente, oleo=False, vento=False):
    rnd = random.Random(semente * 31 + i)
    im = novo(w, h)
    d = ImageDraw.Draw(im)
    cresc = min(1, (i + 1) / (n * 0.45))
    some = 1 if i < n - 2 else (0.7 if i == n - 2 else 0.4)
    alcance = 8 + (w - 34) * cresc
    for k, cor in enumerate(pal):
        f = 1 - k / (len(pal) + 0.5)
        for j in range(26):
            t = j / 25
            x = 6 + t * alcance
            altura = (h - 10) * (0.35 + 0.65 * math.sin(min(1, t * 1.15) * math.pi * 0.55)) * f * some
            altura *= 0.9 + 0.12 * math.sin(t * 14 + i * 1.7 + k)
            base = h - 3
            elipse(d, x, base - altura / 2, max(4, alcance / 22) * f + 3, altura / 2, cor)
        # línguas no topo
        for _ in range(5):
            t = rnd.uniform(0.15, 1)
            x = 6 + t * alcance
            alt = (h - 10) * (0.5 + 0.5 * t) * f * some
            elipse(d, x, h - 3 - alt, 3 * f + 1, 5 * f + 1, cor)
    if oleo:   # gotas de óleo dourado na frente da onda
        for _ in range(6):
            x = 6 + rnd.uniform(0.6, 1) * alcance
            y = h - 3 - rnd.uniform(0.2, 0.8) * (h - 10) * some
            elipse(d, x, y, 2.5, 2, OLEO[3])
    if vento:   # riscos de vento enrolando a chama
        for v in range(3):
            y = h * (0.3 + 0.2 * v)
            x0 = 10 + (i * 9 + v * 23) % max(1, int(alcance * 0.6))
            d.arc([x0, y - 6, x0 + 30, y + 6], 200, 340, fill=(250, 250, 240, 255), width=1)
    px = im.load()
    for y in range(h - 2, h):
        for x in range(w):
            px[x, y] = (0, 0, 0, 0)
    return contornar(im)


salvar('jiraiya_gamayu_endan', [onda_fogo(i, 8, 232, 112, FOGO, 7, oleo=True) for i in range(8)])

# 8. Senpō Goemon (Modo Sábio): fogo + óleo + vento, onda menor e enrolada. Base, 168x84.
salvar('jiraiya_goemon', [onda_fogo(i, 6, 168, 84, FOGO[1:], 8, oleo=True, vento=True) for i in range(6)])

# 9. Kawazu Kumite (Modo Sábio): o soco acerta de longe, anel de energia natural na ponta do alcance (4 quadros)
def anel(i, w, pal, contorno):
    im = novo(w, w)
    d = ImageDraw.Draw(im)
    c = w / 2
    r = [w * 0.16, w * 0.34, w * 0.44, w * 0.47][i]
    larg = [0, 4, 3, 1][i]
    if i == 0:
        elipse(d, c, c, r, r, pal[-1])
        elipse(d, c, c, r * 0.6, r * 0.6, pal[2])
    else:
        for k, cor in enumerate(pal[1:]):
            d.ellipse([c - r + k, c - r + k, c + r - k, c + r - k], outline=cor + (255,), width=max(1, larg - k))
        for a in range(0, 360, 45):   # faíscas em cruz
            aa = math.radians(a + i * 10)
            x, y = c + math.cos(aa) * r * 0.75, c + math.sin(aa) * r * 0.75
            d.point((round(x), round(y)), fill=pal[-1] + (255,))
    return contornar(im, contorno)


salvar('jiraiya_kawazu', [anel(i, 44, SABIO, (80, 30, 10)) for i in range(4)])

# 10. Magen Gamarinshō (secreto do Sábio): o canto dos dois sapos, ondas de som em arco indo para a frente (laço)
def canto(i):
    w, h = 120, 76
    im = novo(w, h)
    d = ImageDraw.Draw(im)
    cy = h / 2
    for v in range(4):
        r = 14 + ((v * 26 + i * 7) % 104)
        cor = SOM[(v + i) % 2 + 1] if r < 90 else SOM[0]
        d.arc([4 - r, cy - r * 0.7, 4 + r, cy + r * 0.7], -55, 55, fill=cor + (255,), width=3 if r < 70 else 2)
        d.arc([5 - r, cy - r * 0.7 + 1, 3 + r, cy + r * 0.7 - 1], -50, 50, fill=SOM[3] + (255,), width=1)
    rnd = random.Random(90 + i)
    for _ in range(3):   # notinhas
        x = rnd.uniform(30, w - 12)
        y = rnd.uniform(10, h - 14)
        elipse(d, x, y + 5, 2.5, 2, SOM[2])
        d.line([(round(x + 2), round(y + 5)), (round(x + 2), round(y - 3))], fill=SOM[2] + (255,))
    return contornar(im, (30, 16, 50))


salvar('jiraiya_gamarinsho', [canto(i) for i in range(4)])
