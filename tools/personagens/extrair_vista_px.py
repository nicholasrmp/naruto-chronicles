# Frente 1 — da folha em pixel art (image_to_pixelart da folha de 4 vistas, fundo magenta) extrai uma vista SEM redimensionar,
# tira o fundo (família do magenta, inclusive bolsões fechados) e centra num quadro quadrado com os pés numa linha fixa.
# uso: python tools/personagens/extrair_vista_px.py <folha_px.png> <indice 0..3> <saida.png> [--lado 176] [--pe 150] [--espelhar] [--colunas x0,x1 (quando as vistas se tocam, ex.: corrente)]
import sys, os
from PIL import Image, ImageOps
a = sys.argv[1:]
folha, idx, saida = a[0], int(a[1]), a[2]
lado = int(a[a.index('--lado') + 1]) if '--lado' in a else 176
pe = int(a[a.index('--pe') + 1]) if '--pe' in a else 150
im = Image.open(folha).convert('RGBA'); w, h = im.size; px = im.load()
def fundo(r, g, b): return r > 140 and b > 130 and g < 120 and (r + b) / 2 - g > 90
for y in range(h):
    for x in range(w):
        r, g, b, _ = px[x, y]
        if fundo(r, g, b): px[x, y] = (0, 0, 0, 0)
ap = im.getchannel('A').load()
cheias = [sum(1 for y in range(h) if ap[x, y]) > 1 for x in range(w)]
faixas, ini = [], None
for x, c in enumerate(cheias + [False]):
    if c and ini is None: ini = x
    elif not c and ini is not None:
        if x - ini > 6: faixas.append((ini, x))
        ini = None
print('figuras:', faixas)
x0, x1 = [int(v) for v in a[a.index('--colunas') + 1].split(',')] if '--colunas' in a else faixas[idx]
c = im.crop((x0, 0, x1, h)); c = c.crop(c.getbbox())
if '--espelhar' in a: c = ImageOps.mirror(c)
q = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
q.alpha_composite(c, ((lado - c.width) // 2, pe - c.height))
q.save(saida)
print(saida, 'figura', c.size)
