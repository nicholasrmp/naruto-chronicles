"""FRENTE 5 — monta a fase 10, Floresta da Perseguição (Naruto atrás do Gaara depois da invasão), a partir das imagens do ChatGPT
(efeitos cenarios/floresta_gaara_*.png). Esboço aprovado: efeitos cenarios/floresta_gaara/esboco_v1_*.png.
Trechos: A floresta gigante (troncos enormes, copa como teto) | B por dentro de uma árvore caída oca | C clareira tomada pela areia.
Camadas (assets/stages/floresta_gaara/):
  longe.png — a mata funda (peça 1, verde) emendada com a mata partida pela areia (peça 2), rolagem < 1;
  perto.png — rolagem 1, transparente: troncos gigantes, copa pendurada, a árvore oca (trecho B), troncos partidos com garras
              de areia, toco na areia, samambaias, pedra e tronco caído;
  chao.png  — terra (A), madeira do oco (B) e areia (C, escorre da mata para a frente aos poucos), borda irregular cobrindo o pé da mata.
Uso: python tools/cenarios/montar_floresta_gaara.py"""
import json
import math
import os
import sys

import numpy as np
from PIL import Image
from scipy import ndimage as nd

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORIG = os.path.join(RAIZ, 'efeitos cenarios')
SAIDA = os.path.join(RAIZ, 'assets', 'stages', 'floresta_gaara')
L = 2400
BASE = 200                 # y (tela) do pé da mata / topo do chão
H_LONGE = 214              # a mata distante vai de y 0 a 214 (o chão cobre o pé)
X_B0 = 820                 # boca de entrada da árvore oca
X_AREIA = 1500             # a areia começa a tomar o chão
AREIA_LARG = 200           # em quantos px a areia cobre o chão inteiro
ESC_TRONCO = 0.42          # troncos gigantes: corpo ~92 px (um lutador de largura), sobem além do topo da tela
ESC_OBJ = 0.30             # samambaias, pedra, tronco caído
ESC_COPA = 0.27            # copa pendurada (folhas até y ~78, cipós até ~93)
TOPO = 24                  # a borda do chão sobe até 24 px acima de BASE em montinhos (cobre o pé da mata e as raízes)
ALTO_CHAO = 360 - BASE + TOPO


def versao(nome):
    vs = [f for f in os.listdir(ORIG) if f.startswith(nome + '_v') and f.endswith('.png') and f[len(nome) + 2:-4].isdigit()]
    vs.sort(key=lambda f: int(f[len(nome) + 2:-4]))
    return os.path.join(ORIG, vs[-1])


def abrir(nome):
    return np.array(Image.open(versao('floresta_gaara_' + nome)).convert('RGB')).astype(float)


def magenta(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r > 140) & (b > 140) & (g < 150)


def cruzar(a, b, n):
    t = np.linspace(0, 1, n)[None, :, None]
    meio = a[:, -n:] * (1 - t) + b[:, :n] * t
    return np.concatenate([a[:, :-n], meio, b[:, n:]], 1)


def quantizar(im, n):
    if im.mode == 'RGBA':
        rgb = im.convert('RGB').quantize(n, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
        return Image.fromarray(np.dstack([np.array(rgb), np.array(im)[..., 3]]), 'RGBA')
    return im.quantize(n, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')


# ---------------- camada distante ----------------
def longe():
    p1, p2 = abrir('longe1'), abrir('longe2')
    a = cruzar(p1, p2, 80)
    s = H_LONGE / a.shape[0]
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize((round(a.shape[1] * s), H_LONGE), Image.LANCZOS)
    arr = np.array(im).astype(float)
    # mata distante um pouco mais apagada que os troncos de perto (névoa verde em A, poeira na C)
    t = np.clip((np.arange(arr.shape[1]) - arr.shape[1] * 0.45) / (arr.shape[1] * 0.2), 0, 1)[None, :, None]
    nevoa = np.array([150, 176, 140]) * (1 - t) + np.array([214, 190, 140]) * t
    c = arr.mean(2, keepdims=True)
    arr = c + (arr - c) * 0.85
    arr = arr * 0.86 + nevoa * 0.14
    return quantizar(Image.fromarray(arr.clip(0, 255).astype(np.uint8)), 64), s


# ---------------- recortes com fundo magenta ----------------
def rgba_de(sub):
    m = magenta(sub)
    return np.dstack([sub, (~m) * 255.0]).astype(np.uint8)


def reduzir(rgba, esc):
    im = Image.fromarray(rgba, 'RGBA')
    im = im.resize((max(1, round(im.width * esc)), max(1, round(im.height * esc))), Image.LANCZOS)
    r = np.array(im)
    r[..., 3] = np.where(r[..., 3] > 140, 255, 0)
    rr, gg, bb = r[..., 0].astype(int), r[..., 1].astype(int), r[..., 2].astype(int)
    r[..., 3][(rr > gg + 40) & (bb > gg + 40)] = 0          # halo rosado
    return r


def aparar(r):
    ys = np.where(r[..., 3].any(1))[0]
    xs = np.where(r[..., 3].any(0))[0]
    return Image.fromarray(r[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1], 'RGBA')


def sem_soltos(im, area=40):
    r = np.array(im)
    lab, n = nd.label(r[..., 3] > 0)
    if n:
        tam = nd.sum(np.ones_like(lab), lab, range(1, n + 1))
        for i, t in enumerate(tam, 1):
            if t < area:
                r[lab == i, 3] = 0
    return Image.fromarray(r, 'RGBA')


def objetos(folha):
    """separa as 7 peças da folha (componentes grandes, da esquerda para a direita). O 2º tronco tem um galho que passa por cima
    do tronco partido: o galho fica com o 2º tronco (a parte de cima da caixa) e o tronco partido começa na sua própria base."""
    m = ~magenta(folha)
    lab, n = nd.label(nd.binary_closing(m, iterations=2))
    sl = nd.find_objects(lab)
    pecas = []
    for i, s in enumerate(sl, 1):
        area = (lab[s] == i).sum()
        if area > 4000:
            pecas.append((s[1].start, i, s))
    pecas.sort()
    out = []
    for _, i, s in pecas:
        sub = folha[s].copy()
        so = (lab[s] == i)
        r = rgba_de(sub)
        r[..., 3][~so] = 0
        out.append((r, s))
    return out


# ---------------- camada de perto ----------------
def colar(dst, peca, cx, pe):
    """cola a peça com o centro em cx e a base em y=pe (o que passa do topo é cortado)."""
    x = cx - peca.width // 2
    y = pe - peca.height
    if y < 0:
        peca = peca.crop((0, -y, peca.width, peca.height))
        y = 0
    dst.alpha_composite(peca, (x, y))


def copa(largura):
    a = abrir('copa')
    r = reduzir(rgba_de(a), ESC_COPA)
    ys = np.where(r[..., 3].any(1))[0]
    r = r[:ys[-1] + 1]
    w = r.shape[1]
    # repete SEM espelho: segunda passada deslocada meia largura, emenda de 30 px misturando só onde as duas têm folha
    tira = r.astype(float)
    k = 0
    while tira.shape[1] < largura + w:
        desl = [w // 3, (2 * w) // 3, w // 5, (3 * w) // 5][k % 4]
        k += 1
        b = r[:, desl:].astype(float)
        n = 30
        t = np.linspace(0, 1, n)[None, :, None]
        ea, eb = tira[:, -n:], b[:, :n]
        meio = ea * (1 - t) + eb * t
        al = np.maximum(ea[..., 3:], eb[..., 3:])
        meio[..., 3:] = al
        tira = np.concatenate([tira[:, :-n], meio, b[:, n:]], 1)
    return Image.fromarray(tira[:, :largura].clip(0, 255).astype(np.uint8), 'RGBA')


def oca():
    a = abrir('oca')
    nao = (~magenta(a)).mean(1)
    yb = np.where(nao > 0.3)[0][-1] + 1
    esc = (BASE + 4) / yb
    r = reduzir(rgba_de(a[:yb]), esc)
    xs = np.where(r[..., 3].any(0))[0]
    r = r[:, xs[0]:xs[-1] + 1]
    return Image.fromarray(r, 'RGBA')


def interior_oca(perto, xb1):
    """consertos do juiz (rodada 2) no interior do oco:
    1) a fenda escura reta em y≈81 (teto e parede pareciam duas tiras coladas) vira uma junção ondulada (±4 px, ruído baixo)
       e é interrompida em 4 pontos por veios do teto que atravessam;
    2) o buraco 2 (fenda fina, raio 'de vela') vira um buraco de 16 px de beirada rasgada, com raio que abre para baixo."""
    a = np.array(perto).astype(float)
    rng = np.random.default_rng(77)
    x0, x1 = X_B0 + 12, xb1 - 12
    n = x1 - x0
    lum = a[..., :3] @ np.array([.3, .59, .11])
    # linha da fenda: em cada coluna, a linha mais escura entre y 76 e 87
    fenda = 76 + np.argmin(lum[76:88, x0:x1], axis=0)
    linha = int(np.median(fenda))
    # 1a) ondular a faixa y 66–96: deslocamento vertical suave, máximo na fenda e zero nas pontas da faixa
    s = ruido1d(rng, n, [(97, 2.4), (211, 2.2), (37, 0.8)])
    orig = a.copy()
    for y in range(66, 97):
        pesoy = max(0.0, 1 - abs(y - linha) / 15)
        ys = np.clip(np.round(y + s * pesoy).astype(int), 0, a.shape[0] - 1)
        a[y, x0:x1] = orig[ys, np.arange(x0, x1)]
    # 1b) quatro veios atravessando a junção: copia um trecho de casca de 7 linhas acima, com mistura nas pontas
    for cx in rng.choice(np.arange(x0 + 40, x1 - 40, 7), 4, replace=False):
        lg = int(rng.integers(12, 26))
        for k in range(-lg, lg + 1):
            x = cx + k
            p = 1 - (abs(k) / (lg + 1)) ** 3
            for y in range(linha - 3, linha + 5):
                a[y, x] = a[y, x] * (1 - p) + a[y - 8, x] * p
    # 1c) o teto escurece em degradê acima da junção (em vez de uma linha só)
    for y in range(40, linha - 2):
        a[y, x0:x1, :3] *= 1 - 0.10 * (1 - (linha - 2 - y) / (linha - 42))
    # 2) buraco 2: acha a fenda clara pequena (a 2ª mancha de céu) e a alarga
    ceu = (lum > 205) & (np.arange(a.shape[0])[:, None] < 130)
    ceu[:, :x0] = False
    ceu[:, x1:] = False
    lab, nl = nd.label(ceu)
    if nl >= 2:
        tam = nd.sum(ceu, lab, range(1, nl + 1))
        ordem = np.argsort(tam)[::-1]
        grande = nd.find_objects(lab)[ordem[0]]
        cores_ceu = orig[lab == ordem[0] + 1][:, :3]
        pequenos = [nd.find_objects(lab)[i] for i in ordem[1:] if abs(nd.find_objects(lab)[i][1].start - grande[1].start) > 120]
        if pequenos:
            sl = pequenos[0]
            cy, cx = (sl[0].start + sl[0].stop) // 2, (sl[1].start + sl[1].stop) // 2
            yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
            ang = np.arctan2(yy - cy, xx - cx)
            r = np.hypot((xx - cx) / 8.5, (yy - cy) / 5.5) * (1 + 0.12 * np.sin(ang * 2 + 1.3) + 0.09 * np.sin(ang * 3 + 2.2) + 0.07 * np.sin(ang * 7 + 0.4))
            claro = np.percentile(cores_ceu, 80, axis=0)
            medio = np.percentile(cores_ceu, 35, axis=0)
            beira = (r >= 1) & (r < 1.35)
            a[beira, :3] *= 0.55                                            # beirada rasgada escura (casca quebrada)
            a[(r < 1) & (r >= 0.6), :3] = medio
            a[r < 0.6, :3] = claro
            a[r < 1.35, 3] = 255
            # raio que abre para baixo: de 14 px no buraco a ~32 px na base, 2 faixas, luz aditiva quente
            pe = BASE + 4
            luz = np.array([255, 214, 140], float)
            for y in range(cy + 5, pe - 2):
                f = (y - cy - 5) / (pe - 2 - cy - 5)
                meia = 7 + 9 * f
                inc = 0.10 * f + 0.02                                       # inclinado como o raio 1 (sol da esquerda alta)
                cxy = cx + (y - cy) * inc
                for x in range(int(cxy - meia) - 1, int(cxy + meia) + 2):
                    d = abs(x - cxy) / meia
                    if d >= 1 or a[y, x, 3] < 200:
                        continue
                    al = 0.30 if d < 0.45 else 0.16
                    al *= 1 - 0.35 * f
                    a[y, x, :3] = a[y, x, :3] * (1 - al) + luz * al
    return Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')


def montar_perto():
    perto = Image.new('RGBA', (L, BASE + 6), (0, 0, 0, 0))
    folha = abrir('objetos')
    pecas = objetos(folha)
    nomes = ['tronco1', 'tronco2', 'partido', 'toco', 'samambaia', 'pedra', 'tora']
    obj = {}
    for nome, (r, s) in zip(nomes, pecas):
        esc = ESC_TRONCO if nome in ('tronco1', 'tronco2') else 0.38 if nome == 'partido' else 0.42 if nome == 'toco' else ESC_OBJ
        obj[nome] = sem_soltos(aparar(reduzir(r, esc)), 30)
    pe = BASE + 4
    # trecho A: dois troncos gigantes (a boca da árvore oca faz o 3º) e plantas no pé da mata
    colar(perto, obj['samambaia'], 300, pe)
    colar(perto, obj['tronco1'], 120, pe)
    colar(perto, obj['tronco2'], 560, pe)
    colar(perto, obj['pedra'], 700, pe)
    # copa como teto do trecho A (até entrar na árvore oca)
    cp = copa(X_B0 + 40)
    perto.alpha_composite(cp, (0, 0))
    # trecho B: árvore oca
    o = oca()
    perto.alpha_composite(o, (X_B0, pe - o.height))
    xb1 = X_B0 + o.width
    perto = interior_oca(perto, xb1)
    # trecho C: troncos partidos pela areia
    colar(perto, obj['tora'], xb1 + 120, pe)
    colar(perto, obj['partido'], 1700, pe)
    colar(perto, obj['toco'], 2240, pe)
    p2 = obj['partido'].transpose(Image.FLIP_LEFT_RIGHT)
    p2 = p2.resize((round(p2.width * 0.8), round(p2.height * 0.8)), Image.NEAREST)
    colar(perto, p2, 2360, pe)
    colar(perto, obj['samambaia'].transpose(Image.FLIP_LEFT_RIGHT), 1870, pe)
    perto = sem_soltos(perto)
    # onde os raios do oco chegam à base da parede (para a mancha de luz no chão)
    a = np.array(perto).astype(float)
    faixa = a[pe - 14:pe - 4, X_B0 + 110:xb1 - 110]
    lum = (faixa[..., :3] @ np.array([.3, .59, .11])).mean(0)
    claro = lum > np.median(lum) + 22
    lab, n = nd.label(claro)
    luzes = []
    for sl in nd.find_objects(lab):
        w = sl[0].stop - sl[0].start
        if w >= 6:
            cx = X_B0 + 110 + (sl[0].start + sl[0].stop) // 2
            if luzes and cx - w // 2 - (luzes[-1][0] + luzes[-1][1] // 2) < 24:
                e = luzes[-1][0] - luzes[-1][1] // 2
                d = cx + w // 2
                luzes[-1] = ((e + d) // 2, d - e)
            else:
                luzes.append((cx, w))
    return perto, xb1, {n: obj[n].size for n in obj}, luzes


# ---------------- chão ----------------
def limpar(t, lim=40, maior=40):
    """tira manchas compactas e contrastadas (folhas secas soltas) da textura; tufos baixos e veios compridos ficam."""
    lum = t @ np.array([.3, .59, .11])
    dev = np.abs(lum - nd.median_filter(lum, 15))
    lab, n = nd.label(dev > lim)
    alvo = np.zeros(lum.shape, bool)
    for i, sl in enumerate(nd.find_objects(lab), 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        area = (lab[sl] == i).sum()
        if max(h, w) <= maior and area >= 4 and area / (h * w) > 0.2:
            alvo[sl] |= lab[sl] == i
    alvo = nd.binary_dilation(alvo, iterations=1)
    peso = (~alvo).astype(float)
    pb = nd.gaussian_filter(peso, 3) + 1e-6
    cheio = np.stack([nd.gaussian_filter(t[..., k] * peso, 3) / pb for k in range(3)], -1)
    out = t.copy()
    out[alvo] = cheio[alvo]
    return out


def sem_gravetos(t):
    """apaga os gravetos claros pintados na terra (a regra proíbe raiz/galho no chão andável): acha os galhos compridos e cor de
    palha, e cobre cada um com terra copiada de um trecho vizinho limpo (clonar, não borrar). Capim verde e rachaduras ficam."""
    lum = t @ np.array([.3, .59, .11])
    dev = lum - nd.median_filter(lum, 25)
    claro = (dev > 34) & (t[..., 0] - t[..., 1] > 50)          # palha alaranjada clara; o capim é oliva (r - g ~30)
    lab, n = nd.label(nd.binary_closing(claro, iterations=2))
    alvo = np.zeros(lum.shape, bool)
    for i, sl in enumerate(nd.find_objects(lab), 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        if max(h, w) >= 20:
            alvo[sl] |= lab[sl] == i
    alvo = nd.binary_dilation(alvo, iterations=3)
    out = t.copy()
    lab, n = nd.label(alvo)
    W = t.shape[1]
    for i, sl in enumerate(nd.find_objects(lab), 1):
        m = lab[sl] == i
        w = sl[1].stop - sl[1].start
        melhor = None
        for d in (w + 30, -(w + 30), 2 * w + 60, -(2 * w + 60), w + 120, -(w + 120)):
            x0, x1 = sl[1].start + d, sl[1].stop + d
            if 0 <= x0 and x1 <= W:
                sujo = alvo[sl[0], x0:x1].sum()
                if melhor is None or sujo < melhor[0]:
                    melhor = (sujo, x0, x1)
        if melhor is None:
            continue
        fonte = t[sl[0], melhor[1]:melhor[2]]
        mb = nd.gaussian_filter(m.astype(float), 1.2)[..., None]
        mb = np.maximum(mb, m[..., None])
        out[sl] = out[sl] * (1 - mb) + fonte * mb
    return out


def faixas():
    a = abrir('chaos')
    lin = np.where(magenta(a).mean(1) > 0.5)[0]
    cortes = np.split(lin, np.where(np.diff(lin) > 1)[0] + 1)
    y = [0] + [int(c[0]) for c in cortes] + [a.shape[0]]
    yy = [0, int(cortes[0][-1]) + 1, int(cortes[1][-1]) + 1]
    out = []
    for k in range(3):
        y0 = yy[k] + 2
        y1 = (int(cortes[k][0]) if k < 2 else a.shape[0]) - 2
        out.append(a[y0:y1])
    return out


def textura(a, largura, semente, esc, sat=1.0, contraste=1.0, limpa=True, emenda=24):
    h0, w0 = a.shape[:2]
    w, h = round(w0 * esc), round(h0 * esc)
    t0 = np.array(Image.fromarray(a.clip(0, 255).astype(np.uint8)).resize((w, h), Image.LANCZOS)).astype(float)
    if limpa:
        t0 = sem_gravetos(limpar(t0))
    t = t0
    k = 0
    while t.shape[1] < largura + w:          # recortes da própria faixa, sem dar a volta nela (np.roll deixava emenda dura)
        desl = [w // 3, (2 * w) // 3, w // 5, (3 * w) // 5][k % 4]
        k += 1
        t = cruzar(t, t0[:, desl:], emenda)
    r0 = int(np.random.default_rng(semente).integers(0, w))
    t = t[:, r0:r0 + largura]
    alto = ALTO_CHAO - TOPO
    v = (np.arange(alto) + 0.5) / alto
    u = np.clip((0.7 * v + 0.3 * v * v) * (h - 1), 0, h - 1).astype(int)
    t = t[u]
    if contraste != 1.0:
        med = t.reshape(-1, 3).mean(0)
        t = med + (t - med) * contraste
    if sat != 1.0:
        c = t.mean(2, keepdims=True)
        t = c + (t - c) * sat
    return t


def perfil(rng, x0, x1, alturas, pesos, larg=(8, 46)):
    """alturas da borda (px acima de BASE) entre x0 e x1: base irregular de 3 a 8 px e montes assimétricos, serrilhado fino."""
    n = x1 - x0
    t = np.full(n, 3.0)
    x = 0
    while x < n:
        seg = int(rng.integers(5, 22))
        t[x:x + seg] = 3 + int(rng.integers(0, 6))
        x += seg
    x = int(rng.integers(0, 20))
    while x < n + 40:
        me, md = int(rng.integers(*larg)), int(rng.integers(*larg))
        alt = float(rng.choice(alturas, p=pesos))
        ex = rng.uniform(0.5, 1.6)
        for dx in range(-me, md + 1):
            q = abs(dx) / (me if dx < 0 else md)
            v = 3 + alt * max(0, 1 - q ** rng.uniform(1.4, 2.6)) ** ex
            if 0 <= x + dx < n:
                t[x + dx] = max(t[x + dx], v)
        x += int(rng.integers(max(6, (me + md) // 3), me + md + 10))
    x = 0
    while x < n:
        seg = int(rng.integers(2, 5))
        j = int(rng.integers(-2, 2))
        t[x:x + seg] = np.maximum(3, t[x:x + seg] + j)
        x += seg
    return np.round(t).clip(3, TOPO - 2).astype(int)


def borda(rgba, out, xb1, borda_areia):
    """o chão sobe em montinhos sobre o pé da mata (regra: nada de linha reta em y≈BASE): terra com capim em A e C,
    farelo de madeira e musgo dentro do oco, dunas baixas na areia. O monte usa a textura do próprio chão, contorno escuro em parte
    dos pixels, beirada e realce."""
    rng = np.random.default_rng(11)
    musgo = [np.array(c) for c in ([40, 64, 30], [66, 98, 42], [104, 138, 60])]
    seco = [np.array(c) for c in ([92, 76, 40], [134, 114, 62], [176, 152, 90])]   # capim meio enterrado na areia
    na_areia = np.array([borda_areia[x] >= BASE + 3 for x in range(L)])
    mat = np.array(['m' if X_B0 <= x < xb1 else 'a' if na_areia[x] else 't' for x in range(L)])
    t = np.zeros(L, int)
    for m, alturas, pesos, larg in (('t', [3, 5, 7, 9, 12, 15, 19], [.12, .17, .2, .19, .16, .1, .06], (8, 46)),
                                    ('m', [2, 3, 5, 7, 9], [.25, .3, .25, .14, .06], (6, 30)),
                                    ('a', [3, 5, 8, 11, 14], [.15, .25, .27, .2, .13], (20, 70))):
        p = perfil(rng, 0, L, alturas, pesos, larg)
        t[mat == m] = p[mat == m]
    for x in range(L):
        h = t[x]
        for k in range(1, h + 1):
            y = TOPO - k
            xx = min(L - 1, x + 3 * k)
            if mat[xx] != mat[x]:
                xx = x
            cor = out[min(out.shape[0] - 1, k + 2), xx] * 1.0
            prof = h - k                       # 0 = pixel do topo
            if prof == 0:
                cor = cor * 0.55 if (x * 7 + y * 3) % 5 < 3 else cor * 0.75
            elif prof <= 2:
                cor = cor * 0.5 + (musgo[1] * 0.55 if mat[x] == 't' else musgo[0] * 0.4 + cor * 0.15 if mat[x] == 'm' else cor * 0.62)
            elif prof == 3:
                cor = np.minimum(255, cor * 1.2)
            rgba[y, x, :3] = cor.clip(0, 255)
            rgba[y, x, 3] = 255

    def tufo(x0, y0, alt, dx, cores):
        for k in range(alt):
            q = k / max(1, alt - 1)
            xx, yy = x0 + int(round(dx * q * q)), y0 - k
            if 0 <= yy < TOPO and 0 <= xx < L:
                rgba[yy, xx, :3] = cores[0] if k < 2 else cores[1] if q < .7 else cores[2]
                rgba[yy, xx, 3] = 255
    x = 0
    while x < L:
        chance = 0.8 if mat[x] == 't' else 0.25 if mat[x] == 'm' else 0.12
        if rng.random() < chance:
            cores = seco if mat[x] == 'a' else musgo
            for bl in range(int(rng.integers(3, 8))):
                xb = min(L - 1, x + bl)
                tufo(xb, TOPO - t[xb] + 2, int(rng.integers(4, 12 if mat[x] == 't' else 6)), int(rng.integers(-4, 5)), cores)
        x += int(rng.integers(4, 14))
    return t, mat


def ruido1d(rng, n, comps):
    """soma de senos com fase sorteada: [(comprimento de onda, amplitude), ...]"""
    x = np.arange(n)
    v = np.zeros(n)
    for lam, amp in comps:
        v += amp * np.sin(2 * np.pi * x / lam + rng.uniform(0, 2 * np.pi))
    return v


def poças_de_luz(out, luzes):
    """onde os raios do oco tocam o chão, no fundo da faixa (y 200-230, atrás de onde se anda): mancha de luz em 2 tons,
    contorno irregular (sem pontilhado)."""
    rng = np.random.default_rng(31)
    alto = out.shape[0]
    yy, xx = np.mgrid[0:alto, 0:L]
    for cx, larg in luzes:
        rx, ry = larg * 0.65 + 16, 14
        ang = np.arctan2(yy - 9, (xx - cx) * ry / rx)
        r = np.hypot((xx - cx) / rx, (yy - 9) / ry) * (1 + 0.14 * np.sin(ang * 5 + rng.uniform(0, 6)) + 0.08 * np.sin(ang * 11))
        # luz que pousa no chão: mistura com a cor quente do raio (+15 a +20 de brilho), mais larga que a boca do raio
        out[r < 1] = out[r < 1] * 0.74 + np.array([150, 112, 62]) * 0.26
        out[r < 0.55] = out[r < 0.55] * 0.78 + np.array([196, 150, 84]) * 0.22
    return out


def montar_chao(xb1, luzes):
    rng = np.random.default_rng(23)
    terra_a, madeira_a, areia_a = faixas()
    terra = textura(terra_a, L, 3, 0.45, sat=0.54, contraste=0.85, emenda=90)
    mad = textura(madeira_a, L, 5, 0.45, sat=0.52, contraste=0.85, limpa=False, emenda=90)
    are = textura(areia_a, L, 7, 0.34, sat=0.52, contraste=0.55, limpa=False, emenda=160)
    # areia em pixel nítido: poucos tons, sem degradê
    are = np.array(Image.fromarray(are.clip(0, 255).astype(np.uint8)).quantize(7, method=Image.MEDIANCUT, dither=Image.NONE)
                   .convert('RGB')).astype(float)
    alto = terra.shape[0]
    # madeira do oco mais clara (lutadores escuros como o Kankurō precisam aparecer): brilho médio da faixa andável ≈ 74 (acima da parede do oco)
    y0a, y1a = 232 - BASE, 347 - BASE
    mad = mad * (74 / (mad[y0a:y1a, X_B0:xb1] @ np.array([.3, .59, .11])).mean())
    out = terra.copy()
    # bocas do oco: contorno irregular + beirada de casca (corte do tronco) de 6 a 10 px, contorno escuro do lado de fora
    casca = [np.array(c, float) for c in ([34, 22, 14], [70, 46, 28], [102, 70, 42], [134, 96, 60])]
    n_ent, n_sai = ruido1d(rng, alto, [(23, 3), (57, 5)]), ruido1d(rng, alto, [(19, 3), (61, 5)])
    l_ent = 8 + np.round(ruido1d(rng, alto, [(13, 1.4), (37, 1.4)])).astype(int)
    l_sai = 8 + np.round(ruido1d(rng, alto, [(11, 1.4), (41, 1.4)])).astype(int)
    lm = mad @ np.array([.3, .59, .11])
    lm = lm / lm.mean()
    for y in range(alto):
        d = 4 - round(y * 0.4)
        a0, a1 = X_B0 + d + int(round(n_ent[y])), xb1 + d + int(round(n_sai[y]))
        out[y, a0:a1] = mad[y, a0:a1]
        for x0, lg, fora in ((a0, l_ent[y], -1), (a1 - l_sai[y], l_sai[y], 1)):
            for k in range(lg):
                x = x0 + k
                borda_ext = (k == 0) if fora < 0 else (k == lg - 1)
                borda_int = (k == lg - 1) if fora < 0 else (k == 0)
                if borda_ext:
                    c = casca[0]
                elif borda_int:
                    c = casca[3] if (y // 2) % 3 else casca[2]
                else:
                    c = casca[2] if lm[y, x] > 1.05 else casca[1]
                out[y, x] = c
            # sombra curta da beirada sobre a terra de fora
            xs = a0 - 1 if fora < 0 else a1
            out[y, xs - 1:xs + 1] *= 0.72
    out = poças_de_luz(out, luzes)
    # areia do Gaara: escorre da mata para a frente; borda com ruído de 3 frequências, línguas e manchas soltas
    xs = np.arange(L)
    t = np.clip((xs - X_AREIA) / AREIA_LARG, 0, 1)
    rampa = np.clip((xs - X_AREIA) / 60, 0, 1)
    rug = ruido1d(rng, L, [(17, 3), (43, 7), (89, 11)]) * (1 - 0.6 * t) * rampa
    for _ in range(6):                                                   # línguas de areia de comprimentos variados
        cx, lg, alt = rng.uniform(X_AREIA + 20, X_AREIA + AREIA_LARG), rng.uniform(14, 30), rng.uniform(8, 20)
        rug += alt * np.exp(-((xs - cx) / lg) ** 4) * rampa          # lóbulo de ponta redonda (não triângulo)
    rug = np.convolve(rug, np.ones(9) / 9, mode='same')                  # arredonda as pontas
    borda_areia = np.where(xs < X_AREIA, -1.0, BASE - 4 + (374 - BASE) * t ** 0.8 + rug)
    yb = BASE + np.arange(alto)
    dist = yb[:, None] - borda_areia[None, :]                            # > 0: terra; <= 0: areia
    areia = dist <= 0
    # manchas soltas na terra logo à frente da areia
    for _ in range(5):
        cx = rng.uniform(X_AREIA, X_AREIA + AREIA_LARG * 0.8)
        cy = np.interp(cx, xs, borda_areia) + rng.uniform(14, 40) - BASE
        rx, ry = rng.uniform(8, 24), rng.uniform(3, 6)
        yy, xx = np.mgrid[0:alto, 0:L]
        ang = np.arctan2(yy - cy, (xx - cx) * ry / rx)
        r = np.hypot((xx - cx) / rx, (yy - cy) / ry) * (1 + 0.2 * np.sin(ang * 3 + rng.uniform(0, 6)))
        areia |= (r < 1) & (xx >= X_AREIA - 30)
    # contorno arredondado: borra a máscara da areia e corta no meio (pontas viram lóbulos de raio ~6–10 px)
    zona = np.zeros_like(areia)
    zona[:, X_AREIA - 40:] = True
    lisa = nd.gaussian_filter(areia.astype(float), 5) > 0.5
    areia = np.where(zona, lisa, areia)
    # distâncias medidas na própria máscara: fora (terra) e dentro (areia)
    fora = nd.distance_transform_edt(~areia)
    dentro = nd.distance_transform_edt(areia)
    yy, xx = np.mgrid[0:alto, 0:L]
    na_zona = xx >= X_AREIA - 30
    # grãos esparsos na terra, mais densos a ~8 px da borda (não colados nela: colados liam como contorno claro)
    g = np.random.default_rng(5).random((alto, L))
    graos = (~areia) & na_zona & (fora > 3) & (fora < 30) & (g < 0.10 * np.exp(-((fora - 9) / 8) ** 2))
    out[areia] = are[areia]
    out[graos] = are[graos]
    # sem contorno claro: do lado da terra, sombra de 1–2 px (terra 25% mais escura), como beirada de areia um pouco elevada
    somb = (~areia) & na_zona & (fora <= 1 + (xx % 5 < 2))
    out[somb] *= 0.75
    # areia úmida (um pouco mais escura) nos 3 px de dentro da frente, sem degrau forte
    umida = areia & na_zona & (dentro <= 3) & (xx < X_AREIA + AREIA_LARG + 40)
    out[umida] *= 0.92
    # escurecer a beirada de baixo do chão
    y = np.arange(alto)[:, None, None]
    out = out * (1 - 0.28 * np.clip((y - (347 - BASE)) / (alto - (347 - BASE)), 0, 1) ** 1.5)
    rgba = np.zeros((ALTO_CHAO, L, 4), np.uint8)
    rgba[TOPO:, :, :3] = out.clip(0, 255)
    rgba[TOPO:, :, 3] = 255
    alt_borda, mat = borda(rgba, out, xb1, borda_areia)
    # sombra de contato que acompanha a borda: mais longa sob os montes maiores, fim pontilhado; fraca na areia
    sr = np.random.default_rng(9)
    comp = np.clip(6 + np.round(ruido1d(sr, L, [(9, 1.2), (29, 2), (71, 2)])).astype(int), 3, 11)
    for x in range(L):
        f = 0.9 if mat[x] == 'a' else 0.8
        for k in range(comp[x]):
            yy_ = TOPO - alt_borda[x] + 1 + k                        # começa logo abaixo do contorno do monte
            if k >= comp[x] - 2 and (x + yy_) % 2:
                continue
            rgba[yy_, x, :3] = (rgba[yy_, x, :3] * f).astype(np.uint8)
    return Image.fromarray(rgba, 'RGBA')


def paleta_unica(imgs, n):
    """uma paleta só para a fase (as três camadas), em vez de cada camada com a sua."""
    px = []
    for im in imgs:
        a = np.array(im)
        px.append(a[..., :3][a[..., 3] > 0] if a.shape[-1] == 4 else a.reshape(-1, 3))
    amostra = np.concatenate(px)[::3]
    pal = Image.fromarray(amostra.reshape(-1, 1, 3)).quantize(n, method=Image.MEDIANCUT, dither=Image.NONE)
    out = []
    for im in imgs:
        rgb = im.convert('RGB').quantize(palette=pal, dither=Image.NONE).convert('RGB')
        if im.mode == 'RGBA':
            rgb = Image.fromarray(np.dstack([np.array(rgb), np.array(im)[..., 3]]), 'RGBA')
        out.append(rgb)
    return out


CORES = 64


def main():
    os.makedirs(SAIDA, exist_ok=True)
    lg, s = longe()
    perto, xb1, tam, luzes = montar_perto()
    ch = montar_chao(xb1, luzes)
    lg, perto, ch = paleta_unica([lg, perto, ch], CORES)
    lg.save(os.path.join(SAIDA, 'longe.png'))
    perto.save(os.path.join(SAIDA, 'perto.png'))
    ch.save(os.path.join(SAIDA, 'chao.png'))
    rol = (lg.width - 640) / (L - 640)
    print(json.dumps({'longe': lg.size, 'escala_longe': round(s, 4), 'rolagem_longe': round(rol, 4), 'perto': perto.size,
                      'oca': [X_B0, xb1], 'luzes': luzes, 'chao': ch.size, 'y_chao': BASE - TOPO, 'objetos': tam}, ensure_ascii=False))


if __name__ == '__main__':
    sys.exit(main())
