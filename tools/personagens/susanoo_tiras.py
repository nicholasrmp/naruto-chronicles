# Monta as tiras do Susanoo (camada atrás do Itachi) a partir das 2 imagens do usuário.
import os
from PIL import Image
RAIZ = r'C:/Users/Niczin/Downloads/beat and up - Naruto'
S = r'C:/Users/Niczin/AppData/Local/Temp/claude/s/453496941305/scratchpad/sus'
DEST = os.path.join(RAIZ, 'assets', 'characters', 'itachi', 'susanoo')
os.makedirs(DEST, exist_ok=True)
FW, FH = 368, 388
E = Image.open(os.path.join(S, 'fase1_esqueleto.png'))
C = Image.open(os.path.join(S, 'fase2_completo.png'))
EIXO = {'E': 103, 'C': 177}

def por(img, eixo, dx=0, dy=0, mostra=1.0, topo=False):
    """Quadro com a imagem de pé no fundo, corpo no centro. mostra<1 revela só parte (de baixo para cima, ou de cima se topo)."""
    q = Image.new('RGBA', (FW, FH), (0, 0, 0, 0))
    im = img
    if mostra < 1.0:
        h = round(img.height * mostra)
        m = Image.new('RGBA', img.size, (0, 0, 0, 0))
        if topo:  # some de cima para baixo: fica a parte de baixo
            m.paste(img.crop((0, img.height - h, img.width, img.height)), (0, img.height - h))
        else:
            m.paste(img.crop((0, img.height - h, img.width, img.height)), (0, img.height - h))
        im = m
    q.alpha_composite(im, (FW // 2 - eixo + dx, FH - img.height + dy))
    return q

def sobre(a, b):
    a = a.copy(); a.alpha_composite(b); return a

def salvar(nome, quadros):
    t = Image.new('RGBA', (FW * len(quadros), FH), (0, 0, 0, 0))
    for i, q in enumerate(quadros):
        assert q.getbbox() is None or (q.getbbox()[0] >= 0 and q.getbbox()[2] <= FW), nome
        t.paste(q, (i * FW, 0))
    t.save(os.path.join(DEST, f'{nome}.png')); print(nome, len(quadros))

e = lambda **k: por(E, EIXO['E'], **k)
c = lambda **k: por(C, EIXO['C'], **k)

# ---- surgir do esqueleto como no anime: costelas primeiro, depois coluna, braços e crânio, por fim as chamas ----
import math
from PIL import ImageDraw
CAIXAS = {'costelas': (40, 70, 160, 150), 'coluna': (92, 140, 115, 180), 'cranio': (55, 20, 115, 88),
          'braco_esq': (0, 82, 62, 190), 'braco_dir': (115, 72, 189, 140)}
CENTRO = (100, 112)
def mascara(nomes):
    m = Image.new('L', E.size, 0); d = ImageDraw.Draw(m)
    for n in nomes:
        x0, y0, x1, y1 = CAIXAS[n]
        if n == 'cranio': d.ellipse((x0, y0, x1, y1), fill=255)
        else: d.rectangle((x0, y0, x1, y1), fill=255)
    return m
CORPO = mascara(list(CAIXAS))
def parte(cond):
    out = Image.new('RGBA', E.size, (0, 0, 0, 0)); src = E.load(); po = out.load()
    for y in range(E.height):
        for x in range(E.width):
            p = src[x, y]
            if p[3] and cond(x, y, p): po[x, y] = p
    return out
linha = lambda p: p[1] >= 120
dist = lambda x, y: math.hypot(x - CENTRO[0], (y - CENTRO[1]) * 1.3)
corpo = lambda x, y: CORPO.getpixel((x, y)) > 0
em = lambda n: (lambda x, y: mascara([n]).getpixel((x, y)) > 0)
MC, MCOL = mascara(['costelas']), mascara(['coluna', 'costelas'])
def costelas_linhas(r):
    return parte(lambda x, y, p: linha(p) and MC.getpixel((x, y)) > 0 and abs(x - 100) < r)
def esq(img): return por(img, EIXO['E'])
ruido = lambda x, y: 5 * math.sin(x * 0.31) + 4 * math.sin(y * 0.37 + x * 0.11) + 3 * math.sin((x + y) * 0.53)
def fase(rl, rf):
    """rl: raio das linhas claras (ossos desenhados); rf: raio do preenchimento (chakra cheio, chamas por último)."""
    return esq(parte(lambda x, y, p: (dist(x, y) + ruido(x, y)) < rf or (linha(p) and (dist(x, y) + ruido(x, y)) < rl)))
SURGIR = [fase(18, 0), fase(36, 0), fase(56, 0), fase(72, 34), fase(92, 56), fase(118, 78), fase(150, 100), fase(999, 125), e(), e()]
PL = os.path.join(DEST, '_pixellab')
def pl(pasta, i):  # quadro 256x256 do PixelLab (esqueleto em (25,32) da tela) -> quadro da tira
    q = Image.new('RGBA', (FW, FH), (0, 0, 0, 0))
    q.alpha_composite(Image.open(os.path.join(PL, pasta, f'{i}.png')).convert('RGBA'), (FW // 2 - EIXO['E'] - 25, FH - E.height - 32))
    return q
FORMAR = [pl('formar', i) for i in range(13)]
VIDA = [pl('ganhar_vida', i) for i in range(1, 13)]
salvar('surgir', FORMAR + VIDA + [sobre(e(), c(mostra=.4)), sobre(e(), c(mostra=.75)), c()])
salvar('parado', [c(), c(), c(dy=-1), c(dy=-2), c(dy=-2), c(dy=-1)])
salvar('sumir', [sobre(e(), c(mostra=.66)), sobre(e(), c(mostra=.33)), e()] + [FORMAR[i] for i in (11, 9, 7, 5, 3, 1, 0)])
salvar('escudo', [c(dx=2), c(dx=4), c(dx=4)])
for n in ['corte', 'corte_sobe', 'soco', 'investida', 'magatama', 'selamento']:
    salvar(n, [c(), c(dx=3), c(dx=6, dy=-1), c(dx=6, dy=-1), c(dx=3), c()])
