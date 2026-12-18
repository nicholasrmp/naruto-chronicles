# FRENTE CENÁRIOS — copa de folhagem que esconde o topo cortado da torre do P6 (juiz final: "o topo da torre é cortado reto pela borda de cima, dentro da zona do HUD").
# Gera kit/copa_torre.png (RGBA): touceiras de folhagem penduradas do topo da tela, com as cores do paredão do P6, largura <largura>.
# Uso: python tools/cenarios/copa_sobre_torre.py <fase> <mata.png> <largura> [altura_max=40] [semente]
import os, sys
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
fase, mata, W = sys.argv[1], sys.argv[2], int(sys.argv[3]); AM = int(sys.argv[4]) if len(sys.argv) > 4 else 40
rng = np.random.default_rng(int(sys.argv[5]) if len(sys.argv) > 5 else 3)
m = np.array(Image.open(os.path.join(RAIZ, 'assets/stages', fase, 'kit', mata)).convert('RGB')).astype(float)
top = m[8:90].reshape(-1, 3); lum = top @ np.array([.3, .59, .11]); o = np.argsort(lum); n = len(o)
verdes = [top[o[int(n * q)]] for q in (0.12, 0.35, 0.6, 0.85)]
img = np.zeros((AM, W, 4), np.uint8)
for _ in range(int(W / 14)):
    cx = int(rng.integers(-6, W + 6)); rx = int(rng.integers(10, 26)); ry = int(rng.integers(8, AM - 6)); cy = int(rng.integers(-4, 6))
    ph = rng.random(2) * 6
    for dy in range(-ry, ry + 1):
        for dx in range(-rx, rx + 1):
            ang = np.arctan2(dy / ry, dx / rx); b = 1 + .2 * np.sin(5 * ang + ph[0]) + .12 * np.sin(9 * ang + ph[1])
            if np.hypot(dx / rx, dy / ry) / b >= 1: continue
            y, x = cy + dy, cx + dx
            if 0 <= y < AM and 0 <= x < W:
                k = (dy + ry) / (2 * ry + 1); i = int(np.clip(k * 3.4 + rng.normal(0, .5), 0, 3))   # claro em cima, escuro embaixo
                img[y, x] = (*verdes[3 - i if False else i].astype(np.uint8), 255)
# borda de baixo esmaecida em pontilhado (sem corte reto)
B = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4) / 16 + 1 / 32
for y in range(AM - 10, AM):
    p = (y - (AM - 10)) / 10
    for x in range(W):
        if img[y, x, 3] and p > B[y % 4, x % 4]: img[y, x, 3] = 0
Image.fromarray(img, 'RGBA').save(os.path.join(RAIZ, 'assets/stages', fase, 'kit', 'copa_torre.png'))
print('copa_torre.png', W, 'x', AM)
