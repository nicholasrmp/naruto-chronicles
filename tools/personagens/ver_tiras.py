# Frente 1 — todas as tiras de um personagem empilhadas numa imagem (conferência rápida). uso: python tools/personagens/ver_tiras.py <id> <saida.png> [anim ...] [--escala 2]
import json, os, sys
from PIL import Image, ImageDraw
a = sys.argv[1:]; pid, saida = a[0], a[1]
z = int(a[a.index('--escala') + 1]) if '--escala' in a else 2
nomes = [x for i, x in enumerate(a[2:], 2) if not x.startswith('--') and a[i - 1] != '--escala']
raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
d = json.load(open(os.path.join(raiz, 'data', 'characters', pid + '.json'), encoding='utf-8'))
nomes = nomes or list(d['animacoes'])
ims = [(n, Image.open(os.path.join(raiz, d['folhas'][d['animacoes'][n]['folha']]['imagem'])).convert('RGBA')) for n in nomes]
W = max(i.width for _, i in ims) * z; H = sum(i.height for _, i in ims) * z
out = Image.new('RGBA', (W, H), (96, 120, 92, 255)); dr = ImageDraw.Draw(out); y = 0
for n, im in ims:
    out.alpha_composite(im.resize((im.width * z, im.height * z), Image.NEAREST), (0, y)); dr.text((2, y + 2), n, fill=(255, 255, 0, 255)); y += im.height * z
out.save(saida); print(saida, out.size)
