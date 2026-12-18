# FRENTE INTERFACE — mockups das 2 direções visuais (640x360). Uso: python assets/ui/mockups/gerar_mockups.py
import os, sys, random, math
from PIL import Image, ImageDraw, ImageFilter

AQUI = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(AQUI, '..', 'fontes'))
from gerar_fontes import desenhar_texto as T, medir

W, H = 640, 360
LAR = (255, 154, 31); LAR2 = (214, 96, 10); PRETO = (14, 12, 18); AZUL = (36, 72, 160); AZUL2 = (90, 160, 255)
PAPEL = (233, 214, 170); PAPEL2 = (206, 180, 130); TINTA = (28, 22, 24); VERM = (196, 40, 36); BRANCO = (255, 255, 255)

ELENCO = [('Naruto', (255, 140, 26), 1), ('Sasuke', (59, 76, 192), 1), ('Sakura', (255, 111, 174), 1), ('Iruka', (109, 143, 58), 1),
          ('Kakashi', (138, 155, 176), 0), ('Lee', (46, 139, 87), 0), ('Zabuza', (110, 127, 140), 0), ('Haku', (79, 163, 165), 0),
          ('Gaara', (181, 68, 47), 0), ('???', (42, 42, 52), 0)]


def busto(d, cx, base, tam, cor, silhueta=False):
    """Placeholder de retrato: cabeça + ombros na cor do ninja (ou silhueta preta)."""
    c = (20, 18, 26) if silhueta else cor
    esc = tuple(max(0, int(v * 0.6)) for v in c)
    r = tam * 0.28
    d.polygon([(cx - tam * 0.48, base), (cx - tam * 0.36, base - tam * 0.38), (cx + tam * 0.36, base - tam * 0.38), (cx + tam * 0.48, base)], fill=esc)
    d.ellipse([cx - r, base - tam * 0.38 - 2 * r + 4, cx + r, base - tam * 0.38 + 4], fill=c)
    if not silhueta:  # bandana
        d.rectangle([cx - r, base - tam * 0.38 - 1.35 * r, cx + r, base - tam * 0.38 - 1.05 * r], fill=(60, 80, 160))
        d.rectangle([cx - r * 0.4, base - tam * 0.38 - 1.32 * r, cx + r * 0.4, base - tam * 0.38 - 1.08 * r], fill=(200, 205, 215))


def para(d, x, y, w, h, incl, cor, contorno=None, larg=1):
    """Paralelogramo inclinado (incl px de deslocamento no topo)."""
    pts = [(x + incl, y), (x + w + incl, y), (x + w, y + h), (x, y + h)]
    d.polygon(pts, fill=cor)
    if contorno:
        d.line(pts + [pts[0]], fill=contorno, width=larg)


def pincelada(d, x0, y, x1, alt, cor, seed=1):
    rnd = random.Random(seed)
    for i in range(alt):
        t = i / max(1, alt - 1)
        a = x0 + rnd.randint(0, 10) + int(6 * math.sin(t * 3))
        b = x1 - rnd.randint(0, 24) - int(10 * t)
        d.line([(a, y + i), (b, y + i)], fill=cor)
    for k in range(8):  # respingos
        xx = x1 + rnd.randint(-30, 6); yy = y + rnd.randint(0, alt)
        d.rectangle([xx, yy, xx + rnd.randint(1, 3), yy + 1], fill=cor)


def papel(img, seed=3):
    rnd = random.Random(seed)
    px = img.load()
    for y in range(H):
        for x in range(W):
            n = rnd.randint(-8, 8)
            v = 1 - ((x - W / 2) ** 2 / (W * W) + (y - H / 2) ** 2 / (H * H)) * 0.6
            px[x, y] = tuple(int(max(0, min(255, c * v + n))) for c in PAPEL)
    d = ImageDraw.Draw(img)
    for k in range(60):  # fibras
        x = rnd.randint(0, W); y = rnd.randint(0, H)
        d.line([(x, y), (x + rnd.randint(4, 14), y + rnd.randint(-1, 1))], fill=PAPEL2)


def folha_konoha(d, cx, cy, r, cor, larg=3):
    """Espiral + ponta (símbolo simplificado da Folha)."""
    pts = []
    for i in range(90):
        a = i / 90 * math.pi * 3.2
        rr = r * (0.15 + 0.85 * i / 90)
        pts.append((cx + math.cos(a) * rr, cy + math.sin(a) * rr))
    d.line(pts, fill=cor, width=larg)
    d.line([pts[-1], (cx + r * 1.25, cy - r * 1.05)], fill=cor, width=larg)
    d.line([(cx - r * 1.05, cy + r * 0.2), (cx - r * 1.05 + 1, cy + r * 1.1)], fill=cor, width=larg)


def cenario_luta(img):
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=(int(40 + 90 * t), int(70 + 80 * t), int(120 + 40 * t)))
    rnd = random.Random(7)
    for k in range(14):
        x = k * 50 + rnd.randint(-10, 10)
        d.polygon([(x, 250), (x + 25, 120 + rnd.randint(0, 40)), (x + 50, 250)], fill=(30, 60, 40))
    d.rectangle([0, 240, W, H], fill=(96, 120, 60))
    for y in range(240, H, 6):
        d.line([(0, y), (W, y)], fill=(86, 108, 54))
    # lutadores (retângulos placeholder)
    for (x, y, c, h) in [(250, 320, (255, 140, 26), 70), (380, 300, (90, 74, 106), 66), (430, 330, (90, 74, 106), 66), (520, 296, (154, 160, 168), 74)]:
        d.ellipse([x - 18, y - 4, x + 18, y + 4], fill=(50, 60, 30))
        d.rectangle([x - 12, y - h, x + 12, y], fill=c)
        d.rectangle([x - 12, y - h, x + 12, y], outline=(0, 0, 0))


# ===================================================== DIREÇÃO A — PERGAMINHO E TINTA
def A_selecao():
    img = Image.new('RGB', (W, H)); papel(img)
    d = ImageDraw.Draw(img)
    folha_konoha(d, 540, 250, 70, PAPEL2, 6)
    # faixa de título: pincelada preta inclinada
    pincelada(d, -10, 10, 330, 26, TINTA, 2)
    T(img, 14, 14, 'ESCOLHA SEU NINJA', LAR, 'negrito', 2)
    # Ryō no canto (selo)
    para(d, 520, 12, 112, 20, -8, TINTA)
    T(img, 574, 16, '3.260 Ryō', (255, 214, 90), 'borda', 1, 'centro')
    # retrato grande do selecionado sobre mancha de tinta laranja
    rnd = random.Random(4)
    d.ellipse([18, 70, 222, 290], fill=LAR)
    for k in range(40):
        a = rnd.random() * math.pi * 2; rr = rnd.randint(96, 118)
        x, y = 120 + math.cos(a) * rr, 180 + math.sin(a) * rr
        d.ellipse([x - 3, y - 3, x + 3, y + 3], fill=LAR)
    busto(d, 120, 292, 200, (255, 140, 26))
    pincelada(d, 0, 270, 250, 30, TINTA, 9)
    T(img, 16, 274, 'NARUTO UZUMAKI', BRANCO, 'negrito', 2)
    T(img, 18, 302, 'Equilibrado, muito chakra.', TINTA)
    # atributos como pinceladas
    for i, (nome, v) in enumerate([('VIDA', .78), ('ATAQUE', .62), ('VELOC.', .66), ('CHAKRA', .9)]):
        y = 318 + (i // 2) * 14; x = 18 + (i % 2) * 120
        T(img, x, y - 2, nome, TINTA)
        pincelada(d, x + 46, y, x + 46 + int(64 * v), 6, VERM if i % 2 else LAR2, 20 + i)
    # grade: tiras de papel inclinadas
    for k, (nome, cor, livre) in enumerate(ELENCO):
        col, lin = k % 5, k // 5
        x, y = 262 + col * 72 - lin * 10, 64 + lin * 104
        sel = k == 0
        para(d, x + 3, y + 4, 62, 92, 10, (120, 96, 60))  # sombra
        para(d, x, y, 62, 92, 10, (246, 236, 210) if livre else (180, 160, 120), TINTA, 2)
        busto(d, x + 36, y + 76, 64, cor, not livre)
        if not livre:
            T(img, x + 36, y + 26, '?', TINTA, 'negrito', 2, 'centro')
        para(d, x - 2, y + 74, 66, 16, 2, TINTA)
        T(img, x + 33, y + 76, nome.upper() if livre else '???', BRANCO if livre else (150, 140, 120), 'pixel', 1, 'centro')
        if sel:
            para(d, x - 4, y - 4, 70, 100, 11, None, VERM, 3)
            # selo vermelho "escolha"
            d.ellipse([x + 52, y - 12, x + 76, y + 12], fill=VERM)
            T(img, x + 64, y - 5, '1P', BRANCO, 'pixel', 1, 'centro')
    # dica do bloqueado (exemplo)
    para(d, 300, 282, 320, 34, 8, (246, 236, 210), TINTA, 2)
    T(img, 312, 286, 'GAARA — BLOQUEADO', VERM)
    T(img, 312, 300, 'Desafio: derrote 150 inimigos (87/150).', TINTA)
    # rodapé
    pincelada(d, 250, 334, 650, 20, TINTA, 12)
    T(img, 630, 338, 'J confirmar   K voltar   ◀ ▶ escolher', (240, 220, 180), 'pixel', 1, 'dir')
    return img


def A_hud():
    img = Image.new('RGB', (W, H)); cenario_luta(img)
    d = ImageDraw.Draw(img, 'RGBA')
    # placa de pergaminho inclinada com retrato
    para(d, 4, 6, 196, 44, 10, PAPEL + (255,), TINTA, 2)
    d.ellipse([2, 2, 50, 50], fill=LAR); busto(d, 26, 48, 44, (255, 140, 26))
    d.ellipse([2, 2, 50, 50], outline=TINTA, width=2)
    T(img, 56, 8, 'NARUTO', VERM, 'negrito', 1)
    # vida: pincelada vermelha/verde sobre fundo de tinta clara
    para(d, 56, 22, 136, 9, 4, (60, 40, 30, 255))
    para(d, 57, 23, 100, 7, 4, (230, 60, 40, 255))
    para(d, 56, 34, 104, 6, 3, (60, 40, 30, 255))
    para(d, 57, 35, 80, 4, 3, (60, 140, 255, 255))
    T(img, 166, 32, 'x2', VERM, 'pixel')
    # Ryō e onda: selo no topo
    d.ellipse([300, 4, 340, 44], fill=VERM + (255,))
    T(img, 320, 9, 'ONDA', BRANCO, 'pixel', 1, 'centro'); T(img, 320, 22, '2/4', BRANCO, 'negrito', 1, 'centro')
    # combo: carimbo
    T(img, 18, 70, '12', LAR, 'negrito', 3); T(img, 62, 82, 'GOLPES!', BRANCO, 'borda')
    # VAI: kunai + pincelada
    pincelada(d, 520, 160, 640, 26, TINTA + (255,), 5)
    T(img, 534, 164, 'VAI ▶', LAR, 'negrito', 2)
    # chefe: pergaminho embaixo
    para(d, 150, 322, 340, 30, 8, PAPEL + (255,), TINTA, 2)
    T(img, 164, 324, 'MIZUKI', VERM, 'negrito')
    para(d, 164, 338, 310, 8, 4, (60, 40, 30, 255)); para(d, 165, 339, 220, 6, 4, VERM + (255,))
    # fala
    para(d, 180, 270, 280, 22, 6, (0, 0, 0, 160))
    T(img, 320, 275, 'Mizuki: Entregue o pergaminho!', BRANCO, 'borda', 1, 'centro')
    return img


# ===================================================== DIREÇÃO B — CHAKRA EXPLOSIVO (abertura de anime)
def fundo_b(img, seed=1):
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        d.line([(0, y), (W, y)], fill=(int(10 + 10 * t), int(12 + 8 * t), int(28 + 20 * t)))
    rnd = random.Random(seed)
    for k in range(70):  # linhas de velocidade diagonais
        x = rnd.randint(-200, W); comp = rnd.randint(40, 220)
        y = rnd.randint(0, H)
        c = LAR if rnd.random() < 0.25 else (34, 40, 80)
        d.line([(x, y), (x + comp, y - comp * 0.35)], fill=c, width=1)
    # faixa diagonal grande
    d.polygon([(0, 250), (W, 120), (W, 170), (0, 300)], fill=(26, 30, 60))
    folha_konoha(d, 560, 70, 46, (40, 48, 96), 5)


def B_selecao():
    img = Image.new('RGB', (W, H)); fundo_b(img)
    d = ImageDraw.Draw(img)
    # barra de título: placa laranja inclinada com borda azul
    para(d, -20, 10, 330, 30, 14, LAR); para(d, -20, 40, 320, 4, 2, AZUL)
    T(img, 16, 14, 'ESCOLHA SEU NINJA', BRANCO, 'negrito', 2)
    para(d, 500, 12, 136, 22, 10, PRETO, LAR, 1)
    T(img, 572, 17, '¥ 3.260 Ryō'.replace('¥ ', ''), (255, 214, 90), 'borda', 1, 'centro')
    # retrato grande: recorte em paralelogramo com fundo laranja e linhas
    d.polygon([(40, 56), (250, 56), (200, 300), (-10, 300)], fill=LAR2)
    for k in range(0, 260, 12):
        d.line([(k - 20, 300), (k + 40, 56)], fill=LAR, width=3)
    busto(d, 120, 300, 230, (255, 140, 26))
    d.polygon([(40, 56), (250, 56), (200, 300), (-10, 300)], outline=BRANCO)
    # placa do nome (preta inclinada) + atributos em segmentos
    para(d, -10, 262, 270, 26, 10, PRETO, LAR, 2)
    T(img, 10, 265, 'NARUTO UZUMAKI', LAR, 'negrito', 2)
    T(img, 12, 294, 'Equilibrado, muito chakra.', (200, 210, 255), 'borda')
    for i, (nome, v) in enumerate([('VIDA', 8), ('ATAQUE', 6), ('VELOC.', 7), ('CHAKRA', 9)]):
        y = 312 + (i // 2) * 14; x = 12 + (i % 2) * 124
        T(img, x, y - 2, nome, AZUL2, 'borda')
        for s in range(10):
            para(d, x + 46 + s * 7, y, 5, 6, 2, LAR if s < v else (40, 44, 70))
    # grade de cartões inclinados
    for k, (nome, cor, livre) in enumerate(ELENCO):
        col, lin = k % 5, k // 5
        x, y = 270 + col * 72 - lin * 12, 62 + lin * 104
        sel = k == 0
        para(d, x, y, 62, 92, 12, (30, 34, 64) if livre else (16, 16, 26))
        # fundo colorido diagonal dentro
        if livre:
            d.polygon([(x + 12, y), (x + 74, y), (x + 74 - 4, y + 18), (x + 8, y + 50)], fill=tuple(int(c * 0.45) for c in cor))
        busto(d, x + 37, y + 78, 66, cor, not livre)
        if not livre:
            T(img, x + 38, y + 30, '?', (90, 96, 140), 'negrito', 2, 'centro')
        para(d, x - 3, y + 76, 66, 14, 3, LAR if sel else PRETO)
        T(img, x + 31, y + 77, nome.upper() if livre else '???', PRETO if sel else (BRANCO if livre else (110, 110, 140)), 'pixel', 1, 'centro')
        para(d, x, y, 62, 92, 12, None, LAR if sel else (60, 66, 110), 3 if sel else 1)
        if sel:
            T(img, x + 66, y - 6, '1P', LAR, 'negrito', 1, 'centro')
            d.polygon([(x + 40, y - 14), (x + 48, y - 6), (x + 32, y - 6)], fill=LAR)
    para(d, 296, 284, 330, 32, 8, PRETO, AZUL, 2)
    T(img, 308, 287, 'GAARA ▶ BLOQUEADO', (255, 90, 80), 'borda')
    T(img, 308, 301, 'Desafio: derrote 150 inimigos (87/150).', BRANCO, 'borda')
    para(d, 280, 336, 380, 20, 10, (0, 0, 0))
    T(img, 630, 340, 'J confirmar   K voltar   ◀ ▶ escolher', (200, 205, 230), 'pixel', 1, 'dir')
    return img


def B_hud():
    img = Image.new('RGB', (W, H)); cenario_luta(img)
    d = ImageDraw.Draw(img, 'RGBA')
    # retrato recortado em paralelogramo + barras em chanfro
    para(d, 2, 4, 50, 46, 10, LAR + (255,))
    busto(d, 30, 50, 46, (255, 140, 26))
    para(d, 2, 4, 50, 46, 10, None, (0, 0, 0, 255), 2)
    para(d, 50, 6, 160, 14, 6, (0, 0, 0, 220))
    T(img, 60, 7, 'NARUTO', BRANCO, 'negrito')
    T(img, 200, 8, '★', (255, 214, 90), 'borda')
    para(d, 50, 22, 170, 11, 5, (0, 0, 0, 255))
    para(d, 52, 24, 120, 7, 4, (255, 210, 60, 255))
    para(d, 52, 24, 120, 3, 1, (255, 240, 170, 255))
    para(d, 50, 35, 130, 8, 4, (0, 0, 0, 255))
    para(d, 52, 37, 98, 4, 2, (70, 170, 255, 255))
    # segmentos do chakra (marcas de 30)
    for k in range(1, 4):
        d.line([(52 + k * 30, 37), (52 + k * 30 - 2, 41)], fill=(0, 0, 0, 255))
    # onda: placa central
    para(d, 270, 4, 100, 18, 8, (0, 0, 0, 200))
    T(img, 324, 7, 'ONDA 2/4', LAR, 'borda', 1, 'centro')
    # combo grande inclinado
    T(img, 14, 64, '12', LAR, 'negrito', 3)
    para(d, 58, 82, 66, 14, 6, AZUL + (255,))
    T(img, 66, 83, 'GOLPES!', BRANCO, 'pixel')
    # VAI
    para(d, 530, 158, 120, 30, 14, LAR + (255,))
    T(img, 546, 163, 'VAI', BRANCO, 'negrito', 2)
    T(img, 604, 162, '▶▶', BRANCO, 'negrito', 2)
    # barra de chefe: placa preta chanfrada embaixo
    para(d, 120, 322, 400, 32, 12, (0, 0, 0, 230))
    T(img, 138, 324, 'MIZUKI', (255, 90, 80), 'negrito')
    T(img, 500, 325, 'CHEFE', LAR, 'pixel', 1, 'dir')
    para(d, 132, 338, 376, 9, 4, (60, 10, 10, 255))
    para(d, 133, 339, 260, 7, 4, (230, 40, 40, 255))
    para(d, 133, 339, 260, 2, 1, (255, 140, 120, 255))
    # fala
    para(d, 180, 270, 280, 22, 8, (0, 0, 0, 170))
    T(img, 320, 275, 'Mizuki: Entregue o pergaminho!', BRANCO, 'borda', 1, 'centro')
    return img


if __name__ == '__main__':
    telas = {'A_selecao': A_selecao(), 'A_hud': A_hud(), 'B_selecao': B_selecao(), 'B_hud': B_hud()}
    for n, im in telas.items():
        im.save(os.path.join(AQUI, n + '.png'))
    comp = Image.new('RGB', (W * 2 + 12, H * 2 + 40), (0, 0, 0))
    for i, n in enumerate(['A_selecao', 'A_hud', 'B_selecao', 'B_hud']):
        comp.paste(telas[n], ((i % 2) * (W + 12), 20 + (i // 2) * (H + 20)))
    T(comp, 4, 4, 'A — PERGAMINHO E TINTA', LAR, 'negrito')
    T(comp, 4, H + 24, 'B — CHAKRA EXPLOSIVO', LAR, 'negrito')
    comp.save(os.path.join(AQUI, 'comparativo.png'))
    print('ok')
