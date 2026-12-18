# FRENTE CENÁRIOS — raios de luz pontilhados (pixel art, sem degradê liso): faixas diagonais que entram pela copa e somem perto do chão.
# Uso: python tools/cenarios/raios_de_luz.py <fase> <sufixo> <#cor> [qtd=5] [semente=1] [largura=960]   → kit/raios<sufixo>.png (largura × 198, periódica)
# No JSON: { "imagem": ".../raios_p2.png", "rolagem": 0.85, "x": 0, "y": 0, "repetir": false, "loop": 960, "xFim": <largura da parte>, "alfa": 0.5, "semSombra": true } logo depois do paredão/franja.
import os, sys
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
fase, suf, cor = sys.argv[1], sys.argv[2], sys.argv[3].lstrip('#')
qtd = int(sys.argv[4]) if len(sys.argv) > 4 else 5
rng = np.random.default_rng(int(sys.argv[5]) if len(sys.argv) > 5 else 1)
W = int(sys.argv[6]) if len(sys.argv) > 6 else 960
H = 198
c = [int(cor[i:i + 2], 16) for i in (0, 2, 4)]
BAYER = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4) / 16 + 1 / 32
yy, xx = np.mgrid[0:H, 0:W].astype(float)
dens = np.zeros((H, W))
for _ in range(qtd):
    x0 = rng.random() * W; larg = rng.uniform(14, 38); incl = rng.uniform(0.28, 0.42)      # px de deslocamento em x por px de y
    d = ((xx - x0 - incl * yy + W / 2) % W) - W / 2                                          # distância horizontal ao eixo do raio (periódica)
    nucleo = np.clip(1 - np.abs(d) / larg, 0, 1) ** 0.8
    queda = np.clip(1 - yy / (H * 0.95), 0, 1) ** 1.2                                        # some perto do chão
    dens = np.maximum(dens, nucleo * queda * rng.uniform(0.55, 1))
# 2026-12-05: sem pontilhado (juízes: parecia buraco de transparência sobre objetos opacos) — 3 faixas chapadas e suaves de alfa
a = np.where(dens > 0.55, 46, np.where(dens > 0.22, 26, 0))
img = np.zeros((H, W, 4), np.uint8); img[..., :3] = c; img[..., 3] = a
Image.fromarray(img, 'RGBA').save(os.path.join(RAIZ, 'assets/stages', fase, 'kit', f'raios{suf}.png'))
print(fase, f'raios{suf}.png', W, 'x', H)
