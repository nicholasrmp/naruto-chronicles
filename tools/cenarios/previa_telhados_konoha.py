"""FRENTE 5 — prévia da fase 9 sem o jogo: compõe céu + longe (parallax) + perto + chão para algumas posições de câmera.
Saída: efeitos cenarios/telhados_konoha/previa_<v>_cam<x>.png (2x) e previa_<v>_panorama.png (câmeras lado a lado, 1x).
Uso: python tools/cenarios/previa_telhados_konoha.py v1 [cam ...]"""
import json
import os
import sys

from PIL import Image, ImageDraw

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
A = os.path.join(RAIZ, 'assets', 'stages', 'telhados_konoha')
SAIDA = os.path.join(RAIZ, 'efeitos cenarios', 'telhados_konoha')
fase = json.load(open(os.path.join(RAIZ, 'data', 'stages', 'telhados_konoha.json'), encoding='utf-8'))


def hexa(c):
    return tuple(int(c[i:i + 2], 16) for i in (1, 3, 5))


def tela(cam, hud=True):
    c0, c1 = hexa(fase['ceu'][0]), hexa(fase['ceu'][1])
    im = Image.new('RGBA', (640, 360))
    d = ImageDraw.Draw(im)
    for y in range(360):
        t = y / 359
        d.line((0, y, 640, y), fill=tuple(round(c0[i] * (1 - t) + c1[i] * t) for i in range(3)))
    for cam_l in fase['camadas']:
        img = Image.open(os.path.join(RAIZ, cam_l['imagem'])).convert('RGBA')
        x = round(cam_l.get('x', 0) - cam * cam_l.get('rolagem', 1))
        im.alpha_composite(img, (x, cam_l.get('y', 0))) if x > -img.width and x < 640 else None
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
