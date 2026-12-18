# FRENTE CENÁRIOS — greybox (rascunho em blocos, sem arte) da missão Campo de Treinamento em 3 partes.
# Uso: python tools/cenarios/greybox_campo.py  → assets/stages/campo_treinamento/PLANTA_greybox.png (+ PLANTA_parte1..3.png em 1:1)
# Regras: assets/stages/REGRAS.md (parede de fundo com base em y=198, calçada 198–232, itens soltos com base 231, chão andável 232–347).
import os, json
from PIL import Image, ImageDraw

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SAIDA = os.path.join(RAIZ, 'assets/stages/campo_treinamento')
H, BASE, ITEM, YMIN, YMAX = 360, 198, 231, 232, 347
VERDE, VERDE2, VERDE3 = (63, 122, 58), (46, 96, 50), (31, 74, 44)
MADEIRA, MADEIRA2, PEDRA, PEDRA2 = (168, 121, 74), (120, 88, 58), (120, 120, 130), (90, 90, 102)
GRAMA, TERRA, AGUA = (127, 184, 90), (176, 150, 104), (96, 150, 190)

PARTES = [
    dict(nome='1 · Trilha de Konoha', largura=2000, chao='terra', longe='konoha', ondas=[380, 950, 1500],
         modulos=[('cerca', 0, 2000), ('placa', 150), ('lanterna_pedra', 420), ('arvore', 600), ('alvo_arvore', 880), ('toco', 1080),
                  ('arvore', 1250), ('boneco', 1420), ('lanterna_pedra', 1650), ('arvore', 1820)]),
    dict(nome='2 · Campo de Treinamento 3', largura=2400, chao='grama', longe='floresta', ondas=[400, 950, 1500, 2050],
         modulos=[('mata', 0, 2400), ('toco', 220), ('tronco', 520), ('alvo_arvore', 780), ('postes3', 1100),
                  ('pedra_memorial', 1560), ('toco', 1800), ('tronco', 2050), ('alvo_arvore', 2280)]),
    dict(nome='3 · Beira do Riacho', largura=2000, chao='grama', longe='riacho', ondas=[400, 1000, 1550],
         modulos=[('mata', 0, 700), ('pedras', 260), ('margem', 700, 2000), ('pontezinha', 900), ('pedras', 1250),
                  ('toco', 1450), ('pedra_grande', 1700)]),
]


def parte_img(p):
    W = p['largura']
    img = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(img)
    for y in range(H):
        k = y / BASE; d.line((0, y, W, y), fill=tuple(int(a * (1 - k) + b * k) for a, b in zip((120, 180, 235), (225, 240, 250))) + (255,))
    # plano longe
    if p['longe'] == 'konoha':
        for x in range(0, W, 90): d.rectangle((x, 140, x + 70, 170), fill=(170, 120, 90, 255)); d.polygon([(x - 6, 140), (x + 35, 126), (x + 76, 140)], fill=(150, 80, 60, 255))
        d.rectangle((W * 0.35, 70, W * 0.35 + 300, 140), fill=(160, 150, 140, 255)); d.text((W * 0.35 + 8, 74), 'MONUMENTO HOKAGE (longe, 0,25)', fill=(40, 40, 40, 255))
    elif p['longe'] == 'riacho':
        d.rectangle((0, 120, W, 170), fill=VERDE3 + (255,)); d.rectangle((0, 170, W, BASE), fill=AGUA + (255,))
        d.text((10, 174), 'RIACHO CORRENDO (efeito animado) atrás da margem', fill=(20, 40, 60, 255))
        d.rectangle((W * 0.6, 100, W * 0.6 + 40, 170), fill=(200, 225, 240, 255)); d.text((W * 0.6 + 44, 104), 'cachoeira pequena', fill=(30, 30, 30, 255))
    if p['longe'] != 'konoha':
        for x in range(0, W, 60): d.ellipse((x - 20, 96, x + 60, 176), fill=VERDE2 + (255,))
    # chão (antes dos itens: eles ficam na calçada, por cima)
    cor = TERRA if p['chao'] == 'terra' else GRAMA
    d.rectangle((0, BASE, W, YMIN), fill=tuple(int(c * 0.8) for c in cor) + (255,))
    d.rectangle((0, YMIN, W, YMAX), fill=cor + (255,)); d.rectangle((0, YMAX, W, H), fill=tuple(int(c * 0.6) for c in cor) + (255,))
    def bloco(x0, y0, x1, y1, cor, txt=None):
        d.rectangle((x0, y0, x1, y1), fill=cor + (255,), outline=(30, 30, 30, 255))
        if txt: d.text((x0 + 3, y0 + 3), txt, fill=(15, 15, 15, 255))
    for m in p['modulos']:
        t, x = m[0], m[1]
        if t == 'cerca':
            for xx in range(x, m[2], 24): d.rectangle((xx, 160, xx + 4, BASE), fill=MADEIRA2 + (255,))
            d.rectangle((x, 168, m[2], 172), fill=MADEIRA + (255,)); d.rectangle((x, 184, m[2], 188), fill=MADEIRA + (255,))
            d.text((x + 6, 150), 'CERCA DE MADEIRA + ARBUSTOS (parede)', fill=(20, 20, 20, 255))
        elif t == 'mata':
            for xx in range(x, m[2], 70): bloco(xx + 20, 60, xx + 44, BASE, (90, 64, 44))
            d.rectangle((x, 176, m[2], BASE), fill=VERDE + (255,)); d.text((x + 6, 64), 'PAREDÃO DA FLORESTA (troncos + arbustos)', fill=(240, 240, 240, 255))
        elif t == 'margem':
            d.rectangle((x, 186, m[2], BASE), fill=(150, 140, 120, 255)); d.text((x + 6, 188), 'MARGEM DE PEDRAS (parede baixa)', fill=(20, 20, 20, 255))
        elif t == 'placa': bloco(x, 150, x + 60, 186, MADEIRA, 'PLACA'); d.rectangle((x + 8, 186, x + 12, ITEM), fill=MADEIRA2 + (255,)); d.rectangle((x + 48, 186, x + 52, ITEM), fill=MADEIRA2 + (255,))
        elif t == 'lanterna_pedra': bloco(x, 170, x + 26, ITEM, PEDRA, 'TŌRŌ')
        elif t == 'arvore': bloco(x + 30, 40, x + 62, ITEM, (100, 70, 46)); d.ellipse((x - 10, 10, x + 100, 110), fill=VERDE + (255,)); d.text((x, 60), 'ÁRVORE', fill=(20, 20, 20, 255))
        elif t == 'alvo_arvore': bloco(x, 120, x + 30, ITEM, (100, 70, 46)); d.ellipse((x + 2, 140, x + 28, 166), fill=(230, 230, 230, 255), outline=(200, 40, 40, 255), width=3); d.text((x - 6, 108), 'ALVO+KUNAI', fill=(20, 20, 20, 255))
        elif t == 'toco': bloco(x, 206, x + 40, ITEM, MADEIRA2, 'TOCO')
        elif t == 'tronco': bloco(x, 212, x + 120, ITEM, MADEIRA2, 'TRONCO CAÍDO')
        elif t == 'boneco': bloco(x, 150, x + 34, ITEM, (200, 180, 120), 'BONECO')
        elif t == 'postes3':
            for k in range(3): bloco(x + k * 70, 120, x + k * 70 + 18, ITEM, MADEIRA)
            d.text((x - 10, 106), 'OS 3 POSTES (marco)', fill=(20, 20, 20, 255))
        elif t == 'pedra_memorial': bloco(x, 160, x + 50, ITEM, (40, 44, 52)); d.text((x - 10, 146), 'PEDRA MEMORIAL', fill=(20, 20, 20, 255))
        elif t == 'pedras': bloco(x, 200, x + 70, ITEM, PEDRA2, 'PEDRAS')
        elif t == 'pedra_grande': bloco(x, 150, x + 110, ITEM, PEDRA, 'PEDRA GRANDE')
        elif t == 'pontezinha': bloco(x, 176, x + 160, 196, MADEIRA, 'PONTEZINHA (sobre o riacho, ao fundo)')
    d.line((0, YMIN, W, YMIN), fill=(220, 40, 40, 255)); d.line((0, YMAX, W, YMAX), fill=(220, 40, 40, 255))
    d.rectangle((0, 0, W, 62), outline=(230, 200, 0, 255))
    for i, gx in enumerate(p['ondas']):
        d.line((gx, 62, gx, H), fill=(40, 90, 220, 255), width=2); d.text((gx + 4, 66), f'onda {i + 1}', fill=(40, 90, 220, 255))
    d.text((6, 340), p['nome'] + f'  ({W} px)', fill=(10, 10, 10, 255))
    return img


if __name__ == '__main__':
    ims = []
    for i, p in enumerate(PARTES):
        im = parte_img(p); im.save(os.path.join(SAIDA, f'PLANTA_parte{i + 1}.png')); ims.append(im)
    esc = 0.32
    tot = Image.new('RGBA', (int(max(im.width for im in ims) * esc), int(sum(H * esc + 8 for _ in ims))), (30, 30, 30, 255)); y = 0
    for im in ims:
        r = im.resize((int(im.width * esc), int(H * esc))); tot.paste(r, (0, y)); y += int(H * esc) + 8
    tot.save(os.path.join(SAIDA, 'PLANTA_greybox.png')); print('ok', tot.size)
