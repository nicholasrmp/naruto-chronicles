# FRENTE CENÁRIOS — decalques do chão (pedido dos juízes, rodada 1: "chão uniforme e vazio, o mesmo desenho a cada 640 px").
# Gera em assets/stages/<fase>/kit/: decal_mancha_esc.png, decal_mancha_cla.png, decal_pedrinhas.png, decal_tufo.png, decal_graveto.png,
# pintados com as cores do próprio chão da fase (kit/chao.png, faixa andável). O jogo espalha esses decalques pela faixa andável
# (campo "decalques" da parte, src/stages/Decalques.js).
# Uso: python tools/cenarios/gerar_decalques.py <fase> [semente]
import os, sys
import numpy as np
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FASE = sys.argv[1]
rng = np.random.default_rng(int(sys.argv[2]) if len(sys.argv) > 2 else 11)
K = os.path.join(RAIZ, 'assets/stages', FASE, 'kit')
SUF = os.environ.get('SUF', '')                          # chão de uma parte com fundo próprio: CHAO=chao_p3.png SUF=_p3
c = np.array(Image.open(os.path.join(K, os.environ.get('CHAO', 'chao.png'))).convert('RGB')).astype(float)
andavel = c[40:140].reshape(-1, 3)                       # linhas do chão andável (y 238..338 da tela)
lum = andavel @ np.array([0.3, 0.59, 0.11])
o = np.argsort(lum)
escuro = andavel[o[: len(o) // 6]].mean(0)
medio = andavel[o[len(o) // 3: len(o) * 2 // 3]].mean(0)
claro = andavel[o[-len(o) // 6:]].mean(0)
verde = andavel[np.argmax(andavel[:, 1] - andavel[:, [0, 2]].mean(1))]   # o tom mais verde do chão (para tufos)
cinza = np.array([128, 128, 124]) * 0.6 + medio * 0.4


def salvar(nome, a):
    Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(K, f'decal_{nome}{SUF}.png'))


def mancha(cor, w, h, densidade):
    a = np.zeros((h, w, 4))
    yy, xx = np.mgrid[0:h, 0:w]
    d = ((xx - w / 2) / (w / 2)) ** 2 + ((yy - h / 2) / (h / 2)) ** 2
    ruido = rng.random((h, w))
    dentro = d + ruido * 0.55 < densidade
    xadrez = ((xx + yy) % 2 == 0) & (d > densidade * 0.62)  # borda pontilhada (pixel art, sem alfa suave)
    m = dentro & ~xadrez
    a[m, :3] = cor; a[m, 3] = 255 * 0.55
    return a


salvar('mancha_esc', mancha(escuro * 0.92, 46, 11, 1.0))
salvar('mancha_cla', mancha(claro * 1.04, 38, 9, 0.95))

# pedrinhas: 4 a 6 pedras pequenas com contorno e brilho
a = np.zeros((10, 22, 4))
for _ in range(int(rng.integers(4, 7))):
    x0, y0 = int(rng.integers(1, 18)), int(rng.integers(3, 8))
    r = int(rng.integers(1, 3))
    for dy in range(-r, r + 1):
        for dx in range(-r - 1, r + 2):
            if dx * dx / (r + 1.2) ** 2 + dy * dy / (r + 0.4) ** 2 <= 1 and 0 <= y0 + dy < 10 and 0 <= x0 + dx < 22:
                a[y0 + dy, x0 + dx, :3] = cinza * (1.15 if dy < 0 and dx < 0 else 0.95); a[y0 + dy, x0 + dx, 3] = 255
    if 0 <= y0 + r + 1 < 10:
        a[y0 + r + 1, max(0, x0 - r):x0 + r + 1, :3] = escuro * 0.6; a[y0 + r + 1, max(0, x0 - r):x0 + r + 1, 3] = 200
salvar('pedrinhas', a)

# tufo de capim baixo
a = np.zeros((9, 14, 4))
for b in range(6):
    x0 = 3 + b * 1.6
    alt = int(rng.integers(4, 9))
    dx = rng.choice([-2, -1, 0, 1, 2])
    for t in range(alt):
        k = t / max(1, alt - 1)
        xx = int(round(x0 + dx * k * k)); yy = 8 - t
        if 0 <= xx < 14:
            a[yy, xx, :3] = verde * (0.62 if t < 2 else 0.95 if k < 0.7 else 1.22); a[yy, xx, 3] = 255
salvar('tufo', a)

# graveto com duas folhinhas
a = np.zeros((7, 20, 4))
cor_g = np.array([92, 70, 48]) * 0.7 + escuro * 0.3
for x in range(2, 18):
    y = 3 + (1 if x > 11 else 0)
    a[y, x, :3] = cor_g; a[y, x, 3] = 255
    a[y + 1, x, :3] = cor_g * 0.6; a[y + 1, x, 3] = 200
for (x, y) in ((6, 2), (7, 1), (14, 5), (15, 6)):
    a[y, x, :3] = verde * 0.9; a[y, x, 3] = 255
salvar('graveto', a)
print(FASE, 'decalques ok')
