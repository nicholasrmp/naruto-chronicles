# FRENTE CENÁRIOS — estrada parte 2: túnel escavado na rocha à beira-mar (aprovado pelo usuário em 2026-12-12).
# Monta as camadas a partir das peças do PixelLab em "efeitos cenarios/tunel_estrada/" e das âncoras pintadas da estrada:
#   tunel_vista (mar visto pelas aberturas, anda mais devagar) · tunel_mata_a / _b (paisagem antes e depois) · tunel_borda
#   tunel_piso (chão de rocha com as pontas rasgadas na terra) · tunel_parede (parede com aberturas) · tunel_entrada / _saida (paredões)
# Repetível: não altera os originais. Uso: python tools/cenarios/montar_tunel.py
import os
import numpy as np
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
os.chdir(RAIZ)
ORIG = 'efeitos cenarios/tunel_estrada'
SAIDA = 'assets/stages/estrada_ondas/kit'
rng = np.random.default_rng(21)

# posições no jogo (usadas também no JSON da fase)
LARGURA = 2400
X_ENT, X_SAI = 560, 1360          # cantos dos paredões
X_PAREDE = 690                    # começo da parede do interior
X_VISTA = 230
X_MATA_B = 1540
X_PISO, Y_PISO = 590, 196


def abrir(n):
    return np.array(Image.open(f'{ORIG}/{n}.png').convert('RGBA')).astype(float)


def salvar(a, n):
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f'{SAIDA}/{n}.png')


def pintura(nome, largura, y0, altura=198, cores=128, cor=1.0, luz=1.0, bruma=0.0):
    """Recorte de uma pintura grande da estrada, na escala do jogo e com poucas cores (bordas duras)."""
    im = Image.open(f'efeitos cenarios/{nome}.png').convert('RGB')
    im = im.resize((largura, round(largura * im.height / im.width)), Image.NEAREST).crop((0, y0, largura, y0 + altura))
    im = im.quantize(cores, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    a = np.array(im).astype(float)
    roxo = (a[..., 2] > a[..., 1] + 16) & (a[..., 0] > a[..., 1] + 8)              # franja roxa nas copas
    a[roxo] = np.stack([a[..., 0] * 0.45, a[..., 1] * 1.05 + 8, a[..., 2] * 0.35], -1)[roxo]
    cinza = a @ [0.3, 0.55, 0.15]
    a = (cinza[..., None] + (a - cinza[..., None]) * cor) * luz
    a = a * (1 - bruma) + np.array([168, 200, 224.0]) * bruma
    return Image.fromarray(a.clip(0, 255).astype(np.uint8)).convert('RGBA')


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


def remendos(fonte, w, h, bl=40, ov=12, tentativas=200):
    """Textura w×h por remendos da fonte (emenda pelo menor erro): sem repetir região."""
    passo = bl - ov
    out = np.zeros((h + bl, w + bl, 3))
    cheio = np.zeros((h + bl, w + bl), bool)
    for y in range(0, h, passo):
        for x in range(0, w, passo):
            alvo, mask = out[y:y + bl, x:x + bl], cheio[y:y + bl, x:x + bl]
            cands = []
            for _ in range(tentativas):
                sy, sx = rng.integers(fonte.shape[0] - bl), rng.integers(fonte.shape[1] - bl)
                p = fonte[sy:sy + bl, sx:sx + bl]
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


# ---------- paisagens (pinturas diferentes, para nada se repetir) ----------
pintura('ref_fundo_estrada_p2', 700, 42).save(f'{SAIDA}/tunel_mata_a.png')
pintura('estrada_ancora_2', LARGURA - X_MATA_B, 62, cor=0.82, luz=1.04, bruma=0.14).save(f'{SAIDA}/tunel_mata_b.png')
pintura('estrada_ancora_3', 750, 40, cor=1.35, luz=1.08).save(f'{SAIDA}/tunel_vista.png')

# ---------- parede do interior ----------
pa = abrir('parede_a')[8:200, 57:472][:, :-24]
pb = abrir('parede_b')[8:200, 8:520][:, 24:]
# as aberturas são transparentes: o alfa entra na conta da emenda, que assim passa só pela rocha
parede = custura_vertical(pa, pb, 32)
escuro = np.percentile(parede[:6, :, :3].reshape(-1, 3), 30, axis=0)
forro = np.zeros((8, parede.shape[1], 4))
forro = forro.copy()
forro[..., :3] = parede[8:16][::-1, ::-1][:, :, :3] * 0.62 + escuro * 0.2
forro[..., 3] = 255
parede = np.concatenate([forro, parede], 0)
parede[..., 3] = np.where(parede[..., 3] > 128, 255, 0)
X_FIM = X_PAREDE + parede.shape[1]

# ---------- paredões ----------
SOBRA = 64      # quanto a peça cresce para o lado de fora, para o pé abrir em talude


def perfil(n, pontos, folga, lo=6, hi=17):
    """Linha quebrada pelos pontos dados, em degraus irregulares (blocos de pedra)."""
    v = np.interp(np.arange(n), [p[0] for p in pontos], [p[1] for p in pontos])
    i = 0
    while i < n:
        k = int(rng.integers(lo, hi))
        t = np.linspace(-1, 1, len(v[i:i + k]))
        v[i:i + k] += rng.uniform(-folga, folga) + 5 * t ** 4        # cada bloco com as quinas arredondadas
        i += k
    return v + rng.integers(-1, 2, n)


def pedregulho(tex, w, h):
    """Pedra solta recortada da própria rocha: meia elipse irregular, com contorno escuro."""
    sy, sx = rng.integers(tex.shape[0] - h), rng.integers(tex.shape[1] - w)
    cor = tex[sy:sy + h, sx:sx + w, :3].copy()
    u = (np.arange(w) + 0.5) / w * 2 - 1
    topo = h * (1 - np.sqrt(np.clip(1 - u ** 2, 0, 1))) + rng.uniform(-1.2, 1.2, w)
    fundo = h - (1 - np.sqrt(np.clip(1 - u ** 4, 0, 1))) * h * 0.55 - rng.integers(0, 4, w)   # base arredondada
    m = (np.arange(h)[:, None] >= topo[None, :]) & (np.arange(h)[:, None] < fundo[None, :])
    cor[m & (np.arange(h)[:, None] < topo[None, :] + 2)] *= 1.18
    cor[h - h // 4:] *= 0.72
    dentro = m & np.roll(m, 1, 1) & np.roll(m, -1, 1) & np.roll(m, 1, 0)
    cor[m & ~dentro] *= 0.68
    return np.dstack([cor, np.where(m, 255.0, 0)])


def cola(tela, p, x, y):
    h, w = p.shape[:2]
    x0, y0, x1, y1 = max(0, x), max(0, y), min(tela.shape[1], x + w), min(tela.shape[0], y + h)
    if x0 < x1 and y0 < y1:
        q = p[y0 - y:y1 - y, x0 - x:x1 - x]
        tela[y0:y1, x0:x1][q[..., 3] > 128] = q[q[..., 3] > 128]


def paredao(m, lado, pontos, pedras):
    m = m if lado == 'esq' else m[:, ::-1]                    # trabalha com o lado de fora sempre à esquerda
    rocha = m[20:200, 8:150]
    m = np.concatenate([m[:, 8:8 + SOBRA][:, ::-1], m], 1)     # a sobra é a própria rocha, virada
    h, w = m.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w]
    fora = perfil(h, pontos, 9)
    base = perfil(w, [(0, h - 8), (60, h - 3), (130, h - 14), (w - 1, h - 6)], 5, 10, 24)
    # ponta do arco: afina em dentes até sumir no teto do túnel
    teto = perfil(w, [(0, h), (SOBRA + 200, h), (SOBRA + 232, 62), (SOBRA + 272, 30), (w - 1, 6)], 6, 7, 16)
    teto[:SOBRA + 200] = h
    ok = (xx >= fora[:, None]) & (yy < base[None, :]) & (yy <= teto[None, :])
    alfa = (m[..., 3] > 128) & ok
    dentro = ok & np.roll(ok, 2, 1) & np.roll(ok, -2, 1) & (np.roll(ok, -2, 0) | (yy > 90))
    m = m.copy()
    m[alfa & ~dentro, :3] *= 0.6                               # contorno escuro onde houve corte
    ponta = np.clip((xx - (SOBRA + 215)) / 90, 0, 1) * np.clip((80 - yy) / 60, 0, 1)
    m[..., :3] *= (1 - 0.42 * ponta)[..., None]                # a ponta do arco escurece até o tom do teto
    m[..., 3] = np.where(alfa, 255, 0)
    for cx, cy, pw, ph in pedras:                              # pedregulhos caídos, saindo para fora do pé
        cola(m, pedregulho(rocha[..., :], pw, ph), cx, cy - ph)
    return m if lado == 'esq' else m[:, ::-1]


# lado de fora: (altura, recuo) — ressaltos e reentrâncias grandes, pé aberto
PERFIS = {
    'entrada': [(0, 88), (34, 46), (62, 92), (104, 58), (132, 84), (164, 36), (190, 18), (223, 2)],
    'saida': [(0, 52), (26, 92), (70, 66), (96, 104), (128, 60), (158, 74), (186, 24), (223, 0)],
}
PEDRAS = {
    'entrada': [(0, 219, 34, 19), (26, 223, 46, 24), (66, 218, 24, 13), (84, 224, 30, 14), (12, 224, 18, 9)],
    'saida': [(4, 222, 46, 22), (44, 218, 28, 17), (68, 224, 38, 15), (96, 219, 20, 11)],
}
for n, s, lado in (('entrada', 'tunel_entrada', 'esq'), ('saida', 'tunel_saida', 'dir')):
    m = abrir(n)
    m = np.concatenate([m[1:207], np.zeros((22,) + m.shape[1:])], 0)   # folga embaixo para os pedregulhos
    salvar(paredao(m, lado, PERFIS[n], PEDRAS[n]), s)

TEX = abrir('entrada')[60:190, 20:120, :3]
for n in ('morro_e', 'morro_s'):
    m = np.concatenate([abrir(n), np.zeros((20, 312, 4))], 0)
    pe = perfil(312, [(0, 208), (311, 208)], 3, 8, 20)
    m[..., 3] = np.where((m[..., 3] > 128) & (np.arange(m.shape[0])[:, None] < pe[None, :]), 255, 0)
    x = int(rng.integers(0, 12))
    while x < 292:                                              # pedras soltas quebram a linha do pé
        w, h = int(rng.integers(10, 30)), int(rng.integers(7, 14))
        cola(m, pedregulho(TEX, w, h), x, int(rng.integers(204, 216)) - h)
        x += w + int(rng.integers(6, 40))
    salvar(m, f'tunel_{n}')

parede = np.concatenate([parede, np.zeros((16,) + parede.shape[1:])], 0)
x = 0
while x < parede.shape[1] - 34:
    w, h = int(rng.integers(12, 34)), int(rng.integers(8, 15))
    cola(parede, pedregulho(TEX, w, h), x, int(rng.integers(203, 215)) - h)
    x += w + int(rng.integers(4, 70))                        # em grupos soltos, sem virar fileira
salvar(parede, 'tunel_parede')

# ---------- borda de capim da estrada, sem o trecho do túnel ----------
b = np.array(Image.open(f'{SAIDA}/borda_p2.png').convert('RGBA')).astype(float)
borda = np.concatenate([b] * (LARGURA // b.shape[1] + 1), 1)[:, :LARGURA]
borda[:, X_ENT + 70:X_SAI + 250, 3] = 0
salvar(borda, 'tunel_borda')

# ---------- piso ----------
chao = np.array(Image.open(f'{SAIDA}/chao_p2_largo.png').convert('RGB')).astype(float)
estrada = chao[30:120].reshape(-1, 3).mean(0)
PW, PH = X_SAI + 290 - X_PISO, 360 - Y_PISO
fonte = abrir('piso')[8:-8, 8:-8, :3]
piso = remendos(fonte, PW, PH)
media = piso.reshape(-1, 3).mean(0)
piso += (media * 0.45 + estrada * 0.55) - media                     # aproxima da terra da estrada
yy, xx = np.mgrid[0:PH, 0:PW]
yw, xw = yy + Y_PISO, xx + X_PISO
piso *= 1 - (np.clip((218 - yw) / 20, 0, 1) * 0.25 + np.clip((yw - 320) / 40, 0, 1) * 0.22)[..., None]
alt = np.arange(PH) + Y_PISO
curva_e = X_ENT + 175 - 0.42 * (alt - 200) + 22 * np.sin((alt - 200) / 31)
curva_d = X_SAI + 140 + 0.42 * (alt - 200) - 20 * np.sin((alt - 188) / 37)
dist = np.minimum(xw - curva_e[:, None], curva_d[:, None] - xw)     # >0 dentro do túnel
campo = (ruido(PW, PH, 30) - 0.5) * 1.6 + (ruido(PW, PH, 11) - 0.5) * 1.0 + (ruido(PW, PH, 4) - 0.5) * 0.5
alfa = (dist / 75 + campo * 1.35) > 0
terroso = np.clip(1 - dist / 150, 0, 1)[..., None] * 0.85            # na beirada vira a terra da estrada
piso = piso * (1 - terroso) + (piso - piso.mean((0, 1)) + estrada) * terroso
# claridade que entra pelas aberturas, em manchas largas e suaves
vaos = parede[100:170, :, 3].mean(0) < 100
claro = np.zeros(PW)
ini = None
for i, v in enumerate(list(vaos) + [False]):
    if v and ini is None:
        ini = i
    if not v and ini is not None:
        if i - ini > 40:
            cx = X_PAREDE + (ini + i) / 2 - X_PISO
            claro = np.maximum(claro, np.clip(1 - np.abs(np.arange(PW) - cx) / ((i - ini) * 0.75), 0, 1))
        ini = None
forca = claro[None, :] * np.clip(1 - (yw - 200) / 80, 0, 1) * (0.8 + 0.4 * ruido(PW, PH, 7))
piso += forca[..., None] * np.array([34.0, 26, 12])
salvar(np.dstack([piso, np.where(alfa, 255.0, 0)]), 'tunel_piso')
print('parede', parede.shape[1], 'x', parede.shape[0], '| interior de', X_PAREDE, 'a', X_FIM)
