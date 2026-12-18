# FRENTE INTERFACE — gera a arte fixa da interface (direção A: "Pergaminho e Tinta").
# Uso: python assets/ui/gerar_arte_ui.py      (regera tudo; as peças brancas recebem cor por setTint no Phaser)
import os, sys, random, math
from PIL import Image, ImageDraw

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, 'fontes'))
from gerar_fontes import desenhar_texto as T, medir

PAPEL = (233, 214, 170); PAPEL2 = (206, 180, 130); TINTA = (28, 22, 24)
BRANCO = (255, 255, 255, 255)


def salvar(img, nome):
    img.save(os.path.join(AQUI, nome))
    print(nome, img.size)


def papel(w=640, h=360, seed=3, cor=PAPEL):
    rnd = random.Random(seed)
    img = Image.new('RGBA', (w, h))
    px = img.load()
    for y in range(h):
        for x in range(w):
            n = rnd.randint(-6, 6)
            v = 1 - ((x - w / 2) ** 2 / (w * w) + (y - h / 2) ** 2 / (h * h)) * 0.75
            px[x, y] = tuple(int(max(0, min(255, c * v + n))) for c in cor) + (255,)
    d = ImageDraw.Draw(img)
    for k in range(w * h // 3000):  # fibras
        x = rnd.randint(0, w); y = rnd.randint(0, h)
        c = tuple(int(v * 0.88) for v in cor)
        d.line([(x, y), (x + rnd.randint(4, 16), y + rnd.randint(-1, 1))], fill=c)
    for k in range(6):  # manchas de chá
        x = rnd.randint(0, w); y = rnd.randint(0, h); r = rnd.randint(20, 60)
        for yy in range(-r, r):
            for xx in range(-r, r):
                if xx * xx + yy * yy < r * r and rnd.random() < 0.5 and 0 <= x + xx < w and 0 <= y + yy < h:
                    p = px[x + xx, y + yy]
                    px[x + xx, y + yy] = (max(0, p[0] - 5), max(0, p[1] - 6), max(0, p[2] - 9), 255)
    return img


def pincel(w, h, seed=1, ponta=True):
    """Faixa de pincel branca, bordas irregulares, ponta que afina à direita + respingos."""
    rnd = random.Random(seed)
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    fase = rnd.random() * 6
    for i in range(h):
        t = i / max(1, h - 1)
        a = rnd.randint(0, max(2, h // 3)) + int(3 * math.sin(t * 3 + fase))
        b = w - 1 - rnd.randint(0, max(4, w // 12)) - (int(w * 0.12 * abs(t - 0.5) * 2) if ponta else 0)
        d.line([(a, i), (b, i)], fill=BRANCO)
        # falhas da cerda
        if rnd.random() < 0.35:
            g = rnd.randint(a + 10, max(a + 11, b - 10)); d.line([(g, i), (g + rnd.randint(3, 18), i)], fill=(0, 0, 0, 0))
    for k in range(max(4, w // 30)):
        xx = w - rnd.randint(2, max(3, w // 5)); yy = rnd.randint(0, h - 2)
        d.rectangle([xx, yy, xx + rnd.randint(0, 2), yy + rnd.randint(0, 1)], fill=BRANCO)
    return img


def selo(r, seed=5, anel=False):
    rnd = random.Random(seed)
    s = r * 2 + 4
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    px = img.load()
    c = s / 2
    for y in range(s):
        for x in range(s):
            dist = math.hypot(x + 0.5 - c, y + 0.5 - c)
            borda = r + rnd.uniform(-1.2, 0.8)
            dentro = dist < borda and (not anel or dist > borda - max(3, r * 0.16))
            if dentro and rnd.random() > 0.06:  # tinta falhada
                px[x, y] = BRANCO
    return img


def mancha(r=100, seed=12):
    """Mancha de tinta cheia (sem falhas), borda irregular + respingos. Branca, para tingir."""
    rnd = random.Random(seed)
    s = int(r * 2.5)
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    px = img.load()
    c = s / 2
    ondas = [(rnd.uniform(0.04, 0.09), rnd.randint(3, 9), rnd.uniform(0, 6.3)) for _ in range(4)]
    for y in range(s):
        for x in range(s):
            a = math.atan2(y - c, x - c)
            rr = r * (1 + sum(amp * math.sin(f * a + fs) for amp, f, fs in ondas))
            if math.hypot(x - c, y - c) < rr:
                px[x, y] = BRANCO
    d = ImageDraw.Draw(img)
    for k in range(26):
        a = rnd.uniform(0, 6.3); dist = r * rnd.uniform(1.08, 1.22); rad = rnd.choice([1, 2, 2, 3, 4])
        x, y = c + math.cos(a) * dist, c + math.sin(a) * dist
        d.ellipse([x - rad, y - rad, x + rad, y + rad], fill=BRANCO)
    return img


def folha(r=60, larg=6):
    s = int(r * 2.8)
    img = Image.new('RGBA', (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    cx, cy = s * 0.45, s * 0.55
    pts = []
    for i in range(120):
        a = i / 120 * math.pi * 3.2
        rr = r * (0.12 + 0.88 * i / 120)
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
    for p in pts:
        d.ellipse([p[0] - larg / 2, p[1] - larg / 2, p[0] + larg / 2, p[1] + larg / 2], fill=BRANCO)
    fim = pts[-1]
    d.line([fim, (cx + r * 1.25, cy - r * 1.05)], fill=BRANCO, width=larg)
    d.polygon([(cx + r * 1.25, cy - r * 1.05), (cx + r * 1.35, cy - r * 0.6), (cx + r * 0.95, cy - r * 0.85)], fill=BRANCO)
    d.line([(cx - r * 1.05, cy + r * 0.1), (cx - r * 1.0, cy + r * 1.1)], fill=BRANCO, width=larg)
    return img


def cortina(w=820, h=360, seed=8):
    """Cortina de tinta para transição (preta, bordas de pincel nos dois lados)."""
    rnd = random.Random(seed)
    img = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for y in range(h):
        a = 60 - int(y * 0.16) + rnd.randint(-8, 8)
        b = w - 60 - int(y * 0.16) + rnd.randint(-8, 8)
        d.line([(a, y), (b, y)], fill=(18, 14, 16, 255))
    for k in range(80):
        x = rnd.choice([rnd.randint(0, 70), rnd.randint(w - 110, w - 1)]); y = rnd.randint(0, h - 1)
        d.rectangle([x, y, x + rnd.randint(0, 3), y + rnd.randint(0, 2)], fill=(18, 14, 16, 255))
    return img


def desenho(linhas, paleta, escala=1):
    h, w = len(linhas), len(linhas[0])
    img = Image.new('RGBA', (w * escala, h * escala), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    for y, l in enumerate(linhas):
        for x, ch in enumerate(l):
            if ch in paleta:
                d.rectangle([x * escala, y * escala, x * escala + escala - 1, y * escala + escala - 1], fill=paleta[ch])
    return img


KUNAI = [
    "..............kk....",
    "..cc.........kkkk...",
    ".c..c.bbbbbbmmmmmmk.",
    ".c..cbwbwbwbmllllllk",
    ".c..c.bbbbbbmmmmmmk.",
    "..cc.........kkkk...",
    "..............kk....",
]
PAL_KUNAI = {'k': (20, 20, 26, 255), 'c': (60, 60, 70, 255), 'b': (40, 50, 110, 255), 'w': (210, 200, 170, 255),
             'm': (120, 130, 150, 255), 'l': (210, 220, 235, 255)}

MOEDA = [
    "...kkkkkk...",
    "..kyyyyyyk..",
    ".kyYYYYYyyk.",
    "kyYyyyyyyyok",
    "kyYyykkyyyok",
    "kyYyykkyyyok",
    "kyyyyyyyyook",
    ".kyyyyyyook.",
    "..kooooook..",
    "...kkkkkk...",
]
PAL_MOEDA = {'k': (60, 36, 8, 255), 'y': (255, 204, 64, 255), 'Y': (255, 244, 170, 255), 'o': (200, 130, 20, 255)}

PERG = [  # pergaminho pequeno (ícone de missão)
    "..kkkkkkkkkkkk..",
    ".kRRkpppppppkRk.",
    ".kRRkpppppppkRk.",
    "..kkkpkkkkppkk..",
    "....kppppppk....",
    "....kpkkkkpk....",
    "....kppppppk....",
    "....kpkkkppk....",
    "....kppppppk....",
    "..kkkppppppkkk..",
    ".kRRkpppppppkRk.",
    ".kRRkpppppppkRk.",
    "..kkkkkkkkkkkk..",
]
PAL_PERG = {'k': (28, 22, 24, 255), 'R': (196, 40, 36, 255), 'p': (246, 236, 210, 255)}


def logo():
    """Logotipo: NARUTO em negrito com degradê laranja, contorno grosso, sobre pincelada e espiral; CHRONICLES numa faixa preta."""
    E = 9
    larg = medir('NARUTO', 'negrito', E)
    W, H = larg + 70, 236
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    # espiral vermelha atrás
    f = folha(70, 11).resize((210, 210), Image.NEAREST)
    fr = Image.new('RGBA', f.size, (196, 40, 36, 255)); fr.putalpha(f.getchannel('A'))
    img.alpha_composite(fr, (W - 230, 6))
    # pincelada preta atrás do título
    p = pincel(W - 10, 78, 21)
    pp = Image.new('RGBA', p.size, (28, 22, 24, 255)); pp.putalpha(p.getchannel('A'))
    img.alpha_composite(pp, (0, 52))
    # texto principal em camada própria para pintar o degradê
    camada = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    T(camada, 34, 14, 'NARUTO', (255, 255, 255), 'negrito', E)
    px = camada.load()
    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            if a and r > 128:
                t = (y - 14 - 2 * E) / (7 * E)
                cor = (255, int(232 - 150 * t), int(120 - 110 * max(0, t)))
                if t > 0.62: cor = (226, 92, 8)
                px[x, y] = cor + (255,)
    # contorno extra de 2 px (por fora do contorno de 1 px que a fonte já tem)
    alfa = camada.getchannel('A')
    grosso = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    gp = grosso.load(); ap = alfa.load()
    for y in range(H):
        for x in range(W):
            if ap[x, y]:
                for dy in range(-2, 3):
                    for dx in range(-2, 3):
                        if 0 <= x + dx < W and 0 <= y + dy < H:
                            gp[x + dx, y + dy] = (14, 10, 12, 255)
    img.alpha_composite(grosso)
    img.alpha_composite(camada)
    # faixa CHRONICLES
    ch_l = medir('CHRONICLES', 'negrito', 3)
    fx = W - ch_l - 44
    faixa = pincel(ch_l + 50, 46, 33)
    fp = Image.new('RGBA', faixa.size, (196, 40, 36, 255)); fp.putalpha(faixa.getchannel('A'))
    img.alpha_composite(fp, (fx - 18, 168))
    T(img, fx, 174, 'CHRONICLES', (255, 246, 220), 'negrito', 3)
    return img


if __name__ == '__main__':
    salvar(papel(), 'papel.png')
    salvar(papel(256, 256, 11, (246, 236, 210)), 'papel_claro.png')
    salvar(pincel(420, 34, 2), 'pincel_g.png')
    salvar(pincel(260, 24, 9), 'pincel_m.png')
    salvar(pincel(160, 16, 4), 'pincel_p.png')
    salvar(pincel(240, 10, 7, ponta=False), 'pincel_barra.png')
    salvar(selo(14, 5), 'selo_p.png')
    salvar(selo(40, 6), 'selo_g.png')
    salvar(selo(44, 7, anel=True), 'selo_anel.png')
    salvar(folha(60, 6), 'folha.png')
    salvar(mancha(100), 'mancha.png')
    salvar(cortina(), 'cortina.png')
    salvar(desenho(KUNAI, PAL_KUNAI), 'kunai.png')
    salvar(desenho(MOEDA, PAL_MOEDA), 'moeda.png')
    salvar(desenho(PERG, PAL_PERG), 'pergaminho.png')
    salvar(logo(), 'logo.png')
