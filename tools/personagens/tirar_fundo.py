# Frente 1 — tira o fundo liso de uma imagem do PixelLab (image_to_pixelart devolve fundo cinza): preenche a partir das bordas tudo o que
# está a menos de "tol" da cor do canto. Alfa binário. uso: python tools/personagens/tirar_fundo.py <entrada.png> <saida.png> [tol=18]
import sys
from PIL import Image
ent, sai = sys.argv[1], sys.argv[2]
tol = int(sys.argv[3]) if len(sys.argv) > 3 else 18
im = Image.open(ent).convert('RGBA'); w, h = im.size; px = im.load()
fundo = px[1, 1][:3]
perto = lambda c: max(abs(c[i] - fundo[i]) for i in range(3)) <= tol
visto = set(); pilha = [(x, y) for x in range(w) for y in (0, h - 1)] + [(x, y) for y in range(h) for x in (0, w - 1)]
while pilha:
    x, y = pilha.pop()
    if (x, y) in visto or not (0 <= x < w and 0 <= y < h) or not perto(px[x, y]): continue
    visto.add((x, y)); px[x, y] = (0, 0, 0, 0)
    pilha += [(x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)]
im.save(sai)
print(sai, 'fundo', fundo, 'caixa', im.getbbox())
