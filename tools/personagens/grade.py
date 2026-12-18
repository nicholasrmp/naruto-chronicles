# Frente 1 — amplia um quadro bruto com grade e coordenadas (para planejar retoques à mão).
# uso: python tools/personagens/grade.py <png> <saida> <x0,y0,x1,y1> [escala=8]
import sys
from PIL import Image, ImageDraw
src, out = sys.argv[1], sys.argv[2]
x0, y0, x1, y1 = [int(v) for v in sys.argv[3].split(',')]
z = int(sys.argv[4]) if len(sys.argv) > 4 else 8
im = Image.open(src).convert('RGBA').crop((x0, y0, x1, y1))
S = Image.new('RGBA', (im.width * z, im.height * z), (96, 120, 92, 255)); S.alpha_composite(im.resize(S.size, Image.NEAREST))
d = ImageDraw.Draw(S)
for x in range(0, im.width, 5):
    d.line([(x * z, 0), (x * z, S.height)], fill=(255, 255, 255, 40)); d.text((x * z + 1, 1), str(x0 + x), fill=(255, 255, 0, 255))
for y in range(0, im.height, 5):
    d.line([(0, y * z), (S.width, y * z)], fill=(255, 255, 255, 40)); d.text((1, y * z + 1), str(y0 + y), fill=(255, 255, 255, 255))
S.save(out); print(out, S.size)
