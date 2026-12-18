"""FRENTE CENÁRIOS — base dos mapas no "estilo NTSD" em tamanho 5x (13/12/2026).
Recorte das folhas magenta, fundo com parallax, chão contínuo, distribuição dos marcos sem repetição, blocos de 2000 px
e a redistribuição do jogo (ondas 3x; caixas, itens e bichos na mesma densidade). Usado por montar_ntsd.py."""
import copy
import json
import os
import shutil

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage

ORIG = 'efeitos cenarios/ntsd'
PROTO = 'efeitos cenarios/proto_ntsd'
PE = 208                       # linha do pé do cenário
Y0, ALTO = 194, 166            # faixa do chão pintado
BLOCO = 2000                   # largura de cada pedaço do plano do meio
FIXO = {'repetir': False, 'fixo': True, 'semSombra': True, 'balanco': 0}


# ---------------------------------------------------------------- imagens
def sem_emenda(im, sobra=80):
    """vira um ladrilho horizontal: costura o fim no começo pelo caminho de menor diferença."""
    a = np.array(im.convert('RGB')).astype(float)
    h, w, _ = a.shape
    esq, dire = a[:, :sobra], a[:, w - sobra:]
    custo = ((esq - dire) ** 2).sum(-1)
    ac = custo.copy()
    for y in range(1, h):
        ac[y] += np.minimum(np.minimum(np.r_[1e18, ac[y - 1, :-1]], ac[y - 1]), np.r_[ac[y - 1, 1:], 1e18])
    corte = np.zeros(h, int)
    corte[-1] = int(ac[-1].argmin())
    for y in range(h - 2, -1, -1):
        c = corte[y + 1]
        ini = max(c - 1, 0)
        corte[y] = ini + int(ac[y, ini:c + 2].argmin())
    saida = a[:, :w - sobra].copy()
    for y in range(h):
        x = corte[y]
        saida[y, :x] = dire[y, :x]
    return Image.fromarray(saida.clip(0, 255).astype(np.uint8))


def cores(im, n):
    return im.convert('RGB').quantize(n, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')


def magenta(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r > 120) & (b > 120) & (g < 120) & (r - g > 50) & (b - g > 50)


def sem_rosa(a):
    """tira o reflexo do fundo magenta que o gerador deixa na grama e nas bordas."""
    a = a.copy()
    m = np.minimum(a[..., 0] - a[..., 1], a[..., 2] - a[..., 1])
    s = np.where(m > 18, m - 6, 0)
    a[..., 0] = np.clip(a[..., 0] - (s * .9).astype(int), 0, 255)
    a[..., 2] = np.clip(a[..., 2] - (s * .7).astype(int), 0, 255)
    return a


def reduzir(rgba, altura=None, largura_max=None, escala=None):
    w, h = rgba.size
    e = escala or altura / h
    if largura_max and w * e > largura_max:
        e = largura_max / w
    q = np.array(rgba.convert('RGBa').resize((max(1, round(w * e)), max(1, round(h * e))), Image.LANCZOS).convert('RGBA'))
    q[..., 3] = np.where(q[..., 3] > 127, 255, 0)
    return Image.fromarray(q, 'RGBA')


def rgba_de(a, cheio):
    return Image.fromarray(np.dstack([a * cheio[..., None], cheio * 255]).astype(np.uint8), 'RGBA')


def recorte(arquivo, caixa, altura=None, largura_max=None, escala=None, aparar=True, distante=False):
    a = np.array(Image.open(arquivo).convert('RGB').crop(caixa)).astype(int)
    cheio = ~magenta(a)
    if distante:                                            # halo de névoa sobre o magenta fica rosado: sai junto
        cheio &= ~((a[..., 0] - a[..., 1] > 30) & (a[..., 2] - a[..., 1] > 30))
        a = sem_rosa(a)
    im = rgba_de(a, cheio)
    if aparar:
        im = im.crop(im.getbbox())
    if distante:                                            # laterais somem aos poucos; 1 px de franja fora
        q = np.array(im)
        dentro = ndimage.binary_erosion(q[..., 3] > 0, iterations=1)
        larg = max(q.shape[1] // 5, 32)
        rampa = np.clip(np.minimum(np.arange(q.shape[1]), np.arange(q.shape[1])[::-1]) / larg, 0, 1)
        rampa = np.ceil(rampa * 6) / 6
        q[..., 3] = (q[..., 3] * dentro * rampa[None, :]).astype(np.uint8)
        im = Image.fromarray(q, 'RGBA')
    return reduzir(im, altura, largura_max, escala)


def folha(arquivo, nomes, alturas, largura_max=330, linhas=2, vazado=()):
    """folha de 3 colunas x `linhas`: cada peça é o conjunto de manchas cujo centro cai na célula (assim o que passa da célula não é cortado)."""
    a = np.array(Image.open(arquivo).convert('RGB')).astype(int)
    cheio = ~magenta(a)
    original = a.copy()
    a = sem_rosa(a)
    rot, n = ndimage.label(ndimage.binary_dilation(cheio, iterations=3))
    h, w = cheio.shape
    celulas = {}
    for i, fatia in enumerate(ndimage.find_objects(rot), 1):
        if (rot[fatia] == i).sum() < 250:
            continue
        cy, cx = (fatia[0].start + fatia[0].stop) / 2, (fatia[1].start + fatia[1].stop) / 2
        celulas.setdefault((min(int(cy / (h / linhas)), linhas - 1), min(int(cx / (w / 3)), 2)), []).append(i)
    pecas = {}
    for k, nome in enumerate(nomes):
        ids = celulas.get((k // 3, k % 3))
        if not ids:
            raise SystemExit(f'{arquivo}: célula {k} ({nome}) vazia — conferir a folha')
        mascara = cheio & np.isin(rot, ids)
        if nome in vazado:                                  # redes e teias: o magenta vaza pelos furos
            mascara &= ~((original[..., 0] - original[..., 1] > 28) & (original[..., 2] - original[..., 1] > 28))
        im = rgba_de(a, mascara)
        pecas[nome] = reduzir(im.crop(im.getbbox()), alturas[nome], largura_max)
    return pecas


def mancha(rng, colunas, linhas, larg, alt):
    return np.array(Image.fromarray((rng.random((linhas, colunas)) * 255).astype(np.uint8)).resize((larg, alt), Image.BICUBIC)) / 255.0


# ---------------------------------------------------------------- planos distantes
def divisa(arquivo):
    """linha em que acaba o céu e começa a metade magenta (o gerador não respeita exatamente o meio)."""
    a = np.array(Image.open(arquivo).convert('RGB')).astype(int)
    linhas = magenta(a).mean(1)
    return int(np.argmax((linhas > .6) & (np.arange(a.shape[0]) > 300)))


def veu(a, cor, forca, saturacao=1.0):
    """perspectiva de ar: puxa as cores para a cor do horizonte e tira saturação."""
    a = a.astype(float)
    cinza = (a @ np.array([.3, .59, .11]))[..., None]
    a = cinza + (a - cinza) * saturacao
    return (a * (1 - forca) + np.array(cor, float) * forca).clip(0, 255).astype(np.uint8)


def fundo_distante(arquivo, destino, caixa=None, linha=None, lua=False):
    """céu+morros (ceu.png, quase parado) e a fileira de copas (copas.png, espelhada para andar sem emenda). Devolve a cor do horizonte."""
    im = Image.open(arquivo).convert('RGB').crop(caixa or (0, 0, 1536, divisa(arquivo) - 3)).resize((691, 229), Image.LANCZOS)
    im = im.filter(ImageFilter.MedianFilter(3))                 # fundo longe não tem detalhe fino
    a = np.array(im).astype(int)
    bruma = [int(v) for v in np.median(a[104:132].reshape(-1, 3), axis=0)]
    ceu = cores(Image.fromarray(veu(a, bruma, .10, .92)), 64)
    if lua:                                                  # a lua guarda o desenho original (o filtro a deixava chapada)
        o = np.array(Image.open(arquivo).convert('RGB').crop(caixa or (0, 0, 1536, divisa(arquivo) - 3)).resize((691, 229), Image.LANCZOS))
        claro = (o[..., 0] > 140) & (o[..., 1] > 175) & (o[..., 2] > 210) & (np.arange(o.shape[0])[:, None] < 110)
        rot, n = ndimage.label(claro)
        if n:
            maior = 1 + int(np.argmax([(rot == i).sum() for i in range(1, n + 1)]))
            disco = ndimage.binary_fill_holes(ndimage.binary_dilation(rot == maior, iterations=2))
            c = np.array(ceu.convert('RGB'))
            c[disco] = o[disco]
            ceu = Image.fromarray(c)
    ceu.save(f'{destino}/ceu.png', optimize=True)
    verde = (a[..., 1] > a[..., 2] + 14) & (np.arange(a.shape[0])[:, None] > 125)
    topo = np.where(verde.any(0), verde.argmax(0), a.shape[0] - 40).astype(float)
    if linha or verde.any(0).mean() < .7:                       # noite e névoa não têm verde para medir
        topo = np.full(a.shape[1], float(linha or 156))
    topo = np.array([np.median(np.take(topo, range(i - 14, i + 15), mode='wrap')) for i in range(a.shape[1])])
    rng = np.random.default_rng(len(arquivo))
    contorno = topo + 10                                        # copas redondas de tamanhos diferentes, sem topo de régua nem onda
    x = 0
    while x < a.shape[1]:
        r = int(rng.integers(6, 17))
        sobe = float(rng.uniform(0, 9))
        for dx in range(-r, r + 1):
            i = (x + dx) % a.shape[1]
            contorno[i] = min(contorno[i], topo[i] + 10 - sobe - (r * r - dx * dx) ** .5 * .7)
        x += int(rng.integers(r, r * 2))
    contorno = (contorno + rng.integers(-1, 2, a.shape[1])).astype(int)
    alfa = (np.arange(a.shape[0])[:, None] >= contorno[None, :]) * 255
    rgb = np.array(cores(Image.fromarray(veu(a, bruma, .20, .82)), 48))
    faixa = np.dstack([rgb, alfa]).astype(np.uint8)
    Image.fromarray(np.hstack([faixa, faixa[:, ::-1]]), 'RGBA').save(f'{destino}/copas.png', optimize=True)
    return bruma


# ---------------------------------------------------------------- plano do meio
class Meio:
    def __init__(self, largura, pecas):
        self.W, self.P = largura, pecas
        self.im = Image.new('RGBA', (largura, 360))
        self.marcas = []                                   # (nome, x esquerdo, largura) para sombra e interativos
        self.bruma = (90, 150, 150)

    def colar(self, im, x, y):
        if x >= self.W or y >= 360 or x + im.width <= 0:
            return
        self.im.alpha_composite(im, (max(x, 0), max(y, 0)), (max(-x, 0), max(-y, 0)))

    def por(self, nome, x, pe=PE, nevoa=0.0, sombra=True, espelhar=False, escala=1.0):
        q = self.P[nome]
        if escala != 1.0:
            q = reduzir(q, escala=escala)
        if espelhar:
            q = q.transpose(Image.FLIP_LEFT_RIGHT)
        if nevoa:
            n = np.array(q)
            n[..., :3] = (n[..., :3] * (1 - nevoa) + np.array(self.bruma) * nevoa).astype(np.uint8)
            q = Image.fromarray(n, 'RGBA')
        self.colar(q, int(x), int(pe - q.height))
        if sombra:
            self.marcas.append((nome, int(x), q.width))
        return q.width

    def arvoredo(self, ordem, semente=2, passo=(560, 1100), pe=PE - 2):
        """poucas árvores atrás, todas as espécies antes de repetir, cada uma de um tamanho."""
        rng = np.random.default_rng(semente)
        x, fila = int(rng.integers(120, 420)), []
        while x < self.W:
            if not fila:
                fila = list(rng.permutation(ordem))
            self.por(str(fila.pop()), x, pe, nevoa=.34, sombra=False, espelhar=bool(rng.integers(2)), escala=float(rng.uniform(.78, 1.12)))
            x += int(rng.integers(*passo))

    def fileira(self, ordem, pe=PE - 6, semente=1, vao=0):
        """moitas em pequenos grupos, com respiro grande entre eles para o fundo aparecer."""
        rng = np.random.default_rng(semente)
        x, fila = int(rng.integers(0, 120)), []
        while x < self.W:
            for _ in range(int(rng.integers(1, 4))):
                if not fila:
                    fila = list(rng.permutation(ordem))
                w = self.por(str(fila.pop()), x, pe + int(rng.integers(-2, 3)), nevoa=.14, sombra=False,
                             espelhar=bool(rng.integers(2)), escala=float(rng.uniform(.72, 1.08)))
                x += int(w * .72)
            x += int(rng.integers(90, 300))

    def faixa(self, im, base):
        x, k = 0, 0
        while x < self.W:
            self.colar(im.transpose(Image.FLIP_LEFT_RIGHT) if k % 2 else im, x, base - im.height)
            x += im.width
            k += 1

    def chao(self, arquivo, caixa=None, semente=3):
        ACIMA = 24
        ALT_C = ALTO + ACIMA
        t = Image.open(arquivo).convert('RGB')
        if caixa:
            t = t.crop(caixa)
        lad = np.array(cores(t.resize((1100, 340), Image.LANCZOS), 48)).astype(float)
        rng = np.random.default_rng(semente)
        SEG, EMENDA = 420, 220
        c = np.zeros((ALT_C, self.W + SEG + EMENDA, 3))
        x = 0
        while x < self.W:
            ox, oy = int(rng.integers(0, lad.shape[1] - SEG - EMENDA)), int(rng.integers(8, lad.shape[0] - ALT_C - 8))
            p = lad[oy:oy + ALT_C, ox:ox + SEG + EMENDA]
            if x:                                            # fusão longa e contínua (o sorteio pixel a pixel virava confete)
                ondula = (mancha(rng, 3, 5, EMENDA, ALT_C) - .5) * .5
                w = np.clip(np.arange(EMENDA) / EMENDA + ondula, 0, 1)[..., None]
                c[:, x:x + EMENDA] = c[:, x:x + EMENDA] * (1 - w) + p[:, :EMENDA] * w
                c[:, x + EMENDA:x + SEG + EMENDA] = p[:, EMENDA:]
            else:
                c[:, :SEG + EMENDA] = p
            x += SEG
        c = c[:, :self.W]
        c *= (.93 + .14 * mancha(rng, self.W // 90, 4, self.W, ALT_C))[..., None]
        c *= np.r_[np.full(ACIMA, .78), np.linspace(.78, 1.0, 30), np.ones(ALT_C - ACIMA - 30)][:, None, None]
        c = np.array(cores(Image.fromarray(c.clip(0, 255).astype(np.uint8)), 64)).astype(float)

        # beira: montes de terra de larguras e alturas diferentes, mais baixos onde há construção, com contorno e tufos
        verde = np.array(self.im.crop((0, Y0 - 16, self.W, Y0 + 2)))
        px = verde[verde[..., 3] > 0][:, :3].astype(float)
        px = px[np.argsort(px @ np.array([.3, .59, .11]))] if len(px) else np.array([[60., 80, 40], [90, 120, 60], [130, 160, 80]])
        esc, med, cla = px[len(px) // 10], px[len(px) // 2], px[len(px) * 4 // 5]
        sobe = np.full(self.W, 1.0)
        x = int(rng.integers(0, 30))
        while x < self.W:
            me, md, alto = int(rng.integers(10, 60)), int(rng.integers(10, 60)), float(rng.choice([2, 4, 6, 9, 12], p=[.2, .25, .25, .2, .1]))
            for dx in range(-me, md + 1):
                q = abs(dx) / (me if dx < 0 else md)
                if 0 <= x + dx < self.W:
                    sobe[x + dx] = max(sobe[x + dx], 1 + alto * (1 - q ** 2))
            x += int(rng.integers(24, 120))
        for nome, mx, larg in self.marcas:
            sobe[max(mx - 4, 0):mx + larg + 4] = np.minimum(sobe[max(mx - 4, 0):mx + larg + 4], 3)
        topo = np.round(Y0 + 6 - sobe + rng.integers(0, 2, self.W)).astype(int) - (Y0 - ACIMA)
        linhas = np.arange(ALT_C)[:, None]
        fundura = linhas - topo[None, :]
        rgb = c.copy()
        rgb[(fundura == 0)] = esc * .7
        meio_tom = (fundura == 1) | ((fundura == 2) & (rng.random((ALT_C, self.W)) < .5))
        rgb[meio_tom] = rgb[meio_tom] * .45 + med * .55
        alfa = (fundura >= 0) * 255
        x = int(rng.integers(0, 20))
        while x < self.W:                                    # tufos: lâminas curvas, cada um de um tamanho
            for bl in range(int(rng.integers(2, 7))):
                x0 = x + bl * 2
                if x0 >= self.W:
                    break
                alto, curva = int(rng.integers(3, 11)), int(rng.integers(-4, 5))
                for k in range(alto):
                    q = k / max(alto - 1, 1)
                    xx, yy = x0 + int(round(curva * q * q)), int(topo[x0]) + 1 - k
                    if 0 <= xx < self.W and 0 <= yy < ALT_C:
                        rgb[yy, xx] = esc if k < 2 else med if q < .7 else cla
                        alfa[yy, xx] = 255
            x += int(rng.integers(14, 90))
        self.im.alpha_composite(Image.fromarray(np.dstack([rgb.clip(0, 255), alfa]).astype(np.uint8), 'RGBA'), (0, Y0 - ACIMA))

    def sombra(self, x, larg, y=199, alt=12, forca=120):
        yy, xx = np.mgrid[0:alt, 0:larg]
        d = np.hypot((xx - larg / 2) / (larg / 2), (yy - alt / 2) / (alt / 2))
        s = np.zeros((alt, larg, 4), np.uint8)
        s[..., 0], s[..., 1], s[..., 3] = 60, 30, (np.clip(1 - d, 0, 1) ** .7 * forca).astype(np.uint8)
        self.colar(Image.fromarray(s, 'RGBA'), x, y)

    def acabar(self, tufo, destino, passo=270, semente=5):
        for _, x, larg in self.marcas:
            self.sombra(x, larg)
        if tufo is not None:
            rng = np.random.default_rng(semente)
            x = 30
            while x < self.W:
                self.colar(tufo, x, 199)
                x += passo + int(rng.integers(-80, 80))
        camadas = []
        for k, x in enumerate(range(0, self.W, BLOCO)):
            self.im.crop((x, 0, min(x + BLOCO, self.W), 360)).save(f'{destino}/meio{k}.png', optimize=True)
            camadas.append({'imagem': f'{destino}/meio{k}.png', 'rolagem': 1, 'x': x, 'y': 0, **FIXO})
        return camadas


def vagas(largura, n, borda=260, semente=7, folga=.08):
    """centros de n marcos ao longo da parte, com um pouco de irregularidade."""
    rng = np.random.default_rng(semente)
    passo = (largura - 2 * borda) / max(n - 1, 1)
    return [int(borda + passo * i + rng.uniform(-folga, folga) * passo) for i in range(n)]


def tira(quadros, caminho):
    im = Image.new('RGBA', (quadros[0].width * len(quadros), quadros[0].height))
    for i, q in enumerate(quadros):
        im.paste(q, (i * q.width, 0))
    im.save(caminho, optimize=True)


def animado(caminho, x, fps, base):
    """camada animada de 4 quadros com o pé em `base`."""
    im = Image.open(caminho).convert('RGBA')
    pe = im.crop((0, 0, im.width // 4, im.height)).getbbox()[3]
    return {'imagem': caminho, 'rolagem': 1, 'x': int(x), 'y': int(base - pe), 'animacao': {'quadros': 4, 'fps': fps}, **FIXO}


def panorama(camadas, largura, saida, escala=1.0):
    pv = Image.new('RGBA', (largura, 360))
    for c in camadas:
        im = Image.open(c['imagem']).convert('RGBA')
        if c.get('animacao'):
            im = im.crop((0, 0, im.width // 4, im.height))
        x, y = c.get('x', 0), c.get('y', 0)
        if c.get('repetir') is False:
            if x < largura:
                pv.alpha_composite(im, (max(x, 0), max(y, 0)), (max(-x, 0), max(-y, 0)))
        else:
            for x in range(0, largura, im.width):
                pv.alpha_composite(im, (x, max(y, 0)), (0, max(-y, 0)))
    if escala != 1:
        pv = pv.resize((round(largura * escala), round(360 * escala)), Image.LANCZOS)
    pv.convert('RGB').save(saida)


# ---------------------------------------------------------------- jogo (ondas, caixas, itens, bichos)
def mover(obj, dx):
    o = copy.deepcopy(obj)
    if 'x' in o:
        o['x'] = int(o['x'] + dx)
    return o


def expandir_ondas(ondas, larg_nova, trocar=None):
    """cada onda original uma vez; depois das ondas 1, 3... entra uma extra que mistura dois grupos diferentes."""
    seq = []
    for i, o in enumerate(ondas):
        seq.append((i, True))
        if i % 2 == 0 and not o.get('chefe'):
            seq.append((i, False))
    ini, fim = 420, larg_nova - 520
    novas = []
    for k, (i, original) in enumerate(seq):
        o = ondas[i]
        gx = int(ini + (fim - ini) * k / max(len(seq) - 1, 1))
        w = copy.deepcopy(o)
        dx = gx - o['gatilhoX']
        if not original:
            for chave in ('fala', 'itens', 'chefe', 'arena'):
                w.pop(chave, None)
            outra = ondas[min(i + 1, len(ondas) - 1)]
            grupos = [e for e in o['inimigos'][:1] + outra['inimigos'][-1:] if not (e.get('lider') or e.get('multVida') or e.get('chefe'))]
            inimigos = copy.deepcopy(grupos or o['inimigos'][:1])
            for e in inimigos:
                if trocar and e['id'] in trocar:
                    e['id'] = trocar[e['id']]
                e['qtd'] = max(1, min(e.get('qtd', 1), 2))
                e['lado'] = 'ambos'
                for chave in ('entrada', 'x', 'y', 'fxEntrada'):
                    e.pop(chave, None)
            w['inimigos'] = inimigos
        for e in w['inimigos']:
            if 'x' in e:
                e['x'] = int(e['x'] + dx)
        w['gatilhoX'] = gx
        novas.append(w)
    return novas


def repetir_espalhado(lista, larg_orig, vezes, semente=2, sem_segredo=True):
    rng = np.random.default_rng(semente)
    saida = []
    for c in range(vezes):
        for o in lista or []:
            q = mover(o, c * larg_orig)
            if c:
                q['x'] += int(rng.integers(-90, 90))
                if sem_segredo and q.get('secreto'):
                    q.pop('secreto')
                    q.pop('valor', None)
            saida.append(q)
    return saida


def backup(fase_id):
    """guarda o JSON de antes do estilo NTSD e devolve sempre esse original (o montador pode rodar várias vezes)."""
    origem, guardado = f'data/stages/{fase_id}.json', f'data/stages/_antigo/{fase_id}_antes_ntsd.json'
    if not os.path.exists(guardado):
        shutil.copy(origem, guardado)
    return json.load(open(guardado, encoding='utf-8'))


def gravar(fase):
    json.dump(fase, open(f"data/stages/{fase['id']}.json", 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=2)


def suavizar(im, n=40, contorno=True):
    """peça pintada com cara de sprite: tira o grão miúdo sem perder janela nem cor viva, poucas cores e contorno escuro por dentro."""
    q = np.array(im.convert('RGBA'))
    cheio = q[..., 3] > 127
    orig = q[..., :3].astype(float)
    med = np.array(Image.fromarray(q[..., :3]).filter(ImageFilter.MedianFilter(3))).astype(float)
    peso = np.clip((np.abs(orig - med).sum(-1) - 24) / 90, 0, 1)[..., None] * .35     # só o contraste forte volta um pouco
    base = Image.fromarray((med * (1 - peso) + orig * peso).astype(np.uint8))
    pal = np.array(base.quantize(n, method=Image.Quantize.MEDIANCUT, kmeans=6, dither=Image.Dither.NONE).convert('RGB')).astype(float)
    if contorno:
        borda = cheio & ~ndimage.binary_erosion(cheio, iterations=1)
        pal[borda] *= .55
    return Image.fromarray(np.dstack([pal, cheio * 255]).astype(np.uint8), 'RGBA')


def passagem(original, indice, nomes, largura, onde, destino):
    """túnel / caverna / árvore oca do mapa anterior, deslocado para o mapa novo. `nomes` = arquivos a reaproveitar (sem .png).
    A vista distante (rolagem < 1) é colada atrás das aberturas da parede; o chão de ladrilho inteiro vira um trecho com as pontas desfeitas.
    Devolve (camadas, começo, fim) do trecho ocupado."""
    antigas = [copy.deepcopy(c) for c in original['partes'][indice]['camadas'] if c['imagem'].split('/')[-1][:-4] in nomes]
    vista = next((c for c in antigas if c.get('rolagem', 1) < 1), None)
    chao = next((c for c in antigas if c.get('x') is None), None)
    presas = [c for c in antigas if c is not vista and c is not chao]
    faixas = [(c['x'], c['x'] + Image.open(c['imagem']).width) for c in presas]
    a, b = min(f[0] for f in faixas), max(f[1] for f in faixas)
    if vista:
        parede = next(c for c in presas if c['imagem'].endswith('_parede.png'))
        p, v = Image.open(parede['imagem']).convert('RGBA'), Image.open(vista['imagem']).convert('RGBA')
        anim = vista.get('animacao') or {'quadros': 1}
        n = anim['quadros']
        lv = v.width // n
        tudo = Image.new('RGBA', (p.width * n, p.height))
        for q in range(n):
            fundo = Image.new('RGBA', p.size)
            fundo.paste(v.crop((q * lv, 0, (q + 1) * lv, v.height)), (48, 0))
            fundo.alpha_composite(p)
            tudo.paste(fundo, (q * p.width, 0))
        tudo.save(f'{destino}/parede_vista.png', optimize=True)
        parede['imagem'] = f'{destino}/parede_vista.png'
        if n > 1:
            parede['animacao'] = anim
    pisos = [c for c in presas if c['imagem'].endswith('tunel_piso.png')]
    if chao:
        g = Image.open(chao['imagem']).convert('RGBA')
        x0, x1 = a + 200, b - 200
        q = g.crop((x0 % g.width, 0, x0 % g.width + (x1 - x0), g.height))
        q = np.array(q)
        q[..., :3] = (q[..., :3] * 1.3).clip(0, 255)        # o chão de dentro era bem mais escuro que o de fora novo
        novo = {'imagem': f'{destino}/piso_dentro.png', 'rolagem': 1, 'x': x0, 'y': chao.get('y', 198), **FIXO}
        Image.fromarray(q, 'RGBA').save(novo['imagem'], optimize=True)
        presas.insert(0, novo)
        pisos.append(novo)
    for c in pisos:                                          # as pontas do piso se dissolvem no chão de fora
        q = np.array(Image.open(c['imagem']).convert('RGBA'))
        rampa = np.clip((np.minimum(np.arange(q.shape[1]), np.arange(q.shape[1])[::-1]) - 30) / 230, 0, 1)
        rampa = rampa * rampa * (3 - 2 * rampa)
        q[..., 3] = (q[..., 3] * rampa[None, :]).astype(np.uint8)
        c['imagem'] = f'{destino}/piso_dentro.png'
        Image.fromarray(q, 'RGBA').save(c['imagem'], optimize=True)
    dx = int(largura * onde - (a + b) / 2)
    for c in presas:
        c['x'] += dx
    return presas, a + dx, b + dx
