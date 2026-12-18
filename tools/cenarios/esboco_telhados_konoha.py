"""FRENTE 5 — esboço (greybox) da fase 9, Invasão de Konoha (os telhados durante o ataque do Som e da Areia).
Só formas e cores de planejamento, em escala real (tela 640x360). Referências: referencias/fase09_telhados_konoha/.
Ideia: a luta corre por cima dos telhados da vila. O chão andável é o terraço do telhado; atrás dele, uma mureta baixa e,
além dela, a vila de Konoha vista de cima (telhados, caixas d'água, fumaça) com a Montanha dos Hokage.
Trechos: A terraço com caixa d'água | B passagem coberta de madeira (interior, lanternas) | C telhado aberto com a cobra de
três cabeças derrubando a muralha ao longe | D telhado da torre com a barreira roxa ao fundo (chefe: Kabuto).
Saída: efeitos cenarios/telhados_konoha/esboco_v1_panorama.png e esboco_v1_tela_*.png (2x, com legendas).
Uso: python tools/cenarios/esboco_telhados_konoha.py"""
import os
import random
from PIL import Image, ImageDraw, ImageFont

L, A = 2400, 360
SAIDA = 'efeitos cenarios/telhados_konoha'
os.makedirs(SAIDA, exist_ok=True)
random.seed(9)

CEU, CEU2 = (150, 120, 140), (236, 160, 100)       # fim de tarde enfumaçado (laranja/lilás)
FUMACA, FUMACA2 = (96, 84, 86), (130, 116, 112)
MONTE, MONTE_ESC = (176, 140, 104), (140, 108, 80)
CASA = [(214, 120, 70), (70, 140, 150), (196, 96, 64), (226, 200, 150), (110, 160, 120)]
PAREDE_CASA = (232, 220, 196)
CAIXA = (150, 150, 140)
MURETA, MURETA_ESC = (196, 186, 166), (150, 140, 122)
PISO, PISO_ESC = (176, 160, 136), (146, 130, 108)
TELHA, TELHA_ESC = (204, 110, 60), (160, 80, 44)
MADEIRA, MADEIRA_ESC = (120, 80, 50), (80, 52, 32)
LANTERNA = (220, 60, 40)
COBRA, COBRA_ESC = (130, 110, 120), (90, 74, 84)
MURALHA = (190, 176, 150)
ROXO = (160, 90, 210)

BASE = 198          # topo do piso do terraço (a mureta termina aqui)
X_B0, X_B1 = 760, 1240      # passagem coberta
X_COBRA = 1560              # cobra de três cabeças ao longe
X_BARREIRA = 2080           # barreira roxa (marco do chefe)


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


def montanha(d):
    """Montanha dos Hokage à esquerda, ao longe, com 4 rostos (Hiruzen é o 3º)."""
    d.polygon([(80, 120), (190, 50), (300, 34), (450, 40), (560, 70), (640, 120)], fill=MONTE)
    for i, x in enumerate((262, 334, 406, 478)):        # rostos fora do painel do jogador (x < 230, y < 75)
        d.ellipse((x - 26, 52, x + 26, 108), fill=MONTE_ESC)
        d.ellipse((x - 14, 66, x - 4, 74), fill=(110, 84, 64))
        d.ellipse((x + 4, 66, x + 14, 74), fill=(110, 84, 64))


def vila(d, x0, x1, y_topo=118):
    """telhados da vila vistos de cima: casas em grupos, com caixas d'água cilíndricas aqui e ali."""
    x = x0
    while x < x1:
        w = random.randint(40, 90)
        h = random.randint(30, 70)
        y = y_topo + random.randint(0, 30)
        d.rectangle((x, y + 10, x + w, BASE), fill=PAREDE_CASA)
        d.polygon([(x - 6, y + 14), (x + w // 2, y), (x + w + 6, y + 14)], fill=random.choice(CASA))
        if random.random() < 0.3:
            cx = x + w // 2
            d.rectangle((cx - 9, y - 22, cx + 9, y), fill=CAIXA)
            d.ellipse((cx - 9, y - 26, cx + 9, y - 18), fill=(176, 176, 166))
        x += w + random.randint(-10, 12)


def fumaca(d, x, y, h, w=26):
    for k in range(7):
        yy = y - k * h // 7
        ww = w + k * 5
        d.ellipse((x - ww // 2 + k * 3, yy - 16, x + ww // 2 + k * 3, yy + 6), fill=FUMACA if k % 2 else FUMACA2)


def cobra(d):
    """cobra de três cabeças derrubando a muralha da vila, ao longe (como no anime)."""
    d.rectangle((X_COBRA - 200, 120, X_COBRA + 200, 150), fill=MURALHA)
    for i, dx in enumerate((-60, 0, 60)):
        x = X_COBRA + dx
        d.line((x, 150, x + dx // 3, 60 - (10 if i == 1 else 0)), fill=COBRA, width=22)
        d.ellipse((x + dx // 3 - 18, 40 - (10 if i == 1 else 0), x + dx // 3 + 18, 70 - (10 if i == 1 else 0)), fill=COBRA_ESC)
    for k in range(6):
        d.rectangle((X_COBRA - 120 + k * 40, 140 + (k % 2) * 4, X_COBRA - 104 + k * 40, 152), fill=(150, 136, 112))


def barreira(d):
    """telhado grande de telhas ao fundo com a caixa roxa da barreira dos 4 Ninjas do Som (Hiruzen x Orochimaru lá dentro)."""
    d.polygon([(X_BARREIRA - 230, 166), (X_BARREIRA - 150, 136), (X_BARREIRA + 150, 136), (X_BARREIRA + 230, 166)], fill=TELHA)
    d.rectangle((X_BARREIRA - 230, 166, X_BARREIRA + 230, BASE), fill=PAREDE_CASA)
    caixa = Image.new('RGBA', (250, 76), ROXO + (110,))   # abaixo do selo da onda (y < 58) e da barra do chefe (y < 35)
    return caixa, (X_BARREIRA - 125, 62)


def terraco(d):
    """mureta do terraço (y 172–198) com quebras; piso de lajes do telhado (198–360)."""
    for x in range(0, L, 1):
        pass
    d.rectangle((0, 174, L, BASE), fill=MURETA)
    for x in range(0, L, 64):
        d.line((x, 174, x, BASE), fill=MURETA_ESC)
    d.rectangle((0, BASE, L, A), fill=PISO)
    for y in (214, 238, 268, 304, 346):
        d.line((0, y, L, y), fill=PISO_ESC)
    for x in range(0, L, 90):
        d.line((x, BASE, x - 30, A), fill=PISO_ESC)


def caixa_dagua(d, x):
    """marco do trecho A: caixa d'água grande sobre o terraço, encostada na mureta."""
    d.rectangle((x - 36, 96, x + 36, 188), fill=(140, 140, 130))
    d.ellipse((x - 36, 86, x + 36, 106), fill=(176, 176, 166))
    for yy in (120, 150, 176):
        d.line((x - 36, yy, x + 36, yy), fill=(110, 110, 100), width=2)
    for dx in (-30, 30):
        d.line((x + dx, 188, x + dx, 200), fill=(90, 90, 84), width=4)


def varal(d, x0, x1):
    d.line((x0, 140, x1, 150), fill=(60, 50, 40))
    for k, x in enumerate(range(x0 + 20, x1 - 10, 34)):
        d.rectangle((x, 145 + k, x + 20, 172 + k), fill=random.choice([(230, 230, 220), (120, 160, 200), (220, 140, 90)]))


def passagem(d):
    """trecho B: passagem coberta de madeira por cima dos telhados (interior): teto de vigas, pilares, lanternas vermelhas."""
    d.rectangle((X_B0, 0, X_B1, 46), fill=MADEIRA_ESC)
    for x in range(X_B0, X_B1, 24):
        d.line((x, 0, x + 10, 46), fill=MADEIRA)
    d.rectangle((X_B0, 40, X_B1, 52), fill=MADEIRA)
    for x in range(X_B0 + 10, X_B1, 150):
        d.rectangle((x, 46, x + 14, BASE), fill=MADEIRA_ESC)
    for x in (X_B0 + 90, X_B0 + 260, X_B0 + 400):
        d.line((x, 52, x, 70), fill=(40, 30, 20))
        d.ellipse((x - 10, 70, x + 10, 96), fill=LANTERNA)
    d.rectangle((X_B0 + 160, 100, X_B0 + 230, 172), fill=(36, 60, 110))      # cortina azul (noren)
    d.rectangle((X_B0, BASE, X_B1, A), fill=(150, 112, 76))                 # piso de tábuas
    for y in (214, 238, 268, 304, 346):
        d.line((X_B0, y, X_B1, y), fill=(120, 88, 58))


def ondas(d, f):
    for i, (gx, txt) in enumerate(((300, 'Onda 1: Som x3'), (960, 'Onda 2: Areia x2 + Som'), (1380, 'Onda 3: Som x2 + Areia x2'),
                                   (1720, 'Onda 4: Dosu, Zaku e Kin'), (2080, 'Chefe: Kabuto'))):
        d.line((gx, 200, gx, A), fill=(255, 255, 255), width=1)
        d.rectangle((gx - 2, 330, gx + 150, 350), fill=(20, 20, 30))
        d.text((gx + 4, 332), txt, font=f, fill=(255, 240, 200))


def main():
    im = Image.new('RGB', (L, A))
    d = ImageDraw.Draw(im, 'RGBA')
    ceu(d)
    montanha(d)
    vila(d, 0, L)
    for x, y, h in ((640, 150, 120), (1180, 140, 130), (1500, 120, 110), (1900, 150, 140), (2300, 140, 120)):
        fumaca(d, x, y, h)
    cobra(d)
    caixa, pos = barreira(d)
    im.paste(caixa, pos, caixa)
    d = ImageDraw.Draw(im, 'RGBA')
    terraco(d)
    caixa_dagua(d, 120)
    varal(d, 520, 690)
    passagem(d)
    f = fonte(12)
    ondas(d, f)
    for x, t in ((10, 'A: terraço + caixa d\'água + Monte Hokage'), (X_B0 + 10, 'B: passagem coberta (interior)'),
                 (1300, 'C: cobra de 3 cabeças na muralha'), (1900, 'D: barreira roxa (Hiruzen x Orochimaru)')):
        d.rectangle((x, 4, x + 7 * len(t), 20), fill=(0, 0, 0, 160))
        d.text((x + 3, 5), t, font=f, fill=(255, 255, 255))
    im.save(os.path.join(SAIDA, 'esboco_v1_panorama.png'))
    for nome, x0 in (('terraco', 0), ('passagem', 700), ('cobra', 1240), ('barreira', 1760)):
        im.crop((x0, 0, x0 + 640, 360)).resize((1280, 720), Image.NEAREST).save(os.path.join(SAIDA, f'esboco_v1_tela_{nome}.png'))
    print('ok')


if __name__ == '__main__':
    main()
