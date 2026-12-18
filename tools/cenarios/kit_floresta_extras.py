# FRENTE CENÁRIOS — extras da Floresta de Konoha (noite), sem gerar arte:
#   kit/lua.png — a lua recortada da âncora (disco + halo), para as partes de céu aberto;
#   kit/noite_<obj>.png — versões noturnas (tingidas de azul do luar) de objetos do Campo: árvore, tronco, toco, toco alto, pedras, pedra grande,
#                         arbusto/arbusto cortado (quebrável), folhagem de primeiro plano.
# Uso: python tools/cenarios/kit_floresta_extras.py
import os, json
import numpy as np
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
F = os.path.join(RAIZ, 'assets/stages/floresta_konoha_noite')
K = os.path.join(F, 'kit'); os.makedirs(K, exist_ok=True)
C = os.path.join(RAIZ, 'assets/stages/campo_treinamento/kit')
COMUM = os.path.join(RAIZ, 'assets/stages/_comum')

# ---------- lua ----------
A = np.array(Image.open(os.path.join(F, 'ancora/pro_1.png')).convert('RGB')).astype(float)
x0, y0, x1, y1 = 466, 4, 520, 56
reg = A[y0:y1, x0:x1]
lum = reg.mean(2)
ceu = np.median(lum[lum < 90]) if (lum < 90).any() else 40
alfa = np.clip((lum - (ceu + 12)) / 70, 0, 1)            # o disco é opaco; o halo, meio transparente
rgba = np.dstack([reg, (alfa * 255)]).astype(np.uint8)
Image.fromarray(rgba).save(os.path.join(K, 'lua.png'))

# ---------- objetos noturnos (luar azul) ----------
def noite(img, forca=1.0):
    a = np.array(img.convert('RGBA')).astype(float)
    m = a[..., 3] > 0
    rgb = a[..., :3]
    lumi = rgb.mean(2, keepdims=True)
    # escurece, puxa para o azul do luar e preserva um pouco da cor (como a âncora)
    alvo = rgb * 0.30 + lumi * 0.12 + np.array([12, 30, 58]) * 0.58
    alvo = alvo * np.array([0.72, 0.9, 1.1])
    a[..., :3] = np.where(m[..., None], rgb * (1 - forca) + alvo * forca, rgb)
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))

for n in ['arvore', 'tronco', 'toco', 'toco_alto', 'pedras', 'pedra_grande', 'frente_samambaia', 'frente_galho', 'frente_capim', 'lanterna_pedra']:
    noite(Image.open(os.path.join(C, n + '.png'))).save(os.path.join(K, 'noite_' + n + '.png'))
for n in ['arbusto', 'arbusto_cortado']:
    noite(Image.open(os.path.join(COMUM, n + '.png'))).save(os.path.join(K, 'noite_' + n + '.png'))
print('ok')
