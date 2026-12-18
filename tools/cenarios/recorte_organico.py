# FRENTE CENÁRIOS — recorte orgânico dos marcos únicos (rodada 4 dos juízes: "a peça tem borda esfumada em retângulo, parece colada").
# Os marcos recortados da âncora por kit_parte.py saíam como um retângulo com 10 px de degradê. Este script troca esse alfa por um recorte
# de pixel art (alfa só 0 ou 255, nada de degradê), com um ou mais modos:
#   ceu:<tol>        apaga o céu: cores parecidas (distância < tol) com a mediana da linha de cima, ligadas à borda de cima
#   borda:<px>       borda lateral/superior irregular (dentes de 0..px, ruído suave) no lugar do degradê; "borda:<px>:base" corta também embaixo
#   escuro:<delta>   só fica o que é mais escuro que o fundo da peça (silhuetas distantes na névoa: torii, torre)
#   claro:<delta>    alfa contínuo pelo quanto é mais escuro que o céu (penhasco na névoa: some na névoa sem retângulo), quantizado com Bayer
# O original vai para kit/_antigo/<nome>_r4.png (só na primeira vez).
# Uso: python tools/cenarios/recorte_organico.py <png> <modo> [<modo> ...]
import os, sys, shutil
import numpy as np
from PIL import Image
from collections import deque

arq = sys.argv[1]
ant = os.path.join(os.path.dirname(arq), '_antigo')
os.makedirs(ant, exist_ok=True)
bak = os.path.join(ant, os.path.basename(arq)[:-4] + '_r4.png')
if not os.path.exists(bak):
    shutil.copy(arq, bak)
a = np.array(Image.open(bak).convert('RGBA')).astype(float)   # sempre parte do original
h, w = a.shape[:2]
rgb = a[..., :3]
lum = rgb @ np.array([0.3, 0.59, 0.11])
al = np.ones((h, w))
rng = np.random.default_rng(11)
BAYER = np.array([0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]).reshape(4, 4) / 16 + 1 / 32


def ruido(n, escala):
    t = np.arange(n)
    f = np.zeros(n)
    for k, amp in ((escala, 0.5), (escala / 2.3, 0.3), (escala / 5.1, 0.2)):
        f += amp * np.sin(t / k * 2 * np.pi / 6 + rng.random() * 6.28)
    return (f - f.min()) / max(1e-6, f.max() - f.min())


for modo in sys.argv[2:]:
    p = modo.split(':')
    if p[0] == 'ceu':
        tol = float(p[1])
        ref = np.median(rgb[:3].reshape(-1, 3), axis=0)
        perto = np.linalg.norm(rgb - ref, axis=2) < tol
        vis = np.zeros((h, w), bool); fila = deque()
        for x in range(w):
            if perto[0, x]: vis[0, x] = True; fila.append((0, x))
        while fila:
            y, x = fila.popleft()
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                yy, xx = y + dy, x + dx
                if 0 <= yy < h and 0 <= xx < w and not vis[yy, xx] and perto[yy, xx]:
                    vis[yy, xx] = True; fila.append((yy, xx))
        al[vis] = 0
        print('céu apagado', int(vis.sum()), 'px')
    elif p[0] == 'fundo':
        # crescimento a partir de TODAS as bordas: passa ao vizinho se a cor muda pouco em relação ao pixel atual (o contorno escuro
        # do objeto segura o avanço). Tira céu, arrozal, névoa em volta da peça (rodada 5: "franja de outro fundo em volta").
        t = float(p[1])
        vis = np.zeros((h, w), bool); fila = deque()
        for x in range(w):
            for y in (0, h - 1) if (len(p) < 3 or p[2] != 'semBase') else (0,):
                vis[y, x] = True; fila.append((y, x))
        for y in range(h):
            for x in (0, w - 1):
                if not vis[y, x]: vis[y, x] = True; fila.append((y, x))
        while fila:
            y, x = fila.popleft()
            for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                yy, xx = y + dy, x + dx
                if 0 <= yy < h and 0 <= xx < w and not vis[yy, xx] and np.linalg.norm(rgb[yy, xx] - rgb[y, x]) < t:
                    vis[yy, xx] = True; fila.append((yy, xx))
        al[vis] = 0
        # fica só o maior pedaço
        from scipy import ndimage
        rot, n = ndimage.label(al > 0)
        if n > 1:
            tam = ndimage.sum(np.ones_like(rot), rot, range(1, n + 1))
            al[rot != 1 + int(np.argmax(tam))] = 0
        print('fundo tirado', int(vis.sum()), 'px')
    elif p[0] == 'borda':
        B = int(p[1]); base = len(p) > 2 and p[2] == 'base'
        esq, dir_ = 2 + ruido(h, 9) * B, 2 + ruido(h, 9) * B
        topo, baixo = 2 + ruido(w, 11) * B, 2 + ruido(w, 11) * B
        yy, xx = np.mgrid[0:h, 0:w]
        fora = (xx < esq[yy]) | (xx > w - 1 - dir_[yy]) | (yy < topo[xx])
        if base: fora |= yy > h - 1 - baixo[xx]
        al[fora] = 0
    elif p[0] == 'escuro':
        d = float(p[1])
        bordas = np.concatenate([lum[:2].ravel(), lum[-2:].ravel(), lum[:, :2].ravel(), lum[:, -2:].ravel()])
        fundo = np.median(bordas)
        al *= (lum < fundo - d)
        print('fundo', round(fundo, 1))
    elif p[0] == 'claro':
        d = float(p[1])
        ceu = np.percentile(lum[: max(3, h // 8)], 60)
        k = np.clip((ceu - lum - 2) / d, 0, 1)
        lim = BAYER[np.arange(h)[:, None] % 4, np.arange(w)[None, :] % 4]
        al *= (k > lim)
        print('céu', round(ceu, 1))

# tira pixels soltos (sem vizinho opaco)
op = al > 0.5
viz = np.zeros_like(op, int)
for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
    viz += np.roll(np.roll(op, dy, 0), dx, 1)
op &= viz > 0
a[..., 3] = np.where(op, np.where(a[..., 3] > 0, 255, 0), 0)
Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA').save(arq)
print(os.path.basename(arq), w, 'x', h, 'opaco', round(op.mean(), 3))
