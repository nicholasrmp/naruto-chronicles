# FRENTE CENÁRIOS — fim do tabuleiro da Ponte (parte 5): o chão novo acaba numa borda quebrada com ferros e depois é mar.
# Desenhado no PLANO DO CHÃO (não é laje vista de lado), com as cores de kit/chao.png e o mar de kit/longe.png.
# Uso: python tools/cenarios/fim_ponte.py  → assets/stages/ponte_naruto/marco_fim_mar.png (cobre y 166..360 da tela, 200 px de largura)
import os
import numpy as np
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
P = os.path.join(RAIZ, 'assets/stages/ponte_naruto')
rng = np.random.default_rng(5)
TOPO = 198                                                                         # base da mureta = começo do chão (kit_ponte_base.py)
chao = np.array(Image.open(os.path.join(P, 'kit/chao.png')).convert('RGB'))      # linhas = y de tela TOPO..359
longe = np.array(Image.open(os.path.join(P, 'kit/longe.png')).convert('RGB'))
W, Y0, H = 200, TOPO - 32, 360 - (TOPO - 32)                 # começa na altura da mureta: acima dela o mar do fundo (longe.png) continua sozinho
img = np.zeros((H, W, 4), np.uint8)
mar = longe[80:104, :W].astype(float)    # o mar mais próximo do longe.png, para emendar na cor e no desenho das ondas
for y in range(H):
    ty = y + Y0
    k = min(1.0, max(0.0, (ty - Y0) / H))
    img[y, :, :3] = (mar[y % mar.shape[0]] * (1 - 0.22 * k)).clip(0, 255).astype(np.uint8)
    img[y, :, 3] = 255
for ty in range(Y0, 360):
    y = ty - Y0
    q = max(2, int(10 + 6 * np.sin(ty / 6.1) + 4 * np.sin(ty / 2.3) + rng.integers(0, 3)))
    if ty < TOPO:
        img[y, :q, 3] = 0                                  # deixa ver o fim da mureta inacabada atrás
    else:
        img[y, :q, :3] = chao[ty - TOPO, :q]; img[y, :q, 3] = 255
    img[y, q:q + 2, :3] = (86, 104, 110); img[y, q:q + 2, 3] = 255
    img[y, q + 2:q + 4, :3] = (120, 136, 138); img[y, q + 2:q + 4, 3] = 255
for ty in (241, 258, 276, 297, 318, 337):
    y = ty - Y0; L = int(rng.integers(14, 34)); x0 = 10
    for i in range(L):
        yy = y - int(i * 0.12)
        img[yy, x0 + i, :3] = (122, 74, 52); img[yy, x0 + i, 3] = 255
        img[yy + 1, x0 + i, :3] = (78, 46, 34); img[yy + 1, x0 + i, 3] = 255
# revisor: o mar daqui saía 1,7x mais saturado que o do fundo -> 35% para o cinza
cinza = img[..., :3].astype(float).mean(2, keepdims=True)
img[..., :3] = (img[..., :3] * 0.65 + cinza * 0.35).clip(0, 255).astype(np.uint8)
Image.fromarray(img).save(os.path.join(P, 'marco_fim_mar.png'))
print('ok', img.shape)
