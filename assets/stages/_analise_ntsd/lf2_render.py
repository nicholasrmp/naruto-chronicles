# Renderiza um bg.dat do LF2/NTSD como o jogo mostra (794x550; painel de 128 px no topo).
# Uso: python lf2_render.py <raiz_ntsd_extracted> <saida.png> <pasta> [<pasta> ...]
import sys, os, re
import numpy as np
from PIL import Image, ImageDraw

RAIZ, SAIDA, PASTAS = sys.argv[1], sys.argv[2], sys.argv[3:]
TW, TH, PAINEL = 794, 550, 128
cache = {}

def carregar(arq, chave_preto):
    k = (arq, chave_preto)
    if k not in cache:
        im = Image.open(os.path.join(RAIZ, 'app', arq.replace('\\', '/'))).convert('RGB')
        a = np.array(im)
        alfa = np.full(a.shape[:2], 255, np.uint8)
        if chave_preto:
            alfa[(a.sum(2) == 0)] = 0
        cache[k] = Image.fromarray(np.dstack([a, alfa]))
    return cache[k]

def ler(pasta):
    t = open(os.path.join(RAIZ, '_decodificado', f'bg__sys__{pasta}__bg.dat.txt'), encoding='utf-8').read().replace('\r', '')
    W = int(re.search(r'width:\s*(\d+)', t).group(1))
    z = list(map(int, re.search(r'zboundary:\s*(\d+)\s+(\d+)', t).groups()))
    nome = re.search(r'name:\s*(\S+)', t).group(1)
    camadas = []
    for bl in re.findall(r'layer:(.*?)layer_end', t, re.S):
        m = re.search(r'(bg\S+?\.bmp)', bl, re.I)
        if not m: continue
        g = lambda k, d=0: int(mm.group(1)) if (mm := re.search(r'(?<![A-Za-z_])' + k + r':\s*(-?\d+)', bl)) else d
        camadas.append(dict(arq=m.group(1), transp=g('transparency'), w=g('width', W), x=g('x'), y=g('y'),
                            loop=g('loop'), cc=g('cc'), c1=g('c1'), c2=g('c2')))
    return nome, W, z, camadas

def quadro(pasta, cam, t=0):
    nome, W, z, camadas = ler(pasta)
    tela = Image.new('RGBA', (TW, TH), (255, 0, 255, 255))
    for c in camadas:
        if c['cc'] and not (c['c1'] <= t % c['cc'] <= c['c2']): continue
        try: im = carregar(c['arq'], c['transp'] == 1)
        except Exception as e: continue
        fator = (c['w'] - TW) / (W - TW) if W > TW else 0
        x0 = c['x'] - cam * fator
        xs = [x0]
        if c['loop']:
            k = -int((x0 + im.width) // c['loop']) - 1
            xs = [x0 + (k + i) * c['loop'] for i in range(0, 40)]
        for xx in xs:
            if xx > TW or xx + im.width < 0: continue
            tela.alpha_composite(im, (int(round(xx)), c['y'])) if 0 <= int(round(xx)) and int(round(xx)) + im.width <= TW and c['y'] >= 0 and c['y'] + im.height <= TH else colar(tela, im, int(round(xx)), c['y'])
    d = ImageDraw.Draw(tela)
    d.rectangle((0, 0, TW, PAINEL - 1), fill=(0, 0, 0, 150))
    for zz in z: d.line((0, zz, TW, zz), fill=(255, 0, 0, 255))
    # bonecos de 80 px (tamanho típico de lutador do LF2/NTSD) nos dois limites de profundidade
    for bx, zz in ((300, z[0]), (480, z[1])):
        d.rectangle((bx - 15, zz - 80, bx + 15, zz), fill=(255, 140, 26, 255), outline=(0, 0, 0, 255))
    d.text((6, 6), f'{pasta} ({nome}) largura={W} z={z[0]}-{z[1]} cam={cam}', fill=(255, 255, 0, 255))
    return tela

def colar(tela, im, x, y):
    # recorte manual para imagens que passam da borda
    sx0, sy0 = max(0, -x), max(0, -y)
    sx1, sy1 = min(im.width, TW - x), min(im.height, TH - y)
    if sx1 <= sx0 or sy1 <= sy0: return
    tela.alpha_composite(im.crop((sx0, sy0, sx1, sy1)), (x + sx0, y + sy0))

quadros = []
for p in PASTAS:
    nome, W, z, _ = ler(p)
    for cam in sorted({0, max(0, (W - TW) // 2), max(0, W - TW)}):
        quadros.append(quadro(p, cam).convert('RGB').resize((397, 275)))
cols = 3
lin = (len(quadros) + cols - 1) // cols
m = Image.new('RGB', (397 * cols, 275 * lin), (20, 20, 20))
for i, q in enumerate(quadros): m.paste(q, ((i % cols) * 397, (i // cols) * 275))
m.save(SAIDA)
print(SAIDA, m.size)
