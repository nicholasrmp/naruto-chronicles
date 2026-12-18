# FRENTE CENÁRIOS — o chão SOBE e cobre a base do paredão (pedido do usuário, 2026-12-05: a linha de cima, onde o paredão acaba reto em y=198, era o problema;
# "não seria melhor a imagem do chão cobrir tudo?"). Gera uma faixa de 40 linhas (y=174..213) com o MESMO deslocamento e a mesma largura do chão largo:
#   - acima de y=198: montes de terra de alturas diferentes (3 a ~24 px) com a textura do próprio chão, contorno escuro de 1 px, realce claro e tufos de capim nas
#     pontas (cores da base do paredão); a borda reta do paredão nunca aparece porque o monte tem no mínimo 3 px de altura em todo x;
#   - de y=198 para baixo: cópia exata do chão (emenda invisível).
# Uso: python tools/cenarios/borda_chao.py <fase> <chao_largo.png> <mata.png> <sufixo> [semente]   → kit/borda<sufixo>.png
# No JSON: camada logo DEPOIS do chão: { "imagem": ".../borda<suf>.png", "rolagem": 1, "x": 0, "y": 174, "repetir": false, "loop": <largura>, "xFim": <largura da parte>, "semSombra": true }
# e SEM a camada "franja" (a borda já tem os tufos).
import os, sys
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
fase, chao, mata, suf = sys.argv[1:5]
rng = np.random.default_rng(int(sys.argv[5]) if len(sys.argv) > 5 else 4)
K = os.path.join(RAIZ, 'assets/stages', fase, 'kit')
c = np.array(Image.open(os.path.join(K, chao)).convert('RGB')).astype(float)
m = np.array(Image.open(os.path.join(K, mata)).convert('RGB')).astype(float)
W = c.shape[1]; H = 40; TOPO = 24                       # linha 24 da faixa = y 198
# paleta de capim: base do paredão
b = m[-14:].reshape(-1, 3); lum = b @ np.array([.3, .59, .11]); o = np.argsort(lum)
esc, med, cla = b[o[:len(o) // 5]].mean(0), b[o[len(o) * 2 // 5:len(o) * 3 // 5]].mean(0), b[o[-len(o) // 6:]].mean(0)
# perfil dos montes (altura acima de y=198) — periódico
t = np.full(W, 3.0)
# base irregular (3 a 8 px, trechos de 5 a 22 px): nenhum trecho longo na mesma altura (evita uma risca reta no contorno)
x = 0
while x < W:
    seg = int(rng.integers(5, 22)); t[x:x + seg] = 3 + int(rng.integers(0, 6)); x += seg
x = int(rng.integers(0, 20))
while x < W + 60:
    # montes assimétricos (lados de largura diferente, expoentes diferentes) e baixos: nada de arcos iguais
    me, md = int(rng.integers(8, 46)), int(rng.integers(8, 46)); alt = float(rng.choice([3, 5, 7, 9, 12, 15, 19, 23], p=[.12, .16, .18, .18, .15, .11, .06, .04]))
    ex = rng.uniform(0.5, 1.6)
    for dx in range(-me, md + 1):
        q = abs(dx) / (me if dx < 0 else md)
        v = 3 + alt * max(0, 1 - q ** rng.uniform(1.4, 2.6)) ** ex
        i = (x + dx) % W
        t[i] = max(t[i], v)
    x += int(rng.integers(max(6, (me + md) // 3), me + md + 10))
# serrilhado fino (±1 a ±2 px a cada 2-4 px) para a borda não ser lisa
x = 0
while x < W:
    seg = int(rng.integers(2, 5)); j = int(rng.integers(-2, 2))
    for k in range(seg): t[(x + k) % W] = max(3, t[(x + k) % W] + j)
    x += seg
t = np.round(t).astype(int)
out = np.zeros((H, W, 4), np.uint8)
out[TOPO:, :, :3] = c[:H - TOPO].clip(0, 255).astype(np.uint8); out[TOPO:, :, 3] = 255        # cópia exata do chão
for x in range(W):
    topo = TOPO - t[x]
    for y in range(topo, TOPO):
        j = min(c.shape[0] - 1, 2 + (TOPO - y) + 0)                                    # linhas do chão, espelhadas para cima
        cor = c[j, (x + 53 * (TOPO - y)) % W] * 1.10
        prof = y - topo
        if prof == 0: cor = med * 0.5 if (x * 7 + y * 3) % 5 < 3 else cor * 0.7             # contorno escuro esverdeado, só em parte dos pixels (sem risca contínua)
        elif prof <= 2: cor = cor * 0.55 + med * 0.55                                  # beirada com musgo/capim
        elif prof == 3: cor = np.minimum(255, cor * 1.22)                              # realce
        out[y, x, :3] = cor.clip(0, 255); out[y, x, 3] = 255
# tufos de capim em cima de alguns montes
def lam(x0, y0, alt, dx):
    for k in range(alt):
        q = k / max(1, alt - 1); xx = (x0 + int(round(dx * q * q))) % W; yy = y0 - k
        if 0 <= yy < H: out[yy, xx, :3] = (esc if k < 2 else med if q < .7 else cla).clip(0, 255); out[yy, xx, 3] = 255
x = 0
while x < W:
    if rng.random() < 0.85:
        for bl in range(int(rng.integers(3, 8))):
            xb = x + bl; lam(xb, TOPO - t[xb % W] + 2, int(rng.integers(5, 15)), int(rng.integers(-4, 5)))
    x += int(rng.integers(4, 14))
Image.fromarray(out, 'RGBA').save(os.path.join(K, f'borda{suf}.png'))
print(fase, f'borda{suf}.png', W, 'x', H, 'altura média dos montes', round(float(t.mean()), 1))
