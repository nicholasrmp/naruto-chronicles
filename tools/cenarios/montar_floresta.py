# Floresta de Konoha a noite sem fundo repetido.
# Parte 1: muro unico de 2000 px (variado), arvore e cabana quebrando o muro.
# Partes 2 e 3: as pinturas floresta_ancora_1..3 em sequencia no lugar das faixas repetidas/espelhadas; juncoes atras de arvores.
import json, os, shutil
import numpy as np
from PIL import Image

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
K = 'assets/stages/floresta_konoha_noite/kit/'


def salva(im, nome):
    im.save(K + nome + '.png')


# ---------------- parte 1: muro ----------------
muro = Image.open(K + 'muro.png').convert('RGBA')
sem_lanterna = muro.copy()
sem_lanterna.paste(muro.crop((76, 17, 128, 52)), (136, 17))
SEM = {0, 5}                                   # trechos apagados
TOM = [1.0, 0.9, 1.05, 0.95, 1.0, 0.88, 1.04, 0.93, 1.0, 0.9, 1.02]
longo = Image.new('RGBA', (2000, 68))
for k in range(11):
    t = np.array(sem_lanterna if k in SEM else muro).astype(float)
    t[..., :3] *= TOM[k]
    longo.alpha_composite(Image.fromarray(t.clip(0, 255).astype(np.uint8), 'RGBA'), (k * 196, 0))
salva(longo, 'muro_longo')

# ---------------- partes 2 e 3: pinturas ----------------
def pintura(n, largura, lua=False):
    a = np.array(Image.open(f'efeitos cenarios/floresta_ancora_{n}.png').convert('RGB'))
    if not lua:
        cx, cy, raio = {1: (1276, 93, 135), 2: (1296, 89, 140), 3: (1193, 65, 80)}[n]
        yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
        d = np.clip((raio - np.hypot(xx - cx, yy - cy)) / 30, 0, 1)[..., None]
        a = (a * (1 - d) + np.roll(a, 300, axis=1) * d).astype(np.uint8)   # ceu do lado por cima da lua
    im = Image.fromarray(a).crop((0, 40, 1536, 650)).resize((largura, 198), Image.NEAREST)
    return np.array(im).astype(float)


def emendar(largura, trechos, mistura=110):
    """trechos = [(x_inicio, imagem)]; mistura em degrade centrado em cada juncao."""
    tela = np.zeros((198, largura, 3))
    peso = np.zeros(largura)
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
        peso += w
    assert peso.min() > 0.5, 'buraco no fundo'
    tela /= peso[None, :, None]
    return Image.fromarray(tela.clip(0, 255).astype(np.uint8), 'RGB').quantize(160, dither=Image.FLOYDSTEINBERG).convert('RGBA')


# parte 2: a caverna cobre 620..1636; a juncao de fora fica atras da arvore em x 2010
salva(emendar(2400, [(0, pintura(3, 700)), (640, pintura(1, 830)), (1345, pintura(3, 850)), (2067, pintura(2, 560))]), 'mata_longa_p2')
# parte 3: a arvore oca cobre 270..1022 (1a juncao); a 2a fica atras da arvore em x 1262; a lua e a da pintura 2, no fim da clareira
salva(emendar(1800, [(0, pintura(3, 700)), (640, pintura(1, 830)), (1310, pintura(2, 560, lua=True))]), 'mata_longa_p3')

# ---------------- JSON ----------------
JSON = 'data/stages/floresta_konoha_noite.json'
BK = 'data/stages/_antigo/floresta_konoha_noite_antes_fundos.json'
if not os.path.exists(BK):
    shutil.copy(JSON, BK)
bruto = open(BK, 'rb').read()
fim_linha = '\r\n' if b'\r\n' in bruto else '\n'
dados = json.loads(bruto.decode('utf-8'))


def nome(c):
    return c['imagem'].split('/')[-1]


def peca(arq, x, y, **extra):
    return {'imagem': K + arq + '.png', 'rolagem': 1, 'x': x, 'y': y, 'repetir': False, 'fixo': True, **extra}


# parte 1
pt = dados['partes'][0]
cam = pt['camadas']
for i, c in enumerate(cam):
    if nome(c) == 'konoha_noite.png':
        c['rolagem'] = 0.08                        # longe o bastante para a imagem caber inteira (sem 2a lua)
    if nome(c) == 'muro.png':
        cam[i] = {'imagem': K + 'muro_longo.png', 'rolagem': 1, 'x': 0, 'y': 130, 'repetir': False, 'semSombra': True}
        i_muro = i
    if nome(c) == 'noite_lanterna_pedra.png':
        c['x'] = 1085
grandes = [peca('noite_arvore', 770, 14, semSombra=True),       # sem portao: o usuario reprovou (2026-12-12)
           peca('cabana', 1430, 66, sombra={'x': 8, 'l': 184}),
           peca('noite_arbusto', 130, 150, semSombra=True),
           peca('noite_arbusto', 970, 154, espelhar=True, semSombra=True),
           peca('noite_arbusto', 1760, 148, semSombra=True)]
cam[i_muro + 1:i_muro + 1] = grandes
for b in pt['ambiente']['bichos']:
    b['x'] = {640: 420, 1460: 1190}.get(b['x'], b['x'])
acesas = [150 + 196 * k for k in range(11) if k not in SEM and 150 + 196 * k < 2000]
tapadas = [(1430, 1630)]
for e in pt['eventos']:
    if e['tipo'] == 'alarme':
        e['lanternas'] = [[x, 150] for x in acesas if x > e['x'] and not any(a <= x <= b for a, b in tapadas)]

# partes 2 e 3
for i, arq in ((1, 'mata_longa_p2'), (2, 'mata_longa_p3')):
    pt = dados['partes'][i]
    pt['camadas'][0] = {'imagem': K + arq + '.png', 'rolagem': 1, 'x': 0, 'y': 0, 'repetir': False, 'semSombra': True}
pt = dados['partes'][2]
pt['camadas'] = [c for c in pt['camadas'] if nome(c) != 'lua_cheia_p3.png']
i_cab = next(i for i, c in enumerate(pt['camadas']) if nome(c) == 'cabana.png')
pt['camadas'].insert(i_cab, peca('noite_arvore', 1262, 1, semSombra=True))

open(JSON, 'w', encoding='utf-8', newline=fim_linha).write(json.dumps(dados, ensure_ascii=False, indent=2))
print('lanternas', [x for x, _ in dados['partes'][0]['eventos'][0].get('lanternas', [])])


def previa(i, arq):
    pt = dados['partes'][i]
    tela = Image.new('RGBA', (pt['largura'], 360), (14, 24, 52, 255))
    for c in pt['camadas']:
        if c.get('frente'):
            continue
        im = Image.open(c['imagem']).convert('RGBA')
        if 'x' not in c:
            for x in range(0, tela.width, im.width):
                tela.alpha_composite(im.crop((0, 0, min(im.width, tela.width - x), min(im.height, 360 - c['y']))), (x, c['y']))
            continue
        x = c['x']
        while True:
            q = im.transpose(Image.FLIP_LEFT_RIGHT) if c.get('espelhar') else im
            tela.alpha_composite(q, (max(0, x), max(0, c['y'])), (max(0, -x), max(0, -c['y'])))
            x += c.get('loop', 0)
            if not c.get('loop') or x >= c.get('xFim', x):
                break
    tela.convert('RGB').save(f'efeitos cenarios/esboco_floresta_partes/{arq}.png')


os.makedirs('efeitos cenarios/esboco_floresta_partes', exist_ok=True)
for i in range(3):
    previa(i, f'parte{i + 1}')
ims = [Image.open(f'efeitos cenarios/esboco_floresta_partes/parte{i}.png') for i in (1, 2, 3)]
j = Image.new('RGB', (2400, 3 * 368), 'black')
for k, im in enumerate(ims):
    j.paste(im, (0, k * 368))
j.save('efeitos cenarios/esboco_floresta_partes/as_tres.png')
