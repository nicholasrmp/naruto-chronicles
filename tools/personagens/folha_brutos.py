# Frente 1 — folha de conferência com todos os quadros brutos de uma ou mais séries (para escolher quadros), com o número de cada um.
# uso: python tools/personagens/folha_brutos.py <id> <saida.png> <serie> [<serie> ...] [--escala 2] [--recorte x0,y0,x1,y1]
import os, sys, glob
from PIL import Image, ImageDraw
a = sys.argv[1:]
pid, saida = a[0], a[1]
z = int(a[a.index('--escala') + 1]) if '--escala' in a else 2
rec = tuple(int(v) for v in a[a.index('--recorte') + 1].split(',')) if '--recorte' in a else None
series = [s for i, s in enumerate(a[2:], 2) if not s.startswith('--') and a[i - 1] not in ('--escala', '--recorte')]
raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
pasta = os.path.join(raiz, 'assets', 'characters', pid, '_referencia', 'quadros')
linhas = []
for s in series:
    arqs = sorted(glob.glob(os.path.join(pasta, f'{s}_*.png')), key=lambda c: int(c.rsplit('_', 1)[1][:-4]))
    linhas.append([(os.path.basename(c)[:-4], Image.open(c).convert('RGBA')) for c in arqs])
W = max(len(l) for l in linhas)
w, h = linhas[0][0][1].size if not rec else (rec[2] - rec[0], rec[3] - rec[1])
out = Image.new('RGBA', (W * w * z, len(linhas) * h * z), (96, 120, 92, 255))
d = ImageDraw.Draw(out)
for r, l in enumerate(linhas):
    for c, (nome, im) in enumerate(l):
        if rec: im = im.crop(rec)
        out.alpha_composite(im.resize((w * z, h * z), Image.NEAREST), (c * w * z, r * h * z))
        d.text((c * w * z + 2, r * h * z + 2), nome, fill=(255, 255, 0, 255))
out.save(saida); print(saida, out.size)
