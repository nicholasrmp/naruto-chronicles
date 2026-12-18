# FRENTE CENÁRIOS — passagem pelo oco de uma árvore gigante, parte 3 da floresta à noite (ideia do usuário: a divisa é o interior de algo).
# Monta as camadas a partir das imagens do PixelLab em "efeitos cenarios/arvore_noite/". Mesma receita de montar_caverna.py.
# Repetível: não altera os originais. Uso: python tools/cenarios/montar_arvore.py
import os, random
import numpy as np
from PIL import Image
from scipy.ndimage import binary_erosion, binary_dilation, gaussian_filter1d, label, median_filter

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ORIG = os.path.join(RAIZ, 'efeitos cenarios', 'arvore_noite')
SAIDA = os.path.join(RAIZ, 'assets', 'stages', 'floresta_konoha_noite', 'kit')
rng = np.random.default_rng(31)
rnd = random.Random(31)

# posições no jogo (usadas também no JSON da fase)
X_ENT, X_FUNDO, X_SAI, X_PISO, Y_PISO = 170, 270, 710, 190, 168

abrir = lambda n: np.array(Image.open(os.path.join(ORIG, n + '.png')).convert('RGBA')).astype(float)
salvar = lambda a, n: Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(os.path.join(SAIDA, n + '.png'))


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


TOUCEIRAS = [touceira(7, 5, 6, 1), touceira(12, 7, 11, 2), touceira(17, 6, 13, 3), touceira(10, 10, 7, 4)]

# ---------- parede do fundo ----------
fundo = abrir('interior')[5:-5]                                      # 5 linhas brancas em cima e embaixo
H, W = fundo.shape[:2]
cor = fundo[..., :3]
lum = cor @ np.array([0.3, 0.55, 0.15])
ciano = (cor[..., 1] > cor[..., 0] + 30) & (cor[..., 2] > cor[..., 0] + 10)
ya, xa = np.mgrid[0:H, 0:W]
janela = ((xa - 178) ** 2 + (ya - 103) ** 2 < 42 ** 2) | ((xa - 453) ** 2 + (ya - 103) ** 2 < 42 ** 2)
halo = ciano & (lum < 120) & ~janela & ~binary_dilation(ciano & (lum >= 135), iterations=3)   # a sombra do próprio cogumelo fica                                           # o brilho em volta do cogumelo vira madeira
mad = np.dstack([median_filter(np.where(ciano, np.median(cor[..., i]), cor[..., i]), 11) for i in range(3)])
cor[halo] = mad[halo]
forte = ciano & ~halo
cor[forte] = cor[forte] * 0.74 + lum[forte, None] * 0.06
resto = ~ciano
resto = ~ciano & ~janela
cor[resto] = lum[resto, None] + (cor[resto] - lum[resto, None]) * 0.68
preto = resto & (lum < 24)                                           # contorno quase preto vira a sombra do lugar
cor[preto] = mad[preto] * 0.55
cor *= np.interp(np.arange(H), [0, 16, 48, H], [0.55, 0.62, 1, 1])[:, None, None]
x = np.arange(W)
luar = np.clip(1 - np.minimum(x, W - 1 - x) / 150, 0, 1) ** 1.3
cinza = fundo[..., :3].mean(2, keepdims=True)
frio = cinza * np.array([0.8, 1.0, 1.4]) + np.array([2, 6, 14])
fundo[..., :3] += (frio - fundo[..., :3]) * (luar * 0.6)[None, :, None]
fundo[..., :3] *= 0.9                                                # um pouco mais escura que os lutadores
wx = X_FUNDO + x
SOLEIRA = ([X_FUNDO, 340, 430, X_SAI + 80, X_SAI + 170, X_FUNDO + W], [0.55, 0.62, 1, 1, 0.62, 0.55])
fundo[..., :3] *= np.interp(wx, *SOLEIRA)[None, :, None]
salvar(fundo, 'arvore_fundo')
terra = fundo[160:196, 160:W - 160, :3].reshape(-1, 3).mean(0)

# ---------- piso ----------
madeira = abrir('piso_c')[14:-14, 14:-14, :3]
raizes = abrir('piso_b')[14:-14, 14:-14, :3]
PW, PH = 800, 360 - Y_PISO
piso = remendos([madeira], PW, PH - 14, bl=64, ov=20)
chao_raiz = remendos([raizes], PW, PH - 14, bl=40, ov=12)
piso = np.concatenate([piso[:14][::-1], piso], 0)
chao_raiz = np.concatenate([chao_raiz[:14][::-1], chao_raiz], 0)
yy, xx = np.mgrid[0:PH, 0:PW]
yw, xw = yy + Y_PISO, xx + X_PISO

# transição para a grama por baixo dos troncos: dentro do oco é só madeira e terra
grande, medio, fino = ruido(PW, PH, 30), ruido(PW, PH, 11), ruido(PW, PH, 3)
campo = (grande - 0.5) * 1.0 + (medio - 0.5) * 0.8 + (fino - 0.5) * 0.7
alt = np.arange(PH) + Y_PISO
curva_e = 262 + 22 * np.sin((alt - 200) / 31) + 0.12 * (alt - 200)
curva_d = X_SAI + 262 - 22 * np.sin((alt - 188) / 35) - 0.12 * (alt - 200)
dist = np.minimum(xw - curva_e[:, None], curva_d[:, None] - xw)
alfa = (dist / 34 + campo * 0.9) > 0
def sem_ilhas(m, minimo=70):
    r, n = label(m)
    if not n:
        return m
    area = np.bincount(r.ravel()); area[0] = 0
    return area[r] >= minimo
alfa = ~sem_ilhas(~sem_ilhas(alfa))
usa_raiz = sem_ilhas((dist / 58 + campo * 0.7) < 1.0) | sem_ilhas(grande * 0.65 + medio * 0.35 > 0.6, 220)
piso = np.where(usa_raiz[..., None], chao_raiz, piso)

# tom: perto da parede puxa para a cor dela; sombra junto da parede e embaixo
piso *= (terra.mean() * 1.45 / piso.reshape(-1, 3).mean(0).mean()) * 0.5 + 0.5
k = np.clip((230 - yw) / 34, 0, 1)[..., None] * 0.6
piso = piso * (1 - k) + (piso - piso.mean((0, 1)) + terra * 1.1) * k
piso *= 1 - (np.clip((214 - yw) / 18, 0, 1) * 0.48 + np.clip((yw - 318) / 42, 0, 1) * 0.3)[..., None]   # sombra de contato na parede
grao = ruido(PW, PH, 9)
def luz(cx, rx, ry, cor, cy=206):
    global piso
    f = np.clip(1 - np.sqrt(((xw - cx) / rx) ** 2 + ((yw - cy) / ry) ** 2) + (grao - 0.5) * 0.18, 0, 1)
    piso = piso + (f ** 1.4)[..., None] * np.array(cor, float)
for cx in (45, 345, 590):
    luz(X_FUNDO + cx, 90, 70, (-4, 30, 26))                           # cogumelos
for cx in (178, 453):
    luz(X_FUNDO + cx, 120, 110, (10, 22, 40), cy=235)                  # luar que entra pelos buracos
piso *= np.interp(xw, [270, 370, 470, X_SAI + 50, X_SAI + 150, X_SAI + 250], [1, 0.82, 1, 1, 0.82, 1])[..., None]

topo = np.full(PW, 196.0)
x0 = 20
while x0 < PW - 20:                                                   # calombos de raiz no pé da parede
    larg = rnd.randint(16, 58); alto = rnd.randint(5, 13); pico = rnd.uniform(0.3, 0.7)
    u = np.linspace(0, 1, larg)
    perfil = np.where(u < pico, np.sin(u / pico * np.pi / 2), np.sin((1 - u) / (1 - pico) * np.pi / 2)) ** 0.8
    fim = min(PW, x0 + larg)
    topo[x0:fim] = np.minimum(topo[x0:fim], 196 - alto * perfil[:fim - x0])
    x0 += larg + rnd.randint(0, 22)
topo = np.minimum(topo + (ruido(PW, 8, 5)[0] - 0.5) * 3, 197)
px = np.arange(PW) + X_PISO
topo = np.where((px > X_FUNDO + 10) & (px < X_FUNDO + W - 12), topo, 198)
alfa &= yw >= np.round(topo)[None, :]
realce = alfa & (yw < np.round(topo)[None, :] + 1.5) & (topo < 195)[None, :]
piso[realce] = piso[realce] * 1.25 + 6
for cx, r in ((X_ENT + 130, 120), (X_SAI + 180, 120)):
    f = np.clip(1 - np.sqrt(((xw - cx) / r) ** 2 + ((yw - 200) / 44) ** 2), 0, 1)
    piso *= (1 - 0.4 * np.floor(f * 4) / 4)[..., None]
cv = np.dstack([piso, np.where(alfa, 255.0, 0)])

casc = np.array(Image.open(os.path.join(SAIDA, 'decal_pedrinhas.png')).convert('RGBA')).astype(float)
for curva, sinal in ((curva_e, 1), (curva_d, -1)):
    for n in range(10):
        y = 206 - Y_PISO + int((n + rnd.random()) * (PH - 14 - (206 - Y_PISO)) / 10)
        d = rnd.gauss(0, 30)
        cx = int(curva[y] + sinal * d - X_PISO)
        peca = TOUCEIRAS[rnd.randrange(4)] if (n % 3 or d < -5) else casc
        if rnd.random() < 0.5:
            peca = peca[:, ::-1]
        colar(cv, peca, cx - peca.shape[1] // 2, y - peca.shape[0] // 2)
x_ = X_FUNDO + 40 - X_PISO
while x_ < X_FUNDO + W - 40 - X_PISO:
    t = TOUCEIRAS[rnd.randrange(4)]
    t = t.copy(); t[..., :3] *= 0.6
    y_ = int(topo[min(PW - 1, x_ + t.shape[1] // 2)]) - Y_PISO
    colar(cv, t, x_, max(0, y_ - t.shape[0] // 2))
    x_ += rnd.randint(34, 88)
salvar(cv, 'arvore_piso')

# ---------- bocas ----------
def boca(nome, xm, lado, subir=0):
    a = abrir(nome)
    if nome == 'boca_saida':
        ref = abrir('boca_entrada'); r, m = ref[ref[..., 3] > 128][:, :3], a[a[..., 3] > 128][:, :3]
        a[..., :3] = ((a[..., :3] - m.mean(0)) * np.clip(r.std(0) / m.std(0), 0.8, 1.2) + r.mean(0)).clip(0, 255)
    a[a[..., 3] < 128] = 0
    ys = np.where((a[..., 3] > 0).any(1))[0]
    topo_, base = int(ys.min()), int(ys.max())
    falta = 207 - base
    if falta > 0:                                                    # encosta o pé no chão e completa o tronco até o topo
        a = np.roll(a, falta, axis=0); a[:falta] = 0
        novo_topo = topo_ + falta
        base_ = a.copy()
        for c in range(a.shape[1]):
            if base_[novo_topo + 1, c, 3] == 0:
                continue
            vazio = np.where(base_[novo_topo + 1:, c, 3] == 0)[0]
            faixa = int(min(40, vazio[0] if len(vazio) else 40))
            if faixa < 4:
                continue
            desl = (c // 5 * 7) % faixa                              # cada tira de casca começa num ponto
            for y in range(novo_topo + 1):
                a[y, c] = base_[novo_topo + 1 + (y + desl) % faixa, c]
            lin = lambda v: v[..., :3] @ np.array([0.3, 0.55, 0.15])
            alvo_ = lin(base_[novo_topo + 1:novo_topo + 7, c]).mean(); tem_ = lin(a[:novo_topo + 1, c]).mean()
            a[:novo_topo + 1, c, :3] *= np.clip(alvo_ / max(tem_, 1), 0.75, 1.35)
            for k in range(1, 9):                                     # 8 px de junção: cada vez menos pixels copiados de baixo
                y = novo_topo + k
                if rnd.random() < 1 - k / 9 and base_[y, c, 3] > 0:
                    a[y, c] = a[novo_topo - (k * 3 + c) % max(1, min(novo_topo, 12)), c]
    cv = np.zeros((232,) + a.shape[1:])
    cv[:a.shape[0]] = a
    # a ponta do arco toma a cor da parede de trás e termina num corte irregular
    cols = np.where((cv[:100, :, 3] > 0).any(0))[0]
    w = cv.shape[1]
    ponta = int(cols.max()) if lado == 'esq' else int(cols.min())
    sentido = 1 if lado == 'esq' else -1
    corte = 4.0
    for y in range(100):
        corte = max(0, min(20, corte + rnd.choice((-2, -1, 0, 1, 2))))
        if lado == 'esq': cv[y, max(0, ponta - int(corte)):, 3] = 0
        else: cv[y, :ponta + int(corte) + 1, 3] = 0
    for i in range(90):
        c = ponta - sentido * i
        f = np.floor((1 - i / 90) * 6) / 6
        cf = int(np.clip(xm + c - X_FUNDO, 0, W - 1))
        cv[:100, c, :3] += (fundo[:100, cf, :3] - cv[:100, c, :3]) * f
    # pé das raízes em vai e vem (a base do desenho é uma régua)
    j = 3
    for c in range(cv.shape[1]):
        j = max(0, min(9, j + rnd.choice((-2, -1, 0, 1, 2))))
        cheio = np.where(cv[150:, c, 3] > 0)[0]
        if len(cheio) and 150 + cheio.max() > 196:
            fim = 150 + int(cheio.max())
            cv[fim - j:fim + 1, c, 3] = 0
    # touceiras no pé, para a base não acabar numa linha reta
    xs = np.where((a[190:207, :, 3] > 0).any(0))[0]
    x_ = int(xs.min())
    while x_ < int(xs.max()) - 6:
        t = TOUCEIRAS[rnd.randrange(4)]
        colar(cv, t, x_, rnd.randint(204, 214) - t.shape[0])
        x_ += rnd.randint(12, 34)
    return cv, a

ent, ent_a = boca('boca_entrada', X_ENT, 'esq')
salvar(ent, 'arvore_entrada')
sai, sai_a = boca('boca_saida', X_SAI, 'dir')
salvar(sai, 'arvore_saida')

# ---------- tocos de raiz em primeiro plano ----------
casca = abrir('boca_entrada')[60:190, 56:150]
casca = np.where((casca[..., 3] > 128)[..., None], casca[..., :3], np.array([50, 34, 26.0])) * 0.6
faixa = np.zeros((30, 110, 4))
for cx, lw, lh in ((2, 40, 24), (34, 26, 16), (78, 24, 13)):
    colar(faixa, rocha(casca, lw, lh, 1.3), cx, 30 - lh)
salvar(faixa, 'arvore_pedras')
NOMES = ('arvore_fundo', 'arvore_piso', 'arvore_entrada', 'arvore_saida', 'arvore_pedras')
ims = {n: Image.open(os.path.join(SAIDA, n + '.png')).convert('RGBA') for n in NOMES}
amostra = np.concatenate([np.array(i)[np.array(i)[..., 3] > 128][:, :3] for i in ims.values()])
lado = int(len(amostra) ** 0.5)
def cores(px, n):
    l = max(1, int(len(px) ** 0.5))
    im = Image.fromarray(px[:l * l].reshape(l, l, 3)).quantize(n, method=Image.MEDIANCUT, dither=Image.NONE)
    return im.getpalette()[:n * 3]
r_, g_, b_ = (amostra[:, i].astype(int) for i in range(3))
ciano_ = (g_ > r_ + 30) & (b_ > r_ + 10) & (g_ > 90)
laranja_ = (r_ > 130) & (r_ > b_ + 80)
base_cores = cores(amostra[~ciano_ & ~laranja_], 64) + cores(amostra[laranja_], 4)
px_fundo = np.array(ims['arvore_fundo'])[..., :3]
tab = lambda t: np.array(t).reshape(-1, 3)
sem_ciano = tab(base_cores)
com_ciano = tab(base_cores + cores(amostra[ciano_], 6) + cores(px_fundo[janela], 16))
for n, i in ims.items():                                              # cor mais próxima exata (a do PIL troca azul escuro por marrom)
    q = np.array(i)
    P_ = com_ciano if n == 'arvore_fundo' else sem_ciano
    u, inv = np.unique(q[..., :3].reshape(-1, 3), axis=0, return_inverse=True)
    perto = P_[((u[:, None].astype(int) - P_[None]) ** 2).sum(2).argmin(1)]
    q[..., :3] = perto[inv.ravel()].reshape(q.shape[0], q.shape[1], 3)
    Image.fromarray(q.astype(np.uint8)).save(os.path.join(SAIDA, n + '.png'))
print('arvore: fundo', W, 'piso', PW)
