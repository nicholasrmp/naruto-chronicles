# Campo de Treinamento e Estrada para as Ondas sem fundo repetido/espelhado: as pinturas *_ancora_1..3 em sequencia,
# juncoes atras de arvores, carroca, barraca e um rochedo (pecas morro_e + morro_s do tunel). Nao gasta geracoes.
import json, os, random, shutil
import numpy as np
from PIL import Image, ImageEnhance

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
C = 'assets/stages/campo_treinamento/kit/'
E = 'assets/stages/estrada_ondas/kit/'


def pintura(nome, largura, altura=198, base=625, bruma=0.0, corb=(150, 180, 186), cor=1.0, luz=1.0, vira=False):
    """recorta a pintura mantendo a proporcao: a linha "base" do original vira o fim do recorte."""
    im = Image.open(f'efeitos cenarios/{nome}.png').convert('RGB')
    linhas = round(altura * im.width / largura)
    im = im.crop((0, max(0, base - linhas), im.width, base)).resize((largura, altura), Image.NEAREST)
    if vira:
        im = im.transpose(Image.FLIP_LEFT_RIGHT)
    im = ImageEnhance.Brightness(ImageEnhance.Color(im).enhance(cor)).enhance(luz)
    a = np.array(im).astype(float)
    return a * (1 - bruma) + np.array(corb) * bruma


def costura(a, b):
    """coluna de corte por linha (caminho de menor diferenca entre as duas faixas sobrepostas)."""
    custo = ((a - b) ** 2).sum(-1)
    m = custo.shape[1]
    custo += np.linspace(-1, 1, m) ** 2 * 1500                # prefere o meio
    soma = custo.copy()
    for y in range(1, len(soma)):
        ant = soma[y - 1]
        soma[y] += np.minimum(ant, np.minimum(np.r_[ant[1:], np.inf], np.r_[np.inf, ant[:-1]]))
    cam = np.zeros(len(soma), int)
    cam[-1] = soma[-1].argmin()
    for y in range(len(soma) - 2, -1, -1):
        x0 = max(0, cam[y + 1] - 1)
        cam[y] = x0 + soma[y, x0:cam[y + 1] + 2].argmin()
    return cam


def emendar(largura, trechos, mistura=120):
    """trechos = [(x_inicio, imagem)]; cada juncao e cortada pela costura, com esfumado largo so onde a imagem e lisa (ceu)."""
    alto = trechos[0][1].shape[0]
    tela = np.zeros((alto, largura, 3))
    preenchido = 0
    for i, (x, a) in enumerate(trechos):
        ini = max(0, x - mistura // 2) if i else 0
        ate = min(largura, ini + a.shape[1])
        assert ini <= preenchido, f'buraco no fundo em x={preenchido}'
        a = a[:, :ate - ini]
        if not i:
            tela[:, ini:ate] = a
        else:
            sob = min(preenchido - ini, mistura)
            esq, dir_ = tela[:, ini:ini + sob].copy(), a[:, :sob]
            cam = costura(esq, dir_)
            liso = np.abs(np.diff((esq + dir_) / 2, axis=1)).mean(-1)
            liso = np.array([liso[y, max(0, c - 20):c + 20].mean() for y, c in enumerate(cam)])
            raio = np.interp(liso, [4, 14], [34, 2])
            raio = np.convolve(np.pad(raio, 6, 'edge'), np.ones(13) / 13, 'valid')
            peso = np.clip((np.arange(sob)[None, :] - cam[:, None]) / (2 * raio[:, None]) + 0.5, 0, 1)
            peso *= np.clip(np.arange(sob) / 6, 0, 1)[None, :]
            peso = np.maximum(peso, np.clip((np.arange(sob) - (sob - 7)) / 6, 0, 1)[None, :])
            tela[:, ini:ini + sob] = esq * (1 - peso[..., None]) + dir_ * peso[..., None]
            tela[:, ini + sob:ate] = a[:, sob:]
        preenchido = max(preenchido, ate)
    assert preenchido >= largura, f'buraco no fundo em x={preenchido}'
    return tela


def imagem(a):
    return Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGB').quantize(160, dither=Image.FLOYDSTEINBERG).convert('RGBA')


# ---------- Campo, parte 2 (2400): mata ----------
def mata_campo(largura, altura, pontos, tam):
    nomes = [('campo_ancora_1', {'bruma': 0.22}), ('campo_ancora_3', {}), ('campo_ancora_2', {'bruma': 0.26, 'cor': 0.85}),
             ('campo_ancora_3', {'vira': True, 'luz': 1.05})]
    return emendar(largura, [(x, pintura(n, tam, altura, **k)) for x, (n, k) in zip(pontos, nomes)])


imagem(mata_campo(2400, 198, [0, 600, 1200, 1800], 700)).save(C + 'mata_longa_p2.png')

def rochedo():
    e = np.array(Image.open(E + 'tunel_morro_e.png').convert('RGBA'))
    d = np.array(Image.open(E + 'tunel_morro_s.png').convert('RGBA'))
    sobre = 96
    W, H = e.shape[1] + d.shape[1] - sobre, e.shape[0]
    tela = np.zeros((H, W, 4), np.uint8)
    tela[:, :e.shape[1]] = e
    ruido = random.Random(5)
    corte, v = [], sobre // 2
    for y in range(H):
        if y % 7 == 0:
            v = min(sobre - 18, max(18, v + ruido.randint(-16, 16)))     # degraus de pedra
        corte.append(v)
    x0 = e.shape[1] - sobre
    for y in range(H):
        faixa = d[y].copy()
        faixa[:corte[y], 3] = 0
        onde = faixa[:, 3] > 0
        tela[y, x0:][onde] = faixa[onde]
    topo, v = [], 34
    for x in range(W):
        if x % 9 == 0:
            alvo = 12 + abs(x - W * 0.5) * 0.12                    # cume no meio
            v = int(alvo + ruido.randint(-7, 9))
        topo.append(v)
    for x in range(W):
        tela[:max(0, topo[x]), x, 3] = 0
        col = np.where(tela[:, x, 3] > 0)[0]
        if len(col):                                                 # contorno escuro no recorte
            tela[col[0]:col[0] + 2, x, :3] = (58, 40, 30)
    Image.fromarray(tela, 'RGBA').save(C + 'rochedo.png')
    return W


LARG_ROCHEDO = rochedo()

# ---------- Campo, parte 3 (2000): riacho ----------
orig = np.array(Image.open(C + 'mata_p3.png').convert('RGB')).astype(float)
rnd = random.Random(11)
pedacos, x = [], 0
while x < 2000:                                   # agua e margem em pedacos sorteados: sem periodo nem espelho
    ini = rnd.randint(0, orig.shape[1] - 340)
    pedacos.append((x, orig[:, ini:ini + 340]))
    x += 260
rio = emendar(2000, pedacos, mistura=70)
topo = mata_campo(2000, 106, [0, 520, 1040, 1560], 620)
alfa = np.clip((106 - np.arange(106)) / 10, 0, 1)[:, None, None]
rio[:106] = topo * alfa + rio[:106] * (1 - alfa)
imagem(rio).save(C + 'mata_longa_p3.png')

# ---------- Estrada, parte 1 (2000): sai da mata, chega a beira-mar ----------
BASE = 650
p1 = emendar(2000, [(0, pintura('estrada_ancora_2', 790, base=BASE, bruma=0.06)),
                    (690, pintura('estrada_ancora_1', 790, base=BASE, bruma=0.06)),
                    (1390, pintura('estrada_ancora_3', 720, base=BASE, cor=1.15, luz=1.04))])
imagem(p1).save(E + 'mata_longa_p1.png')
# ---------- Estrada, parte 3 (1800): a Poca, tempo fechado ----------
NEVOA = (150, 164, 178)
p3 = emendar(1800, [(0, pintura('estrada_ancora_3', 700, base=BASE, bruma=0.12, corb=NEVOA, cor=0.75)),
                    (600, pintura('estrada_ancora_1', 700, base=BASE, bruma=0.32, corb=NEVOA, cor=0.4, luz=0.92)),
                    (1200, pintura('estrada_ancora_2', 700, base=BASE, bruma=0.36, corb=NEVOA, cor=0.35, luz=0.92))])
imagem(p3).save(E + 'mata_longa_p3.png')


# ---------- JSON ----------
def abrir(fase, marca):
    arq = f'data/stages/{fase}.json'
    bk = f'data/stages/_antigo/{fase}_antes_{marca}.json'
    if not os.path.exists(bk):
        shutil.copy(arq, bk)
    bruto = open(bk, 'rb').read()
    return arq, ('\r\n' if b'\r\n' in bruto else '\n'), json.loads(bruto.decode('utf-8'))


def fundo(parte, caminho):
    parte['camadas'][0 if parte['camadas'][0]['imagem'].split('/')[-1].startswith('mata') else 1] = \
        {'imagem': caminho, 'rolagem': 1, 'x': 0, 'y': 0, 'repetir': False, 'semSombra': True}


def peca(img, x, y, **extra):
    return {'imagem': img, 'rolagem': 1, 'x': x, 'y': y, 'repetir': False, 'fixo': True, **extra}


def depois_de(camadas, nome, novas):
    i = next(i for i, c in enumerate(camadas) if c['imagem'].split('/')[-1] == nome)
    camadas[i + 1:i + 1] = novas


def nome(c):
    return c['imagem'].split('/')[-1]


arq, fim, d = abrir('campo_treinamento', 'fundos')
for c in d['partes'][0]['camadas']:
    if nome(c) == 'konoha_longe.png':
        c['rolagem'] = 0.08                       # cabe inteira: nao recomeca
pt = d['partes'][1]
fundo(pt, C + 'mata_longa_p2.png')
depois_de(pt['camadas'], 'borda.png', [
    peca(C + 'arvore.png', 545, -6, semSombra=True),
    peca(C + 'arvore.png', 1742, 1, espelhar=True, escala=0.94, semSombra=True)])
i_borda = next(i for i, c in enumerate(pt['camadas']) if nome(c) == 'borda.png')
pt['camadas'].insert(i_borda, peca(C + 'rochedo.png', 1200 - LARG_ROCHEDO // 2, -8, semSombra=True))   # o capim da borda tapa o pe
for c in pt['camadas']:
    if nome(c) == 'postes3.png':
        c['x'] = 660                              # sai da frente do rochedo
pt = d['partes'][2]
fundo(pt, C + 'mata_longa_p3.png')
depois_de(pt['camadas'], 'mata_longa_p3.png', [
    peca(C + 'arvore.png', 462, -52, semSombra=True), peca(C + 'arvore.png', 1500, -46, espelhar=True, semSombra=True)])
open(arq, 'w', encoding='utf-8', newline=fim).write(json.dumps(d, ensure_ascii=False, indent=2))

arq, fim, d = abrir('estrada_ondas', 'fundos_p1p3')
pt = d['partes'][0]
fundo(pt, E + 'mata_longa_p1.png')
pt['camadas'] = [c for c in pt['camadas'] if nome(c) != 'portao_grande.png']   # o usuario reprovou o portao (2026-12-12)
novos_x = {('carroca.png', 900): 640, ('barraca_cha.png', 1500): 1335, ('barraca_cha.png', 520): 960}
for c in pt['camadas']:
    c['x'] = novos_x.get((nome(c), c.get('x')), c.get('x'))
    if c['x'] is None:
        del c['x']
pt = d['partes'][2]
fundo(pt, E + 'mata_longa_p3.png')
depois_de(pt['camadas'], 'borda_p3.png', [peca(C + 'arvore.png', 545, -20, tom='#aab4be', semSombra=True),
                                          peca('assets/stages/lago_nevoa/kit/arvore_musgo_b.png', 1105, -6, tom='#c4ccd4', semSombra=True)])
open(arq, 'w', encoding='utf-8', newline=fim).write(json.dumps(d, ensure_ascii=False, indent=2))


def previa(fase, i, arq_saida):
    d = json.load(open(f'data/stages/{fase}.json', encoding='utf-8'))
    pt = d['partes'][i]
    tela = Image.new('RGBA', (pt['largura'], 360), (120, 160, 200, 255))
    for c in pt['camadas']:
        if c.get('frente') or nome(c).startswith(('nuvens', 'konoha_longe')):
            continue
        im = Image.open(c['imagem']).convert('RGBA')
        if 'x' not in c:
            for x in range(0, tela.width, im.width):
                tela.alpha_composite(im.crop((0, 0, min(im.width, tela.width - x), min(im.height, 360 - c['y']))), (x, c['y']))
            continue
        x = c['x']
        while True:
            q = im.transpose(Image.FLIP_LEFT_RIGHT) if c.get('espelhar') else im
            y = c.get('y', 0)
            tela.alpha_composite(q, (max(0, x), max(0, y)), (max(0, -x), max(0, -y)))
            x += c.get('loop', 0)
            if not c.get('loop') or x >= c.get('xFim', x):
                break
    tela.convert('RGB').save(f'efeitos cenarios/esboco_campo_estrada/{arq_saida}.png')
    return tela.convert('RGB')


os.makedirs('efeitos cenarios/esboco_campo_estrada', exist_ok=True)
ims = [previa('campo_treinamento', 1, 'campo_p2'), previa('campo_treinamento', 2, 'campo_p3'),
       previa('estrada_ondas', 0, 'estrada_p1'), previa('estrada_ondas', 2, 'estrada_p3')]
j = Image.new('RGB', (2400, 4 * 368), 'black')
for k, im in enumerate(ims):
    j.paste(im, (0, k * 368))
j.save('efeitos cenarios/esboco_campo_estrada/as_quatro.png')
print('ok')
