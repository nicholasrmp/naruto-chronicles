"""FRENTE 5 — prévia da fase 10 sem o jogo: compõe céu + longe (parallax) + perto + chão para algumas posições de câmera.
Saída: efeitos cenarios/floresta_gaara/previa_<v>_cam<x>.png (2x) e previa_<v>_panorama.png (câmeras lado a lado, 1x).
Uso: python tools/cenarios/previa_floresta_gaara.py v1 [cam ...]"""
import json
import os
import sys

import numpy as np
from PIL import Image, ImageDraw

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A = os.path.join(RAIZ, 'assets', 'stages', 'floresta_gaara')
SAIDA = os.path.join(RAIZ, 'efeitos cenarios', 'floresta_gaara')
fase = json.load(open(os.path.join(RAIZ, 'data', 'stages', 'floresta_gaara.json'), encoding='utf-8'))


def hexa(c):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))


def colosso(im, cam):
    """o Shukaku do evento "colosso" (já subiu): entre a mata distante e a camada de perto, como no jogo (PROF.FUNDO + 1.5)."""
    for ev in fase.get('eventos', []):
        if ev['tipo'] != 'colosso' or cam + 640 < ev['x'] - 320:
            continue
        s = Image.open(os.path.join(RAIZ, ev['imagem'])).convert('RGBA')
        e = ev.get('escala', 1)
        s = s.resize((round(s.width * e), round(s.height * e)), Image.NEAREST)
        a = np.array(s).astype(float)
        a[..., :3] *= np.array([0xcf, 0xc4, 0xac]) / 255
        a[..., 3] *= ev.get('alfa', 0.9)
        s = Image.fromarray(a.astype(np.uint8), 'RGBA')
        x = round(ev['telaX'] - cam * ev.get('rolagem', 0.35) - s.width / 2)
        im.alpha_composite(s, (x, ev['y'] - s.height)) if -s.width < x < 640 else None


def tela(cam, hud=True):
    c0, c1 = hexa(fase['ceu'][0]), hexa(fase['ceu'][1])
    im = Image.new('RGBA', (640, 360))
    d = ImageDraw.Draw(im)
    for y in range(360):
        t = y / 359
        d.line((0, y, 640, y), fill=tuple(round(c0[i] * (1 - t) + c1[i] * t) for i in range(3)))
    for i, cam_l in enumerate(fase['camadas']):
        img = Image.open(os.path.join(RAIZ, cam_l['imagem'])).convert('RGBA')
        x = round(cam_l.get('x', 0) - cam * cam_l.get('rolagem', 1))
        im.alpha_composite(img, (x, cam_l.get('y', 0))) if x > -img.width and x < 640 else None
        if i == 0:
            colosso(im, cam)
    if hud:
        d = ImageDraw.Draw(im, 'RGBA')
        for r in ((0, 0, 230, 75), (272, 3, 328, 58), (372, 3, 635, 35)):
            d.rectangle(r, outline=(255, 255, 255, 140))
    return im


def main():
    v = sys.argv[1] if len(sys.argv) > 1 else 'v1'
    cams = [int(c) for c in sys.argv[2:]] or [0, 380, 640, 1000, 1360, 1760]
    os.makedirs(SAIDA, exist_ok=True)
    pano = Image.new('RGB', (640 * 3, 360 * ((len(cams) + 2) // 3)))
    for i, c in enumerate(cams):
        t = tela(c)
        t.convert('RGB').resize((1280, 720), Image.NEAREST).save(os.path.join(SAIDA, f'previa_{v}_cam{c}.png'))
        pano.paste(t.convert('RGB'), ((i % 3) * 640, (i // 3) * 360))
    pano.save(os.path.join(SAIDA, f'previa_{v}_panorama.png'))
    print('ok', cams)


if __name__ == '__main__':
    main()
