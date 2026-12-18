# Frente 1: folha de contato de um ZIP exportado do PixelLab (uma linha por animação, direção east).
# uso: python contato.py <pasta_extraida> <saida.png> [escala]
import json, sys, os
from PIL import Image, ImageDraw
pasta, saida = sys.argv[1], sys.argv[2]
esc = int(sys.argv[3]) if len(sys.argv) > 3 else 1
meta = json.load(open(os.path.join(pasta, 'metadata.json')))
st = meta['states'][0]
anims = st['frames']['animations']
linhas = []
for nome, dirs in sorted(anims.items()):
    fr = [Image.open(os.path.join(pasta, f)).convert('RGBA') for f in dirs.get('east', [])]
    if fr:
        linhas.append((nome, fr))
        print(nome, len(fr), fr[0].size, [f.getbbox() for f in fr])
cel = max(max(f.width for f in fr) for _, fr in linhas)
celh = max(max(f.height for f in fr) for _, fr in linhas)
ncol = max(len(fr) for _, fr in linhas)
img = Image.new('RGBA', (90 + ncol * cel, len(linhas) * celh), (60, 70, 60, 255))
d = ImageDraw.Draw(img)
for i, (nome, fr) in enumerate(linhas):
    d.text((4, i * celh + 4), nome, fill=(255, 255, 255, 255))
    for j, f in enumerate(fr):
        x, y = 90 + j * cel + (cel - f.width) // 2, i * celh + (celh - f.height)
        d.rectangle([90 + j * cel, i * celh, 90 + (j + 1) * cel - 1, (i + 1) * celh - 1], outline=(80, 95, 80, 255))
        img.alpha_composite(f, (x, y))
if esc > 1: img = img.resize((img.width * esc, img.height * esc), Image.NEAREST)
img.save(saida)
