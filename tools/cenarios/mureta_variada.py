# FRENTE CENÁRIOS — mureta da Ponte sem "carimbo" (rodada 4 dos juízes, os dois: "a mesma mancha em T se repete a cada laje").
# Monta kit/mureta_longa.png: N cópias do módulo kit/mureta.png (177 px) em ordem irregular, cada uma numa variante:
#   original | limpa (sem as manchas escorridas) | espelhada | espelhada e limpa | com musgo no capeamento | com rachadura nova
# Espelhar um módulo emenda sem costura (a coluna da borda encosta na mesma coluna). No JSON: "loop": <largura da faixa>.
# Uso: python tools/cenarios/mureta_variada.py [semente]
import os, sys
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
K = os.path.join(RAIZ, 'assets/stages/ponte_naruto/kit')
rng = np.random.default_rng(int(sys.argv[1]) if len(sys.argv) > 1 else 9)
m = np.array(Image.open(os.path.join(K, 'mureta.png')).convert('RGBA')).astype(float)
H, W = m.shape[:2]
lum = m[..., :3] @ np.array([0.3, 0.59, 0.11])
CAP = 6                                                       # linhas do capeamento claro


def moda(px):
    v, c = np.unique(px.reshape(-1, 4).astype(int), axis=0, return_counts=True)
    return v[np.argmax(c)].astype(float)


cor_cap = moda(m[1:CAP - 1, :, :][m[1:CAP - 1, :, 3] > 0][None])
corpo = m[CAP + 2:H - 4][m[CAP + 2:H - 4, :, 3] > 0]
cor_muro = moda(corpo[None])
lum_muro = cor_muro[:3] @ np.array([0.3, 0.59, 0.11])
lum_cap = cor_cap[:3] @ np.array([0.3, 0.59, 0.11])


def limpa(a):
    a = a.copy()
    for y in range(H - 3):
        for x in range(W):
            if a[y, x, 3] == 0: continue
            l = a[y, x, :3] @ np.array([0.3, 0.59, 0.11])
            if y < CAP:
                if abs(l - lum_cap) > 10 and l > lum_muro - 12: a[y, x] = cor_cap      # mancha no capeamento
            elif l > lum_muro * 0.72 and abs(l - lum_muro) > 5:                           # mancha escorrida (não mexe nas rachaduras escuras)
                a[y, x] = cor_muro
    return a


def musgo(a):
    a = a.copy()
    verdes = [np.array([86, 112, 70, 255.]), np.array([108, 132, 82, 255.]), np.array([70, 92, 60, 255.])]
    for _ in range(int(rng.integers(3, 6))):
        x0 = int(rng.integers(4, W - 14)); w = int(rng.integers(5, 13))
        for x in range(x0, x0 + w):
            for y in range(CAP - 2, CAP + int(rng.integers(1, 4))):
                if a[y, x, 3] > 0 and rng.random() < 0.8: a[y, x] = verdes[int(rng.integers(0, 3))]
    return a


def racha(a):
    a = a.copy()
    escuro = np.array([*(cor_muro[:3] * 0.45), 255.])
    x = int(rng.integers(20, W - 20)); y = CAP + 1
    while y < H - 4:
        a[y, x] = escuro
        y += 1; x += int(rng.integers(-1, 2))
        x = min(W - 2, max(1, x))
    return a


lim = limpa(m)
variantes = [m, lim, m[:, ::-1], lim[:, ::-1], musgo(lim), musgo(lim[:, ::-1]), racha(lim), racha(lim[:, ::-1])]
seq = [0, 3, 4, 1, 6, 2, 5, 7, 1, 3, 4]                       # 11 lajes: só a 1ª tem a mancha em T do original perto da outra
faixa = np.concatenate([variantes[i] for i in seq], axis=1)
Image.fromarray(faixa.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(K, 'mureta_longa.png'))
print('mureta_longa', faixa.shape[1], 'x', H, '(loop)')
