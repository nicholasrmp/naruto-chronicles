"""Junta as asas de chakra da Borboleta do Chōji aos quadros brutos (pedido do usuário, 2026-12-13: "asa junto ao sprite").

Lê assets/characters/choji/_referencia/quadros/<origem>_<i>.png (160x128, pés em y=124, olhando para a direita) e grava
<destino>_<i>.png com a asa (assets/fx/choji_asas_borboleta.png, 6 quadros 72x104, raiz em (66,66)) ATRÁS do corpo.
A raiz acompanha a cabeça: mesmo deslocamento que na guarda (raiz em x=76, y=68 com a cabeça no topo em y=42) e, se o corpo
está inclinado/deitado, a asa gira junto (eixo principal dos pixels do corpo).

Uso: python tools/personagens/asas_borboleta.py origem:destino[:escala] ...   (escala da asa, padrão 1; 0 = sem asa)
     --fase N  começa a batida da asa no quadro N da folha (padrão 0)
"""
import math, os, sys
from PIL import Image
import numpy as np

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
Q = os.path.join(RAIZ, 'assets', 'characters', 'choji', '_referencia', 'quadros')
ASA = Image.open(os.path.join(RAIZ, 'assets', 'fx', 'choji_asas_borboleta.png')).convert('RGBA')
ASAS = [ASA.crop((i * 72, 0, i * 72 + 72, 104)) for i in range(6)]
RX, RY = 66, 66            # raiz dentro do quadro da asa
G_RAIZ = (76, 68)          # raiz na guarda (lutador - 4, 56 px acima dos pés)


def cabeca(a):
    """Topo e centro da cabeça (16 linhas de cima), e o ângulo de inclinação do corpo em graus (0 = em pé)."""
    ys, xs = np.nonzero(a > 0)
    t = ys.min()
    m = ys < t + 16
    hx = xs[m].mean()
    # eixo principal (PCA) para ver se está deitado/caindo
    c = np.cov(np.vstack([xs - xs.mean(), ys - ys.mean()]))
    w, v = np.linalg.eigh(c)
    vx, vy = v[:, 1]
    ang = math.degrees(math.atan2(vx, -vy if vy < 0 else vy))  # desvio da vertical
    larg, alt = xs.max() - xs.min(), ys.max() - ys.min()
    if larg < alt * 0.9:
        ang = 0 if abs(ang) < 25 else ang
    return t, hx, ang, (xs.min(), ys.min(), xs.max(), ys.max())


def guarda():
    a = np.array(Image.open(os.path.join(Q, 'bc_guarda_0.png')).convert('RGBA'))[:, :, 3]
    t, hx, _, _ = cabeca(a)
    return G_RAIZ[0] - hx, G_RAIZ[1] - t


DX, DY = guarda()


def juntar(img, k, escala=1.0):
    a = np.array(img)[:, :, 3]
    if escala <= 0 or not a.any():
        return img
    t, hx, ang, bb = cabeca(a)
    asa = ASAS[k % 6]
    rx, ry = RX, RY
    if escala != 1:
        asa = asa.resize((max(1, round(72 * escala)), max(1, round(104 * escala))), Image.NEAREST)
        rx, ry = RX * escala, RY * escala
    larg, alt = bb[2] - bb[0], bb[3] - bb[1]
    deitado = larg > alt * 1.25
    if deitado:
        # deitado de costas (cabeça à esquerda): a asa gira junto do corpo (pontas para trás da cabeça) e fica achatada no chão
        asa = asa.rotate(90, expand=True, resample=Image.NEAREST)
        asa = asa.resize((max(1, round(asa.width * 0.65)), max(1, round(asa.height * 0.45))), Image.NEAREST)
        x0 = max(1, round(bb[0] + 22 - asa.width))
        y0 = round(bb[3] + 2 - asa.height)
    else:
        ox, oy = DX, DY
        if abs(ang) >= 25:
            r = math.radians(ang)
            ox, oy = ox * math.cos(r) - oy * math.sin(r), ox * math.sin(r) + oy * math.cos(r)
            # gira a asa em volta da raiz
            big = Image.new('RGBA', (300, 300))
            big.alpha_composite(asa, (round(150 - rx), round(150 - ry)))
            asa = big.rotate(-ang, center=(150, 150), resample=Image.NEAREST)
            rx = ry = 150
        x0, y0 = round(hx + ox - rx), round(t + oy - ry)
    tela = Image.new('RGBA', (img.width + 400, img.height + 400))
    tela.alpha_composite(asa, (x0 + 200, y0 + 200))
    fundo = tela.crop((200, 200, 200 + img.width, 200 + img.height))
    fundo.alpha_composite(img)
    return fundo


def main(args):
    fase = 0
    if '--fase' in args:
        i = args.index('--fase'); fase = int(args[i + 1]); del args[i:i + 2]
    for a in args:
        p = a.split(':'); orig, dest = p[0], p[1]; esc = float(p[2]) if len(p) > 2 else 1.0
        n = 0
        while os.path.exists(os.path.join(Q, f'{orig}_{n}.png')):
            img = Image.open(os.path.join(Q, f'{orig}_{n}.png')).convert('RGBA')
            juntar(img, n + fase, esc).save(os.path.join(Q, f'{dest}_{n}.png'))
            n += 1
        print(orig, '->', dest, n, 'quadros')


if __name__ == '__main__':
    main(sys.argv[1:])
