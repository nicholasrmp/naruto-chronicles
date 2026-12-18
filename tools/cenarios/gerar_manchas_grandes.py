# FRENTE CENÁRIOS — manchas grandes de chão (rodada 4 dos juízes, os dois em todas as fases: "as mesmas manchas de terra nas mesmas
# posições em toda tela — o chão é carimbo"). Gera kit/decal_mancha_g1.png (mais escura) e kit/decal_mancha_g2.png (mais clara):
# um pedaço da textura do próprio chão (kit/chao.png), escurecido/clareado, recortado numa forma oval irregular com borda pontilhada
# (pixel art, sem degradê). Espalhadas pelos "decalques", quebram o ladrilho do chão em lugares diferentes em cada parte.
# Uso: python tools/cenarios/gerar_manchas_grandes.py <fase> [semente]
# No JSON: acrescentar os dois PNG em "decalques.imagens" (e subir um pouco o "porMil").
import os, sys
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FASE = sys.argv[1]
rng = np.random.default_rng(int(sys.argv[2]) if len(sys.argv) > 2 else 21)
K = os.path.join(RAIZ, 'assets/stages', FASE, 'kit')
SUF = os.environ.get('SUF', '')                          # chão de uma parte com fundo próprio: CHAO=chao_p3.png SUF=_p3
c = np.array(Image.open(os.path.join(K, os.environ.get('CHAO', 'chao.png'))).convert('RGB')).astype(float)
BAYER = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4) / 16 + 1 / 32


def mancha(nome, w, h, fator, desloc):
    y0 = int(rng.integers(40, max(41, c.shape[0] - h - 4)))
    x0 = int(rng.integers(0, c.shape[1] - w))
    p = c[y0:y0 + h, x0:x0 + w] * fator + desloc
    yy, xx = np.mgrid[0:h, 0:w]
    ang = np.arctan2((yy - h / 2) / (h / 2), (xx - w / 2) / (w / 2))
    borda = 1 + 0.18 * np.sin(3 * ang + rng.random() * 6) + 0.1 * np.sin(7 * ang + rng.random() * 6)
    d = np.hypot((xx + 0.5 - w / 2) / (w / 2), (yy + 0.5 - h / 2) / (h / 2)) / borda
    dens = np.clip((1 - d) / 0.35, 0, 1)                  # miolo cheio, borda rala (pontilhado)
    al = (dens > BAYER[yy % 4, xx % 4]) * 255
    Image.fromarray(np.dstack([p, al]).clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(K, nome.replace('.png', SUF + '.png')))
    print(FASE, nome, w, 'x', h)


mancha('decal_mancha_g1.png', int(rng.integers(120, 170)), int(rng.integers(26, 36)), 0.84, np.array([0, 0, 0]))
mancha('decal_mancha_g2.png', int(rng.integers(100, 150)), int(rng.integers(22, 32)), 1.1, np.array([6, 4, 0]))
