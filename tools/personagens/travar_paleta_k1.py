# Frente 1 — trava a paleta das tiras do Manto da Raposa na paleta da guarda (k1_parado, a pose com 8 em tudo nos juízes).
# Cada pixel vira a cor da guarda mais próxima (distância RGB ponderada pela percepção). Sem gerar nada.
#   python tools/personagens/travar_paleta_k1.py <anim> [<anim> ...]
import sys, os, shutil
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(RAIZ, 'assets', 'characters', 'naruto')
g = Image.open(os.path.join(D, 'k1_parado.png')).convert('RGBA')
PAL = sorted(set(p[:3] for p in g.getdata() if p[3]))
def dist(a, b):
    r = (a[0] + b[0]) / 2
    return (2 + r / 256) * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + (2 + (255 - r) / 256) * (a[2] - b[2]) ** 2
cache = {}
for anim in sys.argv[1:]:
    p = os.path.join(D, f'k1_{anim}.png'); b = os.path.join(D, '_antigo', f'k1_{anim}_antes_paleta.png')
    if not os.path.exists(b): shutil.copy(p, b)   # não sobrescreve a cópia mais antiga
    t = Image.open(p).convert('RGBA'); px = t.load(); n = 0
    for y in range(t.height):
        for x in range(t.width):
            c = px[x, y]
            if not c[3] or c[:3] in PAL: continue
            if c[:3] not in cache: cache[c[:3]] = min(PAL, key=lambda q: dist(q, c[:3]))
            px[x, y] = cache[c[:3]] + (255,); n += 1
    t.save(p); print(f'{anim}: {n} px trocados, agora {len(set(q[:3] for q in t.getdata() if q[3]))} cores')
