"""Veste a roupa preta do Sasuke nas tiras do Selo 2 (s2_*) sem mexer em pose, asas, pele ou cabelo.

No Selo 2 o corpo tem ~60 px e o contorno da roupa clássica (camisa curta + bermuda) é o mesmo da roupa preta,
então basta: camisa azul-marinho -> preto do macacão; bermuda branca -> preto; canelas -> faixa branca com tiras
pretas; sandálias escuras -> azul das sandálias da skin. O ChatGPT redesenhava pele/cabelo/asas e fugia da pose.

Uso: python s2_vestir_preto.py <folha> [<folha>...] [--saida pasta] [--previa]
     (folha = s2_parado, s2_combo1 ... ; lê assets/characters/sasuke/<folha>.png)
"""
import sys, os, json, colorsys
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
a = sys.argv[1:]
saida = a[a.index('--saida') + 1] if '--saida' in a else os.path.join(RAIZ, 'assets/characters/sasuke/skins/preto')
previa = '--previa' in a
folhas = [x for i, x in enumerate(a) if not x.startswith('--') and (i == 0 or a[i - 1] != '--saida')]

d = json.load(open(os.path.join(RAIZ, 'data/characters/sasuke.json'), encoding='utf8'))
FOLHAS = {k: v for k, v in d['folhas'].items()}

# paleta da roupa preta tirada da guarda aprovada da skin (skins/preto/parado.png)
PRETOS = [(17, 15, 20), (27, 26, 32), (37, 35, 41), (45, 43, 50), (61, 55, 66)]
BRANCO = [(135, 128, 124), (178, 174, 168), (248, 248, 244)]
AZUL = [(9, 29, 74), (16, 43, 95), (42, 70, 130)]

import numpy as np
from scipy import ndimage as nd


SAT = [None]
VMAX_AZUL = [0.36]


def classes(arr):
    r, g, b, a = [arr[..., i].astype(float) for i in range(4)]
    mx = np.maximum(np.maximum(r, g), b); mn = np.minimum(np.minimum(r, g), b)
    v = mx / 255; s = np.where(mx > 0, (mx - mn) / np.maximum(mx, 1), 0)
    op = a > 200
    azul = op & (b > r + 12) & (b > g + 8) & (s > 0.22) & (v > 0.09) & (v < VMAX_AZUL[0])
    SAT[0] = s   # camisa e botas azul-marinho
    claro = op & (v > 0.55) & (s < 0.2)                                              # bermuda, faixas, cabelo
    contorno = op & (v < 0.12)
    return op, v, azul, claro, contorno


def por_lum(lista, v, vmin, vmax):
    t = np.clip((v - vmin) / max(1e-6, vmax - vmin), 0, 1)
    return np.rint(t * (len(lista) - 1)).astype(int)


def pintar(arr, m, lista, v, fator=1.0):
    if not m.any(): return
    vv = v[m] * fator
    idx = por_lum(lista, vv, vv.min(), vv.max())
    cols = np.array(lista, dtype=np.uint8)[idx]
    arr[m, 0:3] = cols


def vestir_quadro(q):
    arr = np.array(q)
    op, v, azul, claro, contorno = classes(arr)
    sat = SAT[0]
    H, W = op.shape
    yy, xx = np.mgrid[0:H, 0:W]
    r, g, b = [arr[..., i].astype(int) for i in range(3)]
    cabelo = claro & (b > r + 10)
    quente = claro & ~cabelo & (sat < 0.12)
    lab, n = nd.label(quente, structure=np.ones((3, 3)))
    if n == 0 or not azul.any():
        pintar(arr, azul, PRETOS, v)
        return Image.fromarray(arr), 'só azul'
    tam = nd.sum(quente, lab, range(1, n + 1))
    k = int(np.argmax(tam)) + 1
    ber0 = lab == k
    sy, sx = np.nonzero(ber0)
    sy0, sy1, sx0, sx1 = sy.min(), sy.max(), sx.min(), sx.max()
    # junta as outras manchas claras da mesma faixa de altura (a bermuda se parte entre as pernas)
    for j in range(1, n + 1):
        if j == k or tam[j - 1] < 3: continue
        m = lab == j
        my, mx = yy[m].mean(), xx[m].mean()
        if sy0 - 3 <= my <= sy1 + 3 and sx0 - 16 <= mx <= sx1 + 16:
            ber0 |= m
    sy, sx = np.nonzero(ber0)
    sy0, sy1, sx0, sx1 = sy.min(), sy.max(), sx.min(), sx.max()
    deitado = (sx1 - sx0) > (sy1 - sy0) * 2.2 and tam[k - 1] > 60
    perto_x = (xx > sx0 - 22) & (xx < sx1 + 22)
    if deitado:
        cam = azul & nd.binary_dilation(ber0, iterations=25)
        botas = np.zeros_like(cam); faixa = np.zeros_like(cam)
    else:
        cam = azul & (yy < sy0 + 3) & perto_x & (yy > sy0 - 45)
        botas = azul & (yy > sy1) & perto_x
        # faixas da perna: componentes claros (inclusive azulados) abaixo da bermuda
        lab2, n2 = nd.label(claro & ((sat < 0.12) | cabelo) & (yy > sy1 - 1) & (xx > sx0 - 8) & (xx < sx1 + 8) & ~ber0, structure=np.ones((3, 3)))
        faixa = np.zeros_like(cam)
        for j in range(1, n2 + 1):
            m = lab2 == j
            if m.sum() <= 70: faixa |= m
    # bermuda: a mancha clara + o que estiver preso nela (sombras em tom de pele/cabelo, coldre azul)
    ber = nd.binary_closing(ber0, structure=np.ones((3, 3)), iterations=2)
    ber = nd.binary_fill_holes(ber) & op & ~contorno & ~cam
    ber |= azul & (yy >= sy0) & (yy <= sy1) & perto_x & ~cam
    pintar(arr, cam, PRETOS, v)
    pintar(arr, ber, PRETOS, v, 0.7)
    # caneleira escura acima do pé também vira faixa; só o pé (últimos 8 px de cada perna) fica sandália azul
    if botas.any():
        lb, nb = nd.label(nd.binary_dilation(botas | faixa, iterations=1), structure=np.ones((3, 3)))
        pe = np.zeros_like(botas)
        for j in range(1, nb + 1):
            m = (lb == j) & botas
            if not m.any(): continue
            pe |= m & (yy > yy[m].max() - 8)
        faixa = (faixa | (botas & ~pe)) & ~ber
        botas = pe
    if faixa.any():
        fy = yy[faixa]
        listra = ((fy - fy.min()) // 2) % 2 == 1
        cols = np.where(v[faixa] > 0.62, 2, 1)
        arr[faixa, 0:3] = np.where(listra[:, None], np.array(PRETOS[1], np.uint8), np.array(BRANCO, np.uint8)[cols])
    pintar(arr, botas & ~ber, AZUL, v)
    return Image.fromarray(arr), f'camisa {cam.sum()} bermuda {ber.sum()} faixa {faixa.sum()} botas {botas.sum()}' + (' deitado' if deitado else '')


for folha in folhas:
    F = FOLHAS[folha]
    VMAX_AZUL[0] = 0.62 if 'transformar' in folha else 0.36  # forma normal: camisa azul mais clara
    src = Image.open(os.path.join(RAIZ, F['imagem'])).convert('RGBA')
    lw, lh = F['larguraQuadro'], F['alturaQuadro']
    out = src.copy()
    info = []
    for i in range(src.width // lw):
        q, msg = vestir_quadro(src.crop((i * lw, 0, (i + 1) * lw, lh)))
        out.paste(q, (i * lw, 0))
        info.append(msg)
    dst = os.path.join(saida, folha + '.png')
    if os.path.exists(dst) and saida.endswith('preto'):
        print('JÁ EXISTE, não sobrescrevo:', dst); continue
    out.save(dst)
    print(folha, '|', '; '.join(info))
    if previa:
        p = Image.new('RGBA', (src.width, lh * 2), (58, 58, 70, 255))
        p.alpha_composite(src, (0, 0)); p.alpha_composite(out, (0, lh))
        p.resize((p.width * 2, p.height * 2), Image.NEAREST).save(dst[:-4] + '_previa.png')
