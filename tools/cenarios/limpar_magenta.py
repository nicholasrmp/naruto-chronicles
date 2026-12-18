# FRENTE CENÁRIOS — tira o fio rosado/magenta que sobra na borda de peças importadas (cor vizinha opaca no lugar; sem vizinho = transparente).
# Uso: python tools/cenarios/limpar_magenta.py <png> [<png> ...]   (guarda o original em <pasta>/_antigo/<nome>_magenta.png na 1ª vez)
import os, sys, shutil
import numpy as np
from PIL import Image
for f in sys.argv[1:]:
    im = Image.open(f).convert('RGBA'); a = np.array(im).astype(int); r, g, b, al = [a[..., i] for i in range(4)]
    m = (al > 0) & (r > g + 25) & (b > g + 25)
    if not m.any(): print(os.path.basename(f), 'ok'); continue
    bk = os.path.join(os.path.dirname(f), '_antigo', os.path.basename(f)[:-4] + '_magenta.png'); os.makedirs(os.path.dirname(bk), exist_ok=True)
    if not os.path.exists(bk): shutil.copy(f, bk)
    out = a.copy(); H, W = al.shape
    for y, x in zip(*np.where(m)):
        vs = [a[yy, xx, :3] for yy in range(max(0, y - 2), min(H, y + 3)) for xx in range(max(0, x - 2), min(W, x + 3)) if al[yy, xx] > 0 and not m[yy, xx]]
        if vs: out[y, x, :3] = np.mean(vs, axis=0)
        else: out[y, x, 3] = 0
    Image.fromarray(out.clip(0, 255).astype(np.uint8), 'RGBA').save(f); print(os.path.basename(f), 'limpou', int(m.sum()))
