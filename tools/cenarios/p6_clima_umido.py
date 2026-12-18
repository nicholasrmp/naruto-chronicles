# FRENTE CENÁRIOS — leva o trecho 6 da Floresta da Morte (céu azul, areia clara) para o clima das partes 4/5 (mata úmida, névoa verde-acinzentada, chão escuro).
# Transferência de cor em LAB (média e desvio por canal) do P6 para o P4/P5, com força < 1 para manter a identidade (torre, folhas) e o contraste.
# Paredão (mata_p6, mata_abertura_p6, copa_torre) usa a estatística de mata_p5; chão (chao_p6, chao_p6_largo, borda_p6, decalques, franja) usa a de chao_p4.
# Originais vão para kit/_antigo/<nome>_dia.png (não sobrescreve se já existir).  Uso: python tools/cenarios/p6_clima_umido.py [forca_parede=0.85] [forca_chao=0.8]
import os, shutil, sys
import numpy as np
from PIL import Image
from skimage import color
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); os.chdir(RAIZ)
K = 'assets/stages/floresta_da_morte/kit/'
FP = float(sys.argv[1]) if len(sys.argv) > 1 else 1.0
FC = float(sys.argv[2]) if len(sys.argv) > 2 else 0.8


def lab(path):
    im = Image.open(path).convert('RGBA'); a = np.asarray(im).astype(np.float64)
    m = a[..., 3] > 200
    return im, a, m, color.rgb2lab(a[..., :3] / 255.0)


def estat(path):
    im, a, m, L = lab(path)
    return L[m].mean(0), L[m].std(0)


def mapear(path, src, dst, forca, parede=False):
    mu_s, sd_s = src; mu_t, sd_t = dst
    im, a, m, L = lab(path)
    if parede:   # céu azul vira névoa verde-acinzentada (mantém a luminosidade), antes da transferência de cor
        r, g, b = a[..., 0], a[..., 1], a[..., 2]
        ceu = (b > g + 10) & (b > r + 30) & m
        L = L.copy(); L[ceu, 1] = -7; L[ceu, 2] = 4; L[ceu, 0] = L[ceu, 0] * 0.93
    k = np.clip(sd_t / np.maximum(sd_s, 1e-3), 0.55, 1.4)
    T = (L - mu_s) * k + mu_t
    out = L + (T - L) * forca
    if parede: out[..., 1:] *= 0.82   # menos croma: mata úmida e dessaturada como as partes 4/5
    rgb = np.clip(color.lab2rgb(out) * 255, 0, 255)
    res = a.copy(); res[..., :3] = np.where(m[..., None] | (a[..., 3] > 0)[..., None], rgb, a[..., :3])
    return Image.fromarray(np.round(res).astype(np.uint8), 'RGBA')


def aplicar(nome, src, dst, forca, parede=False):
    p = K + nome
    if not os.path.exists(p): return
    os.makedirs(K + '_antigo', exist_ok=True)
    bak = K + '_antigo/' + nome.replace('.png', '_dia.png')
    if not os.path.exists(bak): shutil.copy(p, bak)
    mapear(bak, src, dst, forca, parede).save(p); print('ok', nome)


parede_src = estat(K + '_antigo/mata_p6_dia.png') if os.path.exists(K + '_antigo/mata_p6_dia.png') else estat(K + 'mata_p6.png')
parede_dst = estat(K + 'mata_p5.png')
chao_src = estat(K + '_antigo/chao_p6_largo_dia.png') if os.path.exists(K + '_antigo/chao_p6_largo_dia.png') else estat(K + 'chao_p6_largo.png')
chao_dst = estat(K + 'chao_p4_largo.png')
for n in ('mata_p6.png', 'mata_abertura_p6.png', 'copa_torre.png'): aplicar(n, parede_src, parede_dst, FP, True)
for n in ('chao_p6.png', 'chao_p6_largo.png', 'borda_p6.png', 'franja_p6.png', 'decal_graveto_p6.png', 'decal_mancha_cla_p6.png', 'decal_mancha_esc_p6.png',
          'decal_mancha_g1_p6.png', 'decal_mancha_g2_p6.png', 'decal_pedrinhas_p6.png', 'decal_tufo_p6.png'): aplicar(n, chao_src, chao_dst, FC)
