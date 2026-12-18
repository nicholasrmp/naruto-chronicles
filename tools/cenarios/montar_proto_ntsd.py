"""FRENTE CENÁRIOS — protótipo do Campo de Treinamento na composição do NTSD: mata ao fundo com parallax, pilares e
paredões de várias alturas feitos da mesma textura, degrau antes do chão e um personagem animado. Arte original (ChatGPT).
Uso: python tools/cenarios/montar_proto_ntsd.py  ->  assets/stages/proto_ntsd/ + data/stages/proto_ntsd.json
Jogar: ?fase=proto_ntsd&personagem=naruto (não entra no menu de missões)."""
import json, os
import numpy as np
from PIL import Image

ORIG, SAIDA = 'efeitos cenarios/proto_ntsd', 'assets/stages/proto_ntsd'
os.makedirs(SAIDA, exist_ok=True)


def sem_emenda(im, sobra=80):
    """faz a tira repetir: o fim se funde no começo por um corte de menor diferença."""
    a = np.array(im.convert('RGB')).astype(float)
    fim, ini = a[:, -sobra:], a[:, :sobra]
    custo = ((fim - ini) ** 2).sum(2)
    ac = custo.copy()
    for y in range(1, len(ac)):
        ant = ac[y - 1]
        ac[y] += np.minimum(ant, np.minimum(np.r_[ant[1:], np.inf], np.r_[np.inf, ant[:-1]]))
    cam = [int(ac[-1].argmin())]
    for y in range(len(ac) - 2, -1, -1):
        x = cam[-1]
        a0 = max(0, x - 1)
        cam.append(a0 + int(ac[y, a0:x + 2].argmin()))
    cam = np.array(cam[::-1])[:, None]
    k = np.clip((np.arange(sobra)[None, :] - cam) / 16 + .5, 0, 1)[..., None]
    out = a[:, :-sobra].copy()
    out[:, :sobra] = fim * (1 - k) + ini * k
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))


def cores(im, n):
    return im.quantize(n, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')


tex = Image.open(f'{ORIG}/proto_texturas.png').convert('RGB')
cores(sem_emenda(tex.crop((0, 0, 1536, 430)).resize((857, 240), Image.LANCZOS)), 48).save(f'{SAIDA}/fundo.png')


def ladrilho(faixa, escala):
    w, h = faixa[2] - faixa[0], faixa[3] - faixa[1]
    return np.array(cores(sem_emenda(tex.crop(faixa).resize((round(w * escala), round(h * escala)), Image.LANCZOS)), 48))


W = 2000
rochas = np.array(Image.open(f'{ORIG}/proto_rochas.png').convert('RGB')).astype(int)
r_, g_, b_ = rochas[..., 0], rochas[..., 1], rochas[..., 2]
magenta = (r_ > 120) & (b_ > 120) & (g_ < 120) & (r_ - g_ > 50) & (b_ - g_ > 50)
CAIXAS = {'pilar': (18, 35, 302, 634), 'paredao': (325, 205, 968, 634), 'paredao_tronco': (995, 205, 1518, 634),
          'moita': (38, 760, 760, 961), 'raiz': (808, 745, 1492, 961)}


def rocha(nome, e, longe=0.0):
    x0, y0, x1, y1 = CAIXAS[nome]
    cheio = ~magenta[y0:y1, x0:x1]
    rgba = np.dstack([rochas[y0:y1, x0:x1] * cheio[..., None], cheio * 255]).astype(np.uint8)
    w, h = round((x1 - x0) * e), round((y1 - y0) * e)
    q = np.array(Image.fromarray(rgba, 'RGBA').convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'))
    q[..., 3] = np.where(q[..., 3] > 127, 255, 0)
    if longe:                                    # plano de trás: puxado para a cor da névoa
        q[..., :3] = (q[..., :3] * (1 - longe) + np.array([38, 128, 120]) * longe).astype(np.uint8)
    return Image.fromarray(q, 'RGBA')


meio = Image.new('RGBA', (W, 360))


def sombra(x, y, larg, alt=12, forca=150):
    yy, xx = np.mgrid[0:alt, 0:larg]
    d = np.hypot((xx - larg / 2) / (larg / 2), (yy - alt / 2) / (alt / 2))
    a = (np.clip(1 - d, 0, 1) ** .7 * forca).astype(np.uint8)
    s_ = np.zeros((alt, larg, 4), np.uint8)
    s_[..., 1], s_[..., 2], s_[..., 3] = 16, 10, a
    meio.alpha_composite(Image.fromarray(s_, 'RGBA'), (max(x, 0), y), (max(-x, 0), 0))


def por(nome, x, e, pe=208, longe=0.0):
    q = rocha(nome, e, longe)
    meio.alpha_composite(q, (max(x, 0), pe - q.height), (max(-x, 0), 0))


for nome, x, e in (('paredao_tronco', 95, .25), ('paredao', 690, .27), ('paredao_tronco', 1175, .25), ('paredao', 1690, .26)):
    por(nome, x, e * 1.22, longe=.26)
for nome, x, e in (('pilar', -28, .37), ('moita', 130, .27), ('paredao', 520, .29), ('raiz', 815, .29), ('pilar', 1035, .34),
                   ('moita', 1150, .25), ('paredao_tronco', 1345, .30), ('raiz', 1610, .28), ('pilar', 1885, .37)):
    por(nome, x, e * (1.0 if nome == 'pilar' else 1.16))

# chão: UMA superfície contínua (sem fileiras nem riscos), com manchas suaves de luz para a repetição não saltar aos olhos
solo = Image.open(f'{ORIG}/proto_solo.png').convert('RGB')
lad = np.array(cores(sem_emenda(solo.resize((560, 172), Image.LANCZOS), 120), 64)).astype(float)
ALTO = 168
topo = 360 - ALTO
chao = np.tile(lad[:ALTO], (1, W // lad.shape[1] + 2, 1))[:, :W]
rng = np.random.default_rng(7)
luz = np.array(Image.fromarray((rng.random((5, 40)) * 255).astype(np.uint8)).resize((W, ALTO), Image.BICUBIC)) / 255.0
chao *= (.86 + .28 * luz)[..., None]
chao *= np.r_[np.linspace(.62, 1.0, 40), np.ones(ALTO - 40)][:, None, None]   # sombra ao pé das rochas
# a beira de cima é irregular, para cobrir o pé reto das rochas
ruido = np.array(Image.fromarray((rng.random((1, 260)) * 255).astype(np.uint8)).resize((W, 1), Image.BICUBIC))[0] / 255.0
beira = (ruido * 9 + rng.random(W) * 2).astype(int)
alfa = (np.arange(ALTO)[:, None] >= beira[None, :]) * 255
meio.alpha_composite(Image.fromarray(np.dstack([chao.clip(0, 255), alfa]).astype(np.uint8), 'RGBA'), (0, topo))
for x, w in ((-20, 120), (140, 210), (525, 190), (820, 200), (1040, 100), (1150, 190), (1350, 160), (1615, 195), (1885, 110)):
    sombra(x, 196, w)
sombra(398, 201, 56, 10, 190)
meio.save(f'{SAIDA}/meio.png', optimize=True)

# personagem parado ao fundo (como a Anko na Floresta da Morte): o Iruka assistindo ao treino, menor por estar longe
ir = Image.open('assets/characters/iruka/parado.png').convert('RGBA')
E = .64
q = [ir.crop((i * 192, 0, (i + 1) * 192, 136)).resize((round(192 * E), round(136 * E)), Image.NEAREST) for i in range(4)]
tira = Image.new('RGBA', (q[0].width * 4, q[0].height))
for i, quadro in enumerate(q):
    tira.paste(quadro, (i * q[0].width, 0))
tira.save(f'{SAIDA}/iruka_ao_fundo.png')
pes = q[0].getbbox()[3]

fixo = {'repetir': False, 'fixo': True, 'semSombra': True, 'balanco': 0}
camadas = [{'imagem': f'{SAIDA}/fundo.png', 'rolagem': 0.8, 'y': -18, 'longe': True},
           {'imagem': f'{SAIDA}/meio.png', 'rolagem': 1, 'x': 0, 'y': 0, **fixo},
           {'imagem': f'{SAIDA}/iruka_ao_fundo.png', 'rolagem': 1, 'x': 364, 'y': 207 - pes,
            'animacao': {'quadros': 4, 'fps': 5}, **fixo}]

campo = json.load(open('data/stages/campo_treinamento.json', encoding='utf-8'))
p = campo['partes'][0]
fase = {'id': 'proto_ntsd', 'nome': 'Protótipo: Campo (estilo NTSD)', 'subtitulo': 'só para avaliar o visual', 'largura': W,
        'chao': campo['chao'], 'ceu': ['#0c2a22', '#3fd0c8'], 'tempoPar': campo['tempoPar'],
        'recompensa': {'ryo': 0, 'bonusPrimeiraVez': 0}, 'ondas': p['ondas'], 'camadas': camadas}
json.dump(fase, open('data/stages/proto_ntsd.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=2)

# prévia: três telas
previa = Image.new('RGBA', (W, 360))
f = Image.open(f'{SAIDA}/fundo.png').convert('RGBA')
for x in range(0, W, f.width):
    previa.paste(f, (x, -18))
previa.alpha_composite(Image.open(f'{SAIDA}/meio.png'))
previa.alpha_composite(q[0], (364, 207 - pes))
previa.convert('RGB').save('efeitos cenarios/prototipo_ntsd_mapa_inteiro.png')
