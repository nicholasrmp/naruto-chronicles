# Limpa os quadros de laco (3-5) de assets/fx/corvos_shuriken.png: so a shuriken, sem as penas soltas, centrada no quadro de 48x48.
# O jogo gira o projetil com setAngle (velGiro); penas e desenho fora do centro giravam junto e o voo parecia "doido"
# (pedido do usuario 2026-12-08: "parece que tem mais algo na imagem"). Os 3 quadros ficam iguais: o giro e so do codigo.
# Rodar da raiz: python tools/personagens/corvos_shuriken_laco.py   (a versao anterior vai para assets/fx/_antigo/)
import os, shutil
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ARQ = os.path.join(RAIZ, 'assets', 'fx', 'corvos_shuriken.png')
ANT = os.path.join(RAIZ, 'assets', 'fx', '_antigo', 'corvos_shuriken_antes_laco_limpo.png')
Q = 48

def maior_mancha(q):
    px = q.load(); w, h = q.size; vistos = set(); melhor = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and (x, y) not in vistos:
                pilha, comp = [(x, y)], []
                vistos.add((x, y))
                while pilha:
                    a, b = pilha.pop(); comp.append((a, b))
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            c, d = a + dx, b + dy
                            if 0 <= c < w and 0 <= d < h and (c, d) not in vistos and px[c, d][3]:
                                vistos.add((c, d)); pilha.append((c, d))
                if len(comp) > len(melhor): melhor = comp
    out = Image.new('RGBA', q.size, (0, 0, 0, 0)); po = out.load()
    for a, b in melhor: po[a, b] = px[a, b]
    return out

if not os.path.exists(ANT):
    os.makedirs(os.path.dirname(ANT), exist_ok=True); shutil.copy2(ARQ, ANT)
im = Image.open(ANT).convert('RGBA')
base = maior_mancha(im.crop((3 * Q, 0, 4 * Q, Q)))      # o quadro 3 tem a shuriken de pontas retas, a mais limpa
x0, y0, x1, y1 = base.getbbox(); estrela = base.crop((x0, y0, x1, y1))
# centro pelo furo do meio: o meio da caixa da estrela
cx, cy = (Q - estrela.width) // 2, (Q - estrela.height) // 2
limpo = Image.new('RGBA', (Q, Q), (0, 0, 0, 0)); limpo.paste(estrela, (cx, cy))
for i in (3, 4, 5):
    im.paste(Image.new('RGBA', (Q, Q), (0, 0, 0, 0)), (i * Q, 0)); im.paste(limpo, (i * Q, 0))
im.save(ARQ); print(ARQ, 'estrela', estrela.size, 'em', (cx, cy))
