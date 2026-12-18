# Tira dos clones do Tsukuyomi: copia de itachi/ataque1.png com a kunai na mao clareada (prata), para ler sobre o casaco preto.
# Pedido do usuario 2026-12-08: "faltou a kunai na mao". Rodar da raiz: python tools/personagens/itachi_kunai_tsukuyomi.py
import os
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORIG = os.path.join(RAIZ, 'assets', 'characters', 'itachi', 'ataque1.png')
DEST = os.path.join(RAIZ, 'assets', 'characters', 'itachi', 'tsukuyomi_kunai.png')
MAPA = {(61, 61, 75): (92, 100, 122), (87, 86, 98): (150, 158, 178), (109, 106, 114): (188, 194, 208),
        (123, 122, 129): (208, 214, 226), (154, 147, 154): (234, 238, 246), (161, 159, 164): (252, 253, 255),
        (181, 169, 174): (240, 242, 248), (80, 70, 81): (120, 126, 146), (53, 55, 70): (92, 100, 122)}
CAIXAS = [(75, 48, 86, 64), (192 + 112, 64, 192 + 130, 92), (384 + 105, 82, 384 + 118, 108)]   # kunai em cada quadro (o 4o guarda a kunai)
im = Image.open(ORIG).convert('RGBA'); px = im.load(); n = 0
for (x0, y0, x1, y1) in CAIXAS:
    for y in range(y0, y1):
        for x in range(x0, x1):
            p = px[x, y]
            if p[3] and p[:3] in MAPA: px[x, y] = MAPA[p[:3]] + (255,); n += 1
im.save(DEST); print(DEST, n, 'pixels')
