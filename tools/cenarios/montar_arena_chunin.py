"""FRENTE 5 — monta a fase 8, Arena do Exame (final do Exame Chūnin), a partir das imagens do ChatGPT (efeitos cenarios/arena_chunin_*.png).
Peças (fundo magenta abaixo da base): túnel de entrada | sacada dos competidores | camarote dos Kage, reduzidas para a base da parede ficar
em y=BASE e emendadas lado a lado. Saída em assets/stages/arena_chunin/: parede.png (rolagem 1), chao.png (terra + piso de pedra do túnel,
borda de capim irregular que sobe sobre o pé da parede) e plateia.png (os competidores na sacada, 4 quadros).
Uso: python tools/cenarios/montar_arena_chunin.py"""
import json
import os
import sys

import numpy as np
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORIG = os.path.join(RAIZ, 'efeitos cenarios')
SAIDA = os.path.join(RAIZ, 'assets', 'stages', 'arena_chunin')
CONF = os.path.join(ORIG, 'arena_chunin')
BASE = 206          # y (tela) do pé da parede
CORES = 64
ESC_VEG = 0.215     # escala dos grupos de vegetação: árvore ~90 px, um pouco menor que a grande da entrada
EMENDA = 12         # px (já reduzidos) de mistura entre a sacada e o camarote

# (nome, corte x0..x1 na imagem ORIGINAL). Túnel: começa num pilar (x 1000) e termina no batente do portão (x 1972, onde entra a luz).
PECAS = [('arena_chunin_tunel', (1000, 1972)), ('arena_chunin_sacada', None), ('arena_chunin_camarote', None)]

# sacada dos competidores na peça "sacada" (px da imagem original): vão escuro e topo do parapeito
SACADA = {'x0': 570, 'x1': 915, 'topo_vao': 222, 'parapeito': 307}
COMPETIDORES = [('shikamaru', 0.2, 1), ('shino', 0.5, 1), ('neji', 0.8, -1)]   # (id, posição 0..1 no vão, olhar)
ESC_COMP = 0.42
AFUNDA = 12         # o pé fica abaixo do topo do parapeito: só cabeça e tronco aparecem


def versao(nome):
    vs = [f for f in os.listdir(ORIG) if f.startswith(nome + '_v') and f.endswith('.png')]
    if not vs:
        return None
    vs.sort(key=lambda f: int(f[len(nome) + 2:-4]))
    return os.path.join(ORIG, vs[-1])


def magenta(a):
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    return (r > 170) & (b > 170) & (g < 110)


def base_da_parede(a):
    frac = magenta(a).mean(1)
    for y in range(a.shape[0] // 3, a.shape[0]):
        if frac[y] > 0.97:
            return y
    raise SystemExit('não achei a base magenta')


def reduzir(caminho, corte):
    im = Image.open(caminho).convert('RGB')
    yb = base_da_parede(np.array(im))
    if corte:
        im = im.crop((corte[0], 0, corte[1], im.height))
    s = BASE / yb
    w = round(im.width * s)
    return im.crop((0, 0, im.width, yb)).resize((w, BASE), Image.LANCZOS), s


def emendar_suave(esq, dir_):
    a, b = np.array(esq).astype(float), np.array(dir_).astype(float)
    out = np.zeros((BASE, a.shape[1] + b.shape[1] - EMENDA, 3))
    out[:, :a.shape[1]] = a
    t = np.linspace(0, 1, EMENDA)[None, :, None]
    x = a.shape[1] - EMENDA
    out[:, x:x + EMENDA] = a[:, -EMENDA:] * (1 - t) + b[:, :EMENDA] * t
    out[:, x + EMENDA:] = b[:, EMENDA:]
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))


def luz_do_portao(arena, larg=46):
    """a luz do dia que bate no batente: as primeiras colunas da arena ficam levemente estouradas (clarão de quem sai do túnel)."""
    a = np.array(arena).astype(float)
    t = np.clip(1 - np.arange(larg) / larg, 0, 1) ** 2 * 0.35
    a[:, :larg] = a[:, :larg] * (1 - t[None, :, None]) + np.array([255, 246, 222]) * t[None, :, None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def boca_do_tunel(parede, xp):
    """fecha a boca do túnel: esteio vertical de madeira escura no fim do teto de vigas (x xp-8..xp), com a viga-mestra horizontal
    por cima do pilar, e a sombra do túnel na parede da arena (16 px, pontilhado ordenado), para o túnel ficar À FRENTE da arena."""
    a = np.array(parede).astype(float)
    esc, med, cla = np.array([46, 30, 20]), np.array([74, 50, 32]), np.array([104, 74, 46])
    teto = 62                                   # fundo do teto de vigas / topo do capitel do pilar
    a[0:teto, xp - 8:xp] = med
    a[0:teto, xp - 8] = esc
    a[0:teto, xp - 2:xp] = esc
    a[0:teto, xp - 6] = cla
    a[teto - 6:teto, xp - 30:xp] = med         # viga-mestra que apoia no pilar
    a[teto - 6, xp - 30:xp] = cla
    a[teto - 1, xp - 30:xp] = esc
    for x in range(xp, xp + 16):
        t = 1 - (x - xp) / 16
        for y in range(0, BASE):
            if BAYER[y % 4, x % 4] < t:
                a[y, x] *= 0.78
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


# ---------------- vegetação extra (ChatGPT): grupos de árvore e arbusto colados ao pé do paredão ----------------
# (índice do grupo na imagem arena_chunin_vegetacao, x do centro na parede, espelhar)
VEGETACAO = [(0, 1085, False), (2, 1548, True), (1, 2060, False)]


def vegetacao(parede, xp_arvores):
    c = versao('arena_chunin_vegetacao')
    if not c or not VEGETACAO:
        return parede
    im = np.array(Image.open(c).convert('RGB')).astype(float)
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    m = ~((r > 140) & (b > 140) & (g < 150))       # magenta e o halo rosado da borda
    # cor: o verde do ChatGPT saiu mais vivo e claro que o das peças -> 20% menos saturado, 12% mais escuro, puxado para o oliva
    cinza = im.mean(2, keepdims=True)
    im = (cinza + (im - cinza) * 0.8) * 0.88 * np.array([1.02, 0.98, 0.9])
    im = im.clip(0, 255).astype(np.uint8)
    linhas = np.where(m.any(1))[0]
    yb = linhas.max()
    cols = m.any(0)
    grupos, x = [], 0
    while x < len(cols):                        # separa os grupos pelas colunas vazias (magenta)
        if cols[x]:
            x0 = x
            while x < len(cols) and (cols[x] or cols[x:x + 25].any()):
                x += 1
            grupos.append((x0, x))
        x += 1
    s = ESC_VEG
    out = parede.copy()
    # paleta das árvores que já estão na peça (x 440–620 da parede, fora o verde-claro liso do paredão): a vegetação nova é
    # remapeada para essas cores, assim o brilho amarelado das folhas não vira laranja na redução final
    ref = np.array(parede.convert('RGB'))[60:BASE, xp_arvores[0]:xp_arvores[1]].reshape(-1, 3)
    ref = Image.fromarray(ref[None]).quantize(28, method=Image.MEDIANCUT, dither=Image.NONE)
    pal = np.array(ref.getpalette()[:28 * 3]).reshape(-1, 3).astype(float)
    for gi, xc, esp in VEGETACAO:
        x0, x1 = grupos[gi]
        rgba = np.dstack([im[:yb + 1, x0:x1], np.where(m[:yb + 1, x0:x1], 255, 0)]).astype(np.uint8)
        g = Image.fromarray(rgba, 'RGBA')
        g = g.crop(g.getbbox())
        if esp:
            g = g.transpose(Image.FLIP_LEFT_RIGHT)
        g = g.resize((round(g.width * s), round(g.height * s)), Image.NEAREST)
        ga = np.array(g).astype(float)
        d = ((ga[..., None, :3] - pal[None, None]) ** 2).sum(-1)
        ga[..., :3] = pal[d.argmin(-1)]
        g = Image.fromarray(ga.astype(np.uint8), 'RGBA')
        px, py = int(xc - g.width / 2), BASE + 3 - g.height
        # sombra na parede, como a das árvores da peça (luz da esquerda): silhueta deslocada 14 px à direita e 3 acima, ×0,8
        oa = np.array(out).astype(float)
        sil = np.array(g)[..., 3] > 0
        for yy, xx in zip(*np.nonzero(sil)):
            X, Y = px + xx + 14, py + yy - 3
            if 0 <= X < oa.shape[1] and 0 <= Y < BASE - 2:
                oa[Y, X, :3] *= 0.8
        out = Image.fromarray(oa.clip(0, 255).astype(np.uint8), 'RGBA')
        out.alpha_composite(g, (px, py))
    return out


# ---------------- chão ----------------
BAYER = (np.array([[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9], [15, 7, 13, 5]]) + 0.5) / 16
ALTO_CHAO = 360 - BASE + 8   # a imagem começa 8 px acima do pé da parede (borda de capim irregular por cima da base)
TOPO = 8


def terra(largura, semente=3):
    """terra batida com capim (imagem do ChatGPT): reduzida a 0,6, emendada com a própria cópia espelhada (emenda contínua),
    achatada para a vista rasante (fileiras de cima mais finas), capim menos saturado."""
    src = Image.open(versao('arena_chunin_piso')).convert('RGB')
    w = round(src.width * 0.6)
    h = round(src.height * 0.6)
    a = src.resize((w, h), Image.LANCZOS)
    tira = Image.new('RGB', (w * 2, h))
    tira.paste(a, (0, 0))
    tira.paste(a.transpose(Image.FLIP_LEFT_RIGHT), (w, 0))
    rng = np.random.default_rng(semente)
    desloc = int(rng.integers(0, w))
    t = np.array(tira)
    t = np.roll(t, -desloc, axis=1)
    reps = int(np.ceil(largura / t.shape[1]))
    t = np.concatenate([t] * reps, axis=1)[:, :largura].astype(float)
    hs = t.shape[0]
    alto = ALTO_CHAO - TOPO
    v = (np.arange(alto) + 0.5) / alto
    u = np.clip((v ** 1.3) * hs, 0, hs - 1).astype(int)
    t = t[u]
    # capim: -20% de saturação (o verde da imagem é mais vivo que o da parede)
    cinza = t.mean(2, keepdims=True)
    verde = (t[..., 1] > t[..., 0] + 8)[..., None]
    t = np.where(verde, cinza + (t - cinza) * 0.8, t)
    return t


def pedra_do_tunel(terra_arena):
    """piso do túnel: a mesma terra batida da arena, sem o capim (lá dentro não bate sol), na sombra fria da arquibancada,
    com o fundo (junto à parede) mais escuro. O capim vira a cor da terra vizinha (sem manchas)."""
    t = terra_arena.copy()
    verde = (t[..., 1] > t[..., 0] + 4)
    lum = t.mean(2)
    terra_cor = t[~verde].reshape(-1, 3)
    med = np.median(terra_cor, 0)
    rng = np.random.default_rng(5)
    ruido = 1 + rng.integers(-2, 3, size=verde.shape) * 0.025
    t[verde] = med * ruido[verde][:, None]
    alto = t.shape[0]
    v = (np.arange(alto) + 0.5) / alto
    fundo = (0.62 + 0.14 * v)[:, None, None]
    return t * fundo * np.array([0.9, 0.92, 1.0])


def chao(largura, x_portao):
    """chão inteiro da fase: lajes do túnel até o portão, terra na arena; a luz do dia entra pelo portão e clareia as lajes junto dele;
    no topo, borda de capim irregular (alturas de 2 a 8 px, sem trecho reto) que cobre o pé da parede."""
    t = terra(largura)
    p = pedra_do_tunel(t)
    alto = ALTO_CHAO - TOPO
    out = t.copy()
    # luz do portão nas lajes: 2 degraus de claridade junto ao batente; o fim das lajes é uma diagonal (a soleira do portão)
    rng = np.random.default_rng(11)
    for y in range(alto):
        borda = x_portao + 6 + round((alto - y) * 0.18) + int(rng.integers(-1, 2))   # sombra do batente: diagonal para dentro da arena no fundo
        for x in range(borda):
            dist = borda - x
            # degradê contínuo quantizado em 3 tons com pontilhado ordenado (Bayer): sem bordas duras entre os tons
            v = np.clip(1 - dist / 80, 0, 1) * 2 + (BAYER[y % 4, x % 4] - 0.5)
            luz = (1.0, 1.13, 1.28)[int(np.clip(round(v), 0, 2))]
            out[y, x] = p[y, x] * luz
    # sombra de contato junto à parede (6 px) e beirada escura embaixo
    y = np.arange(alto)[:, None, None]
    tom = 1 - 0.25 * np.clip(1 - y / 6, 0, 1)
    yb = 347 - BASE
    tom = tom * (1 - 0.3 * np.clip((y - yb) / (alto - yb), 0, 1) ** 1.5)
    out = out * tom
    rgba = np.zeros((ALTO_CHAO, largura, 4), np.uint8)
    rgba[TOPO:, :, :3] = out.clip(0, 255)
    rgba[TOPO:, :, 3] = 255
    # borda de capim: na arena, tufos de 2–8 px acima da linha; no túnel, só 1–2 px de pó (a pedra do rodapé fica à mostra)
    cap_esc, cap_med, cap_cla = np.array([62, 98, 44]), np.array([92, 136, 60]), np.array([138, 170, 84])
    alt = np.zeros(largura, int)
    x = 0
    while x < largura:
        seg = int(rng.integers(3, 14))
        alt[x:x + seg] = int(rng.integers(3, 9)) if x > x_portao else int(rng.integers(3, 7))
        x += seg
    for x in range(largura):
        h = alt[x] + int(rng.integers(-1, 2))
        h = max(3, min(TOPO, h))
        for k in range(h):
            yy = TOPO - 1 - k
            cor = cap_cla if k == h - 1 else (cap_med if k > h // 2 else cap_esc)
            if x <= x_portao:                      # túnel: poeira e terra solta na sombra, 3 tons
                cor = (np.array([70, 62, 52]), np.array([92, 82, 68]), np.array([112, 100, 84]))[0 if k < h // 2 else (2 if k == h - 1 else 1)]
            rgba[yy, x, :3] = cor
            rgba[yy, x, 3] = 255
    im = Image.fromarray(rgba, 'RGBA')
    rgb = im.convert('RGB').quantize(40, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    a = np.array(rgb)
    return Image.fromarray(np.dstack([a, rgba[..., 3]]), 'RGBA')


# ---------------- competidores na sacada ----------------
def plateia(parede, x_peca, s):
    """os competidores que esperam a vez na sacada (anime: Shikamaru, Shino, Neji, Kankurō), atrás do parapeito, 4 quadros da vitória."""
    x0 = x_peca + round(SACADA['x0'] * s)
    x1 = x_peca + round(SACADA['x1'] * s)
    topo = round(SACADA['topo_vao'] * s)
    par = round(SACADA['parapeito'] * s)
    W, H = x1 - x0, par + 1
    pa = np.array(parede.convert('RGB'))
    quadros = []
    for q in range(4):
        cam = Image.new('RGBA', (W, H), (0, 0, 0, 0))
        for i, (pid, pos, olhar) in enumerate(COMPETIDORES):
            d = json.load(open(os.path.join(RAIZ, 'data/characters', pid + '.json'), encoding='utf-8'))
            f = d['folhas'].get('vitoria') or d['folhas']['parado']
            tira = Image.open(os.path.join(RAIZ, f['imagem'])).convert('RGBA')
            lq, aq = f['larguraQuadro'], f['alturaQuadro']
            n = tira.width // lq
            k = max(0, n - 4) + (q + i) % min(4, n)
            qd = tira.crop((k * lq, 0, (k + 1) * lq, aq))
            qd = qd.crop(qd.getbbox())
            if olhar < 0:
                qd = qd.transpose(Image.FLIP_LEFT_RIGHT)
            w2, h2 = max(1, round(qd.width * ESC_COMP)), max(1, round(qd.height * ESC_COMP))
            qd = qd.resize((w2, h2), Image.LANCZOS)
            aa = np.array(qd).astype(float)
            aa[..., :3] = aa[..., :3] * 0.82 * 0.8 + np.array([40, 44, 52]) * 0.2      # na sombra do vão
            aa[..., 3] = np.where(aa[..., 3] > 110, 255, 0)
            cam.alpha_composite(Image.fromarray(aa.clip(0, 255).astype(np.uint8)), (int(pos * W - w2 / 2), par + AFUNDA - h2))
        c = np.array(cam)
        c[:topo] = 0                      # nada acima do vão
        c[par:] = 0                       # o parapeito fica na frente
        quadros.append(Image.fromarray(c))
    tira_out = Image.new('RGBA', (W * 4, H), (0, 0, 0, 0))
    for q, im in enumerate(quadros):
        tira_out.paste(im, (q * W, 0))
    rgb = tira_out.convert('RGB').quantize(32, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGB')
    tira_out = Image.fromarray(np.dstack([np.array(rgb), np.array(tira_out)[..., 3]]), 'RGBA')
    tira_out.save(os.path.join(SAIDA, 'plateia.png'))
    return {'x': x0, 'largura': W, 'altura': H}


def main():
    os.makedirs(SAIDA, exist_ok=True)
    os.makedirs(CONF, exist_ok=True)
    partes, info = [], {}
    for nome, corte in PECAS:
        c = versao(nome)
        p, s = reduzir(c, corte)
        partes.append(p)
        info[nome] = {'arquivo': os.path.basename(c), 'escala': round(s, 4), 'largura': p.width}
    tunel, sacada, camarote = partes
    arena = emendar_suave(sacada, camarote)
    parede = Image.new('RGB', (tunel.width + arena.width, BASE))
    parede.paste(tunel, (0, 0))
    parede.paste(arena, (tunel.width, 0))
    parede = boca_do_tunel(parede, tunel.width)
    parede = vegetacao(parede.convert('RGBA'), (tunel.width + 20, tunel.width + 200)).convert('RGB')
    parede = parede.quantize(CORES, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGBA')
    parede.save(os.path.join(SAIDA, 'parede.png'))
    larg = parede.width
    x_portao = tunel.width
    ch = chao(larg, x_portao)
    ch.save(os.path.join(SAIDA, 'chao.png'))
    info['plateia'] = plateia(parede, x_portao, info['arena_chunin_sacada']['escala'])
    info['parede'] = parede.size
    info['chao'] = ch.size
    info['x_portao'] = x_portao
    info['x_camarote_centro'] = x_portao + sacada.width - EMENDA + camarote.width // 2
    print(json.dumps(info, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    sys.exit(main())
