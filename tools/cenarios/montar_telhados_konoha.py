"""FRENTE 5 — monta a fase 9, Invasão de Konoha (luta por cima dos telhados), a partir das imagens do ChatGPT
(efeitos cenarios/telhados_konoha_*.png). Esboço aprovado: efeitos cenarios/telhados_konoha/esboco_v1_*.png.
Camadas (assets/stages/telhados_konoha/):
  longe.png  — a vila vista do alto (4 peças emendadas: morros | Monte Hokage | cobra de 3 cabeças na muralha | barreira roxa),
               rolagem < 1 (parallax), topo do céu em y=Y_LONGE;
  perto.png  — rolagem 1, transparente: a mureta do terraço com os objetos (caixa d'água, varal, casinha, chaminé, vasos,
               entulho) e a passagem coberta de madeira (trecho B);
  chao.png   — laje de concreto (A e C) e tábuas (B), com borda irregular de poeira que cobre o pé da mureta.
Uso: python tools/cenarios/montar_telhados_konoha.py"""
import json
import os
import sys

import numpy as np
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORIG = os.path.join(RAIZ, 'efeitos cenarios')
SAIDA = os.path.join(RAIZ, 'assets', 'stages', 'telhados_konoha')
BASE = 198            # y (tela) do pé da mureta / topo do piso
L = 2400              # largura da fase
H_LONGE = 181         # altura da camada distante na tela
Y_LONGE = BASE - H_LONGE
ESQ_LONGE = 300       # px (na tela) da peça da esquerda que entram antes do Monte Hokage (tira os rostos de baixo do painel do jogador)
X_B0 = 700            # início da passagem coberta
ESC_OBJ = 0.40        # escala da folha de objetos: caixote ~43 px, mureta ~35 px (régua do REGRAS §1)
ESC_CASINHA = 0.5    # a casinha da escada: porta ~72 px; o topo do telhado fica em y 57 (abaixo do selo da onda)
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + 0.5) / 16


def versao(nome):
    vs = [f for f in os.listdir(ORIG) if f.startswith(nome + '_v') and f.endswith('.png')]
    if not vs:
        return None
    vs.sort(key=lambda f: int(f[len(nome) + 2:-4]))
    return os.path.join(ORIG, vs[-1])


def abrir(nome):
    return np.array(Image.open(versao(nome)).convert('RGB')).astype(float)


def magenta(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    return (r > 140) & (b > 140) & (g < 150)


def cruzar(a, b, n):
    """emenda a|b com n colunas de mistura (b começa n colunas antes do fim de a)."""
    t = np.linspace(0, 1, n)[None, :, None]
    meio = a[:, -n:] * (1 - t) + b[:, :n] * t
    return np.concatenate([a[:, :-n], meio, b[:, n:]], 1)


# ---------------- camada distante ----------------
ROSTOS = (120, 40, 800, 420)   # trecho do Monte Hokage redesenhado no ChatGPT com os 4 Hokages diferentes (juízes, rodada 1)


def rostos(p1):
    x0, y0, x1, y1 = ROSTOS
    novo = np.array(Image.open(versao('telhados_konoha_rostos')).convert('RGB').resize((x1 - x0, y1 - y0), Image.LANCZOS)).astype(float)
    h, w = novo.shape[:2]
    def rampa(n, a, b):
        t = np.ones(n)
        t[:a] = np.linspace(0, 1, a)
        t[n - b:] = np.linspace(1, 0, b)
        return t
    peso = (rampa(h, 4, 70)[:, None] * rampa(w, 40, 40)[None, :])[..., None]
    out = p1.copy()
    out[y0:y1, x0:x1] = p1[y0:y1, x0:x1] * (1 - peso) + novo * peso
    return out


def longe():
    p1, p2, p3 = abrir('telhados_konoha_longe1'), abrir('telhados_konoha_longe2'), abrir('telhados_konoha_longe3')
    if versao('telhados_konoha_rostos'):
        p1 = rostos(p1)
    s = H_LONGE / p1.shape[0]
    if versao('telhados_konoha_longe0'):
        pe = abrir('telhados_konoha_longe0')[:, -round(ESQ_LONGE / s):]
        a = cruzar(pe, p1, 40)
    else:
        a = p1
    # peça 1 -> 2: a muralha da peça 2 começa colada na borda; o trecho antes da torre (128 px) vem da peça 1 acima da linha
    # das árvores (céu, morros) e é misturado abaixo dela; assim a muralha nasce na torre.
    TORRE, LINHA = 128, 386
    b = p2.copy()
    zona = a[:, -TORRE:].copy()
    t = np.linspace(0, 1, TORRE)[None, :, None]
    mist = zona * (1 - t) + b[:, :TORRE] * t
    mist[:LINHA] = zona[:LINHA]
    a = np.concatenate([a[:, :-TORRE], mist, b[:, TORRE:]], 1)
    a = cruzar(a, p3, 24)
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    w = round(im.width * s)
    im = im.resize((w, H_LONGE), Image.LANCZOS)
    arr = np.array(im).astype(float)
    # névoa do entardecer, mais forte embaixo (a vila fica atrás dos lutadores) e laranja um pouco menos saturado (juízes, rodada 1)
    y = np.arange(H_LONGE)[:, None, None]
    f = np.clip((y - 70) / 30, 0, 1)
    c = arr.mean(2, keepdims=True)
    arr = c + (arr - c) * (1 - 0.2 * f)
    nev = 0.1 + 0.12 * f
    arr = arr * (1 - nev) + np.array([206, 162, 150]) * nev
    arr, caixa = barreira(arr)
    base = Image.fromarray(arr.clip(0, 255).astype(np.uint8))
    im = base.quantize(64, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    x0, y0, x1, y1 = caixa       # a barreira quantizada à parte (senão vira placa chapada com ruído)
    im.paste(base.crop(caixa).quantize(24, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB'), (x0, y0))
    return im, s


def barreira(arr):
    """a barreira roxa do Quarteto do Som veio pintada opaca: vira um véu translúcido (o que está atrás aparece), com listras
    verticais de luz e arestas claras."""
    r, g, b = arr[..., 0], arr[..., 1], arr[..., 2]
    m = (r > 130) & (b > 120) & (b > g + 45) & (r > g + 35)
    m[:, :arr.shape[1] // 2] = False
    ys, xs = np.where(m)
    x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1
    from scipy import ndimage as nd
    caixa_m = np.zeros_like(m)
    caixa_m[y0:y1, x0:x1] = True
    m = nd.binary_fill_holes(nd.binary_closing(np.pad(m, 6), iterations=5))[6:-6, 6:-6] & caixa_m
    for yy in range(y0, y1):          # cada linha cheia de ponta a ponta (o véu não tem buracos)
        xs_l = np.where(m[yy])[0]
        if len(xs_l):
            m[yy, xs_l[0]:xs_l[-1] + 1] = True
    esq, dir_ = arr[:, max(0, x0 - 4)], arr[:, min(arr.shape[1] - 1, x1 + 3)]
    t = ((np.arange(arr.shape[1]) - x0) / max(1, x1 - x0)).clip(0, 1)[None, :, None]
    fundo = esq[:, None] * (1 - t) + dir_[:, None] * t           # o que estaria atrás (céu em cima, telhados embaixo)
    lum = nd.median_filter(arr @ np.array([.3, .59, .11]), 3)      # sem o ruído de quantização da pintura original
    detalhe = (lum - nd.uniform_filter(lum, 9))[..., None]          # mantém os traços do telhado que já estavam pintados
    roxo = np.array([176, 92, 196])
    veu = fundo * 0.58 + roxo * 0.42 + detalhe * 0.35
    xx = np.arange(arr.shape[1])
    listra = (((xx - x0) % 13) < 2).astype(float)[None, :, None] * 22 * (1 - (np.arange(arr.shape[0])[:, None, None] - y0) / max(1, y1 - y0)).clip(0, 1)
    veu = veu + listra
    out = arr.copy()
    out[m] = veu[m]
    # arestas claras: borda do véu
    borda = m & ~nd.binary_erosion(m, iterations=1)
    out[borda] = out[borda] * 0.4 + np.array([236, 176, 246]) * 0.6
    return out, (int(x0) - 2, int(y0) - 2, int(x1) + 2, int(y1) + 2)


# ---------------- recortes com fundo magenta ----------------
def recorte(a, caixa, esc):
    x0, y0, x1, y1 = caixa
    sub = a[y0:y1, x0:x1]
    m = magenta(sub)
    rgba = np.dstack([sub, (~m) * 255.0]).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA')
    w, h = max(1, round(im.width * esc)), max(1, round(im.height * esc))
    im = im.resize((w, h), Image.LANCZOS)
    r = np.array(im)
    r[..., 3] = np.where(r[..., 3] > 140, 255, 0)
    # tira o halo rosado das bordas
    rr, gg, bb = r[..., 0].astype(int), r[..., 1].astype(int), r[..., 2].astype(int)
    rosa = (rr > gg + 40) & (bb > gg + 40)
    r[..., 3][rosa] = 0
    ys = np.where(r[..., 3].any(1))[0]
    xs = np.where(r[..., 3].any(0))[0]
    return Image.fromarray(r[ys[0]:ys[-1] + 1, xs[0]:xs[-1] + 1], 'RGBA')


OBJ = {  # caixas na folha de objetos (px da imagem original); a base de todos fica em y 522
    'caixa_dagua': (20, 120, 295, 524), 'casinha': (310, 220, 610, 524), 'varal': (614, 250, 955, 524),
    'caixotes': (962, 310, 1258, 524), 'canos': (1284, 350, 1404, 524), 'chamine': (1405, 140, 1546, 524),
    'vasos': (1549, 300, 1818, 524), 'entulho': (1838, 300, 2160, 524)}


def mureta(folha):
    """a mureta comprida (fundo da folha de objetos), uma tira só; montar_perto corta trechos dela com deslocamentos diferentes."""
    ys = np.where(((~magenta(folha)).mean(1)) > 0.8)[0]
    y0, y1 = ys[0], ys[-1] + 1
    xs = np.where((~magenta(folha[y0:y1])).any(0))[0]
    tira = recorte(folha, (xs[0] + 6, y0, xs[-1] - 6, y1), ESC_OBJ)
    return tira


def colar_mistura(dst, peca, x, y, n=12):
    """cola a peça sobre dst; nas n primeiras colunas, onde as duas têm pixel, mistura as cores (emenda sem costura)."""
    d = np.array(dst).astype(float)
    p = np.array(peca).astype(float)
    h, w = p.shape[:2]
    w = min(w, d.shape[1] - x)
    if w <= 0:
        return dst
    reg = d[y:y + h, x:x + w]
    pa = p[:, :w]
    t = np.clip(np.arange(w) / n, 0, 1)[None, :, None]
    ambos = (reg[..., 3:] > 0) & (pa[..., 3:] > 0)
    mist = np.where(ambos, reg[..., :3] * (1 - t) + pa[..., :3] * t, np.where(pa[..., 3:] > 0, pa[..., :3], reg[..., :3]))
    reg[..., :3] = mist
    reg[..., 3] = np.maximum(reg[..., 3], pa[..., 3])
    d[y:y + h, x:x + w] = reg
    return Image.fromarray(d.astype(np.uint8), 'RGBA')


def sem_soltos(im, area=40):
    """apaga pedacinhos soltos (cacos flutuando, pingos) que o recorte deixa."""
    from scipy import ndimage as nd
    r = np.array(im)
    lab, n = nd.label(r[..., 3] > 0)
    tam = nd.sum(np.ones_like(lab), lab, range(1, n + 1))
    for i, t in enumerate(tam, 1):
        if t < area:
            r[lab == i, 3] = 0
    return Image.fromarray(r, 'RGBA')


def montar_perto(folha, passagem):
    perto = Image.new('RGBA', (L, BASE + 6), (0, 0, 0, 0))
    m = mureta(folha)
    hm = m.height
    rng = np.random.default_rng(9)
    p = passagem_img(passagem)
    xc = X_B0 + p.width
    # mureta: A (0..X_B0) e C (xc..L), cortes da mesma tira com deslocamentos diferentes, sem espelho, emendados com 12 px de mistura
    for xa, xb in [(0, X_B0 + 4), (xc - 4, L)]:
        x = xa
        while x < xb:
            off = int(rng.integers(0, m.width // 2))
            peca = m.crop((off, 0, min(m.width, off + xb - x + 12), hm))
            perto = colar_mistura(perto, peca, x, BASE - hm + 2)
            x += peca.width - 12
    # objetos (nome, x do centro, espelhar) — um marco por tela; nada alto entre 2089 e 2348 (a barreira aparece ali na luta do chefe)
    obj = {n: recorte(folha, c, ESC_CASINHA if n == 'casinha' else ESC_OBJ) for n, c in OBJ.items()}
    obj = {n: sem_soltos(o, 100 if n == 'entulho' else 40) for n, o in obj.items()}   # o entulho tinha um caco de 60 px voando (juiz 1, rodada 2)
    colocar = [('vasos', 62, False), ('varal', 205, False), ('caixa_dagua', X_B0 - 140, False),
               ('chamine', xc + 110, False), ('entulho', xc + 215, False), ('caixotes', xc + 440, True),
               ('casinha', 1990, False), ('canos', L - 26, False)]
    for n, cx, esp in colocar:
        o = obj[n]
        if esp:
            o = o.transpose(Image.FLIP_LEFT_RIGHT)
        if n == 'entulho':   # a mureta está quebrada ali: abre um vão antes de pôr o entulho
            arr = np.array(perto)
            arr[BASE - hm - 2:BASE + 3, cx - o.width // 2 + 14:cx + o.width // 2 - 18, 3] = 0
            perto = Image.fromarray(arr, 'RGBA')
        perto.alpha_composite(o, (cx - o.width // 2, BASE + 4 - o.height))
    # passagem coberta
    perto.alpha_composite(p, (X_B0, BASE + 4 - p.height))
    perto = sem_soltos(perto)
    # perto do fim, a luz roxa da barreira tinge a mureta (o trecho do chefe tem cor própria)
    perto = tingir_roxo(perto)
    return perto, xc, {n: obj[n].size for n in obj}


def tingir_roxo(im, de=1820, forca=0.16):
    r = np.array(im).astype(float)
    t = (np.clip((np.arange(r.shape[1]) - de) / (L - de), 0, 1) * forca)[None, :, None]
    r[..., :3] = r[..., :3] * (1 - t) + np.array([170, 100, 200]) * t
    return Image.fromarray(r.astype(np.uint8), r.shape[2] == 4 and 'RGBA' or 'RGB')


def base_passagem(a):
    nao = (~magenta(a)).mean(1)
    ys = np.where(nao > 0.02)[0]
    return ys[-1] + 1


def passagem_img(a):
    yb = base_passagem(a)
    esc = BASE / yb
    sub = a[:yb]
    m = magenta(sub)
    rgba = np.dstack([sub, (~m) * 255.0]).astype(np.uint8)
    im = Image.fromarray(rgba, 'RGBA').resize((round(a.shape[1] * esc), BASE), Image.LANCZOS)
    r = np.array(im)
    r[..., 3] = np.where(r[..., 3] > 140, 255, 0)
    rr, gg, bb = r[..., 0].astype(int), r[..., 1].astype(int), r[..., 2].astype(int)
    r[..., 3][(rr > gg + 40) & (bb > gg + 40)] = 0
    # pilares: colunas quase sempre opacas entre a viga e o corrimão
    cols = np.where((r[70:180, :, 3] > 0).mean(0) > 0.95)[0]
    x0, x1 = int(cols[0]), int(cols[-1]) + 1
    # corda shimenawa entre o 1º e o 2º pilar: some; a viga embaixo dela é copiada do vão seguinte
    g = np.split(cols, np.where(np.diff(cols) > 1)[0] + 1)
    a1 = int(g[1][0])
    a0 = a1 - 95                      # a corda vai do meio do vão até o 2º pilar (a lanterna, à esquerda, fica)
    b0 = int(g[2][0]) - 95            # viga limpa: o fim do vão seguinte, depois do pano azul
    r[44:59, a0:a1] = r[44:59, b0:b0 + 95]
    r[59:92, a0:a1, 3] = 0
    r = r[:, x0:x1].copy()
    # testeira: tábua escura na ponta do beiral (o telhado não termina cortado reto)
    for xs in (0, r.shape[1] - 5):
        for y in range(0, 62):
            if r[y, min(max(xs + 2, 8), r.shape[1] - 9), 3] > 0:
                r[y, xs:xs + 5, :3] = (52, 32, 22)
                r[y, xs + (4 if xs == 0 else 0), :3] = (96, 62, 40)
                r[y, xs:xs + 5, 3] = 255
    return Image.fromarray(r, 'RGBA')


# ---------------- chão ----------------
ALTO_CHAO = 360 - BASE + 8
TOPO = 8


REMENDOS = {   # objetos grandes que se ligam às frestas e a detecção não separa: copiados da mesma tábua, ao lado (px na escala 0.33)
    'telhados_konoha_tabuas': [(518, 44, 550, 84, -120), (34, 168, 64, 199, 110), (436, 154, 552, 204, -200)]}


def limpar(t, lim=28, maior=60):
    """tira da textura os objetos pintados (cacos, papéis, pedrinhas, buraco): manchas compactas que fogem muito do tom local.
    As juntas e rachaduras são linhas compridas ligadas umas às outras e ficam."""
    from scipy import ndimage as nd
    lum = t @ np.array([.3, .59, .11])
    dev = np.abs(lum - nd.median_filter(lum, 15))
    lab, n = nd.label(dev > lim)
    obj = nd.find_objects(lab)
    alvo = np.zeros(lum.shape, bool)
    for i, sl in enumerate(obj, 1):
        h, w = sl[0].stop - sl[0].start, sl[1].stop - sl[1].start
        area = (lab[sl] == i).sum()
        if max(h, w) <= maior and area >= 5 and area / (h * w) > 0.15 and min(h, w) >= 3:
            alvo[sl] |= lab[sl] == i
    alvo = nd.binary_dilation(alvo, iterations=2)
    peso = (~alvo).astype(float)
    pb = nd.gaussian_filter(peso, 4) + 1e-6
    cheio = np.stack([nd.gaussian_filter(t[..., k] * peso, 4) / pb for k in range(3)], -1)
    out = t.copy()
    out[alvo] = cheio[alvo]
    return out


def textura(nome, largura, semente, esc=0.3, sat=1.0, incl=0.0, corte=10, contraste=1.0):
    src = Image.open(versao(nome)).convert('RGB')
    w, h = round(src.width * esc), round(src.height * esc)
    a = np.array(src.resize((w, h), Image.LANCZOS)).astype(float)
    for x0, y0, x1, y1, dx in REMENDOS.get(nome, []):
        a[y0:y1, x0:x1] = a[y0:y1, x0 + dx:x1 + dx]
    a = limpar(a)
    # repetição SEM espelho (período > 640: o mesmo trecho nunca aparece duas vezes na mesma tela), emenda com 24 px de mistura
    t = a
    while t.shape[1] < largura + 400 + w:
        t = cruzar(t, a, 24)
    t = np.roll(t, -int(np.random.default_rng(semente).integers(0, w)), axis=1)
    alto = ALTO_CHAO - TOPO
    v = (np.arange(alto) + 0.5) / alto
    # fileiras um pouco mais achatadas no fundo, sem esticar as linhas de cima (antes viravam escorridos de parede)
    u = np.clip(corte + (0.7 * v + 0.3 * v * v) * (h - corte - 1), 0, h - 1).astype(int)
    t = t[u]
    # juntas inclinadas (vista oblíqua do chão): cada linha desliza um pouco mais que a de cima
    t = np.stack([t[y, int(y * incl):int(y * incl) + largura] for y in range(alto)])
    if contraste != 1.0:
        med = t.reshape(-1, 3).mean(0)
        t = med + (t - med) * contraste
    if sat != 1.0:
        c = t.mean(2, keepdims=True)
        t = c + (t - c) * sat
    return t


def montar_chao(xb1):
    laje = textura('telhados_konoha_piso', L, 3, esc=0.3, incl=0.55, contraste=0.7) * 0.94
    laje2 = textura('telhados_konoha_piso', L, 8, esc=0.3, incl=0.55, contraste=0.7) * 0.94
    laje[:, xb1 - 120:] = laje2[:, xb1 - 120:]   # o trecho C usa outro deslocamento: nada da laje de A se repete logo depois
    tab = textura('telhados_konoha_tabuas', L, 7, esc=0.33, sat=0.72, contraste=0.85)
    out = laje.copy()
    alto = out.shape[0]
    # tábuas da passagem: as pontas são soleiras inclinadas como as juntas da laje (6 px de madeira escura);
    # dentro, mais escuro junto ao fundo (o telhado faz sombra)
    for y in range(alto):
        d = 4 - round(y * 0.55)
        a0, a1 = X_B0 + d, xb1 + d
        luz = 0.85 + 0.15 * min(1, y / 60)
        out[y, a0:a1] = tab[y, a0:a1] * luz
        for xs in (a0, a1 - 6):
            out[y, xs:xs + 6] = tab[y, xs:xs + 6] * 0.5 * np.array([1.0, 0.85, 0.7])
    y = np.arange(alto)[:, None, None]
    # sombra de contato junto à mureta e beirada de baixo mais escura
    tom = 1 - 0.22 * np.clip(1 - y / 6, 0, 1)
    yb = 347 - BASE
    tom = tom * (1 - 0.3 * np.clip((y - yb) / (alto - yb), 0, 1) ** 1.5)
    out = out * tom
    rgba = np.zeros((ALTO_CHAO, L, 4), np.uint8)
    rgba[TOPO:, :, :3] = out.clip(0, 255)
    rgba[TOPO:, :, 3] = 255
    # borda irregular por cima do pé da mureta: poeira, folhas secas e cacos de telha (laje); tábua gasta na passagem
    rng = np.random.default_rng(11)
    po = [np.array(c) for c in ([118, 104, 88], [146, 130, 108], [172, 156, 130])]
    madeira = [np.array(c) for c in ([62, 40, 26], [84, 56, 36], [104, 72, 46])]
    alt = np.zeros(L, int)
    x = 0
    while x < L:
        seg = int(rng.integers(3, 14))
        alt[x:x + seg] = int(rng.integers(3, 8))
        x += seg
    for x in range(L):
        dentro = X_B0 <= x < xb1
        h = 3 if dentro else max(3, min(TOPO, alt[x] + int(rng.integers(-1, 2))))
        for k in range(h):
            yy = TOPO - 1 - k
            pal = madeira if dentro else po
            cor = pal[0 if k < h // 2 else (2 if k == h - 1 else 1)]
            rgba[yy, x, :3] = cor
            rgba[yy, x, 3] = 255
    # folhas secas e cacos de telha soltos na borda (só na laje)
    for _ in range(70):
        x = int(rng.integers(0, L - 4))
        if X_B0 - 4 <= x < xb1 + 4:
            continue
        cor = [np.array([176, 120, 60]), np.array([200, 104, 54]), np.array([140, 110, 60])][int(rng.integers(0, 3))]
        yy = TOPO - int(rng.integers(1, 4))
        rgba[yy:yy + 2, x:x + int(rng.integers(2, 4)), :3] = cor
        rgba[yy:yy + 2, x:x + 2, 3] = 255
    rgba[..., :3] = np.array(tingir_roxo(Image.fromarray(rgba[..., :3]), forca=0.12))
    rgb = Image.fromarray(rgba[..., :3]).quantize(48, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    return Image.fromarray(np.dstack([np.array(rgb), rgba[..., 3]]), 'RGBA')


def main():
    os.makedirs(SAIDA, exist_ok=True)
    lg, s = longe()
    lg.save(os.path.join(SAIDA, 'longe.png'))
    folha = abrir('telhados_konoha_objetos')
    passagem = abrir('telhados_konoha_passagem')
    perto, xc, tam = montar_perto(folha, passagem)
    rgb = perto.convert('RGB').quantize(64, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    perto = Image.fromarray(np.dstack([np.array(rgb), np.array(perto)[..., 3]]), 'RGBA')
    perto.save(os.path.join(SAIDA, 'perto.png'))
    ch = montar_chao(xc)
    ch.save(os.path.join(SAIDA, 'chao.png'))
    rol = (lg.width - 640) / (L - 640)
    print(json.dumps({'longe': lg.size, 'escala_longe': round(s, 4), 'rolagem_longe': round(rol, 4), 'perto': perto.size,
                      'passagem': [X_B0, xc], 'chao': ch.size, 'objetos': tam, 'ceu_topo': list(np.array(lg)[0, :, :3].mean(0).round().astype(int).tolist())},
                     ensure_ascii=False))


if __name__ == '__main__':
    sys.exit(main())
