# Lago da Nevoa, partes 1 e 3: as pinturas lago_ancora_1..3 em sequencia no lugar da faixa de 361 px repetida.
# Cada juncao mistura as duas pinturas e fica atras de um objeto grande (casa, arvores). Gera kit/fundo_p1.png e fundo_p3.png,
# liga no JSON e grava uma previa em efeitos cenarios/esboco_lago_partes/.
import json, os, shutil
import numpy as np
from PIL import Image, ImageEnhance

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
L = 'assets/stages/lago_nevoa/kit/'
P = 'assets/stages/ponte_naruto/kit/'
NEVOA = np.array((168, 182, 192), float)


def pintura(n, largura, x0, y0, corte, bruma=0.0, cor=1.0, luz=1.0):
    im = Image.open(f'efeitos cenarios/lago_ancora_{n}.png').convert('RGB')
    im = im.resize((largura, round(largura * im.height / im.width)), Image.NEAREST).crop((x0, y0, x0 + corte, y0 + 198))
    im = ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(cor)).enhance(luz)
    a = np.array(im).astype(float)
    return a * (1 - bruma) + NEVOA * bruma


def emendar(largura, trechos, mistura=130):
    """trechos = [(x_inicio, imagem)], cada um comeca onde o anterior ainda vai; mistura em degrade centrado na juncao."""
    tela = np.zeros((198, largura, 3))
    peso = np.zeros((1, largura, 1))
    cortes = [t[0] for t in trechos[1:]] + [largura]
    for i, ((x, a), fim) in enumerate(zip(trechos, cortes)):
        col = np.arange(largura, dtype=float)
        w = np.ones(largura)
        if i:
            w *= np.clip((col - (x - mistura / 2)) / mistura, 0, 1)
        if i < len(trechos) - 1:
            w *= np.clip(((fim + mistura / 2) - col) / mistura, 0, 1)
        ini = max(0, x - mistura // 2) if i else 0
        ate = min(largura, ini + a.shape[1])
        w[:ini] = 0
        w[ate:] = 0
        tela[:, ini:ate] += a[:, :ate - ini] * w[ini:ate][None, :, None]
        peso[0, :, 0] += w
    assert peso.min() > 0.5, 'buraco no fundo'
    tela /= peso
    return Image.fromarray(tela.clip(0, 255).astype(np.uint8), 'RGB').quantize(160, dither=Image.FLOYDSTEINBERG).convert('RGBA')


# parte 1 (cais, 2000): cais do entardecer | casa de pescador | ponte na nevoa | arvore grande | margem
p1 = emendar(2000, [(0, pintura(3, 820, 0, 62, 790, bruma=0.08, cor=0.75)),
                    (690, pintura(2, 840, 20, 56, 800, bruma=0.04)),
                    (1360, pintura(1, 800, 40, 46, 720))])
# parte 3 (lago, 1800): ponte quebrada | arvore gigante | agua aberta | arvore da espada | obra da ponte
p3 = emendar(1800, [(0, pintura(2, 760, 0, 40, 700, bruma=0.10, cor=0.85, luz=0.94)),
                    (560, pintura(3, 1000, 260, 112, 660, bruma=0.22, cor=0.45, luz=0.95)),
                    (1045, pintura(1, 860, 0, 58, 830, bruma=0.06, luz=0.95))])
p1.save(L + 'fundo_p1.png')
p3.save(L + 'fundo_p3.png')

JSON = 'data/stages/lago_nevoa.json'
BK = 'data/stages/_antigo/lago_nevoa_antes_fundos_p1p3.json'
if not os.path.exists(BK):
    shutil.copy(JSON, BK)
bruto = open(BK, 'rb').read()
fim_linha = '\r\n' if b'\r\n' in bruto else '\n'
dados = json.loads(bruto.decode('utf-8'))


def peca(imagem, x, y, **extra):
    return {'imagem': imagem, 'rolagem': 1, 'x': x, 'y': y, 'repetir': False, 'fixo': True, **extra}


def sem(camadas, *nomes):
    return [c for c in camadas if c['imagem'].split('/')[-1] not in nomes]


def trocar_fundo(parte, nome):
    parte['camadas'][0] = {'imagem': L + nome, 'rolagem': 1, 'x': 0, 'y': 0, 'repetir': False, 'semSombra': True}


p = dados['partes'][0]
trocar_fundo(p, 'fundo_p1.png')
resto = sem(p['camadas'][1:], 'ponte_longe.png')          # as pinturas ja tem a ponte ao longe
chao = next(i for i, c in enumerate(resto) if c['imagem'].endswith('borda.png')) + 1
grandes = [peca(P + 'casa_b.png', 593, 0, sombra={'x': 10, 'l': 174}, tom='#d4dee4'),
           peca(L + 'arvore_musgo_a.png', 1262, -20, sombra={'x': 0, 'l': 150})]
p['camadas'] = [p['camadas'][0]] + resto[:chao] + grandes + resto[chao:]
for c in p['camadas']:                                    # nada atras ou em cima das pecas grandes
    if c['imagem'].endswith('cais.png') and c['x'] == 600:
        c['x'] = 800
    if c['imagem'].endswith('cais.png') and c['x'] == 1260:
        c['x'] = 1490
    if c['imagem'].endswith('rede.png') and c['x'] == 915:
        c['x'] = 1000
for b in p['ambiente']['bichos']:
    if b['x'] == 560:
        b['x'], b['y'] = 260, 140

p = dados['partes'][2]
trocar_fundo(p, 'fundo_p3.png')
resto = sem(p['camadas'][1:], 'ponte_longe.png')
chao = next(i for i, c in enumerate(resto) if c['imagem'].endswith('borda.png')) + 1
gigante = peca(L + 'arvore_musgo_a.png', 462, -24, sombra={'x': 0, 'l': 150}, espelhar=True)
p['camadas'] = [p['camadas'][0]] + resto[:chao] + [gigante] + resto[chao:]
for c in p['camadas']:
    if c['imagem'].endswith('tora_musgo.png'):
        c['x'] = 700

open(JSON, 'w', encoding='utf-8', newline=fim_linha).write(json.dumps(dados, ensure_ascii=False, indent=2))


def previa(i, nome):
    pt = dados['partes'][i]
    tela = Image.new('RGBA', (pt['largura'], 360), (150, 166, 178, 255))
    for c in pt['camadas']:
        if c.get('frente'):
            continue
        im = Image.open(c['imagem']).convert('RGBA')
        if 'x' not in c:
            tela.alpha_composite(im.crop((0, 0, min(im.width, tela.width), min(im.height, 360 - c['y']))), (0, c['y']))
            continue
        passo, x = c.get('loop', 0), c['x']
        while True:
            if c.get('espelhar'):
                q = im.transpose(Image.FLIP_LEFT_RIGHT)
            else:
                q = im
            tela.alpha_composite(q, (max(0, x), max(0, c['y'])), (max(0, -x), max(0, -c['y'])))
            x += passo
            if not passo or x >= c.get('xFim', x):
                break
    os.makedirs('efeitos cenarios/esboco_lago_partes', exist_ok=True)
    tela.convert('RGB').save(f'efeitos cenarios/esboco_lago_partes/{nome}.png')


previa(0, 'parte1')
previa(2, 'parte3')
a, b = (Image.open(f'efeitos cenarios/esboco_lago_partes/{n}.png') for n in ('parte1', 'parte3'))
j = Image.new('RGB', (2000, 728), 'black')
j.paste(a, (0, 0))
j.paste(b, (0, 368))
j.save('efeitos cenarios/esboco_lago_partes/as_duas.png')
print('ok')
