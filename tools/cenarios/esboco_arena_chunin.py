"""FRENTE 5 — esboço (greybox) da fase 8, Arena do Exame (final do Exame Chūnin). Só formas e cores de planejamento,
em escala real (tela 640x360). Referências: referencias/fase08_arena_chunin/ (capturas do anime).
Saída: efeitos cenarios/arena_chunin/esboco_v1_panorama.png (fase inteira, 1x, com ondas marcadas)
       efeitos cenarios/arena_chunin/esboco_v1_tela_portao.png e esboco_v1_tela_camarote.png (uma tela cada, 2x, com legendas).
Uso: python tools/cenarios/esboco_arena_chunin.py"""
import os
import random
from PIL import Image, ImageDraw, ImageFont

L, A = 2000, 360
SAIDA = 'efeitos cenarios/arena_chunin'
os.makedirs(SAIDA, exist_ok=True)

# paleta de planejamento (tirada das capturas)
CEU, CEU2 = (120, 178, 226), (196, 224, 240)
NUVEM = (236, 244, 250)
PAREDE = (150, 168, 150)          # painéis lisos verde-acinzentados
PAREDE_ESC = (122, 140, 122)
JUNTA = (104, 120, 104)
SOMBRA_ARV = (112, 130, 112)
PREDIO = (236, 232, 220)          # prédios brancos da arquibancada
JANELA = (70, 78, 92)
PUBLICO = [(200, 80, 60), (70, 110, 170), (230, 190, 90), (90, 140, 80), (180, 170, 160), (60, 60, 70)]
TELHA = (226, 160, 50)            # telhado dourado-alaranjado
TELHA_ESC = (176, 112, 34)
PILAR = (196, 70, 50)
TERRA = (201, 181, 138)
TERRA_ESC = (168, 148, 108)
GRAMA = (110, 150, 80)
GRAMA_ESC = (80, 118, 62)
COPA, COPA_ESC = (78, 138, 58), (54, 104, 44)
TRONCO = (96, 72, 52)
TUNEL_PAREDE = (86, 82, 78)
TUNEL_ESC = (54, 52, 50)
TUNEL_PISO = (120, 114, 104)
LUZ = (255, 236, 170)

X_PORTAO = 420                    # fim do túnel de entrada / boca para a arena
X_CAMAROTE = 1620                 # centro do camarote dos Kage (marco da luta do chefe)


def fonte(t):
    for f in ('arial.ttf', 'DejaVuSans.ttf'):
        try:
            return ImageFont.truetype(f, t)
        except OSError:
            pass
    return ImageFont.load_default()


def ceu(d):
    for y in range(0, 120):
        t = y / 120
        d.line((0, y, L, y), fill=tuple(int(CEU[i] * (1 - t) + CEU2[i] * t) for i in range(3)))
    for x, y, w in ((560, 14, 90), (900, 8, 70), (1240, 20, 110), (1880, 10, 80)):
        d.ellipse((x, y, x + w, y + 18), fill=NUVEM)


def arquibancada(d):
    """topo da parede: faixa de prédios brancos com janelas cheias de público e beiral de telha dourada (y 22-64)."""
    rnd = random.Random(3)
    d.rectangle((X_PORTAO, 30, L, 64), fill=PREDIO)
    d.rectangle((X_PORTAO, 22, L, 32), fill=TELHA)
    d.rectangle((X_PORTAO, 30, L, 33), fill=TELHA_ESC)
    for x in range(X_PORTAO + 10, L, 34):
        d.rectangle((x, 40, x + 24, 56), fill=JANELA)
        for k in range(4):                       # cabecinhas da plateia nas janelas
            d.ellipse((x + 2 + k * 6, 47, x + 6 + k * 6, 52), fill=rnd.choice(PUBLICO))
    d.rectangle((X_PORTAO, 60, L, 66), fill=PAREDE_ESC)   # parapeito


def camarote(d):
    """camarote dos Kage: pavilhão de dois andares, telhado dourado em camadas, pilares vermelhos (marco da fase)."""
    cx = X_CAMAROTE
    d.rectangle((cx - 120, 20, cx + 120, 70), fill=PREDIO)
    for x in range(cx - 110, cx + 120, 40):
        d.rectangle((x, 36, x + 6, 70), fill=PILAR)
    d.rectangle((cx - 100, 44, cx + 100, 64), fill=JANELA)
    d.text((cx - 70, 46), 'Hokage  ·  Kazekage', fill=(250, 250, 250), font=fonte(11))
    d.polygon([(cx - 150, 22), (cx + 150, 22), (cx + 110, 6), (cx - 110, 6)], fill=TELHA)
    d.rectangle((cx - 70, -4, cx + 70, 8), fill=PREDIO)
    d.polygon([(cx - 96, 4), (cx + 96, 4), (cx + 60, -10), (cx - 60, -10)], fill=TELHA_ESC)
    try:
        cjk = ImageFont.truetype('msgothic.ttc', 14)
        d.text((cx - 7, 23), '火', fill=PILAR, font=cjk)
    except OSError:
        pass


def parede(d):
    """parede alta e lisa de painéis com juntas verticais (y 64-206)."""
    d.rectangle((X_PORTAO, 64, L, 206), fill=PAREDE)
    for x in range(X_PORTAO, L, 58):
        d.line((x, 66, x, 206), fill=JUNTA, width=2)
    d.line((X_PORTAO, 120, L, 120), fill=PAREDE_ESC, width=1)   # emenda horizontal discreta dos painéis


def sacada_competidores(d):
    """sacada embutida na parede onde os competidores esperam (Shikamaru, Shino, Kankurō...)."""
    x0, x1 = 820, 1040
    d.rectangle((x0, 92, x1, 140), fill=(96, 104, 98))
    d.rectangle((x0, 132, x1, 142), fill=PAREDE_ESC)
    for k, x in enumerate(range(x0 + 20, x1 - 10, 30)):
        d.ellipse((x, 104, x + 10, 114), fill=PUBLICO[k % len(PUBLICO)])
        d.rectangle((x - 1, 114, x + 11, 132), fill=PUBLICO[(k + 2) % len(PUBLICO)])
    d.text((x0 + 4, 80), 'sacada dos competidores', fill=(40, 40, 40), font=fonte(10))


def arvore(d, x, alto=150, larg=70):
    base = 214
    d.ellipse((x - larg * 0.9, base - alto, x + larg * 0.9, base - alto * 0.35), fill=SOMBRA_ARV)  # sombra na parede
    d.rectangle((x - 5, base - alto * 0.55, x + 5, base), fill=TRONCO)
    d.ellipse((x - larg / 2, base - alto, x + larg / 2, base - alto * 0.45), fill=COPA)
    d.ellipse((x - larg / 2 + 8, base - alto * 0.8, x + larg / 2 - 4, base - alto * 0.42), fill=COPA_ESC)


def moita(d, x, w=40, h=26):
    d.ellipse((x - w / 2, 214 - h, x + w / 2, 218), fill=COPA_ESC)
    d.ellipse((x - w / 2 + 4, 214 - h - 4, x + w / 2 - 8, 210), fill=COPA)


def chao(d):
    rnd = random.Random(8)
    d.rectangle((0, 206, L, A), fill=TERRA)
    for _ in range(60):                                  # manchas de grama (em grupos, tamanhos variados)
        x, y = rnd.uniform(X_PORTAO, L), rnd.uniform(226, 350)
        w = rnd.uniform(20, 90)
        d.ellipse((x, y, x + w, y + w * 0.18), fill=GRAMA if rnd.random() < 0.7 else GRAMA_ESC)
    # faixa de grama irregular cobrindo o pé da parede (regra: sem linha reta em y≈206)
    pts = [(X_PORTAO, 230)]
    x = X_PORTAO
    while x < L:
        pts.append((x, 200 + rnd.uniform(0, 10)))
        pts.append((x + 10, 212 + rnd.uniform(0, 14)))
        x += 20
    pts.append((L, 230))
    d.polygon(pts, fill=GRAMA)
    # cratera (Naruto saindo do chão contra o Neji): só desenho no chão, não é obstáculo
    d.ellipse((1040, 296, 1140, 322), fill=TERRA_ESC)
    d.ellipse((1052, 300, 1128, 316), fill=(140, 122, 88))
    d.rectangle((0, 347, L, A), fill=TERRA_ESC)


def tunel(d):
    """começo da fase: corredor de entrada por baixo da arquibancada (pedra escura, luz da boca à direita)."""
    d.rectangle((0, 0, X_PORTAO, A), fill=TUNEL_ESC)
    d.rectangle((0, 40, X_PORTAO, 206), fill=TUNEL_PAREDE)
    for y in range(52, 206, 22):
        d.line((0, y, X_PORTAO, y), fill=TUNEL_ESC, width=1)
    for x in range(0, X_PORTAO, 80):
        d.rectangle((x, 40, x + 10, 206), fill=TUNEL_ESC)          # pilares do corredor
        d.rectangle((x + 40, 90, x + 48, 104), fill=LUZ)            # lamparinas
    d.rectangle((0, 206, X_PORTAO, A), fill=TUNEL_PISO)
    for x in range(0, X_PORTAO, 46):
        d.line((x, 206, x - 30, A), fill=(100, 96, 88), width=1)
    # boca do portão: arco grande, mais alto que os lutadores, com a luz do dia entrando no chão
    # parede grossa do portão (do teto ao chão, só até o pé da parede) e a luz do dia entrando pelo chão do corredor
    d.rectangle((X_PORTAO - 30, 0, X_PORTAO + 60, 206), fill=TUNEL_PAREDE)
    d.rectangle((X_PORTAO - 30, 0, X_PORTAO + 60, 14), fill=TUNEL_ESC)
    d.rectangle((X_PORTAO + 60, 0, X_PORTAO + 70, 206), fill=TUNEL_ESC)
    d.polygon([(X_PORTAO - 150, 206), (X_PORTAO - 30, 206), (X_PORTAO - 30, A), (X_PORTAO - 230, A)], fill=(160, 150, 126))
    d.text((X_PORTAO - 24, 120), 'portão', fill=(230, 230, 230), font=fonte(11))


def marcas(d):
    f = fonte(12)
    ondas = [(300, 'onda 1: ninjas do Som'), (700, 'onda 2: Areia + Som'), (1100, 'onda 3: Kankurō'),
             (1400, 'onda 4: Som (penas do genjutsu)'), (1720, 'CHEFE: Gaara')]
    for x, t in ondas:
        d.line((x, 224, x, 352), fill=(220, 40, 40), width=2)
        d.text((x + 4, 336), t, fill=(150, 20, 20), font=f)
    d.text((10, 216), 'túnel de entrada', fill=(240, 240, 240), font=f)
    d.text((X_PORTAO + 108, 186), 'parede lisa de painéis', fill=(40, 50, 40), font=f)
    d.text((X_CAMAROTE - 80, 78), 'camarote dos Kage (fumaça na invasão)', fill=(40, 40, 40), font=f)


def lutador():
    fol = Image.open('assets/characters/naruto/parado.png').convert('RGBA')
    return fol.crop((0, 0, 160, 128))


def main():
    im = Image.new('RGB', (L, A), CEU)
    d = ImageDraw.Draw(im)
    ceu(d)
    arquibancada(d)
    parede(d)
    camarote(d)
    sacada_competidores(d)
    for x, a, w in ((610, 120, 60), (720, 160, 80), (1220, 140, 70), (1860, 170, 90)):
        arvore(d, x, a, w)
    for x, w in ((560, 40), (668, 34), (780, 44), (1260, 30), (1500, 50), (1920, 40), (1970, 30)):
        moita(d, x, w)
    chao(d)
    tunel(d)
    im = im.convert('RGBA')
    n = lutador()
    for x, y in ((200, 300), (900, 270), (1700, 320)):
        im.alpha_composite(n, (x - 80, y - 128 + 6))
    d = ImageDraw.Draw(im)
    marcas(d)
    pano = im.convert('RGB')
    pano.save(f'{SAIDA}/esboco_v1_panorama.png')

    for nome, x0 in (('portao', 200), ('camarote', 1300)):
        tela = im.crop((x0, 0, x0 + 640, 360)).resize((1280, 720), Image.NEAREST)
        dd = ImageDraw.Draw(tela)
        f = fonte(15)
        for y, cor, txt in ((62, (255, 80, 80), 'y 62 — fim da zona do HUD'), (206, (255, 220, 60), 'y 206 — pé da parede (coberto pela grama)'),
                            (232, (80, 255, 120), 'y 232 — começo do chão andável'), (347, (80, 255, 120), 'y 347 — fim do chão andável')):
            dd.line((0, y * 2, 1280, y * 2), fill=cor, width=2)
            dd.text((8, y * 2 + 3), txt, fill=cor, font=f)
        tela.convert('RGB').save(f'{SAIDA}/esboco_v1_tela_{nome}.png')
    print('ok', pano.size)


if __name__ == '__main__':
    main()
