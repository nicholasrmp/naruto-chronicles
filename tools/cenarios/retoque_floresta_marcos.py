# FRENTE CENÁRIOS — retoque (2026-12-03): no paredão da Floresta de Konoha (kit/mata.png, módulo de 388 px) o torii e a torre de vigia
# apareciam a cada 388 px. Este script recorta os dois como peças únicas (torii.png, torre_vigia.png, bordas esfumadas) e apaga os dois
# do módulo, preenchendo com a mata enevoada ao lado. Rodar DEPOIS de `kit_mata_base.py floresta_konoha_noite <base>`.
import os
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
K = os.path.join(RAIZ, 'assets/stages/floresta_konoha_noite/kit')
m = np.array(Image.open(os.path.join(K, 'mata.png')).convert('RGB')).astype(float)

# (nome, caixa da peça x0,y0,x1,y1, caixa a apagar, deslocamento da fonte do preenchimento)
MARCOS = [('torre_vigia', (106, 110, 140, 166), (110, 115, 136, 163), 40),
          ('torii', (231, 122, 285, 166), (235, 126, 281, 163), 55)]


def esfumar(h, w, b):
    al = np.ones((h, w))
    for i in range(b):
        k = (i + 1) / (b + 1)
        al[:, i] *= k; al[:, w - 1 - i] *= k; al[i, :] *= k; al[h - 1 - i, :] *= k
    return al


for nome, (x0, y0, x1, y1), (a0, b0, a1, b1), dx in MARCOS:
    p = m[y0:y1, x0:x1].copy()
    Image.fromarray(np.dstack([p, esfumar(*p.shape[:2], 4) * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(K, nome + '.png'))
    fonte = m[b0:b1, a0 + dx:a1 + dx].copy()
    al = esfumar(b1 - b0, a1 - a0, 4)[..., None]
    m[b0:b1, a0:a1] = fonte * al + m[b0:b1, a0:a1] * (1 - al)
    print(nome, 'peça em', (x0, y0), 'tam', (x1 - x0, y1 - y0))
Image.fromarray(m.clip(0, 255).astype(np.uint8)).save(os.path.join(K, 'mata.png'))
