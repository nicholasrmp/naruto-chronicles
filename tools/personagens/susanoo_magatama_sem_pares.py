# Tira susanoo/magatama.png: apaga os pares de magatama desenhados nos quadros 8-10 (quando saem do escudo).
# A partir do quadro 8 quem mostra as magatamas é o projétil fx:magatama (tools/personagens/magatama_fx.py), que vai até o inimigo.
# Os buracos são preenchidos com o pixel vizinho mais próximo (escudo vermelho ou fundo transparente).
# Rodar da raiz depois de susanoo_completo_tiras.py: python tools/personagens/susanoo_magatama_sem_pares.py
import os
import numpy as np
from PIL import Image
from scipy import ndimage as nd
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
P = os.path.join(RAIZ, 'assets', 'characters', 'itachi', 'susanoo', 'magatama.png')
FW, EIXO = 518, 259
t = np.array(Image.open(P).convert('RGBA'))
for i in (8, 9, 10):
    q = t[:, i * FW:(i + 1) * FW]
    preto = (q[..., 3] > 0) & (q[..., :3].max(-1) < 60)
    lab, n = nd.label(nd.binary_dilation(preto, iterations=3))
    mask = np.zeros(preto.shape, bool)
    for k in range(1, n + 1):
        m = lab == k
        xs = np.where(m & preto)[1]
        if (m & preto).sum() > 300 and xs.mean() - EIXO > 150:
            mask |= nd.binary_fill_holes(nd.binary_dilation(m & preto, iterations=2))
    mask = nd.binary_dilation(mask, iterations=2)
    _, (iy, ix) = nd.distance_transform_edt(mask, return_indices=True)
    q[mask] = q[iy[mask], ix[mask]]
    print(i, int(mask.sum()), 'px')
Image.fromarray(t).save(P)
