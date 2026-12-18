"""FRENTE CENÁRIOS — prévia da parte 1 do Campo de Treinamento no "estilo NTSD": fundo com parallax (montanha dos
Hokages), três trechos com um marco cada (galpão de armas, três troncos, pedra memorial), chão contínuo e animações.
Uso: python tools/cenarios/montar_proto_p1.py  ->  assets/stages/proto_ntsd/p1/ + data/stages/proto_ntsd.json
Jogar: ?fase=proto_ntsd&personagem=naruto (não entra no menu; o Campo de verdade não muda)."""
import json, os
import numpy as np
from PIL import Image

ORIG, SAIDA = 'efeitos cenarios/proto_ntsd', 'assets/stages/proto_ntsd/p1'
os.makedirs(SAIDA, exist_ok=True)
# reaproveita sem_emenda() e cores() do protótipo anterior
_base = open('tools/cenarios/montar_proto_ntsd.py', encoding='utf-8').read()
exec('def sem_emenda' + _base.split('def sem_emenda')[1].split('tex = Image.open')[0])

W, PE = 2000, 208


def abrir(n):
    return Image.open(f'{ORIG}/{n}.png').convert('RGB')


def magenta(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r > 120) & (b > 120) & (g < 120) & (r - g > 50) & (b - g > 50)


def peca(folha, caixa, escala, aparar=True):
    a = np.array(folha.crop(caixa)).astype(int)
    cheio = ~magenta(a)
    im = Image.fromarray(np.dstack([a * cheio[..., None], cheio * 255]).astype(np.uint8), 'RGBA')
    if aparar:
        im = im.crop(im.getbbox())
    w, h = round(im.width * escala), round(im.height * escala)
    q = np.array(im.convert('RGBa').resize((w, h), Image.LANCZOS).convert('RGBA'))
    q[..., 3] = np.where(q[..., 3] > 127, 255, 0)
    return Image.fromarray(q, 'RGBA')


# ---------- planos distantes (parallax 0,35) ----------
fundo = abrir('proto_p1_fundo')
ceu = cores(sem_emenda(fundo.crop((0, 0, 1536, 508)).resize((691, 229), Image.LANCZOS)), 96)
ceu.save(f'{SAIDA}/ceu.png')
a = np.array(ceu).astype(int)                      # copas da frente do fundo: tudo abaixo do 1º verde de folha de cada coluna
verde = (a[..., 1] > a[..., 2] + 14) & (np.arange(a.shape[0])[:, None] > 125)
topo_copa = np.where(verde.any(0), verde.argmax(0), a.shape[0] - 40)
topo_copa = np.array([np.median(np.take(topo_copa, range(i - 4, i + 5), mode='wrap')) for i in range(a.shape[1])]).astype(int)
alfa = (np.arange(a.shape[0])[:, None] >= topo_copa[None, :] + 6) * 255
Image.fromarray(np.dstack([a, alfa]).astype(np.uint8), 'RGBA').save(f'{SAIDA}/copas.png')
monte = peca(fundo, (0, 514, 1536, 1024), .31)
monte.save(f'{SAIDA}/hokages.png')

# ---------- marcos e módulos ----------
marcos, mod = abrir('proto_p1_marcos'), abrir('proto_p1_modulos')
P = {'galpao': peca(marcos, (60, 20, 800, 455), .40), 'troncos': peca(marcos, (890, 80, 1500, 420), .31),
     'memorial': peca(marcos, (110, 580, 620, 995), .28), 'arvore': peca(marcos, (690, 452, 1470, 1000), .40),
     'barranco': peca(mod, (10, 66, 570, 244), .33), 'barranco_cerca': peca(mod, (572, 66, 1090, 244), .34),
     'moitas': peca(mod, (1094, 66, 1530, 244), .31), 'alvo': peca(mod, (300, 270, 480, 570), .30),
     'toras': peca(mod, (600, 360, 1280, 570), .29)}

meio = Image.new('RGBA', (W, 360))


def por(nome, x, pe=PE, esc=1.0, nevoa=0.0):
    q = P[nome]
    if esc != 1:
        q = q.resize((round(q.width * esc), round(q.height * esc)), Image.NEAREST)
    if nevoa:
        n = np.array(q)
        n[..., :3] = (n[..., :3] * (1 - nevoa) + np.array([90, 150, 150]) * nevoa).astype(np.uint8)
        q = Image.fromarray(n, 'RGBA')
    y = pe - q.height
    meio.alpha_composite(q, (max(x, 0), max(y, 0)), (max(-x, 0), max(-y, 0)))     # copa que passa do alto é cortada


# fileira de trás (a beira da clareira): barrancos e moitas repetidos, levemente esmaecidos
x, i = -30, 0
while x < W:
    n = ('barranco', 'moitas', 'barranco_cerca', 'barranco', 'moitas')[i % 5]
    por(n, x, PE - 6, nevoa=.14)
    x += P[n].width - 26
    i += 1
por('arvore', -155)                 # trecho 1: a árvore da entrada e o galpão de armas
por('galpao', 70)
por('toras', 362, PE + 1)
por('alvo', 790)                    # trecho 2: os três troncos do teste dos guizos
por('troncos', 885, PE + 2)
por('barranco_cerca', 1085)
por('arvore', 1255, PE, .9)         # trecho 3: a pedra memorial entre as árvores
por('alvo', 1545, PE - 2, .85)
por('memorial', 1650, PE + 2)
por('moitas', 1800)
por('arvore', 1840)

# ---------- chão: uma superfície só ----------
terra = abrir('proto_p1_terra').resize((760, 250), Image.LANCZOS)
lad = np.array(cores(sem_emenda(terra, 120), 64)).astype(float)
ALTO = 166
y0 = 360 - ALTO
chao = np.tile(lad[50:50 + ALTO], (1, W // lad.shape[1] + 2, 1))[:, :W]
rng = np.random.default_rng(11)


def mancha(colunas, linhas, larg, alt):
    return np.array(Image.fromarray((rng.random((linhas, colunas)) * 255).astype(np.uint8)).resize((larg, alt), Image.BICUBIC)) / 255.0


chao *= (.91 + .18 * mancha(34, 4, W, ALTO))[..., None]              # quebra a repetição
chao *= np.r_[np.linspace(.72, 1.0, 30), np.ones(ALTO - 30)][:, None, None]
beira = (mancha(300, 1, W, 1)[0] * 9 + rng.random(W) * 2).astype(int)
alfa = (np.arange(ALTO)[:, None] >= beira[None, :]) * 255
meio.alpha_composite(Image.fromarray(np.dstack([chao.clip(0, 255), alfa]).astype(np.uint8), 'RGBA'), (0, y0))


def sombra(x, y, larg, alt=12, forca=120):
    yy, xx = np.mgrid[0:alt, 0:larg]
    d = np.hypot((xx - larg / 2) / (larg / 2), (yy - alt / 2) / (alt / 2))
    s = np.zeros((alt, larg, 4), np.uint8)
    s[..., 0], s[..., 1], s[..., 3] = 60, 30, (np.clip(1 - d, 0, 1) ** .7 * forca).astype(np.uint8)
    meio.alpha_composite(Image.fromarray(s, 'RGBA'), (max(x, 0), y), (max(-x, 0), 0))


for nome, sx in (('arvore', -155), ('galpao', 70), ('toras', 362), ('alvo', 790), ('troncos', 885), ('barranco_cerca', 1085),
                 ('arvore', 1255), ('memorial', 1650), ('moitas', 1800), ('arvore', 1840)):
    sombra(sx, 199, P[nome].width)
# tufos de capim na beira, para o pé das peças entrar no chão
tufo = peca(mod, (10, 160, 570, 244), .24)
for tx in (30, 190, 470, 700, 1030, 1220, 1500, 1760):
    t = tufo.crop((0, tufo.height - 11, tufo.width, tufo.height)).crop((40, 0, 100, 11))
    meio.alpha_composite(t, (tx, 199))
meio.save(f'{SAIDA}/meio.png', optimize=True)


# ---------- animações ----------
def tira(quadros, nome):
    im = Image.new('RGBA', (quadros[0].width * len(quadros), quadros[0].height))
    for i, q in enumerate(quadros):
        im.paste(q, (i * q.width, 0))
    im.save(f'{SAIDA}/{nome}.png')
    return quadros[0]


band = tira([peca(mod, (p - 18, 612, p + 190, 1004), .29, aparar=False) for p in (150, 514, 874, 1236)], 'bandeira')
ir = Image.open('assets/characters/iruka/parado.png').convert('RGBA')
iru = tira([ir.crop((i * 192, 0, (i + 1) * 192, 136)).resize((round(192 * .7), round(136 * .7)), Image.NEAREST)
            for i in range(4)], 'iruka_ao_fundo')

fixo = {'repetir': False, 'fixo': True, 'semSombra': True, 'balanco': 0}
pe_band, pe_iru = band.getbbox()[3], iru.getbbox()[3]
MONTE = {'x': 345, 'y': 168 - monte.height}
camadas = [{'imagem': f'{SAIDA}/ceu.png', 'rolagem': .35, 'y': -8, 'longe': True},
           {'imagem': f'{SAIDA}/hokages.png', 'rolagem': .35, **MONTE, 'longe': True, **fixo},
           {'imagem': f'{SAIDA}/copas.png', 'rolagem': .35, 'y': -8, 'longe': True},
           {'imagem': f'{SAIDA}/meio.png', 'rolagem': 1, 'x': 0, 'y': 0, **fixo}]
animados = [('bandeira', band, 575, PE + 6 - pe_band, 6), ('bandeira', band, 1110, PE + 6 - pe_band, 7),
            ('iruka_ao_fundo', iru, 610, PE + 4 - pe_iru, 5)]
for n, q, x, y, fps in animados:
    camadas.append({'imagem': f'{SAIDA}/{n}.png', 'rolagem': 1, 'x': x, 'y': y, 'animacao': {'quadros': 4, 'fps': fps}, **fixo})

campo = json.load(open('data/stages/campo_treinamento.json', encoding='utf-8'))
p = campo['partes'][0]
fase = {'id': 'proto_ntsd', 'nome': 'Prévia: Campo, parte 1', 'subtitulo': 'só para avaliar o visual', 'largura': W,
        'chao': campo['chao'], 'ceu': ['#2f86e0', '#7fc4f0'], 'tempoPar': campo['tempoPar'],
        'recompensa': {'ryo': 0, 'bonusPrimeiraVez': 0}, 'ondas': p['ondas'], 'objetos': p.get('objetos', []),
        'itensChao': p.get('itensChao', []), 'clima': p.get('clima'), 'camadas': camadas}
json.dump(fase, open('data/stages/proto_ntsd.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=2)

# prévia do mapa inteiro (sem parallax)
previa = Image.new('RGBA', (W, 360))
for c in camadas:
    im = Image.open(c['imagem']).convert('RGBA')
    if c.get('animacao'):
        im = im.crop((0, 0, im.width // 4, im.height))
    if c.get('repetir') is False:
        previa.alpha_composite(im, (max(c.get('x', 0), 0), max(c.get('y', 0), 0)), (max(-c.get('x', 0), 0), max(-c.get('y', 0), 0)))
    else:
        for x in range(0, W, im.width):
            y = c.get('y', 0)
            previa.alpha_composite(im, (x, max(y, 0)), (0, max(-y, 0)))
previa.convert('RGB').save('efeitos cenarios/previa_campo_p1_ntsd.png')
print({n: q.size for n, q in P.items()}, monte.size)
