# Tira dos clones do Tsukuyomi parados: copia de itachi/parado.png com uma kunai prateada na mao da frente (empunhada com a ponta para baixo,
# argola acima do punho). Pedido do usuario 2026-12-08 (2a vez): "faltou a kunai na mao" -- os clones ficavam parados sem a kunai.
# Rodar da raiz: python tools/personagens/itachi_parado_kunai.py
import os
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORIG = os.path.join(RAIZ, 'assets', 'characters', 'itachi', 'parado.png')
DEST = os.path.join(RAIZ, 'assets', 'characters', 'itachi', 'tsukuyomi_parado.png')
QW = 192
CONT = (24, 22, 34, 255)          # contorno (o mesmo escuro do casaco)
ESC = (92, 100, 122, 255)         # paleta prata da tsukuyomi_kunai.png
MED = (150, 158, 178, 255)
CLA = (208, 214, 226, 255)
BRI = (252, 253, 255, 255)
CABO = (58, 50, 66, 255)
# desenho relativo ao quadro (a mao fica em x 94..100, y 72..79 em todos os 8 quadros)
LAMINA = {   # y: [(x, cor), ...]  ponta para baixo, um pouco inclinada para a frente
    80: [(97, CABO), (98, CABO)],
    81: [(97, CABO), (98, CABO)],
    82: [(96, ESC), (97, BRI), (98, CLA), (99, ESC)],
    83: [(95, ESC), (96, CLA), (97, BRI), (98, CLA), (99, MED), (100, ESC)],
    84: [(95, ESC), (96, CLA), (97, BRI), (98, CLA), (99, MED), (100, ESC)],
    85: [(96, ESC), (97, CLA), (98, BRI), (99, MED), (100, ESC)],
    86: [(96, ESC), (97, CLA), (98, BRI), (99, MED), (100, ESC)],
    87: [(97, ESC), (98, BRI), (99, MED), (100, ESC)],
    88: [(97, ESC), (98, CLA), (99, MED), (100, ESC)],
    89: [(98, ESC), (99, CLA), (100, ESC)],
    90: [(98, ESC), (99, MED), (100, ESC)],
    91: [(99, ESC)],
}
ARGOLA = [(96, 68, CLA), (97, 68, CLA), (95, 69, CLA), (98, 69, MED), (95, 70, MED), (98, 70, MED), (96, 71, MED), (97, 71, ESC)]

def contorno(px, pts, ox):
    feitos = set((x, y) for x, y in pts)
    for x, y in pts:
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if q in feitos: continue
            if px[ox + q[0], q[1]][3] == 0: px[ox + q[0], q[1]] = CONT   # onde a lamina sai do corpo: contorno escuro

im = Image.open(ORIG).convert('RGBA'); px = im.load()
n = im.width // QW
for i in range(n):
    ox = i * QW
    pts = []
    for y, linha in LAMINA.items():
        for x, c in linha:
            if y <= 81 and px[ox + x, y][0] > 150: continue   # o cabo fica atras dos dedos
            px[ox + x, y] = c; pts.append((x, y))
    for x, y, c in ARGOLA:
        px[ox + x, y] = c; pts.append((x, y))
    contorno(px, pts, ox)
im.save(DEST); print(DEST, n, 'quadros')
