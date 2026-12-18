# FRENTE CENÁRIOS — 2ª rodada de correções do revisor de objetos no kit da Ponte (sem gerar arte).
# Uso: python tools/cenarios/ajustes_kit_ponte2.py   (guarda os originais em kit/_antes_revisao3/ e sempre parte deles)
import os, shutil
import numpy as np
from PIL import Image
from scipy import ndimage

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
P = os.path.join(RAIZ, 'assets/stages/ponte_naruto')
K = os.path.join(P, 'kit')
BK = os.path.join(K, '_antes_revisao3')
os.makedirs(BK, exist_ok=True)
MARROM = np.array([40, 27, 23.])          # contorno da âncora


def abrir(n, pasta=K):
    dst = os.path.join(BK, n + '.png')
    if not os.path.exists(dst): shutil.copy(os.path.join(pasta, n + '.png'), dst)
    return np.array(Image.open(dst).convert('RGBA')).astype(float)


def salvar(n, im, pasta=K):
    Image.fromarray(im.clip(0, 255).astype(np.uint8)).save(os.path.join(pasta, n + '.png'))
    print(n, im.shape[1], 'x', im.shape[0])


def dessaturar(im, frac):
    m = im[..., 3] > 0; cinza = im[..., :3].mean(2, keepdims=True)
    im[..., :3] = np.where(m[..., None], im[..., :3] * (1 - frac) + cinza * frac, im[..., :3]); return im


def preto_para_marrom(im, lim=40):
    r, g, b = im[..., 0], im[..., 1], im[..., 2]; lum = (r + g + b) / 3
    m = (im[..., 3] > 0) & (lum < lim) & (np.abs(r - b) < 12) & (np.abs(r - g) < 12)
    im[m, :3] = MARROM; print('  preto neutro -> marrom:', int(m.sum())); return im


def tirar_soltos(im, frac=0.01):
    a = im[..., 3] > 0
    lab, n = ndimage.label(a, structure=np.ones((3, 3))); tam = ndimage.sum(a, lab, range(1, n + 1))
    im[~np.isin(lab, [i + 1 for i, t in enumerate(tam) if t >= tam.max() * frac]), 3] = 0; return im


# barco: saturação 1,7x a da âncora -> -35% e um puxão para o marrom da madeira da paleta
im = dessaturar(abrir('barco'), 0.35)
m = im[..., 3] > 0; im[m, :3] = im[m, :3] * 0.85 + np.array([127, 94, 73.]) * 0.15
salvar('barco', im)

# abrigo: contorno preto neutro -> marrom; madeira 15% mais clara
im = preto_para_marrom(abrir('abrigo'), 45)
m = im[..., 3] > 0; im[m, :3] = im[m, :3] * 1.15 + 4
salvar('abrigo', im)

# redes: pontos claros "cintilando" dentro da malha -> cor da malha; risco solto fora
im = abrir('redes'); r, g, b = im[..., 0], im[..., 1], im[..., 2]
lum = (r + g + b) / 3; m = im[..., 3] > 0
malha = np.median(im[m & (lum > 80) & (lum < 170)][:, :3], axis=0)
claro = m & (lum > 185)
im[claro, :3] = malha; print('  rede: pixels claros trocados:', int(claro.sum()))
im = preto_para_marrom(tirar_soltos(im, 0.03))
salvar('redes', im)

# barris_cestos: o cesto da direita termina num corte reto -> fecha com uma coluna de contorno
im = abrir('barris_cestos'); h, w = im.shape[:2]
novo = np.zeros((h, w + 1, 4)); novo[:, :w] = im
col = im[:, w - 1, 3] > 0
novo[col, w, :3] = MARROM; novo[col, w, 3] = 255
novo[col, w - 1, :3] = novo[col, w - 1, :3] * 0.6 + MARROM * 0.4
salvar('barris_cestos', novo)

# andaime no mar: sujeira escura na base (x 0–45, y 160–178) e riscos soltos; preto neutro -> marrom
im = abrir('andaime_mar'); r, g, b = im[..., 0], im[..., 1], im[..., 2]
lum = (r + g + b) / 3
zona = np.zeros(lum.shape, bool); zona[158:, :46] = True
im[zona & (lum < 45), 3] = 0
im = preto_para_marrom(tirar_soltos(im, 0.02))
salvar('andaime_mar', im)

# armazém: telhado cortado reto no topo -> cumeeira de 4 px (ardósia escura + contorno)
im = abrir('armazem'); h, w = im.shape[:2]
novo = np.zeros((h + 4, w, 4)); novo[4:] = im
cols = np.where(im[0, :, 3] > 0)[0]; x0, x1 = cols.min() + 6, cols.max() - 6
ardosia = np.array([58, 72, 78.])
novo[0, x0 + 2:x1 - 1, :3] = MARROM; novo[0, x0 + 2:x1 - 1, 3] = 255
novo[1:3, x0:x1 + 1, :3] = ardosia; novo[1:3, x0:x1 + 1, 3] = 255
novo[1, x0 + 1:x1, :3] = ardosia * 1.25
novo[3, x0:x1 + 1, :3] = MARROM; novo[3, x0:x1 + 1, 3] = 255
novo[1:4, x0, :3] = MARROM; novo[1:4, x1, :3] = MARROM
salvar('armazem', novo)

# portal: cume do telhado cortado na linha 0 -> 2 px de cumeeira
im = abrir('portal'); h, w = im.shape[:2]
novo = np.zeros((h + 2, w, 4)); novo[2:] = im
cols = np.where(im[0, :, 3] > 0)[0]; x0, x1 = cols.min() + 3, cols.max() - 3
telha = np.array([128, 81, 70.])
novo[0, x0 + 1:x1, :3] = MARROM; novo[0, x0 + 1:x1, 3] = 255
novo[1, x0:x1 + 1, :3] = telha; novo[1, x0:x1 + 1, 3] = 255
novo[1, x0, :3] = MARROM; novo[1, x1, :3] = MARROM
salvar('portal', novo)

# pilares ao longe: blocos lilases chapados e semitransparentes -> concreto cinza-esverdeado com luz à esquerda,
# capitel, linha d'água com espuma e alfa cheio (a névoa da fase já os clareia)
im = abrir('pilares_longe'); a = im[..., 3] > 0
claro, medio, escuro, sombra = np.array([167, 178, 169.]), np.array([149, 163, 162.]), np.array([117, 141, 145.]), np.array([92, 119, 126.])
espuma = np.array([222, 222, 209.]); agua = np.array([87, 144, 156.])
lab, n = ndimage.label(a)
out = np.zeros_like(im)
for k in range(1, n + 1):
    ys, xs = np.where(lab == k); y0, y1, xa, xb = ys.min(), ys.max(), xs.min(), xs.max()
    larg = xb - xa + 1
    if larg < 4: continue
    # largura da coluna = linha mais estreita (o capitel é a linha mais larga, no topo)
    larguras = [(lab[y] == k).sum() for y in range(y0, y1 + 1)]
    tronco = min(larguras); topo_cap = y0; fim_cap = y0 + next(i for i, l in enumerate(larguras) if l == tronco)
    for y in range(y0, y1 + 1):
        linha = np.where(lab[y] == k)[0]
        if not len(linha): continue
        l0, l1 = linha.min(), linha.max()
        for x in range(l0, l1 + 1):
            t = (x - l0) / max(1, l1 - l0)
            cor = claro if t < 0.3 else medio if t < 0.65 else escuro
            if y < fim_cap: cor = claro if y == topo_cap else medio if t < 0.7 else escuro
            if y == fim_cap: cor = sombra                      # sombra do capitel no tronco
            out[y, x, :3] = cor; out[y, x, 3] = 255
        out[y, l0, :3] = escuro * 0.9; out[y, l1, :3] = sombra   # contorno suave (sem preto)
    for y in (y1 - 2, y1 - 1, y1):                                 # linha d'água
        linha = np.where(lab[y] == k)[0]
        if len(linha): out[y, linha.min() - 1:linha.max() + 2, :3] = agua; out[y, linha.min() - 1:linha.max() + 2, 3] = 255
    linha = np.where(lab[y1 - 3] == k)[0]
    out[y1 - 3, linha.min() - 1:linha.max() + 2, :3] = espuma; out[y1 - 3, linha.min() - 1:linha.max() + 2, 3] = 255
    if tronco > 10:                                                # uma rachadura
        xr = (xs.min() + xs.max()) // 2 + 2
        for i, y in enumerate(range(fim_cap + 6, min(y1 - 6, fim_cap + 16))):
            out[y, xr + (i // 3) % 2, :3] = sombra
salvar('pilares_longe', out)
# (fim da ponte: a dessaturação ficou no próprio tools/cenarios/fim_ponte.py)
