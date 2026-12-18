"""FRENTE CENÁRIOS — revisão de 13/12 nas duas fases de arte antiga (ponte e floresta fechada): chão pintado no lugar do provisório,
peças repetidas redistribuídas e menos remendos. Sempre parte de data/stages/_antigo/<id>_antes_revisao.json (pode rodar várias vezes)."""
import copy, json, os, sys
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ntsd_base import ORIG, cores, gravar, mancha   # noqa: E402


def chao_pintado(destino, caixa, cor, forca, semente, largura=2560, alto=162):
    lad = np.array(Image.open(f'{ORIG}/estrada_F.png').convert('RGB').crop(caixa).resize((1100, 340), Image.LANCZOS)).astype(float)
    cinza = (lad @ np.array([.3, .59, .11]))[..., None]
    lad = cinza * .55 + lad * .45
    lad = lad * (1 - forca) + np.array(cor, float) * forca
    rng = np.random.default_rng(semente)
    seg, emenda = 420, 220
    c = np.zeros((alto, largura + seg + emenda, 3))
    x = 0
    while x < largura:
        ox, oy = int(rng.integers(0, 1100 - seg - emenda)), int(rng.integers(8, 340 - alto - 8))
        p = lad[oy:oy + alto, ox:ox + seg + emenda]
        if x:
            w = np.clip(np.arange(emenda) / emenda + (mancha(rng, 3, 5, emenda, alto) - .5) * .5, 0, 1)[..., None]
            c[:, x:x + emenda] = c[:, x:x + emenda] * (1 - w) + p[:, :emenda] * w
            c[:, x + emenda:x + seg + emenda] = p[:, emenda:]
        else:
            c[:, :seg + emenda] = p
        x += seg
    c = c[:, :largura]
    # o ladrilho se repete: os últimos 160 px viram o começo, espelhado
    fim = c[:, -160:].copy()
    mist = (np.arange(160) / 160)[None, :, None]
    c[:, -160:] = fim * (1 - mist) + c[:, :160][:, ::-1] * mist
    c *= np.r_[np.linspace(.74, 1.0, 26), np.ones(alto - 26)][:, None, None]
    cores(Image.fromarray(c.clip(0, 255).astype(np.uint8)), 48).save(destino, optimize=True)


def le(fid):
    return json.load(open(f'data/stages/_antigo/{fid}_antes_revisao.json', encoding='utf-8'))


def mover_camada(parte, nome, x_antigo, x_novo=None, trocar=None):
    for c in parte['camadas']:
        if c['imagem'].endswith('/' + nome) and c.get('x') == x_antigo:
            if x_novo is not None:
                c['x'] = x_novo
            if trocar:
                c.update(trocar)
            return c
    raise SystemExit(f'camada {nome} x={x_antigo} não achada')


def menos_remendos(fase, por_mil):
    for alvo in [fase] + fase['partes']:
        d = alvo.get('decalques')
        if d and d.get('imagens'):
            d['imagens'] = [i for i in d['imagens'] if 'mancha_cla' not in i]
            d['porMil'] = por_mil


def arbustos_atras(fase):
    for p in fase['partes']:
        for o in p.get('objetos', []):
            if o.get('tipo', o.get('id')) == 'arbusto' and o['y'] > 250:
                o['y'] = 244


# ---------------------------------------------------------------- ponte
fid = 'ponte_naruto'
f = le(fid)
kit = f'assets/stages/{fid}/kit'
chao_pintado(f'{kit}/chao_pintado_pedra.png', (0, 524, 1536, 1020), (150, 158, 160), .34, 11)
chao_pintado(f'{kit}/chao_pintado_terra.png', (0, 8, 1536, 500), (170, 150, 125), .18, 17)
for p in [f] + f['partes']:
    for c in p.get('camadas', []):
        c['imagem'] = c['imagem'].replace('chao_largo.png', 'chao_pintado_pedra.png').replace('chao_terra_largo.png', 'chao_pintado_terra.png')
menos_remendos(f, 8)
p2, p3, p4 = f['partes'][1], f['partes'][2], f['partes'][3]
mover_camada(p2, 'madeira.png', 520, 1100)
mover_camada(p2, 'caixas.png', 1420, 1180)
mover_camada(p2, 'caixas.png', 1950, 2080)
mover_camada(p2, 'madeira.png', 2600, 2270)
poste = next(c for c in p2['camadas'] if c['imagem'].endswith('/poste.png'))
mover_camada(p2, 'barraca.png', 1590, 1640, trocar={'imagem': poste['imagem'], 'y': poste['y']})
portico = next(c for c in p3['camadas'] if c['imagem'].endswith('/portico.png'))
p3['camadas'].insert(p3['camadas'].index(portico) + 1, {**portico, 'x': 1109})
mover_camada(p3, 'caixas.png', 1250, 980)
mover_camada(p4, 'redes.png', 1650, 1450)
arbustos_atras(f)
gravar(f)

# ---------------------------------------------------------------- floresta fechada
fid = 'floresta_da_morte'
f = le(fid)
menos_remendos(f, 8)
p1, p2 = f['partes'][0], f['partes'][1]
i = next(k for k, c in enumerate(p1['camadas']) if c['imagem'].endswith('/borda.png'))
extras = []
for nome, x in (('tronco_caido.png', 980), ('raiz_arco.png', 1400)):
    c = copy.deepcopy(next(c for c in p2['camadas'] if c['imagem'].endswith('/' + nome)))
    c['x'] = x
    extras.append(c)
p1['camadas'][i + 1:i + 1] = extras
p2['camadas'] = [c for c in p2['camadas'] if not c['imagem'].endswith('/colmeia.png')]       # flutuava no ar
arbustos_atras(f)
gravar(f)
print('ponte e floresta fechada atualizadas')
