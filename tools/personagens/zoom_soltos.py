# Frente 1 — folha de contato ampliada dos quadros SOLTOS de um personagem (assets/characters/<id>/_referencia/quadros/<bruta>_<i>.png),
# com o número de cada quadro e a linha do pé do quadro base, para escolher quadros antes de montar.
# uso: python tools/personagens/zoom_soltos.py <id> <saida.png> <escala> <bruta> [<bruta> ...] [--recorte x0,y0,x1,y1] [--pe 150]
import glob, os, sys
from PIL import Image, ImageDraw
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
a = sys.argv[1:]
pid, saida, z = a[0], a[1], int(a[2])
rec = [int(v) for v in a[a.index('--recorte') + 1].split(',')] if '--recorte' in a else None
pe = int(a[a.index('--pe') + 1]) if '--pe' in a else 150
brutas = [b for b in a[3:] if not b.startswith('--') and ',' not in b and not b.isdigit()]
linhas = []
for b in brutas:
    arqs = sorted(glob.glob(os.path.join(RAIZ, 'assets', 'characters', pid, '_referencia', 'quadros', f'{b}_*.png')),
                  key=lambda p: int(os.path.splitext(p)[0].rsplit('_', 1)[1]))
    linhas.append((b, [Image.open(p).convert('RGBA') for p in arqs]))
w0, h0 = linhas[0][1][0].size
x0, y0, x1, y1 = rec or (0, 0, w0, h0)
cw, ch = (x1 - x0) * z, (y1 - y0) * z
maxn = max(len(q) for _, q in linhas)
S = Image.new('RGBA', (cw * maxn, (ch + 12) * len(linhas)), (96, 120, 92, 255))
d = ImageDraw.Draw(S)
for r, (b, qs) in enumerate(linhas):
    for i, im in enumerate(qs):
        c = im.crop((x0, y0, x1, y1)).resize((cw, ch), Image.NEAREST)
        S.alpha_composite(c, (i * cw, r * (ch + 12) + 12))
        d.text((i * cw + 2, r * (ch + 12)), f'{b} {i}', fill=(255, 255, 255, 255))
        d.line([(i * cw, r * (ch + 12) + 12 + (pe - y0) * z), ((i + 1) * cw - 1, r * (ch + 12) + 12 + (pe - y0) * z)], fill=(255, 60, 60, 120))
        d.line([(i * cw, r * (ch + 12)), (i * cw, (r + 1) * (ch + 12))], fill=(40, 40, 40, 255))
S.save(saida)
print(saida, S.size)
