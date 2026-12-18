# FRENTE CENÁRIOS — correções do revisor de objetos no kit da Ponte (sem gerar arte).
# Uso: python tools/cenarios/ajustes_kit_ponte.py   (guarda os originais em kit/_antes_revisao2/)
import os, shutil
import numpy as np
from PIL import Image
from scipy import ndimage

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
K = os.path.join(RAIZ, 'assets/stages/ponte_naruto/kit')
os.makedirs(os.path.join(K, '_antes_revisao2'), exist_ok=True)
MARROM = np.array([40, 27, 23])

def abrir(n):
    dst = os.path.join(K, '_antes_revisao2', n + '.png')
    if not os.path.exists(dst): shutil.copy(os.path.join(K, n + '.png'), dst)
    return np.array(Image.open(os.path.join(K, '_antes_revisao2', n + '.png')).convert('RGBA')).astype(float)

def salvar(n, im):
    a = im[..., 3] > 0; ys, xs = np.where(a)
    im = im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    Image.fromarray(im.clip(0, 255).astype(np.uint8)).save(os.path.join(K, n + '.png')); print(n, im.shape[1], 'x', im.shape[0])

def dessaturar(im, frac):
    m = im[..., 3] > 0; cinza = im[..., :3].mean(2, keepdims=True)
    im[..., :3] = np.where(m[..., None], im[..., :3] * (1 - frac) + cinza * frac, im[..., :3]); return im

def preto_para_marrom(im):
    r, g, b = im[..., 0], im[..., 1], im[..., 2]; lum = (r + g + b) / 3
    m = (im[..., 3] > 0) & (lum < 40) & (np.abs(r - b) < 10) & (np.abs(r - g) < 10)
    im[m, :3] = MARROM; print('  preto neutro -> marrom:', int(m.sum())); return im

salvar('portal', dessaturar(abrir('portal'), 0.35))
salvar('portico', dessaturar(abrir('portico'), 0.30))
salvar('banca_peixe', preto_para_marrom(abrir('banca_peixe')))
salvar('barris_cestos', preto_para_marrom(abrir('barris_cestos')))
# andaime no mar: tira o resto cinza do pilar (x 0–29, y ≥ 145) e nivela os pés na linha mais baixa dos montantes
im = abrir('andaime_mar'); r, g, b = im[..., 0], im[..., 1], im[..., 2]
cinza = (np.abs(r - b) < 14) & (im[..., :3].max(2) < 110)
zona = np.zeros(cinza.shape, bool); zona[145:, :30] = True
im[zona & cinza, 3] = 0
a = im[..., 3] > 0
lab, n = ndimage.label(a, structure=np.ones((3, 3))); tam = ndimage.sum(a, lab, range(1, n + 1))
im[~np.isin(lab, [i + 1 for i, t in enumerate(tam) if t >= tam.max() * 0.02]), 3] = 0
a = im[..., 3] > 0; fundo = np.where(a.any(1))[0].max()
for x in np.where(a[fundo - 12:fundo + 1].any(0))[0]:          # estica cada montante até a mesma linha de base
    col = np.where(a[:, x])[0]; y_ult = col.max()
    if fundo - y_ult <= 12: im[y_ult + 1:fundo + 1, x] = im[y_ult, x]
salvar('andaime_mar', im)
