# FRENTE CENÁRIOS — tira os "degraus" de brilho entre linhas do chão (a linha reta que o usuário vê cruzando a tela).
# Medido: em todos os chãos de 162 linhas havia um salto de −6 a −19 de brilho na linha 149 (y=347, onde a beirada começa) e, nos chãos com a faixa de sombra trocada
# (linha 48, y=246), saltos de −27 a −33. A imagem do chão chega até a borda de baixo (162 linhas de y=198 a 360); o problema era esse degrau gravado nela.
# O script iguala a média de cor de cada linha a uma curva suave (gaussiana) da própria média — a textura de cada linha fica, só some o degrau.
# Uso: python tools/cenarios/suavizar_degraus_chao.py <png> [<png> ...]    (original em kit/_antigo/<nome>_degrau.png na 1ª vez; sempre parte dele)
import os, sys, shutil
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d
SIGMA = float(os.environ.get('SIGMA', '6'))
for f in sys.argv[1:]:
    bk = os.path.join(os.path.dirname(f), '_antigo', os.path.basename(f)[:-4] + '_degrau.png'); os.makedirs(os.path.dirname(bk), exist_ok=True)
    if not os.path.exists(bk): shutil.copy(f, bk)
    im = Image.open(bk); a = np.array(im.convert('RGBA')).astype(float)
    if a.shape[0] != 162: print(os.path.basename(f), 'altura', a.shape[0], 'pulado'); continue
    r0 = 20
    m = a[r0:, :, :3].mean(axis=1)                                   # (linhas, 3)
    alvo = gaussian_filter1d(m, SIGMA, axis=0, mode='nearest')
    fator = np.clip((alvo / (m + 1e-6)) ** 0.9, 0.75, 1.3)
    a[r0:, :, :3] *= fator[:, None, :]
    Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA').convert(im.mode).save(f)
    mm = np.array(Image.open(f).convert('RGB')).astype(float).mean(axis=(1, 2)); d = np.diff(mm)[r0:]
    print(os.path.basename(f), 'maior salto agora', round(float(np.abs(d).max()), 1), 'na linha', int(np.abs(d).argmax()) + r0 + 1)
