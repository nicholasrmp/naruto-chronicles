# FRENTE CENÁRIOS — esconde o corte reto no topo da cerca do Portão 44 (juiz: "borda dura em y≈87"): aumenta a faixa em 16 linhas para cima e
# pinta touceiras de folhagem irregulares sobre o trilho (periódicas: a faixa repete a cada 568 px sem emenda). No JSON, subir o y da camada 16 px.
# Uso: python tools/cenarios/cerca_topo_folhas.py <fase> [semente]   (parte sempre do original kit/_antigo/cerca_p1_reto.png)
import os, sys, shutil
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
fase = sys.argv[1]; rng = np.random.default_rng(int(sys.argv[2]) if len(sys.argv) > 2 else 5)
K = os.path.join(RAIZ, 'assets/stages', fase, 'kit')
f = os.path.join(K, 'cerca_p1.png'); bk = os.path.join(K, '_antigo', 'cerca_p1_reto.png')
os.makedirs(os.path.dirname(bk), exist_ok=True)
if not os.path.exists(bk): shutil.copy(f, bk)
c = np.array(Image.open(bk).convert('RGBA'))
H0, W = c.shape[:2]; EXTRA = 16
img = np.zeros((H0 + EXTRA, W, 4), np.uint8); img[EXTRA:] = c
verdes = [(26, 52, 30), (40, 86, 38), (62, 120, 46), (96, 150, 60)]
for _ in range(rng.integers(16, 20)):
    cx = int(rng.integers(0, W)); rx = int(rng.integers(12, 30)); ry = int(rng.integers(6, 15))
    cy = EXTRA + int(rng.integers(-1, 5))
    ph = rng.random(8) * 6
    for dy in range(-ry - 3, ry + 6):
        for dx in range(-rx - 3, rx + 4):
            ang = np.arctan2(dy / max(ry, 1), dx / max(rx, 1))
            borda = 1 + .22 * np.sin(5 * ang + ph[0]) + .15 * np.sin(9 * ang + ph[1])
            d = np.hypot(dx / rx, dy / ry) / borda
            y, x = cy + dy, (cx + dx) % W
            if d < 1 and 0 <= y < H0 + EXTRA:
                k = (dy + ry) / (2 * ry + 1)                        # claro em cima, escuro embaixo
                i = int(np.clip((1 - k) * 3.2 + rng.normal(0, .6), 0, 3))
                img[y, x] = (*verdes[i], 255)
Image.fromarray(img, 'RGBA').save(f)
print(fase, 'cerca_p1', img.shape[1], 'x', img.shape[0], '(sobe 16 px: y da camada = antigo - 16)')
