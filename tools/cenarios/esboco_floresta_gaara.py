"""FRENTE 5 — esboço (greybox) da fase 10, Floresta da Perseguição (Naruto atrás do Gaara depois da invasão).
Só formas e cores de planejamento, em escala real (tela 640x360), com as caixas do HUD.
Ideia: a perseguição corre pelo chão da floresta gigante de Konoha (no anime eles pulam de galho em galho; aqui os galhos ficam
no alto, como teto). Trechos:
  A  floresta gigante: troncos enormes que somem acima da tela, raízes, fachos de luz, mata funda atrás;
  B  passagem por dentro de uma árvore caída gigante (oca): boca de entrada e de saída do chão ao topo, interior escuro
     com buracos de luz e musgo (Kankurō e o Karasu esperam aí dentro);
  C  clareira devastada pela areia: troncos partidos, a areia do Gaara cobrindo o chão aos poucos, garras de areia
     agarradas aos troncos e o Shukaku crescendo atrás das copas (marco do chefe, abaixo da barra do chefe).
Saída: efeitos cenarios/floresta_gaara/esboco_v1_panorama.png e esboco_v1_tela_*.png (2x, com legendas e HUD).
Uso: python tools/cenarios/esboco_floresta_gaara.py"""
import os
import random

from PIL import Image, ImageDraw, ImageFont

L, A = 2400, 360
SAIDA = 'efeitos cenarios/floresta_gaara'
os.makedirs(SAIDA, exist_ok=True)
random.seed(10)

CEU, CEU2 = (150, 196, 170), (226, 236, 196)          # tarde clara, verde-dourada
LONGE, LONGE2 = (112, 150, 112), (90, 126, 92)        # mata funda, com névoa
TRONCO, TRONCO_ESC, TRONCO_CLA = (104, 76, 54), (70, 50, 36), (138, 104, 74)
COPA, COPA_ESC = (62, 108, 56), (44, 80, 42)
LUZ = (255, 246, 190)
TERRA, TERRA_ESC = (124, 104, 70), (98, 80, 52)
MUSGO = (88, 122, 60)
AREIA, AREIA_ESC = (214, 184, 120), (176, 146, 90)
OCO, OCO_ESC = (58, 40, 28), (34, 24, 18)
SHUKAKU = (200, 166, 100)

BASE = 200                    # topo do chão (a mata termina aqui); chão andável 232–347
X_B0, X_B1 = 820, 1460        # árvore caída oca (passagem por dentro)
X_AREIA = 1560                # a areia começa a cobrir o chão
X_SHUKAKU = 2080              # Shukaku atrás das copas, na trava do chefe


def fonte(t):
    for f in ('arial.ttf', 'DejaVuSans.ttf'):
        try:
            return ImageFont.truetype(f, t)
        except OSError:
            pass
    return ImageFont.load_default()


def ceu(d):
    for y in range(0, BASE):
        t = y / BASE
        d.line((0, y, L, y), fill=tuple(int(CEU[i] * (1 - t) + CEU2[i] * t) for i in range(3)))


def mata_longe(d):
    """mata funda (camada distante): troncos finos e copas em névoa, sem forma repetida."""
    for x in range(-20, L, 46):
        w = random.randint(10, 22)
        xx = x + random.randint(-12, 12)
        d.rectangle((xx, 40, xx + w, BASE), fill=LONGE2)
    for x in range(-40, L, 70):
        r = random.randint(40, 70)
        d.ellipse((x - r, 10 + random.randint(-10, 20), x + r, 110 + random.randint(-10, 20)), fill=LONGE)
    d.rectangle((0, 150, L, BASE), fill=(150, 176, 132, 120))      # névoa baixa


def tronco_gigante(d, x, w, raiz=True, partido=None):
    """tronco enorme que passa do topo da tela (ou partido na altura `partido`), com raízes abrindo no chão."""
    topo = partido if partido else -10
    d.rectangle((x, topo, x + w, BASE + 4), fill=TRONCO)
    d.rectangle((x, topo, x + w // 5, BASE + 4), fill=TRONCO_ESC)
    d.rectangle((x + w - w // 6, topo, x + w, BASE + 4), fill=TRONCO_CLA)
    for k in range(4):
        yy = topo + 30 + k * 40
        d.line((x + w // 3, yy, x + w // 3 + 6, yy + 24), fill=TRONCO_ESC, width=2)
    if partido:
        pts = [(x, partido)] + [(x + i * w // 6, partido - random.randint(4, 26)) for i in range(1, 6)] + [(x + w, partido)]
        d.polygon(pts, fill=TRONCO_CLA)
    if raiz:
        for dx, s in ((-46, -1), (w + 46, 1)):
            d.polygon([(x + (0 if s < 0 else w), BASE - 40), (x + dx, BASE + 6), (x + (16 if s < 0 else w - 16), BASE + 6)], fill=TRONCO_ESC)


def galhos_alto(d, x0, x1):
    """galhos grossos e copas no alto (teto da floresta); nada de marco atrás do HUD."""
    for x in range(x0, x1, 150):
        d.line((x, 36 + random.randint(0, 20), x + 140, 20 + random.randint(0, 20)), fill=TRONCO_ESC, width=12)
    for x in range(x0 - 40, x1, 90):
        d.ellipse((x - 70, -40, x + 70, 30 + random.randint(0, 20)), fill=COPA if (x // 90) % 2 else COPA_ESC)


def fachos(im, xs):
    luz = Image.new('RGBA', im.size)
    d = ImageDraw.Draw(luz)
    for x in xs:
        d.polygon([(x, 0), (x + 40, 0), (x + 120, BASE + 120), (x + 60, BASE + 120)], fill=LUZ + (38,))
    im.alpha_composite(luz)


def chao_floresta(d, x0, x1):
    d.rectangle((x0, BASE, x1, A), fill=TERRA)
    for y in (220, 246, 280, 320):
        for x in range(x0, x1, random.randint(60, 120)):
            d.line((x, y + random.randint(-4, 4), x + random.randint(20, 50), y + random.randint(-4, 4)), fill=TERRA_ESC, width=2)
    for x in range(x0, x1, 8):                                   # borda irregular de capim cobrindo a base da mata
        d.line((x, BASE - random.randint(2, 9), x, BASE + 2), fill=MUSGO, width=3)


def arvore_oca(d):
    """trecho B: árvore caída gigante, oca; o caminho entra por uma boca e sai pela outra (do chão ao topo da tela)."""
    d.rectangle((X_B0, 0, X_B1, A), fill=OCO)
    for x in range(X_B0 + 40, X_B1 - 40, 26):                    # veios da madeira por dentro
        d.line((x, 0, x + 14, BASE), fill=OCO_ESC, width=3)
    for cx, cy, r in ((X_B0 + 180, 70, 22), (X_B0 + 360, 40, 16), (X_B0 + 470, 96, 12)):      # buracos de luz no teto
        d.ellipse((cx - r, cy - r, cx + r, cy + r), fill=LUZ)
        d.polygon([(cx - r, cy), (cx + r, cy), (cx + r + 40, BASE + 100), (cx - r + 10, BASE + 100)], fill=LUZ + (34,))
    for bx, s in ((X_B0, 1), (X_B1, -1)):                         # bocas: casca grossa do chão ao topo, borda rasgada
        w = 70
        x = bx if s > 0 else bx - w
        d.rectangle((x, 0, x + w, A), fill=TRONCO)
        d.rectangle((x + (w - 18 if s > 0 else 0), 0, x + (w if s > 0 else 18), A), fill=TRONCO_ESC)
        for y in range(0, BASE, 22):
            d.polygon([(bx + s * 60, y), (bx + s * (78 + random.randint(0, 12)), y + 11), (bx + s * 60, y + 22)], fill=TRONCO_ESC)
        for y in range(10, BASE, 50):
            d.ellipse((x + 10, y, x + 40, y + 20), fill=MUSGO)
    d.rectangle((X_B0 + 70, BASE, X_B1 - 70, A), fill=(92, 66, 44))     # piso: fundo curvo do tronco, madeira com serragem
    for y in (222, 250, 286, 330):
        d.arc((X_B0 + 70, y - 30, X_B1 - 70, y + 30), 0, 180, fill=(70, 50, 34), width=2)
    for x in (X_B0 + 120, X_B0 + 420):                            # cogumelos/brotos na parede interna
        d.ellipse((x, BASE - 26, x + 30, BASE - 10), fill=(196, 150, 96))


def areia(d):
    """trecho C: a areia do Gaara toma o chão aos poucos (de X_AREIA até o fim), com dunas baixas sobre as raízes."""
    import math
    for x in range(X_AREIA, L):
        t = min(1, (x - X_AREIA) / 320)
        borda = BASE - 4 + int((A - BASE + 6) * t ** 0.7 + 14 * math.sin(x / 37) * (1 - t))   # escorre da mata para a frente
        d.line((x, BASE - 4, x, min(A, borda)), fill=AREIA)
    for x in range(X_AREIA + 120, L, 140):
        y = 230 + random.randint(0, 80)
        d.arc((x - 60, y, x + 60, y + 30), 190, 350, fill=AREIA_ESC, width=2)


def garras_areia(d, x, h):
    """garra de areia agarrada a um tronco partido."""
    for k in range(3):
        d.line((x - 20 + k * 20, BASE, x - 10 + k * 14, BASE - h + k * 10), fill=AREIA, width=10)


def shukaku(im):
    """Shukaku ao longe, crescendo atrás das copas partidas, na trava do chefe: topo da cabeça abaixo da barra do chefe (y > 40)."""
    p = 'assets/stages/_comum/shukaku_fundo.png'
    if os.path.exists(p):
        s = Image.open(p).convert('RGBA')
        s = s.resize((int(s.width * 0.75), int(s.height * 0.75)), Image.NEAREST)
        a = s.split()[3].point(lambda v: v * 0.85)
        s.putalpha(a)
        im.alpha_composite(s, (X_SHUKAKU - s.width // 2, BASE - s.height + 20))
    else:
        d = ImageDraw.Draw(im)
        d.ellipse((X_SHUKAKU - 130, 60, X_SHUKAKU + 130, BASE + 40), fill=SHUKAKU)


def ondas(d, f):
    for gx, txt in ((320, 'Onda 1: Areia x3'), (820, 'Onda 2: Som x2 + Areia'), (1180, 'Onda 3: Kankurō e Karasu + Areia'),
                    (1720, 'Onda 4: Areia x2 + Som x2'), (2080, 'Chefe: Gaara')):
        d.line((gx, 200, gx, A), fill=(255, 255, 255), width=1)
        d.rectangle((gx - 2, 330, gx + 7 * len(txt), 350), fill=(20, 20, 30))
        d.text((gx + 4, 332), txt, font=f, fill=(255, 240, 200))


def hud(d, x0):
    for r in ((0, 0, 230, 75), (272, 3, 328, 58), (372, 3, 635, 35)):
        d.rectangle((x0 + r[0], r[1], x0 + r[2], r[3]), outline=(255, 255, 255, 170))


def main():
    im = Image.new('RGBA', (L, A))
    d = ImageDraw.Draw(im, 'RGBA')
    ceu(d)
    mata_longe(d)
    shukaku(im)
    d = ImageDraw.Draw(im, 'RGBA')
    chao_floresta(d, 0, L)
    # A: floresta gigante
    for x, w in ((60, 110), (380, 84), (640, 120)):
        tronco_gigante(d, x, w)
    galhos_alto(d, 0, X_B0)
    # C: troncos partidos pela areia
    for x, w, p in ((1560, 96, 90), (1820, 110, 60), (2300, 90, 110)):
        tronco_gigante(d, x, w, partido=p)
    areia(d)
    for x, h in ((1610, 120), (1880, 140)):
        garras_areia(d, x, h)
    arvore_oca(d)
    fachos(im, (190, 520))
    d = ImageDraw.Draw(im, 'RGBA')
    f = fonte(12)
    ondas(d, f)
    for x, t in ((240, 'A: floresta gigante de Konoha'), (X_B0 + 80, 'B: dentro da árvore caída (oca)'),
                 (1500, 'C: clareira tomada pela areia'), (1990, 'Shukaku atrás das copas')):
        d.rectangle((x, 82, x + 7 * len(t), 98), fill=(0, 0, 0, 160))
        d.text((x + 3, 83), t, font=f, fill=(255, 255, 255))
    im.convert('RGB').save(os.path.join(SAIDA, 'esboco_v1_panorama.png'))
    for nome, x0 in (('floresta', 0), ('arvore_oca', 820), ('areia', 1400), ('chefe', 1760)):
        t = im.crop((x0, 0, x0 + 640, 360))
        hud(ImageDraw.Draw(t, 'RGBA'), 0)
        t.convert('RGB').resize((1280, 720), Image.NEAREST).save(os.path.join(SAIDA, f'esboco_v1_tela_{nome}.png'))
    print('ok')


if __name__ == '__main__':
    main()
