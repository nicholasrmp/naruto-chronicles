# FRENTE CENÁRIOS — vê cada parte com transição inteira (camadas paradas, sem parallax), para conferir as emendas.
#   python tools/cenarios/previa_transicoes.py  ->  efeitos cenarios/esboco_transicoes/previa_<fase>_pN.png
import json, os, sys
from PIL import Image

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SAIDA = 'efeitos cenarios/esboco_transicoes'
nar = Image.open('assets/characters/naruto/parado.png').convert('RGBA').crop((0, 0, 160, 128))


def previa(fase, i):
    d = json.load(open(f'data/stages/{fase}.json', encoding='utf-8'))
    p = d['partes'][i]
    ceu = p.get('ceu', d.get('ceu'))
    a, b = [tuple(int(s[k:k + 2], 16) for k in (1, 3, 5)) for s in ceu]
    tela = Image.new('RGBA', (p['largura'], 360))
    for y in range(360):
        t = y / 360
        tela.paste(tuple(int(a[k] * (1 - t) + b[k] * t) for k in range(3)) + (255,), (0, y, tela.width, y + 1))
    for c in p['camadas']:
        im = Image.open(c['imagem']).convert('RGBA')
        q = (c.get('animacao') or {}).get('quadros', 1)
        if q > 1:
            im = im.crop((0, 0, im.width // q, im.height))
        if c.get('rolagem', 1) != 1 and not c.get('frente'):
            if c.get('longe'):
                for x in range(0, tela.width, im.width):
                    tela.alpha_composite(im, (x, c.get('y', 0)), (0, 0, min(im.width, tela.width - x), im.height))
            continue
        if c.get('frente'):
            continue
        if c.get('espelhar'):
            im = im.transpose(Image.FLIP_LEFT_RIGHT)
        if c.get('escala'):
            im = im.resize((round(im.width * c['escala']), round(im.height * c['escala'])), Image.NEAREST)
        xs = [c.get('x', 0)]
        if c.get('repetir') is not False:
            xs = range(0, tela.width, im.width)
        elif c.get('loop'):
            xs = range(c.get('x', 0), c.get('xFim', c.get('x', 0)), c['loop'])
        for x in xs:
            y = c.get('y', 0)
            if x < tela.width:
                tela.alpha_composite(im, (max(0, x), max(0, y)), (max(0, -x), max(0, -y), min(im.width, tela.width - x), im.height))
    for x in range(200, p['largura'], 520):
        tela.alpha_composite(nar, (x, 260 - 124))
    tela.convert('RGB').save(f'{SAIDA}/previa_{fase}_p{i + 1}.png')


for fase, partes in (('lago_nevoa', (0, 2)), ('floresta_konoha_noite', (0, 1, 2)), ('campo_treinamento', (1, 2)), ('estrada_ondas', (0, 2))):
    for i in partes:
        previa(fase, i)
print('ok')
