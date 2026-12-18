# Frente 1 — prepara a imagem-fonte para o image_to_pixelart do PixelLab: pega uma vista da folha de referência (fundo magenta),
# recorta, tira o fundo e centra num quadrado, com a figura ocupando a fração pedida da altura (pés a "base" da borda de baixo).
# uso: python tools/personagens/preparar_fonte.py "<folha.png>" <indice da vista 0..3> <saida.png> [--lado 1024] [--fracao 0.568] [--espelhar] [--base 0.11]
# fração 0.568 = boneco de 100 px num quadro de 176 px (adulto); 0.523 = 92 px (genin).
import sys
from PIL import Image, ImageOps
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)))
from recortar_vistas import eh_fundo

a = sys.argv[1:]
folha, idx, saida = a[0], int(a[1]), a[2]
lado = int(a[a.index('--lado') + 1]) if '--lado' in a else 1024
fr = float(a[a.index('--fracao') + 1]) if '--fracao' in a else 0.568
base = float(a[a.index('--base') + 1]) if '--base' in a else 0.11
im = Image.open(folha).convert('RGBA'); w, h = im.size; px = im.load()
for y in range(h):
    for x in range(w):
        r, g, b, _ = px[x, y]
        if eh_fundo(r, g, b): px[x, y] = (0, 0, 0, 0)
ap = im.getchannel('A').load()
cheias = [sum(1 for y in range(h) if ap[x, y]) > 2 for x in range(w)]
faixas, ini = [], None
for x, c in enumerate(cheias + [False]):
    if c and ini is None: ini = x
    elif not c and ini is not None:
        if x - ini > 40: faixas.append([ini, x])
        ini = None
j = []
for f in faixas:
    if j and f[0] - j[-1][1] < 12: j[-1][1] = f[1]
    else: j.append(f)
x0, x1 = j[idx]
c = im.crop((x0, 0, x1, h)); c = c.crop(c.getbbox())
if '--espelhar' in a: c = ImageOps.mirror(c)
nh = round(lado * fr); nw = round(c.width * nh / c.height)
c = c.resize((nw, nh), Image.LANCZOS)
q = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
q.alpha_composite(c, ((lado - nw) // 2, round(lado * (1 - base)) - nh))
q.save(saida)
print(saida, 'figura', nw, 'x', nh, 'em', lado)
