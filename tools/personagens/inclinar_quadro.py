# Frente 1 — pose de "levou o golpe" feita da guarda sem gerador: as linhas acima da cintura deslizam para trás (esquerda),
# mais no alto (cabeça) que perto da cintura, e o tronco baixa um pouco. As pernas ficam como estão (pés no chão).
# uso: python tools/personagens/inclinar_quadro.py <entrada.png> <saida.png> <y_cintura> <desloc_topo_px> [baixar_px=0]
import sys
from PIL import Image
ent, sai, yc, D = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
baixar = int(sys.argv[5]) if len(sys.argv) > 5 else 0
im = Image.open(ent).convert('RGBA')
bb = im.getbbox(); topo = bb[1]
out = Image.new('RGBA', im.size, (0, 0, 0, 0))
out.alpha_composite(im.crop((0, yc, im.width, im.height)), (0, yc))      # pernas
for y in range(topo, yc):
    dx = -round(D * (yc - y) / max(1, yc - topo))
    linha = im.crop((0, y, im.width, y + 1))
    yy = y + baixar
    if yy >= yc:                     # a linha que desce por cima da cintura não apaga as pernas: compõe por cima
        pass
    out.alpha_composite(linha, (dx, yy)) if 0 <= yy < im.height else None
out.save(sai); print(sai)
