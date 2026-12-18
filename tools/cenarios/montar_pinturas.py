# FRENTE CENÁRIOS — partes feitas com as pinturas aprovadas INTEIRAS (fundo, peça e chão do próprio desenho), 2026-12-13.
# Entre duas pinturas fica um vão que o ChatGPT pinta (janela 540x360 com o miolo magenta), ligando os dois lados.
#   python tools/cenarios/montar_pinturas.py entradas   -> efeitos cenarios/juncoes/<parte>_base.png e <parte>_jN_entrada.png
#   (gerar cada <parte>_jN_saida.png no ChatGPT)
#   python tools/cenarios/montar_pinturas.py montar     -> assets/stages/<fase>/kit/pintura_pN.png + data/stages/<fase>.json
# O JSON sempre parte da cópia data/stages/_antigo/<fase>_antes_transicoes.json.
import json, os, random, sys
import numpy as np
from PIL import Image

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
_m = {'__file__': os.path.abspath('tools/cenarios/montar_transicoes.py')}
exec(open(_m['__file__'], encoding='utf-8').read().replace('\nmain()\n', '\n'), _m)
quadro, costura, nome = _m['quadro'], _m['costura'], _m['nome']

PASTA = 'efeitos cenarios/juncoes'
# linha do chão de cada pintura no quadro de 1280
GY = {1: 230, 2: 232, 3: 232, 4: 232, 5: 228, 6: 222, 7: 225, 8: 218, 9: 228, 10: 208, 11: 218, 12: 220, 13: 232, 14: 232,
      15: 215, 16: 212, 17: 225, 18: 225}
# colunas (quadro de 1280) que não servem de terra para o chão (tapete, barco...)
SEM_CHAO = {9: (370, 930)}

# partes em fileira: (pintura, miolo que não pode ser cortado: x0, x1)
FILEIRAS = {
    'lago1': ('lago_nevoa', 0, 2000, [(1, 200, 1040), (2, 100, 1095)]),
    'lago3': ('lago_nevoa', 2, 1800, [(3, 200, 1000), (4, 200, 1000)]),
    'floresta1': ('floresta_konoha_noite', 0, 2000, [(5, 300, 985), (6, 240, 1085)]),
    'campo2': ('campo_treinamento', 1, 2400, [(9, 205, 1095), (10, 245, 1035), (11, 370, 915)]),
    'campo3': ('campo_treinamento', 2, 2000, [(12, 300, 950), (13, 300, 970), (14, 365, 945)]),
    'estrada3': ('estrada_ondas', 2, 1800, [(17, 400, 1150), (18, 250, 1010)]),
}
VAO = {'campo2': 150, 'campo3': 148}
# partes com passagem já aprovada (caverna e árvore oca) no meio: trechos à mão (pintura, x no jogo, largura, x0 no quadro)
A_MAO = {
    'floresta2': ('floresta_konoha_noite', 1, 2400, [(7, 0, 281, 970), (7, 381, 259, 0), (7, 1700, 700, 250)], [(281, 381)]),
    'floresta3': ('floresta_konoha_noite', 2, 1800, [(8, 0, 262, 0), (8, 900, 900, 170)], []),
}


def painel(t):
    q = quadro(t)
    s = min(1.0, 204 / GY[t])
    return np.array(q.resize((round(q.width * s), round(q.height * s)), Image.LANCZOS)).astype(float), s


def fileira(chave):
    """[(t, x no jogo, largura, x0 no painel escalado)] e os vãos."""
    fase, i, W, lista = FILEIRAS[chave]
    g = VAO.get(chave, 200)
    nucleo = []
    for t, c0, c1 in lista:
        _, s = painel(t)
        nucleo.append([t, c0 * s, c1 * s, round(1280 * s)])
    sobra = W - g * (len(lista) - 1) - sum(b - a for _, a, b, _ in nucleo)
    assert sobra >= -4, f'{chave}: miolos não cabem ({sobra:.0f})'
    trechos, vaos, x = [], [], 0
    for k, (t, a, b, larg) in enumerate(nucleo):
        extra = sobra / len(nucleo)
        esq = min(extra / 2, a)
        dir_ = min(extra - esq, larg - b)
        esq = min(extra - dir_, a)
        w = round(b - a + esq + dir_)
        if k == len(nucleo) - 1:
            w = W - x
        x0 = int(max(0, min(round(a - esq), larg - w)))
        assert w <= larg, f'{chave}: trecho maior que a pintura'
        trechos.append((t, x, w, x0))
        x += w
        if k < len(nucleo) - 1:
            vaos.append((x, x + g))
            x += g
    return fase, i, W, trechos, vaos


def plano(chave):
    if chave in FILEIRAS:
        return fileira(chave)
    fase, i, W, lista, vaos = A_MAO[chave]
    trechos = []
    for t, x, w, c0 in lista:
        _, s = painel(t)
        larg = round(1280 * s)
        trechos.append((t, x, w, min(round(c0 * s), larg - w)))
    return fase, i, W, trechos, vaos


def juntar(a, b, largo):
    cam = costura(a, b)
    col = np.arange(a.shape[1])[None, :]
    k = np.clip((col - cam[:, None]) / (2 * largo) + .5, 0, 1)[..., None]
    return a * (1 - k) + b * k


def chao_de_retalhos(p, s, t, largura, rnd):
    """terra até o fim da tela, feita de retalhos da faixa de chão da própria pintura."""
    topo, alt = 214, len(p)
    faixa_alt = alt - 214
    fonte = p[214:alt]
    if t in SEM_CHAO:
        a, b = [round(c * s) for c in SEM_CHAO[t]]
        fonte = np.concatenate([fonte[:, :a], fonte[:, b:]], 1)
    media = fonte.reshape(-1, 3).mean(0)
    saida = np.zeros((360 - topo + faixa_alt, largura, 3))
    y = 0
    while y < 360 - topo:
        linha = np.zeros((faixa_alt, largura, 3))
        x = 0
        while x < largura:
            lp = min(260, fonte.shape[1])
            x0 = rnd.randint(0, fonte.shape[1] - lp)
            q = fonte[:, x0:x0 + lp]
            if rnd.random() < .5 and t != 1:          # espelhar tábuas do cais vira espinha de peixe
                q = q[:, ::-1]
            q = np.clip(q - (q.mean((0, 1)) - media), 0, 255)
            n = min(lp, largura - x)
            if x:
                sob = min(60, n)
                linha[:, x:x + sob] = juntar(linha[:, x:x + sob], q[:, :sob], 8)
                linha[:, x + sob:x + n] = q[:, sob:n]
            else:
                linha[:, :n] = q[:, :n]
            x += lp - 60
        if y:
            sob = min(16, faixa_alt)
            cima, novo = saida[y:y + sob].copy(), linha[:sob]
            saida[y:y + sob] = juntar(cima.transpose(1, 0, 2), novo.transpose(1, 0, 2), 3).transpose(1, 0, 2)
            saida[y + sob:y + faixa_alt] = linha[sob:]
        else:
            saida[:faixa_alt] = linha
        y += faixa_alt - 16
    return saida[:360 - topo]


def esconder(tela, x, z, t, rnd):
    """trecho que fica atrás da caverna/árvore: só aparece pelas bordas, então precisa parecer chão e mata (não listras)."""
    p, s = painel(t)
    n = z - x
    for lado, ini in ((-1, x), (1, z)):
        m = min(n // 2, x if lado < 0 else tela.shape[1] - z)
        if m <= 0:
            continue
        if lado < 0:
            tela[:214, x:x + m] = tela[:214, x - m:x][:, ::-1]
        else:
            tela[:214, z - m:z] = tela[:214, z:z + m][:, ::-1]
    borda = 80
    a, c = max(0, x - borda), min(tela.shape[1], z + borda)
    chao = chao_de_retalhos(p, s, t, c - a, rnd)
    col = np.arange(a, c)
    peso = np.clip(np.minimum(col - a, c - 1 - col) / (2 * borda), 0, 1)[None, :, None]
    tela[214:228, a:c] = tela[214:228, a:c] * (1 - peso) + chao[:14] * peso
    tela[228:, a:c] = tela[228:, a:c] * (1 - peso) + chao[14:] * peso


def base(chave):
    fase, i, W, trechos, vaos = plano(chave)
    rnd = random.Random(sum(map(ord, chave)))
    tela = np.zeros((360, W, 3))
    coberto = np.zeros(W, bool)
    for t, x, w, x0 in trechos:
        p, s = painel(t)
        alt = min(len(p), 360)
        bloco = np.zeros((360, w, 3))
        bloco[:alt] = p[:alt, x0:x0 + w]
        chao = chao_de_retalhos(p, s, t, w, rnd)
        # passa da pintura para os retalhos num corte irregular de 14 linhas
        cima, novo = bloco[214:228], chao[:14]
        bloco[214:228] = juntar(cima.transpose(1, 0, 2), novo.transpose(1, 0, 2), 3).transpose(1, 0, 2)
        bloco[228:] = chao[14:]
        tela[:, x:x + w] = bloco
        coberto[x:x + w] = True
    x = 0
    while x < W:                                  # vãos e trechos escondidos: degradê entre os vizinhos
        if coberto[x]:
            x += 1
            continue
        z = x
        while z < W and not coberto[z]:
            z += 1
        a = tela[:, x - 1] if x else tela[:, z]
        b = tela[:, z] if z < W else a
        k = np.linspace(0, 1, z - x)[None, :, None]
        tela[:, x:z] = a[:, None, :] * (1 - k) + b[:, None, :] * k
        if z - x > 300:
            esconder(tela, x, z, trechos[0][0], rnd)
        x = z
    return fase, i, W, trechos, vaos, tela


def janela(vao, W):
    return int(max(0, min((vao[0] + vao[1]) // 2 - 270, W - 540)))


def entradas():
    os.makedirs(PASTA, exist_ok=True)
    for chave in list(FILEIRAS) + list(A_MAO):
        fase, i, W, trechos, vaos, tela = base(chave)
        img = Image.fromarray(tela.clip(0, 255).astype(np.uint8), 'RGB')
        img.save(f'{PASTA}/{chave}_base.png')
        for n, v in enumerate(vaos, 1):
            x = janela(v, W)
            j = np.array(img.crop((x, 0, x + 540, 360)))
            j[:, max(0, v[0] - 6 - x):v[1] + 6 - x] = (255, 0, 255)
            Image.fromarray(j).resize((1536, 1024), Image.LANCZOS).save(f'{PASTA}/{chave}_j{n}_entrada.png')
        print(chave, 'trechos', [(t, x, w) for t, x, w, _ in trechos], 'vãos', vaos)


def compor(chave):
    """a base com os vãos pintados pelo GPT encaixados."""
    fase, i, W, trechos, vaos, tela = base(chave)
    for n, v in enumerate(vaos, 1):
        x = janela(v, W)
        g = np.array(Image.open(f'{PASTA}/{chave}_j{n}_saida.png').convert('RGB').resize((540, 360), Image.LANCZOS)).astype(float)
        col = np.arange(540)
        m0, m1 = v[0] - 6 - x, v[1] + 6 - x
        peso = np.clip(1 - np.maximum(m0 - col, col - m1) / 90, 0, 1)
        peso = (peso * peso * (3 - 2 * peso))[None, :, None]
        tela[:, x:x + 540] = tela[:, x:x + 540] * (1 - peso) + g * peso
    if chave == 'lago1':                          # piso do cais pintado inteiro pelo GPT (retalhos viravam espinha de peixe)
        g = np.array(Image.open(f'{PASTA}/lago1_chao_saida.png').convert('RGB').resize((900, 600), Image.LANCZOS).crop((0, 0, 900, 360))).astype(float)
        wx = np.clip((890 - np.arange(900)) / 110, 0, 1)
        wy = np.clip((np.arange(360) - 214) / 14, 0, 1)
        peso = (wx[None, :] * wy[:, None])[..., None]
        tela[:, :900] = tela[:, :900] * (1 - peso) + g * peso
    return fase, i, W, trechos, tela


# camadas que continuam numa parte pintada (o resto do cenário antigo sai)
FICAM = ('caverna_', 'arvore_entrada', 'arvore_saida', 'arvore_fundo', 'arvore_piso', 'arvore_pedras', 'tronco_kunai', 'alvo',
         'tronco_kawarimi', 'pergaminho', 'poca')
PARTE_DE = {'estrada1': ('estrada_ondas', 0)}
# x das árvores PINTADAS que respondem a golpe (antes eram desenhos soltos por cima)
ARVORES = {('floresta_konoha_noite', 0): {578: 300, 1308: 1215, 1878: 1960}}


def onde(chave, t, cx, cy):
    """ponto (quadro de 1280) de uma pintura -> ponto no jogo."""
    _, _, _, trechos, _ = plano(chave)
    s = min(1.0, 204 / GY[t])
    for tt, x, w, x0 in trechos:
        if tt == t and x0 - 40 <= cx * s <= x0 + w + 40:
            return round(x + cx * s - x0), round(cy * s)
    return None


def montar():
    fases, camadas = {}, {}
    for chave in list(FILEIRAS) + list(A_MAO):
        fase, i, W, _, tela = compor(chave)
        camadas[(fase, i)] = (tela, W, chave)
    img = Image.open('efeitos cenarios/esboco_transicoes/piloto_estrada_p1_gpt_sem_boneco.png').convert('RGB')
    camadas[('estrada_ondas', 0)] = (np.array(img).astype(float), 2000, 'estrada1')
    for (fase, i), (tela, W, chave) in camadas.items():
        if fase not in fases:
            arq = f'data/stages/{fase}.json'
            bruto = open(f'data/stages/_antigo/{fase}_antes_transicoes.json', 'rb').read()
            fases[fase] = (arq, '\r\n' if b'\r\n' in bruto else '\n', json.loads(bruto.decode('utf-8')))
        parte = fases[fase][2]['partes'][i]
        saida = f'assets/stages/{fase}/kit/pintura_p{i + 1}.png'
        Image.fromarray(tela.clip(0, 255).astype(np.uint8), 'RGB').quantize(256, dither=Image.NONE).convert('RGB').save(saida, optimize=True)
        ficam = [c for c in parte['camadas']
                 if (c.get('frente') and nome(c) != 'frente_galho.png') or nome(c).startswith(FICAM)]
        parte['camadas'] = [{'imagem': saida, 'rolagem': 1, 'x': 0, 'y': 0, 'repetir': False, 'fixo': True, 'semSombra': True}] + ficam
        parte['decalques'] = {'imagens': []}
        ajustes(chave, fase, i, parte)
    for arq, fim, d in fases.values():
        open(arq, 'w', encoding='utf-8', newline=fim).write(json.dumps(d, ensure_ascii=False, indent=2))


def suave(caminho, faixa=150):
    """piso de caverna/árvore oca: as pontas somem aos poucos no chão pintado (recortadas, pareciam uma mancha)."""
    im = np.array(Image.open(caminho).convert('RGBA')).astype(float)
    alfa = im[..., 3].copy()
    cols = np.where((alfa > 128).sum(0) > 20)[0]
    x = np.arange(im.shape[1])
    d = np.minimum(x - cols[0], cols[-1] - x)
    peso = np.clip(d / faixa, 0, 1)
    peso = peso * peso * (3 - 2 * peso)
    im[..., 3] = alfa * peso[None, :]
    novo = caminho.replace('.png', '_suave.png')
    Image.fromarray(im.clip(0, 255).astype(np.uint8), 'RGBA').save(novo, optimize=True)
    return novo


def ajustes(chave, fase, i, parte):
    """o que dependia do cenário antigo."""
    amb = parte.get('ambiente', {})
    if 'bichos' in amb:                          # pássaros e sapos pousados em coisas que saíram
        amb['bichos'] = [b for b in amb['bichos'] if b['y'] >= 215]
    for d in amb.get('interativos', []):
        d['x'] = ARVORES.get((fase, i), {}).get(d['x'], d['x'])
        if d['tipo'] == 'arvore':
            d.pop('camada', None)
        if d['tipo'] == 'esconderijo':
            d['x'] = {1200: 1330, 1847: 2000}.get(d['x'], d['x'])
    if 'efeitos' in parte:                       # ondulação e peixe eram da água antiga
        parte['efeitos'] = [f for f in parte['efeitos'] if fase == 'estrada_ondas' or f['fx'] not in ('cen_ondulacao', 'cen_peixe')]
    eventos = [e for e in parte.get('eventos', []) if e.get('tipo') != 'passantes']     # barqueiro passava "por cima" da pintura
    for e in eventos:
        if e.get('tipo') == 'alarme':            # pisca nas lanternas pintadas no muro
            pontos = [onde(chave, t, cx, cy) for t, cx, cy in ((5, 75, 125), (5, 262, 125), (5, 636, 150), (5, 1082, 125),
                                                              (6, 85, 145), (6, 270, 145), (6, 1148, 140))]
            e['lanternas'] = sorted([list(p) for p in pontos if p] + ([[801, 114]] if not any(p and abs(p[0] - 801) < 30 for p in pontos) else []))
        if e.get('tipo') == 'chegadaChefe':
            alvo = onde(chave, 8, 690, 52) if fase == 'floresta_konoha_noite' else onde(chave, 4, 570, 100)
            e['telhadoX'], e['telhadoY'] = alvo
    if 'eventos' in parte:
        parte['eventos'] = eventos
    for c in parte['camadas']:
        if nome(c) in ('caverna_piso.png', 'arvore_piso.png'):
            c['imagem'] = suave(c['imagem'])
        if nome(c) == 'pergaminho.png':
            c['escala'], c['x'], c['y'] = 0.7, 1612, 180


if __name__ == '__main__':
    {'entradas': entradas, 'montar': montar}[sys.argv[1]]()
