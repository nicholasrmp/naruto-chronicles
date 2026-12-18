# FRENTE CENÁRIOS — franja de transição paredão/chão (pedido dos juízes, rodada 1: "a base do paredão em y=198 é uma linha reta dura").
# Gera assets/stages/<fase>/kit/franja.png: uma faixa do MESMO período do módulo do paredão (kit/mata.png), com tufos de capim/junco
# pintados com as cores da base do próprio paredão. Os tufos sobem até 12 px acima da linha e descem até 7 px sobre a calçada, com uma
# sombra suave embaixo — a linha reta some. Repete sem emenda (as lâminas não cruzam as bordas).
# Uso: python tools/cenarios/gerar_franja.py <fase> [semente] [sufixo]
# No JSON: { "imagem": ".../kit/franja.png", "rolagem": 1, "x": 0, "y": 184, "repetir": false, "loop": <largura do mata>, "xFim": <largura da parte>, "semSombra": true }
#          logo DEPOIS da camada do chão (fica por cima da calçada e do pé do paredão).
import os, sys
import numpy as np
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FASE = sys.argv[1]
rng = np.random.default_rng(int(sys.argv[2]) if len(sys.argv) > 2 else 7)
SUF = sys.argv[3] if len(sys.argv) > 3 else ''   # paredão de uma parte com fundo próprio (kit_parte.py): mata<SUF>.png → franja<SUF>.png
K = os.path.join(RAIZ, 'assets/stages', FASE, 'kit')
m = np.array(Image.open(os.path.join(K, f'mata{SUF}.png')).convert('RGB')).astype(float)
W = m.shape[1]
TOPO, LINHA, H = 184, 198, 24          # a faixa cobre y 184..207 da tela; a linha do paredão fica na linha 14 da faixa
L = LINHA - TOPO

# paleta da base do paredão (vegetação): as 14 linhas de baixo, ordenadas por luminância
base = m[-14:].reshape(-1, 3)
lum = base @ np.array([0.3, 0.59, 0.11])
ordem = np.argsort(lum)
esc = base[ordem[: len(ordem) // 5]].mean(0)            # sombra
med = base[ordem[len(ordem) * 2 // 5: len(ordem) * 3 // 5]].mean(0)
cla = base[ordem[-len(ordem) // 6:]].mean(0)             # pontas iluminadas
contorno = esc * 0.55

img = np.zeros((H, W, 4))
IRREG = os.environ.get('IRREG') == '1'     # franja irregular: vãos sem capim, alturas variadas, sombra só sob as touceiras (pedido do usuário: sem linha reta)
# sombra suave na calçada, logo abaixo da linha
if not IRREG:
    for k in range(8):
        img[L + k, :, :3] = 0x10 / 255 * 255
        img[L + k, :, 3] = 255 * 0.30 * (1 - k / 8)


def pinta(y, x, cor, a=255):
    if 0 <= y < H and 0 <= x < W:
        img[y, x, :3] = cor; img[y, x, 3] = a


def lamina(x0, y0, alt, dx):
    # lâmina de capim que sai de (x0, y0) e sobe "alt" px, entortando "dx" px até a ponta
    for t in range(alt):
        k = t / max(1, alt - 1)
        xx = int(round(x0 + dx * k * k))
        cor = esc if t < 2 else med if k < 0.75 else cla
        pinta(y0 - t, xx, cor)


x = 2
while x < W - 4:
    if IRREG and rng.random() < 0.16:                           # vão: 14 a 60 px sem capim (a textura do paredão aparece, a linha deixa de ser contínua)
        x += int(rng.integers(14, 60)); continue
    # touceira em leque: 2 a 5 lâminas saindo do mesmo pé, um pouco abaixo da linha (cobre a emenda)
    pe = L + int(rng.integers(1, 4))
    n = int(rng.integers(2, 6))
    for b in range(n):
        alt = int(rng.integers(5, 14)) + (pe - L)
        if IRREG and rng.random() < 0.12: alt += int(rng.integers(6, 12))    # lâmina alta ocasional
        dx = int(rng.integers(-3, 4)) + (b - n // 2)
        x0 = min(W - 3, max(1, x + b - n // 2))
        lamina(x0, pe, alt, dx if 1 <= x0 + dx <= W - 2 else 0)
    for b in range(-1, n - 1):                                   # pé: tufo baixo e largo, escuro embaixo
        pinta(pe, x + b, esc); pinta(pe - 1, x + b, med)
    if IRREG:                                                    # sombra curta só sob esta touceira
        for k in range(5):
            for b in range(-2, n + 2):
                xx = x + b
                if 0 <= xx < W and img[L + k, xx, 3] == 0:
                    img[L + k, xx, :3] = 16; img[L + k, xx, 3] = 255 * 0.26 * (1 - k / 5)
    x += int(rng.integers(3, 9))

Image.fromarray(img.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(K, f'franja{SUF}.png'))
print(FASE, 'franja', W, 'x', H)
