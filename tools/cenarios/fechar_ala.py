"""FRENTE CENÁRIOS — a folha campo_B trouxe a ala esquerda da primeira construção cortada reta (defeito da própria pintura).
Fecha a ponta com a água inclinada do telhadinho e um pilar de canto copiado dos da porta. Gera campo_B_fechada.png; a original fica."""
from PIL import Image, ImageDraw

ORIG = 'efeitos cenarios/ntsd'
MAGENTA = (255, 0, 255)
im = Image.open(f'{ORIG}/campo_B.png').convert('RGB')
fuste = im.crop((139, 345, 157, 418))                     # pilar da porta: fuste e base de pedra
base = im.crop((137, 420, 159, 449))
d = ImageDraw.Draw(im)

# telhado: a ponta desce inclinada (antes era um corte a prumo)
d.polygon([(0, 255), (42, 255), (42, 262), (8, 312), (0, 312)], fill=MAGENTA)
d.line([(42, 263), (8, 312)], fill=(92, 34, 28), width=9)
d.line([(43, 265), (11, 311)], fill=(214, 92, 70), width=3)
d.line([(7, 312), (36, 312)], fill=(92, 34, 28), width=4)

# parede: pilar de canto com a base, um pouco para fora do corte
d.rectangle([0, 315, 12, 478], fill=MAGENTA)
im.paste(fuste.resize((22, 112), Image.LANCZOS), (10, 314))
im.paste(base.resize((28, 50), Image.LANCZOS), (7, 426))
d.line([(9, 314), (9, 426)], fill=(70, 46, 30), width=3)
d.line([(6, 426), (6, 476)], fill=(62, 56, 52), width=3)
d.line([(6, 426), (34, 426)], fill=(62, 56, 52), width=2)
im.save(f'{ORIG}/campo_B_fechada.png')
im.crop((0, 200, 300, 490)).resize((900, 870), Image.NEAREST).save('efeitos cenarios/revisao_ia/ala.png')
