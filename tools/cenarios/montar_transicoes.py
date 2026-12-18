# FRENTE CENÁRIOS — as 18 transições escolhidas pelo usuário (2026-12-12, artefato "Transições dos cenários").
# Cada peça é o miolo da própria pintura da proposta (efeitos cenarios/tr_prop_NN.png), colado sobre o fundo da parte
# com costura irregular. Gera assets/stages/<fase>/kit/transicoes_pN.png, tira os enfeites soltos que a peça cobre e
# liga no JSON. Sempre parte da cópia data/stages/_antigo/<fase>_antes_transicoes.json. Não gasta gerações.
#   python tools/cenarios/montar_transicoes.py
import json, os, shutil
import numpy as np
from PIL import Image, ImageDraw

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
SOBRE, ALTO, CHAO = 90, 198, 204          # faixa de costura, altura do fundo, linha em que o chão da pintura cai
ORIGEM = 'efeitos cenarios'
ESCOLHA = json.load(open(f'{ORIGEM}/propostas_transicoes/escolhas.json'))

# t: (centro no mapa, x0, x1 no quadro de 1280, linha do chão no quadro, quanto puxar a cor para o fundo do jogo)
PARTES = {
    ('lago_nevoa', 0): {1: (690, 190, 1040, 230, .6), 2: (1390, 280, 1090, 232, .6)},
    ('lago_nevoa', 2): {3: (520, 200, 1080, 232, .6), 4: (1180, 230, 930, 232, .6)},
    ('floresta_konoha_noite', 0): {5: (830, 270, 985, 228, .45), 6: (1535, 236, 1090, 222, .35)},
    ('floresta_konoha_noite', 1): {7: (2067, 270, 950, 225, .55)},
    ('floresta_konoha_noite', 2): {8: (1400, 220, 1040, 218, .5)},
    ('campo_treinamento', 1): {9: (520, 180, 1110, 228, .45), 10: (1330, 170, 1100, 208, .45), 11: (2000, 360, 925, 218, .45)},
    ('campo_treinamento', 2): {12: (400, 285, 975, 220, .4), 13: (1080, 180, 1090, 232, .4), 14: (1710, 300, 960, 232, .4)},
    ('estrada_ondas', 0): {15: (690, 225, 1030, 215, .2), 16: (1520, 240, 1160, 212, .2)},
    ('estrada_ondas', 2): {17: (500, 390, 1150, 225, .5), 18: (1300, 250, 1010, 225, .5)},
}
# faixa de costura (esquerda, direita) quando a padrão cortaria um desenho
FAIXA = {1: (50, 150), 17: (150, 80)}
# esfumado (onde é liso, onde há desenho): mata não pode ficar translúcida; a névoa da estrada precisa de borda larga
ESFUMADO = {'campo_treinamento': (14, 3), ('estrada_ondas', 2): (40, 20)}
NEVOA_LONGA = {(17, 1): 190}       # (transição, lado direito): largura do degradê no alto
# pinturas sem fundo opaco: a peça vai recortada pelo contorno (coordenadas do quadro de 1280)
CONTORNO = {
    5: [(300, 250), (306, 206), (294, 176), (312, 150), (296, 128), (318, 104), (288, 86), (300, 64), (274, 48), (292, 26), (268, 12), (270, 0), (705, 0), (765, 22), (860, 40), (940, 22), (985, 28), (985, 250)],
    6: [(238, 250), (250, 100), (238, 74), (456, 0), (810, 0), (1088, 84), (1088, 102), (1066, 112), (1090, 250)],
}


def quadro(t):
    """o quadro escolhido (A/B/C) da imagem de propostas, já em 1280 de largura."""
    im = Image.open(f'{ORIGEM}/tr_prop_{t:02d}.png').convert('RGB')
    g = np.array(im.convert('L').resize((192, im.height), Image.BILINEAR))
    escura = (g < 28).sum(1) >= 180
    barras, y = [], 0
    while y < im.height:
        if escura[y]:
            z = y
            while z < im.height and escura[z]:
                z += 1
            if 200 < (y + z) / 2 < im.height - 200:
                barras.append((y, z))
            y = z
        else:
            y += 1
    if len(barras) != 2:
        h = im.height // 3
        barras = [(h - 3, h + 3), (2 * h - 3, 2 * h + 3)]
    faixas = [(0, barras[0][0]), (barras[0][1], barras[1][0]), (barras[1][1], im.height)]
    y0, y1 = faixas['ABC'.index(ESCOLHA[f't{t:02d}'])]
    return im.crop((0, y0, im.width, y1)).resize((1280, round((y1 - y0) * 1280 / im.width)), Image.LANCZOS)


def costura(a, b):
    """coluna de corte por linha: caminho de menor diferença entre as duas faixas sobrepostas."""
    custo = ((a - b) ** 2).sum(-1)
    m = custo.shape[1]
    custo += np.linspace(-1, 1, m) ** 2 * 1500
    soma = custo.copy()
    for y in range(1, len(soma)):
        ant = soma[y - 1]
        soma[y] += np.minimum(ant, np.minimum(np.r_[ant[1:], np.inf], np.r_[np.inf, ant[:-1]]))
    cam = np.zeros(len(soma), int)
    cam[-1] = soma[-1].argmin()
    for y in range(len(soma) - 2, -1, -1):
        x0 = max(0, cam[y + 1] - 1)
        cam[y] = x0 + soma[y, x0:cam[y + 1] + 2].argmin()
    return cam


def puxar_cor(peca, ref, k):
    """aproxima média (k) e contraste (k/2) de cada canal aos do fundo que a peça vai substituir."""
    mp, mr = peca.reshape(-1, 3).mean(0), ref.reshape(-1, 3).mean(0)
    dp, dr = peca.reshape(-1, 3).std(0), ref.reshape(-1, 3).std(0)
    ganho = 1 + (np.clip(dr / (dp + 1e-6), .6, 1.4) - 1) * k * .5
    return np.clip((peca - mp) * ganho + mp + (mr - mp) * k, 0, 255)


def casar_bordas(p, bg):
    """leva o céu e a névoa da peça até a cor do fundo nas duas bordas, sumindo devagar em direção ao miolo."""
    L = p.shape[1]
    alcance = min(280, int(L * .45))
    x = np.arange(L)
    saida = p.copy()
    for lado in (0, 1):
        faixa = slice(0, 70) if not lado else slice(L - 70, L)
        dif = np.median(bg[:, faixa] - p[:, faixa], axis=1)
        dif = np.stack([np.convolve(np.pad(dif[:, c], 12, 'edge'), np.ones(25) / 25, 'valid') for c in range(3)], 1)
        w = np.clip(1 - (x if not lado else L - 1 - x) / alcance, 0, 1)
        w = w * w * (3 - 2 * w)
        saida += np.clip(dif, -55, 55)[:, None, :] * w[None, :, None]
    return np.clip(saida, 0, 255)


def nome(c):
    return c['imagem'].split('/')[-1]


def fundo_da_parte(parte, ate):
    """o que aparece atrás da peça: as camadas de fundo opacas até o índice `ate` (ou o céu + muro)."""
    a, b = parte.get('ceu', ['#1b2a4a', '#3b5b7a'])
    a, b = [np.array([int(s[i:i + 2], 16) for i in (1, 3, 5)], float) for s in (a, b)]
    k = np.linspace(0, ALTO / 360, ALTO)[:, None]
    tela = Image.fromarray(np.repeat((a * (1 - k) + b * k)[:, None, :], parte['largura'], 1).astype(np.uint8), 'RGB').convert('RGBA')
    for c in parte['camadas'][:ate + 1]:
        if c.get('rolagem', 1) != 1:
            continue
        im = Image.open(c['imagem']).convert('RGBA')
        x, y = c.get('x', 0), c.get('y', 0)
        tela.alpha_composite(im, (x, y), (0, 0, min(im.width, tela.width - x), min(im.height, ALTO - y)))
    return np.array(tela.convert('RGB')).astype(float)


def montar(fase, i, parte, pecas):
    if (fase, i) == ('floresta_konoha_noite', 0):
        base_idx = next(k for k, c in enumerate(parte['camadas']) if nome(c) == 'muro_longo.png')
    else:
        base_idx = next(k for k, c in enumerate(parte['camadas']) if nome(c).startswith(('mata_longa', 'fundo_')))
    largura = parte['largura']
    tela = fundo_da_parte(parte, base_idx)
    alfa = np.zeros((ALTO, largura))
    vaos = {}
    for t, (centro, x0, x1, gy, k) in pecas.items():
        q = quadro(t)
        s = min(1.0, CHAO / gy)
        q = q.resize((round(q.width * s), round(q.height * s)), Image.NEAREST)
        cx0, cx1 = round(x0 * s), round(x1 * s)
        p = np.array(q.crop((cx0, 0, cx1, ALTO))).astype(float)
        L = p.shape[1]
        ini = centro - L // 2
        assert ini >= 0 and ini + L <= largura, f't{t:02d} fora do mapa: {ini}..{ini + L}'
        if t in CONTORNO:
            ref = tela[120:ALTO, ini:ini + L]
            p = puxar_cor(p, ref, k)
            mk = Image.new('L', (L, ALTO), 0)
            ImageDraw.Draw(mk).polygon([(x * s - cx0, y * s) for x, y in CONTORNO[t]], fill=255)
            m = np.array(mk).astype(float) / 255
            if t == 5:                                   # céu azul-escuro atrás do telhado e do varal
                r, g, b = p[..., 0], p[..., 1], p[..., 2]
                ceu = (b > 52) & (b > r * 1.7) & (b > g * 1.25)
                ceu[round(80 * s):] = False
                m[ceu] = 0
        else:
            p = puxar_cor(p, tela[:ALTO - 20, ini:ini + L], k)
            p = casar_bordas(p, tela[:, ini:ini + L])
            m = np.ones((ALTO, L))
            padrao = 150 if fase in ('lago_nevoa', 'estrada_ondas') else SOBRE
            faixas = FAIXA.get(t, (padrao, padrao))
            for lado in (0, 1):
                sobre = faixas[lado]
                a = slice(0, sobre) if not lado else slice(L - sobre, L)
                bg, pc = tela[:, ini + a.start:ini + a.stop], p[:, a]
                cam = costura(bg, pc)
                # esfumado largo onde a imagem é lisa (céu, névoa), curto onde há desenho
                liso = np.abs(np.diff((bg + pc) / 2, axis=1)).mean(-1)
                liso = np.array([liso[y, max(0, c - 20):c + 20].mean() for y, c in enumerate(cam)])
                largo, curto = ESFUMADO.get((fase, i), ESFUMADO.get(fase, (36, 3)))
                raio = np.minimum(np.interp(liso, [4, 14], [largo, curto]), sobre / 4)
                raio = np.convolve(np.pad(raio, 6, 'edge'), np.ones(13) / 13, 'valid')
                col = np.arange(sobre)[None, :]
                d = np.clip((col - cam[:, None]) / (2 * raio[:, None]) + .5, 0, 1)
                fora = col if not lado else sobre - 1 - col
                if lado:
                    d = 1 - d
                d *= np.clip(fora / (2 * raio[:, None]), 0, 1)      # a borda da peça nunca aparece reta
                if (t, lado) in NEVOA_LONGA:          # no alto (névoa e copas) some num degradê comprido; embaixo vale a costura
                    n = NEVOA_LONGA[(t, lado)]
                    lin = np.clip(1 - np.arange(n) / n, 0, 1) if lado else np.clip(np.arange(n) / n, 0, 1)
                    lin = lin * lin * (3 - 2 * lin)
                    trecho = slice(L - n, L) if lado else slice(0, n)
                    antiga = np.ones((ALTO, n))
                    antiga[:, (n - sobre if lado else 0):(n if lado else sobre)] = d
                    alto = np.clip((135 - np.arange(ALTO)) / 35, 0, 1)[:, None]
                    m[:, trecho] = antiga * (1 - alto) + np.minimum(antiga, lin[None, :]) * alto
                else:
                    m[:, a] = d
        antes = alfa[:, ini:ini + L]
        junto = m + antes * (1 - m)
        tela[:, ini:ini + L] = tela[:, ini:ini + L] * (1 - m[..., None]) + p * m[..., None]
        alfa[:, ini:ini + L] = junto
        vaos[t] = (ini, ini + L, s, cx0)
    rgb = Image.fromarray(tela.clip(0, 255).astype(np.uint8), 'RGB').quantize(256, dither=Image.NONE).convert('RGB')
    saida = f'assets/stages/{fase}/kit/transicoes_p{i + 1}.png'
    Image.fromarray(np.dstack([np.array(rgb), (alfa * 255).astype(np.uint8)]), 'RGBA').save(saida, optimize=True)
    return base_idx, saida, vaos


# ---------- enfeites soltos que a peça passa a cobrir ----------
FICA = ('transicoes', 'chao', 'borda', 'mata_longa', 'fundo_', 'muro_longo', 'calcada', 'poca', 'pergaminho', 'tronco_kawarimi', 'tunel', 'gruta',
        'caverna', 'arvore_entrada', 'arvore_saida', 'arvore_fundo', 'arvore_piso')
# árvores e alvos que respondem a golpe (interativos) ficam: (fase, parte): [(arquivo, x)]
INTERATIVOS = {
    ('floresta_konoha_noite', 0): [('noite_arvore.png', 520), ('noite_arvore.png', 1250)],
    ('floresta_konoha_noite', 1): [('tronco_kunai.png', 2240)],
    ('campo_treinamento', 1): [('alvo.png', 800), ('alvo.png', 2290)],
}


def limpar(fase, i, parte, vaos):
    fora = []
    spans = [(a + 40, b - 40) for a, b, _, _ in vaos.values()]
    coberto = lambda x: any(a <= x <= b for a, b in spans)
    camadas = []
    for c in parte['camadas']:
        n = nome(c)
        if c.get('frente') or n.startswith(FICA) or c.get('rolagem', 1) != 1 or (n, c.get('x')) in INTERATIVOS.get((fase, i), []):
            camadas.append(c)
            continue
        larg = Image.open(c['imagem']).width
        if c.get('loop'):
            larg = c.get('xFim', c['x']) - c['x']
        # fica o que está no chão, à frente da pintura (pedras e tocos baixos)
        no_chao = c.get('y', 0) >= 196
        if coberto(c.get('x', 0) + larg // 2) and not no_chao:
            fora.append(f'{n}@{c.get("x")}')
        else:
            camadas.append(c)
    parte['camadas'] = camadas
    amb = parte.get('ambiente', {})
    if 'bichos' in amb:
        amb['bichos'] = [b for b in amb['bichos']
                         if not (coberto(b['x']) and b['y'] < 190 and not (fase == 'floresta_konoha_noite' and i == 0))]
    return fora


def ajustar(fase, i, parte, vaos):
    """eventos presos a coisas que mudaram de lugar."""
    amb = parte.get('ambiente', {})
    if (fase, i) == ('floresta_konoha_noite', 0):
        spans = [(a + 20, b - 20) for a, b, _, _ in vaos.values()]
        for e in parte.get('eventos', []):
            if e.get('tipo') == 'alarme':                 # o alarme só pisca nas lanternas do muro que continuam visíveis
                e['lanternas'] = [p for p in e['lanternas'] if not any(a <= p[0] <= b for a, b in spans)]
    if (fase, i) == ('floresta_konoha_noite', 2):
        for e in parte.get('eventos', []):
            if e.get('tipo') == 'chegadaChefe':           # Mizuki chega no alto da barraca do acampamento
                e['telhadoX'], e['telhadoY'] = 1456, 52
        amb['bichos'] = []
        for c in parte['camadas']:
            if nome(c) == 'pergaminho.png':                # sai da frente da fogueira e da barraca
                c['escala'], c['x'], c['y'] = 0.7, 1612, 180
    if (fase, i) == ('lago_nevoa', 2):
        for e in parte.get('eventos', []):
            if e.get('tipo') == 'chegadaChefe':           # Zabuza chega sobre a raiz da árvore da espada
                e['telhadoX'], e['telhadoY'] = 1160, 92
    if (fase, i) == ('floresta_konoha_noite', 0):
        for c in parte['camadas']:
            if nome(c) == 'noite_pedra_grande.png':        # tapava o pilar da oficina
                c['x'] = 1915
    if (fase, i) == ('campo_treinamento', 1):
        parte['camadas'] = [c for c in parte['camadas'] if nome(c) != 'frente_galho.png']   # caía sobre o pavilhão
        for c in parte['camadas']:
            if nome(c) == 'alvo.png' and c['x'] == 800:                                   # saiu da frente do tambor
                c['x'] = 905
        for d in amb.get('interativos', []):
            if d['tipo'] == 'alvo' and d['x'] == 825:
                d['x'] = 930
        for d in amb.get('interativos', []):
            if d['tipo'] == 'esconderijo':
                d['x'] = 1330 if d['x'] == 1200 else 2000 if d['x'] == 1847 else d['x']
    if (fase, i) == ('campo_treinamento', 2):            # peixe só pula onde há água à vista
        novos = []
        for f in parte.get('efeitos', []):
            if f['fx'] == 'cen_peixe':
                novos += [{**f, 'de': 60, 'ate': 110}, {**f, 'de': 760, 'ate': 800}, {**f, 'de': 1420, 'ate': 1980}]
            else:
                novos.append(f)
        parte['efeitos'] = novos


def main():
    fases = {}
    for (fase, i), pecas in PARTES.items():
        if fase not in fases:
            arq = f'data/stages/{fase}.json'
            bk = f'data/stages/_antigo/{fase}_antes_transicoes.json'
            if not os.path.exists(bk):
                shutil.copy(arq, bk)
            bruto = open(bk, 'rb').read()
            fases[fase] = (arq, '\r\n' if b'\r\n' in bruto else '\n', json.loads(bruto.decode('utf-8')))
        parte = fases[fase][2]['partes'][i]
        base_idx, saida, vaos = montar(fase, i, parte, pecas)
        camada = {'imagem': saida, 'rolagem': 1, 'x': 0, 'y': 0, 'repetir': False, 'fixo': True, 'semSombra': True}
        parte['camadas'].insert(base_idx + 1, camada)
        fora = limpar(fase, i, parte, vaos)
        ajustar(fase, i, parte, vaos)
        print(fase, i + 1, {f't{t:02d}': (a, b) for t, (a, b, _, _) in vaos.items()})
        print('   saiu:', ', '.join(fora))
    for arq, fim, d in fases.values():
        open(arq, 'w', encoding='utf-8', newline=fim).write(json.dumps(d, ensure_ascii=False, indent=2))


main()
