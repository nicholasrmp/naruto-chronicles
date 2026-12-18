# FRENTE CENÁRIOS — passagem por dentro de uma caverna (ideia do usuário, 2026-12-12: "a divisória ser o interior de algo").
# Monta as camadas da parte 2 da floresta à noite a partir das imagens do PixelLab em "efeitos cenarios/caverna_noite/":
#   caverna_fundo (parede, 2 trechos costurados) · caverna_piso (chão de pedra/terra com a transição para a grama)
#   caverna_entrada / caverna_saida (as bocas) · caverna_frente_entrada / _saida (beirada que passa por cima) · caverna_pedras (primeiro plano)
# Repetível: não altera os originais. Uso: python tools/cenarios/montar_caverna.py
import os, random
import numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion, gaussian_filter, gaussian_filter1d

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ORIG = os.path.join(RAIZ, 'efeitos cenarios', 'caverna_noite')
SAIDA = os.path.join(RAIZ, 'assets', 'stages', 'floresta_konoha_noite', 'kit')
rng = np.random.default_rng(12)
rnd = random.Random(5)

# posições no jogo (usadas também no JSON da fase)
X_FUNDO, X_PISO, Y_PISO, X_ENT, X_SAI = 620, 490, 168, 530, 1430

abrir = lambda n: np.array(Image.open(os.path.join(ORIG, n + '.png')).convert('RGBA')).astype(float)
salvar = lambda a, n: Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(os.path.join(SAIDA, n + '.png'))


def custura_vertical(a, b, over):
    """Junta b à direita de a, cortando a sobreposição pelo caminho de menor diferença."""
    erro = ((a[:, -over:, :3] - b[:, :over, :3]) ** 2).sum(2)
    h = erro.shape[0]
    acum = erro.copy()
    for y in range(1, h):
        ant = acum[y - 1]
        acum[y] += np.minimum(ant, np.minimum(np.r_[ant[1:], 1e18], np.r_[1e18, ant[:-1]]))
    x = int(acum[-1].argmin())
    corte = [x]
    for y in range(h - 2, -1, -1):
        ini = max(0, x - 1)
        x = ini + int(acum[y, ini:x + 2].argmin())
        corte.append(x)
    corte = corte[::-1]
    faixa = a[:, -over:].copy()
    for y in range(h):
        faixa[y, corte[y]:] = b[y, corte[y]:over]
    return np.concatenate([a[:, :-over], faixa, b[:, over:]], 1)


def remendos(fontes, w, h, bl=40, ov=12, tentativas=240):
    """Textura w×h por remendos das fontes (image quilting): sem repetir região, emenda pelo menor erro."""
    passo = bl - ov
    out = np.zeros((h + bl, w + bl, 3))
    cheio = np.zeros((h + bl, w + bl), bool)
    for y in range(0, h, passo):
        for x in range(0, w, passo):
            alvo, mask = out[y:y + bl, x:x + bl], cheio[y:y + bl, x:x + bl]
            cands = []
            for _ in range(tentativas):
                f = fontes[rng.integers(len(fontes))]
                sy, sx = rng.integers(f.shape[0] - bl), rng.integers(f.shape[1] - bl)
                p = f[sy:sy + bl, sx:sx + bl]
                cands.append((((p - alvo) ** 2)[mask].sum(), len(cands), p))
            cands.sort(key=lambda c: c[0])
            p = cands[rng.integers(3)][2]
            usar = np.ones((bl, bl), bool)
            dif = ((p - alvo) ** 2).sum(2)
            for eixo, tem in ((0, x > 0), (1, y > 0)):
                if not tem:
                    continue
                e = dif[:, :ov] if eixo == 0 else dif[:ov, :].T
                acum = e.copy()
                for i in range(1, bl):
                    ant = acum[i - 1]
                    acum[i] += np.minimum(ant, np.minimum(np.r_[ant[1:], 1e18], np.r_[1e18, ant[:-1]]))
                j = int(acum[-1].argmin())
                for i in range(bl - 1, -1, -1):
                    if i < bl - 1:
                        ini = max(0, j - 1)
                        j = ini + int(acum[i, ini:j + 2].argmin())
                    if eixo == 0:
                        usar[i, :j] &= ~mask[i, :j]
                    else:
                        usar[:j, i] &= ~mask[:j, i]
            alvo[usar] = p[usar]
            mask[:] = True
    return out[:h, :w]


def ruido(w, h, cel):
    """Ruído de valor suave 0..1."""
    g = rng.random((h // cel + 2, w // cel + 2))
    img = Image.fromarray((g * 255).astype(np.uint8)).resize((g.shape[1] * cel, g.shape[0] * cel), Image.BICUBIC)
    return np.array(img)[:h, :w] / 255.0


def colar(tela, peca, x, y):
    """Cola peca (RGBA float) em tela respeitando o alfa (corte simples, sem mistura)."""
    h, w = peca.shape[:2]
    x0, y0 = max(0, x), max(0, y)
    x1, y1 = min(tela.shape[1], x + w), min(tela.shape[0], y + h)
    if x0 >= x1 or y0 >= y1:
        return
    p = peca[y0 - y:y1 - y, x0 - x:x1 - x]
    m = p[..., 3] > 128
    tela[y0:y1, x0:x1][m] = p[m]


def rocha(tex, w, h, luz=1.3):
    """Uma pedra: recorte de textura em forma de meia elipse irregular, luz em cima, sombra embaixo, sem contorno preto."""
    sy = rnd.randrange(0, tex.shape[0] - h); sx = rnd.randrange(0, tex.shape[1] - w)
    cor = tex[sy:sy + h, sx:sx + w, :3].copy()
    u = (np.arange(w) + 0.5) / w * 2 - 1
    topo = h * (1 - np.sqrt(np.clip(1 - u ** 2, 0, 1)) * (0.7 + 0.3 * rnd.random()))
    topo = gaussian_filter1d(topo + np.array([rnd.uniform(-2, 2) for _ in range(w)]), 0.8).clip(0, h - 1)
    yy = np.arange(h)[:, None]
    m = yy >= topo[None, :]
    claro = m & (yy < topo[None, :] + 2)
    cor[claro] = cor[claro] * luz + 8
    cor[h - max(2, h // 4):] *= 0.68
    beira = m & ~binary_erosion(m, border_value=0)
    cor[beira] *= 0.6
    base = np.array([rnd.randint(0, 2) for _ in range(w)])          # base irregular, nunca uma régua
    m &= yy < (h - base[None, :])
    return np.dstack([cor, np.where(m, 255.0, 0)])


def touceira(w, h, folhas, semente):
    r = random.Random(semente)
    a = np.zeros((h + 3, w + 6, 4))
    tons = ((24, 50, 46), (33, 66, 54), (46, 84, 62))
    for i in range(folhas):
        x = 3 + r.randrange(w)
        alto = max(2, int(h * (0.45 + 0.55 * r.random()) * (1 - abs(x - 3 - w / 2) / w)))
        inc = (x - 3 - w / 2) / w * r.uniform(0.6, 1.6)
        for k in range(alto):
            xx = int(round(x + inc * k * k / max(1, alto)))
            if 0 <= xx < a.shape[1]:
                a[h - k, xx] = (*tons[min(2, k * 3 // alto)], 255)
    for y, folga in ((h, 2), (h + 1, 1), (h + 2, 3)):                    # torrão de terra na base
        for x in range(folga, w + 6 - folga):
            if r.random() < (0.85 if y < h + 2 else 0.5) and (y > h or a[y, x, 3] == 0):
                a[y, x] = (*r.choice(((50, 42, 32), (62, 52, 38), (40, 36, 30))), 255)
    return a


TOUCEIRAS = [touceira(7, 5, 6, 1), touceira(12, 7, 11, 2), touceira(17, 6, 13, 3), touceira(10, 10, 7, 4)]


# ---------- parede do fundo ----------
ia, ib = abrir('interior_a')[5:-5], abrir('interior_b')[5:-5]   # o gerador deixou 5 linhas brancas em cima e embaixo
fundo = custura_vertical(ia, ib, 40)
H, W = fundo.shape[:2]
x = np.arange(W)
luar = np.clip(1 - np.minimum(x, W - 1 - x) / 190, 0, 1) ** 1.3
cinza = fundo[..., :3].mean(2, keepdims=True)
frio = cinza * np.array([0.75, 1.0, 1.5]) + np.array([3, 8, 17])
fundo[..., :3] += (frio - fundo[..., :3]) * (luar * 0.75)[None, :, None]
# soleira: escurece de fora para dentro logo depois de cada boca (a passagem tem espessura)
wx = X_FUNDO + x
soleira = np.ones(W)
for ini, fim in ((672, 772), (1598, 1498)):
    t = np.clip((wx - ini) / (fim - ini), 0, 1)
    dentro = (wx - ini) * np.sign(fim - ini) >= -40
    soleira = np.where(dentro, np.minimum(soleira, 0.62 + 0.38 * t), soleira)
fundo[..., :3] *= soleira[None, :, None]
salvar(fundo, 'caverna_fundo')
terra = fundo[160:196, 220:W - 220, :3].reshape(-1, 3).mean(0)     # a cor da terra pintada no pé da parede
terra_m = terra * (62 / terra.mean())

# ---------- piso ----------
fontes = [abrir(n)[18:-18, 18:-18, :3] for n in ('piso_b', 'piso_b', 'piso_a')]
PW, PH = 1310, 360 - Y_PISO
piso = remendos(fontes, PW, PH - 14)
piso = np.concatenate([piso[:14][::-1], piso], 0)
piso *= terra_m / piso.reshape(-1, 3).mean(0) * 0.85 + 0.15           # puxa o cinza para o marrom-azulado da parede
yy, xx = np.mgrid[0:PH, 0:PW]
yw, xw = yy + Y_PISO, xx + X_PISO
# junto da parede a cor é a da terra dela; vai virando o chão aos poucos até y≈232
k = np.clip((232 - yw) / 34, 0, 1)[..., None] * 0.7
piso = piso * (1 - k) + (piso - piso.mean((0, 1)) + terra * 1.08) * k
piso *= 1 - (np.clip((204 - yw) / 16, 0, 1) * 0.22 + np.clip((yw - 318) / 42, 0, 1) * 0.3)[..., None]
grao = ruido(PW, PH, 9)
def luz(cx, rx, ry, cor, cy=206):
    global piso
    f = np.clip(1 - np.sqrt(((xw - cx) / rx) ** 2 + ((yw - cy) / ry) ** 2) + (grao - 0.5) * 0.18, 0, 1)
    piso = piso + (f ** 1.4)[..., None] * np.array(cor, float)
for cx in (157, 372, 488 + 232):
    luz(X_FUNDO + cx, 130, 100, (44, 23, 2))
luz(X_FUNDO + 488 + 345, 120, 80, (0, 20, 28))
# soleira também no chão, sem começo nem fim bruscos
piso *= np.interp(xw, [600, 690, 790, 1480, 1580, 1670], [1, 0.82, 1, 1, 0.82, 1])[..., None]

# transição para a grama: faixa de ~100 px com línguas de terra e de capim (ruído), em curva
grande, medio, fino = ruido(PW, PH, 34), ruido(PW, PH, 13), ruido(PW, PH, 4)
campo = (grande - 0.5) * 1.7 + (medio - 0.5) * 1.0 + (fino - 0.5) * 0.45
alt = np.arange(360 - Y_PISO) + Y_PISO
curva_e = 612 + 26 * np.sin((alt - 200) / 37) + 0.16 * (alt - 200)
curva_d = 1682 - 24 * np.sin((alt - 188) / 43) - 0.13 * (alt - 200)
dist = np.minimum(xw - curva_e[:, None], curva_d[:, None] - xw)        # >0 dentro da caverna
alfa = (dist / 48 + campo * 1.35) > 0
terroso = np.clip(1 - dist / 90, 0, 1)[..., None] * 0.8                # na beirada a pedra vira terra marrom
marrom = piso.mean(2, keepdims=True) * np.array([1.3, 1.02, 0.72])
piso = piso * (1 - terroso) + marrom * terroso
respingo = (~alfa) & (dist > -55) & (fino + medio * 0.6 > 1.16)        # pintas de terra dentro da grama
alfa |= respingo

# altura do topo do piso: dentro da caverna sobe em montes; fora dela começa em 198 (o chão de grama)
topo = np.full(PW, 196.0)
x0 = 20
while x0 < PW - 20:
    larg = rnd.randint(30, 120); alto = rnd.randint(4, 13); pico = rnd.uniform(0.25, 0.75)
    u = np.linspace(0, 1, larg)
    perfil = np.where(u < pico, np.sin(u / pico * np.pi / 2), np.sin((1 - u) / (1 - pico) * np.pi / 2)) ** 0.8
    fim = min(PW, x0 + larg)
    topo[x0:fim] = np.minimum(topo[x0:fim], 196 - alto * perfil[:fim - x0])
    x0 += larg + rnd.randint(8, 90)
topo = topo + (ruido(PW, 8, 5)[0] - 0.5) * 3
topo = np.minimum(topo, 197)
px = np.arange(PW) + X_PISO
topo = np.where((px > 632) & (px < X_FUNDO + W - 12), topo, 198)
alfa &= yw >= np.round(topo)[None, :]
alto_ = (topo < 195)[None, :]
realce = alfa & (yw < np.round(topo)[None, :] + 1.5) & alto_
piso[realce] = piso[realce] * 1.28 + 7
cv = np.dstack([piso, np.where(alfa, 255.0, 0)])

# grupos de pedras no pé da parede (2 a 4 juntas, com vãos grandes)
pedreira = fundo[60:170, 40:W - 40, :3] * 1.08
x0 = 700 - X_PISO
while x0 < 1600 - X_PISO:
    for _ in range(rnd.randint(2, 4)):
        w, h = rnd.randint(9, 30), rnd.randint(7, 16)
        base = rnd.randint(197, 206) - Y_PISO
        colar(cv, rocha(pedreira, w, max(h, 7)), x0 + rnd.randint(-14, 26), base - h)
    x0 += rnd.randint(130, 260)

# tufos e cascalho dos dois lados da divisa
K = SAIDA
casc = np.array(Image.open(os.path.join(K, 'decal_pedrinhas.png')).convert('RGBA')).astype(float)
for curva, sinal in ((curva_e, 1), (curva_d, -1)):
    for n in range(10):
        y = 206 - Y_PISO + int((n + rnd.random()) * (PH - 14 - (206 - Y_PISO)) / 10)
        d = rnd.gauss(0, 30)
        cx = int(curva[y] + sinal * d - X_PISO)
        peca = TOUCEIRAS[rnd.randrange(4)] if (n % 3 or d < -5) else casc
        if rnd.random() < 0.5:
            peca = peca[:, ::-1]
        colar(cv, peca, cx - peca.shape[1] // 2, y - peca.shape[0] // 2)
salvar(cv, 'caverna_piso')

# ---------- bocas ----------
def limpar(a):
    """Tira os pixels quase brancos que sobraram do recorte."""
    claro = (a[..., 3] > 128) & (a[..., :3].min(2) > 140)
    a[claro, 3] = 0
    op = a[..., 3] > 128
    beira = op & ~binary_erosion(op, iterations=2, border_value=1)
    halo = beira & (a[..., :3].mean(2) > 105)
    a[halo, :3] *= 0.45
    return a


def boca(nome, lado):
    """lado 'esq' = entrada (coluna à esquerda, arco para a direita); 'dir' = saída."""
    a = limpar(abrir(nome))
    if lado == 'dir':                                                  # raízes marrons esburacadas do arco da saída
        cx = a[40:110, 128:184]
        marrom_ = (cx[..., 0] >= cx[..., 2] - 6) & (cx[..., 3] > 0)
        cx[marrom_, 3] = 0
        a = a if lado == 'dir' else a
    if lado == 'dir':
        a = a[:, ::-1]                                                 # trabalha sempre com a coluna à esquerda
    h, w = a.shape[:2]
    # contorno externo quebrado e no tom da rocha
    prof = 4
    for y in range(h):
        prof = max(0, min(8, prof + rnd.choice((-1, 0, 0, 1))))
        xs = np.where(a[y, :, 3] > 128)[0]
        if not len(xs):
            continue
        e = xs[0] + prof
        a[y, :e, 3] = 0
        if e + 7 < w:
            dentro = a[y, e + 5:e + 8, :3].mean(0)
            a[y, e:e + 3, :3] = dentro * 0.8
    cv = np.zeros((232, w, 4))
    cv[:h] = a
    # teto do arco: de reta passa a ter pontas de pedra
    d = 3.0
    y_base = None
    x_ = 130
    while x_ < w:
        col = np.where(a[:100, x_, 3] > 128)[0]
        if len(col):
            fim = col.max()
            d = max(0, min(7, d + rnd.choice((-2, -1, 1, 2))))
            cauda = int(d)
            if rnd.random() < 0.06:
                cauda += rnd.randint(9, 17)
            for k_ in range(1, cauda + 1):
                if fim + k_ < h:
                    larg = 1 if cauda < 9 else max(1, int(4 * (1 - k_ / cauda)) + 1)
                    cv[fim + k_, x_:x_ + larg] = a[fim - min(fim, 4), x_]
                    cv[fim + k_, x_:x_ + larg, :3] *= 0.75 if k_ < cauda else 0.5
        x_ += 1
    # o lado de dentro recebe a luz quente do interior
    q = np.clip((np.arange(w) - 95) / 90, 0, 1)[None, :, None]
    quente = cv[..., :3] * np.array([1.2, 0.98, 0.76]) + np.array([6, 2, 0])
    cv[..., :3] += (quente - cv[..., :3]) * q
    # ponta do arco: toma a cor da parede que está atrás e termina num corte irregular (sem pontilhado)
    xm = X_ENT if lado == 'esq' else X_SAI
    corte = w - 4.0
    for y in range(110):
        corte = max(w - 22, min(w, corte + rnd.choice((-2, -1, 0, 1, 2))))
        cv[y, int(corte):, 3] = 0
    for c in range(w - 110, w):
        f = np.floor(np.clip((c - (w - 110)) / 100, 0, 1) * 6) / 6
        col_mundo = xm + (c if lado == 'esq' else w - 1 - c)
        cf = int(np.clip(col_mundo - X_FUNDO, 0, W - 1))
        cv[:110, c, :3] += (fundo[:110, cf, :3] - cv[:110, c, :3]) * f
    # base: pedras e capim cobrindo o corte reto do pé
    textura = a[20:190, 30:150]
    op = textura[..., 3] > 128
    textura = np.where(op[..., None], textura[..., :3], np.array([30, 40, 62.0]))
    xs_base = np.where(a[h - 6:h - 1, :, 3].max(0) > 128)[0]
    ini, fim = int(xs_base.min()), int(min(xs_base.max(), 175))
    x_ = ini - 8
    while x_ < fim + 6:
        lw, lh = rnd.randint(16, 40), rnd.randint(12, 24)
        base = rnd.randint(209, 224)
        colar(cv, rocha(textura, lw, lh, 1.35), x_, base - lh)
        if rnd.random() < 0.55:
            t = TOUCEIRAS[rnd.randrange(4)]
            colar(cv, t, x_ + rnd.randint(0, lw // 2), base - t.shape[0] + rnd.randint(-6, 2))
        x_ += int(lw * 0.62)
    return cv if lado == 'esq' else cv[:, ::-1], a


ent, ent_a = boca('boca_entrada', 'esq')
salvar(ent, 'caverna_entrada')
sai, sai_a = boca('boca_saida', 'dir')
salvar(sai, 'caverna_saida')

# ---------- beirada que passa por cima (primeiro plano) e pedras baixas ----------
def beirada(a, lado):
    """Pedaço do alto do arco, escuro, com a borda de baixo em dentes: o lutador passa por baixo/atrás."""
    w = 200
    peca = a[0:112, 24:24 + w].copy()
    peca[..., :3] = peca[..., :3] * 0.5 + np.array([0, 2, 8])
    u = np.arange(w)
    perfil = np.interp(u, [0, 30, 80, 140, 199], [104, 92, 46, 26, 8])
    j = 0.0
    for c in range(w):
        j = max(-6, min(6, j + rnd.choice((-2, -1, 0, 1, 2))))
        dente = rnd.randint(6, 14) if rnd.random() < 0.07 else 0
        peca[int(max(0, perfil[c] + j + dente)):, c, 3] = 0
    peca[:, -14:, 3] = np.where((np.arange(112)[:, None] < 10), peca[:, -14:, 3], 0)
    return peca if lado == 'esq' else peca[:, ::-1]


salvar(beirada(ent_a, 'esq'), 'caverna_frente_entrada')
salvar(beirada(sai_a, 'dir'), 'caverna_frente_saida')

faixa = np.zeros((34, 120, 4))
textura = fundo[60:170, 40:W - 40, :3] * 0.62
for cx, lw, lh in ((2, 44, 30), (38, 30, 20), (84, 26, 15)):
    colar(faixa, rocha(textura, lw, lh, 1.25), cx, 34 - lh)
salvar(faixa, 'caverna_pedras')
print('caverna: fundo', W, 'piso', PW)
