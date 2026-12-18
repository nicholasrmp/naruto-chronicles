# -*- coding: utf-8 -*-
"""Edita os sprites que já existem da dupla de renegados com corrente (pasta um = `irmao_demonio`,
dois = `irmao_demonio_meizu`) para os dois se distinguirem à primeira vista, e monta a pose própria do
golpe 2 do segundo com quadros que já existem. Repetível: lê sempre de `_antigo/antes_1212/`.

  python tools/cenarios/distinguir_dupla.py
"""
import json
from pathlib import Path
from PIL import Image

RAIZ = Path(__file__).resolve().parents[2]
UM, DOIS = 'irmao_demonio', 'irmao_demonio_meizu'
ANIMS = ['parado', 'andar', 'ataque1', 'ataque2', 'defesa', 'dano', 'caido', 'levantando', 'pulo', 'pouso', 'ko']

# um: cabelo quase preto, casaco azul-petróleo. dois: cabelo claro (palha), casaco vinho.
CABELO_UM = {(100, 67, 43): (50, 54, 74), (58, 38, 22): (26, 28, 44), (66, 40, 23): (34, 36, 54), (105, 73, 50): (60, 66, 90)}
CASACO_UM = {(82, 78, 84): (56, 98, 122), (86, 82, 88): (60, 104, 128), (50, 49, 54): (36, 64, 86),
             (47, 45, 50): (34, 60, 80), (63, 57, 59): (44, 76, 98), (38, 34, 38): (26, 44, 62)}
CABELO_DOIS = {(72, 54, 48): (206, 170, 104), (56, 40, 34): (164, 124, 68), (45, 33, 29): (118, 84, 46), (117, 70, 49): (232, 202, 134)}
CASACO_DOIS = {(74, 70, 76): (132, 58, 56), (38, 38, 43): (70, 30, 40), (57, 56, 62): (104, 44, 50), (48, 49, 53): (88, 38, 46)}
CALCA_DOIS = {(89, 71, 66)}          # brilho que só a calça tem: separa a calça do cabelo (mesmos castanhos)


# centro da cabeça do segundo em cada quadro (coordenadas do quadro); o cabelo é o castanho dentro da elipse
CABECAS = {
 'parado': [(98, 33)] * 6,
 'andar': [(78, 37), (78, 35), (80, 37), (79, 35), (79, 35), (79, 33), (79, 33), (79, 35)],
 'ataque1': [(78, 35), (84, 35), (93, 38), (93, 38), (90, 37), (83, 33)],
 'defesa': [(77, 37)], 'dano': [(43, 37), (47, 37), (72, 35)],
 'caido': [(42, 47), (33, 72), (27, 105), (30, 110), (30, 110)],
 'levantando': [(43, 85), (53, 78), (83, 75), (95, 73), (93, 58), (85, 47), (80, 35)],
 'pulo': [(88, 50), (82, 38), (82, 50), (82, 30)], 'pouso': [(95, 55)], 'ko': [(32, 107)],
}


def cabelo_do_dois(px, x0, alt, centro):
    cx, cy = centro
    pts = set()
    for x in range(x0, x0 + 160):
        for y in range(alt):
            if not px[x, y][3] or not (px[x, y][:3] in CABELO_DOIS or px[x, y][:3] in CALCA_DOIS):
                continue
            dx, dy = (x - x0 - cx) / 30, (y - cy) / (19 if y > cy else 22)
            if dx * dx + dy * dy <= 1:
                pts.add((x, y))
    return pts


def recolorir(im, qual, anim):
    im = im.copy()
    px = im.load()
    n = im.width // 160
    for i in range(n):
        cabelo = cabelo_do_dois(px, i * 160, im.height, CABECAS[anim][i]) if qual == DOIS else None
        for x in range(i * 160, (i + 1) * 160):
            for y in range(im.height):
                r, g, b, a = px[x, y]
                if not a:
                    continue
                c = (r, g, b)
                if qual == UM:
                    novo = CABELO_UM.get(c) or CASACO_UM.get(c)
                else:
                    novo = (CABELO_DOIS.get(c) or (180, 144, 88)) if (x, y) in cabelo else CASACO_DOIS.get(c)
                if novo:
                    px[x, y] = (*novo, a)
    return im

# onde a corrente prende (manopla), por folha e quadro, em coordenadas do quadro
ANCORAS = {
 UM: {
  'parado': [(89, 55)] * 8,
  'andar': [(87, 60), (88, 58), (87, 59), (87, 56), (87, 54), (87, 53), (87, 53), (87, 55)],
  'ataque1': [(43, 64), (39, 63), (117, 52), (119, 51), (115, 51), (85, 50)],
  'ataque2': [(63, 49), (53, 53), (112, 115), (112, 115), (107, 103), (85, 86)],
  'defesa': [(77, 48)], 'dano': [(31, 77), (46, 76), (60, 59)],
  'caido': [(57, 87), (62, 85), (70, 87), (88, 118)],
  'levantando': [(72, 118), (65, 118), (66, 113), (72, 107), (101, 72), (85, 55), (85, 53)],
  'pulo': [(65, 70), (87, 50), (93, 65), (95, 58)], 'pouso': [(80, 67)], 'ko': [(83, 117)],
 },
 DOIS: {
  'parado': [(108, 55)] * 6,
  'andar': [(104, 58), (105, 57), (102, 58), (103, 57), (103, 56), (103, 55), (103, 55), (105, 55)],
  'ataque1': [(91, 64), (102, 54), (124, 53), (124, 53), (121, 53), (105, 54)],
  'defesa': [(95, 50)], 'dano': [(60, 60), (66, 60), (95, 57)],
  'caido': [(72, 52), (65, 67), (48, 82), (72, 95), (73, 95)],
  'levantando': [(70, 83), (82, 85), (103, 92), (113, 101), (112, 87), (107, 73), (102, 53)],
  'pulo': [(80, 85), (95, 55), (95, 65), (103, 43)], 'pouso': [(111, 86)], 'ko': [(73, 93)],
 },
}


def antes(d, a):
    return Image.open(RAIZ / f'assets/characters/{d}/_antigo/antes_1212/{a}.png').convert('RGBA')


def main():
    for d in (UM, DOIS):
        for a in ANIMS:
            if d == DOIS and a == 'ataque2':
                continue
            recolorir(antes(d, a), d, a).save(RAIZ / f'assets/characters/{d}/{a}.png')

    # golpe 2 do segundo: salto e pancada de cima, com quadros que já existem (quadro, índice, quanto sobe)
    receita = [('pulo', 0, 0), ('pulo', 1, 18), ('pulo', 3, 30), ('pouso', 0, 0), ('levantando', 5, 0)]
    tira = Image.new('RGBA', (160 * len(receita), 160), (0, 0, 0, 0))
    for k, (anim, i, sobe) in enumerate(receita):
        fonte = recolorir(antes(DOIS, anim), DOIS, anim)
        q = fonte.crop((i * 160, 0, (i + 1) * 160, fonte.height))
        tira.alpha_composite(q, (k * 160, 32 - sobe))
    tira.save(RAIZ / f'assets/characters/{DOIS}/ataque2.png')

    f = RAIZ / f'data/characters/{DOIS}.json'
    ficha = json.loads(f.read_text(encoding='utf-8'))
    # tempos: o impacto (quadro 3) cai aos 167 ms = início do golpe (10 quadros de 60 Hz)
    ficha['animacoes']['ataque2'].update(quadros=[0, 1, 2, 3, 4], segurar={'1': 0, '2': 17, '3': 250, '4': 250})
    nova = [(x, y + 32 - sobe) for (anim, i, sobe) in receita for x, y in [ANCORAS[DOIS][anim][i]]]
    for d, par, cor in ((UM, DOIS, '#38627a'), (DOIS, UM, '#84393a')):
        g = RAIZ / f'data/characters/{d}.json'
        j = ficha if d == DOIS else json.loads(g.read_text(encoding='utf-8'))
        j['cor'] = cor
        folhas = {k: [list(p) for p in v] for k, v in ANCORAS[d].items()}
        if d == DOIS:
            folhas['ataque2'] = [list(p) for p in nova]
        j['corrente'] = {'par': par, 'ancoras': folhas}
        g.write_bytes((json.dumps(j, indent=2, ensure_ascii=False)).replace('\n', '\r\n').encode('utf-8'))


if __name__ == '__main__':
    main()
