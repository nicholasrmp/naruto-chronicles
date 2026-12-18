# FRENTE CENÁRIOS — tira as RISCAS horizontais escuras do chão (usuário, 2026-12-05, circulou o P6: uma linha escura cruzando a tela logo abaixo da base do paredão).
# Medido: linhas do chão em que ≥ 22% dos pixels são >14 de brilho mais escuros que as linhas 2 acima/abaixo (ex.: linha 9–10 do chão do P6 = y 207–208 na tela,
# 44% das colunas): são traços de textura da âncora que, alinhados na horizontal, formam uma risca reta. Nessas linhas, cada pixel escuro volta 70% para a média dos vizinhos.
# Uso: python tools/cenarios/chao_sem_riscas.py <png> [<png> ...]   (original em kit/_antigo/<nome>_riscas.png; refaça chao_largo.py e borda_chao.py depois)
import os, sys, shutil
import numpy as np
from PIL import Image
LIM = float(os.environ.get('LIM', '0.2'))
for f in sys.argv[1:]:
    im = Image.open(f); a = np.array(im.convert('RGBA')).astype(float)
    if a.shape[0] != 162: print(os.path.basename(f), 'altura', a.shape[0], 'pulado'); continue
    bk = os.path.join(os.path.dirname(f), '_antigo', os.path.basename(f)[:-4] + '_riscas.png'); os.makedirs(os.path.dirname(bk), exist_ok=True)
    if not os.path.exists(bk): shutil.copy(f, bk)
    a = np.array(Image.open(bk).convert('RGBA')).astype(float)
    g = a[..., :3].mean(2); feitas = []
    for y in range(2, 140):
        viz = (a[y - 2, :, :3] + a[y + 2, :, :3]) / 2
        esc = ((viz.mean(1) - g[y]) > 14)
        if esc.mean() > LIM:
            m = esc[:, None]
            a[y, :, :3] = np.where(m, a[y, :, :3] + 0.7 * (viz - a[y, :, :3]), a[y, :, :3]); feitas.append(y)
    Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA').convert(im.mode).save(f)
    print(os.path.basename(f), 'linhas suavizadas:', feitas)
