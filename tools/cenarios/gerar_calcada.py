# FRENTE CENÁRIOS — calçada de terra batida entre um muro/paredão e o gramado (rodada 2 dos juízes, Floresta P1: "o muro parece
# flutuar sobre o gramado, falta a calçada 198–232"). Gera assets/stages/<fase>/kit/calcada.png (320 × 40, repete sem emenda):
# terra nas cores da própria fase (os tons marrons do chão), sombra do muro no alto, pedrinhas, e a borda de baixo irregular com
# tufos que entram no gramado. Uso: python tools/cenarios/gerar_calcada.py <fase> [semente]
# No JSON: { "imagem": ".../kit/calcada.png", "rolagem": 1, "x": 0, "y": 198, "repetir": false, "loop": 320, "xFim": <largura>, "semSombra": true }
import os, sys
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FASE = sys.argv[1]
rng = np.random.default_rng(int(sys.argv[2]) if len(sys.argv) > 2 else 5)
K = os.path.join(RAIZ, 'assets/stages', FASE, 'kit')
c = np.array(Image.open(os.path.join(K, 'chao.png')).convert('RGB')).astype(float)
px = c[40:140].reshape(-1, 3)
marrom = px[(px[:, 0] > px[:, 1] + 4) & (px[:, 0] > px[:, 2])]
terra = marrom.mean(0) if len(marrom) > 50 else px.mean(0) * np.array([1.15, 0.95, 0.8])
grama = px[px[:, 1] >= px[:, 0]].mean(0)
W, H, BASE = 320, 40, 34                     # a terra ocupa y 198..232 (34 linhas); 6 linhas a mais para a borda irregular
img = np.zeros((H, W, 4))
ruido = rng.random((H, W))
for y in range(BASE):
    k = y / BASE
    cor = terra * (0.62 + 0.38 * k)                             # sombra do muro no alto, clareando
    linha = cor[None, :] * (0.93 + 0.12 * ruido[y][:, None])
    img[y, :, :3] = linha; img[y, :, 3] = 255
# sulcos/pegadas: pequenos traços mais escuros
for _ in range(60):
    x, y = int(rng.integers(0, W - 6)), int(rng.integers(8, BASE - 3))
    img[y, x:x + int(rng.integers(2, 6)), :3] *= 0.8
# pedrinhas
for _ in range(26):
    x, y = int(rng.integers(1, W - 2)), int(rng.integers(6, BASE - 2))
    img[y, x, :3] = terra * 1.35; img[y + 1, x, :3] = terra * 0.6
# borda de baixo irregular: a terra entra no gramado em dentes e tufos de grama sobem sobre a terra
for x in range(W):
    fundo = BASE + int(2.5 + 2.5 * np.sin(x / 9.0 + rng.random() * 0.6) + rng.integers(-1, 2))
    for y in range(BASE, min(H, fundo)):
        img[y, x, :3] = terra * 0.78; img[y, x, 3] = 255
x = 1
while x < W - 2:
    alt = int(rng.integers(2, 7))
    for t in range(alt):
        y = BASE + 1 - t
        img[y, x, :3] = grama * (0.7 if t == 0 else 1.0 if t < alt - 1 else 1.2); img[y, x, 3] = 255
    x += int(rng.integers(2, 7))
# emenda sem costura: as 6 colunas das pontas se misturam
F = 6
t = np.linspace(0, 1, F)[None, :, None]
img[:, :F] = img[:, -F:] * (1 - t) + img[:, :F] * t
Image.fromarray(img.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(K, 'calcada.png'))
print(FASE, 'calcada', W, 'x', H)
