# Frente 1: troca o azul do "colete" (ombros/peito) por laranja, por luminância, numa faixa de linhas.
# uso: python recolorir_ombro.py entrada.png saida.png y0 y1
import sys
from PIL import Image
ent, sai, y0, y1 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
im = Image.open(ent).convert('RGBA'); w, h = im.size
LARANJA = [(110, 34, 14), (157, 50, 21), (186, 64, 15), (241, 104, 15), (250, 140, 50)]  # escuro -> claro
def lum(p): return 0.299 * p[0] + 0.587 * p[1] + 0.114 * p[2]
azuis = [(x, y) for y in range(y0, y1 + 1) for x in range(w)
         if (lambda p: p[3] > 0 and p[2] > p[0] + 25 and p[2] > p[1] + 10 and sum(p[:3]) < 450)(im.getpixel((x, y)))]
if azuis:
    ls = [lum(im.getpixel(c)) for c in azuis]; lo, hi = min(ls), max(ls)
    for c in azuis:
        p = im.getpixel(c); t = (lum(p) - lo) / max(1, hi - lo)
        if lum(p) < 22: continue  # contorno quase preto fica
        r, g, b = LARANJA[min(len(LARANJA) - 1, int(t * len(LARANJA)))]
        im.putpixel(c, (r, g, b, p[3]))
im.save(sai); print(len(azuis), 'pixels trocados')
