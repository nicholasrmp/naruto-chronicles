# FRENTE CENÁRIOS — ajustes do kit da Estrada para as Ondas depois do kit_mata_base.py:
# a calçada (198–232) do kit genérico repete 20 linhas da grama e, na terra da estrada, vira listras. Aqui ela é refeita
# com as linhas do alto da própria estrada, escurecidas junto à cerca (sem listras).
import os
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
K = os.path.join(RAIZ, 'assets/stages/estrada_ondas/kit')
c = np.array(Image.open(os.path.join(K, 'chao.png')).convert('RGB')).astype(float)
CAL = 34
# as primeiras linhas do chão andável vêm da beira de grama da âncora (linha verde em y 232): troca pela terra logo abaixo
c[CAL:CAL + 4] = c[CAL + 4:CAL + 8]
for y in range(CAL):
    k = y / (CAL - 1)
    c[y] = c[CAL + 4 + y] * (0.62 + 0.30 * k)
c[0] = c[CAL + 4] * 0.40
c[1] = c[CAL + 5] * 0.50
Image.fromarray(c.clip(0, 255).astype(np.uint8)).save(os.path.join(K, 'chao.png'))
print('calçada refeita', c.shape)

# corrente: o miolo dos elos guarda pixels roxos (magenta misturado ao contorno) → vazados
f = os.path.join(K, 'corrente.png')
if os.path.exists(f):
    a = np.array(Image.open(f).convert('RGBA')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    roxo = (a[..., 3] > 0) & (r > g + 12) & (b > g + 12)
    a[roxo, 3] = 0
    Image.fromarray(a.astype(np.uint8), 'RGBA').save(f); print('corrente: roxo vazado', int(roxo.sum()))

# tiras de figurante (Tazuna, viajante): roxo escuro da franja vira contorno marrom; roxo claro some
for nome in ('tazuna', 'viajante', 'poca', 'carroca', 'barraca_cha', 'tronco_kawarimi', 'capim', 'portao'):
    f = os.path.join(K, nome + '.png')
    if not os.path.exists(f): continue
    a = np.array(Image.open(f).convert('RGBA')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    roxo = (a[..., 3] > 0) & (r > g + 14) & (b > g + 14) & (np.abs(r - b) < 90)
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    esc = roxo & (lum < 110); cla = roxo & ~esc
    a[esc, :3] = (42, 29, 26); a[cla, 3] = 0
    Image.fromarray(a.astype(np.uint8), 'RGBA').save(f); print(nome, 'roxo', int(esc.sum()), int(cla.sum()))

# chãos das partes com fundo próprio (kit_parte.py: chao_p2.png, chao_p3.png): mesma calçada sem listras e sem a linha verde
for nome in ('chao_p2.png', 'chao_p3.png'):
    f = os.path.join(K, nome)
    if not os.path.exists(f): continue
    c = np.array(Image.open(f).convert('RGB')).astype(float)
    c[CAL:CAL + 4] = c[CAL + 4:CAL + 8]
    for y in range(CAL):
        k = y / (CAL - 1); c[y] = c[CAL + 4 + y] * (0.62 + 0.30 * k)
    c[0] = c[CAL + 4] * 0.40; c[1] = c[CAL + 5] * 0.50
    Image.fromarray(c.clip(0, 255).astype(np.uint8)).save(f); print(nome, 'calçada refeita')
