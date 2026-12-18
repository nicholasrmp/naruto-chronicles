"""FRENTE CENÁRIOS — monta uma missão no estilo NTSD em tamanho 5x e grava o JSON dela.
Uso: python tools/cenarios/montar_ntsd.py campo_treinamento
Sempre parte de data/stages/_antigo/<id>_antes_ntsd.json (pode rodar várias vezes)."""
import json
import os
import sys

import numpy as np
from PIL import Image

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from ntsd_base import (BLOCO, FIXO, ORIG, PE, PROTO, Meio, animado, backup, divisa, expandir_ondas, folha, fundo_distante,   # noqa: E402
                       gravar, mover, panorama, recorte, passagem, repetir_espalhado, suavizar, tira, veu)

# altura na tela (px) de cada peça — o ninja tem ~84
ALTURAS = {
    'pista': 150, 'torre': 196, 'dango': 126, 'santuario': 118, 'estande': 108, 'ginkgo': 205,
    'academia': 190, 'placa': 108, 'casa_arvore': 214, 'bambu': 180, 'poco': 122, 'ferreiro': 142,
    'cais': 100, 'acampamento': 126, 'pinheiro': 208, 'ponte_pedra': 82, 'caverna': 140, 'tronco_oco': 84,
    'rochedo': 140, 'cao': 126, 'secagem': 108, 'salgueiro': 204, 'pergaminho': 132, 'ringue': 104,
    # recheio: árvores de fundo (V) e objetos pequenos (P)
    'muda': 138, 'betulas': 168, 'copada': 130, 'pinheirinhos': 118, 'florido': 52, 'toco': 46,
    'lanterna': 74, 'banco': 40, 'bonecos': 76, 'carrocinha': 62, 'jizo': 50, 'pedras': 40,
}
ARVORES = {'arvore', 'arvore2', 'ginkgo', 'pinheiro', 'salgueiro', 'casa_arvore'}


def pecas_do_campo():
    m1, mod = f'{PROTO}/proto_p1_marcos.png', f'{PROTO}/proto_p1_modulos.png'
    m2, m3 = f'{PROTO}/proto_p2_marcos.png', f'{PROTO}/proto_p3_marcos.png'
    P = {'galpao': recorte(m1, (60, 20, 800, 455), escala=.40), 'troncos': recorte(m1, (890, 80, 1500, 420), escala=.31),
         'memorial': recorte(m1, (110, 580, 620, 995), escala=.28), 'arvore': recorte(m1, (690, 452, 1470, 1000), escala=.40),
         'barranco': recorte(mod, (10, 66, 570, 244), escala=.33), 'barranco_cerca': recorte(mod, (572, 66, 1090, 244), escala=.34),
         'moitas': recorte(mod, (1094, 66, 1530, 244), escala=.31), 'alvo': recorte(mod, (300, 270, 480, 570), escala=.30),
         'toras': recorte(mod, (600, 360, 1280, 570), escala=.29),
         'dojo': recorte(m2, (185, 20, 1350, 520), escala=.36), 'pedras_alvo': recorte(m2, (20, 640, 860, 955), escala=.34),
         'ramen': recorte(m2, (935, 575, 1520, 956), escala=.36), 'moinho': recorte(m3, (14, 268, 552, 780), escala=.38),
         'paredao': recorte(m3, (568, 128, 985, 780), escala=.34), 'sapo': recorte(m3, (1000, 280, 1522, 780), escala=.36)}
    for nome, itens in (('A', ['pista', 'torre', 'dango', 'santuario', 'estande', 'ginkgo']),
                        ('B_fechada', ['academia', 'placa', 'casa_arvore', 'bambu', 'poco', 'ferreiro']),
                        ('C', ['cais', 'acampamento', 'pinheiro', 'ponte_pedra', 'caverna', 'tronco_oco']),
                        ('D', ['rochedo', 'cao', 'secagem', 'salgueiro', 'pergaminho', 'ringue'])):
        P.update(folha(f'{ORIG}/campo_{nome}.png', itens, ALTURAS))
    P.update(folha(f'{ORIG}/campo_V.png', ['muda', 'betulas', 'copada', 'pinheirinhos', 'florido', 'toco'], ALTURAS))
    P.update(folha(f'{ORIG}/campo_P.png', ['lanterna', 'banco', 'bonecos', 'carrocinha', 'jizo', 'pedras'], ALTURAS))
    return P, mod


CAMPO = {
    'id': 'campo_treinamento',
    'suave': True,
    'musica': 'assets/audio/musica/batalha.mp3',
    # piloto de acontecimentos (13/12): javalis em disparada nas partes 1 e 3; na parte 2, depois das ondas, a pedra rolante
    'extra': {1: 1700},
    'novos_eventos': {
        0: [{'tipo': 'disparada', 'x': 1500, 'ate': 3600, 'folha': 'assets/stages/campo_treinamento/eventos/javali.png', 'larguraQuadro': 112,
             'alturaQuadro': 72, 'quadros': 6, 'qtd': 3, 'intervalo': [12, 17], 'fala': 'Javalis em disparada! Saiam da frente!'}],
        1: [{'tipo': 'perseguicao', 'x': 4450, 'velocidade': 70, 'imagem': 'assets/stages/campo_treinamento/eventos/pedra_rolante.png', 'dano': 22,
             'fala': 'A pedra do treino se soltou! CORRAM!', 'obstaculo': 'assets/stages/campo_treinamento/kit/toco_alto.png',
             'obstaculos': [[4820, 258], [5010, 322], [5190, 280], [5340, 240], [5480, 318], [5620, 262], [5790, 300], [5950, 250], [6100, 328]]}],
        2: [{'tipo': 'disparada', 'x': 1100, 'ate': 3300, 'folha': 'assets/stages/campo_treinamento/eventos/javali.png', 'larguraQuadro': 112,
             'alturaQuadro': 72, 'quadros': 6, 'qtd': 4, 'intervalo': [10, 15]}],
    },
    'frente': {'academia': [('betulas', -.04, .82), ('copada', .09, .72), ('pinheirinhos', .93, .66)]},
    'trocar': {'boneco_treino': 'ninja_renegado'},
    'arvoredo': ['muda', 'betulas', 'copada', 'pinheirinhos'],
    'miudos': ['lanterna', 'banco', 'bonecos', 'carrocinha', 'jizo', 'pedras', 'florido', 'toco'],
    'partes': [
        {'largura': 10000, 'fundo': f'{PROTO}/proto_p1_fundo.png',
         'longe': [(f'{PROTO}/proto_p1_fundo.png', (0, 514, 1536, 1024), 135, .00), (f'{ORIG}/campo_E.png', (0, 514, 1536, 1024), 150, .62)],
         'chao': (f'{PROTO}/proto_p1_terra.png', None),
         'grupos': [['arvore', 'galpao'], ['academia', 'troncos'], ['dango', 'memorial'], ['casa_arvore']],
         'vaos': ['toras', 'alvo', 'bandeira', 'moitas'], 'iruka': (2,),
         'fileira': ['barranco', 'moitas', 'barranco_cerca']},
        {'largura': 12000, 'fundo': f'{ORIG}/campo_E.png',
         'longe': [(f'{ORIG}/campo_E.png', (0, 514, 1536, 1024), 150, .12), (f'{PROTO}/proto_p1_fundo.png', (0, 514, 1536, 1024), 135, .70)],
         'chao': (f'{PROTO}/proto_p1_terra.png', None),
         'grupos': [['dojo', 'bambu'], ['pedras_alvo', 'torre'], ['estande', 'pista'], ['ramen', 'ginkgo']],
         'vaos': ['bandeira', 'alvo', 'toras', 'moitas'], 'iruka': (4,),
         'fileira': ['barranco', 'moitas', 'barranco_cerca']},
        {'largura': 10000, 'fundo': f'{ORIG}/campo_F.png',
         'longe': [(f'{ORIG}/campo_F.png', (0, 514, 1536, 1024), 160, .45)],
         'chao': (f'{PROTO}/proto_p3_rio.png', (0, 520, 1536, 1024)),
         'rio': (f'{PROTO}/proto_p3_rio.png', (0, 186, 1536, 458)),
         'grupos': [['salgueiro', 'moinho'], ['cais', 'paredao'], ['acampamento', 'sapo'], ['caverna']],
         'vaos': ['bandeira', 'moitas', 'tronco_oco_nao', 'bandeira'], 'iruka': (),
         'fileira': ['moitas', 'florido', 'pedras', 'toco'], 'respiro': 150, 'arvoredo': ['pinheirinhos', 'muda']},
    ],
}


ESCALA = 2                     # quantas vezes o comprimento original da missão (5 ficou grande e repetitivo: 13/12/2026)


ANFITRIOES = {'galpao': ['bonecos', 'toras'], 'dojo': ['bonecos', 'toras'], 'estande': ['alvo', 'bonecos'], 'pedras_alvo': ['alvo', 'toras'],
              'dango': ['banco', 'lanterna'], 'ramen': ['banco', 'lanterna'], 'memorial': ['jizo', 'florido'],
              'academia': ['carrocinha', 'banco']}


def juntar(objetos, blocos, W):
    soltos = sorted((o for o in objetos if not o.get('secreto')), key=lambda o: o['x'])
    cheios = {}
    for o in soltos:
        livres = [k for k in range(len(blocos)) if cheios.get(k, 0) < 3] or list(range(len(blocos)))
        k = min(livres, key=lambda i: abs((blocos[i][0] + blocos[i][1]) // 2 - o['x']))
        v = cheios.get(k, 0)
        cheios[k] = v + 1
        ini, fim_g, _ = blocos[k]
        x = [ini - 34, ini + 6, ini - 72][v % 3] if k % 2 == 0 else [fim_g + 34, fim_g - 6, fim_g + 72][v % 3]
        o['x'] = int(min(max(x, 130), W - 130))
        o['y'] = [240, 253, 244][v % 3]


def montar(cfg, P, mod=None):
    fid = cfg['id']
    original = backup(fid)
    raiz = f'assets/stages/{fid}/ntsd'
    os.makedirs(raiz, exist_ok=True)
    tufo = None                                                 # o tufo recortado virava um carimbo retangular (revisão de 13/12)
    if mod:                                                     # bandeiras, Iruka assistindo e tufos são do Campo
        band = [recorte(mod, (p - 18, 612, p + 190, 1004), escala=.29, aparar=False) for p in (150, 514, 874, 1236)]
        tira(band, f'{raiz}/bandeira.png')
        ir = Image.open('assets/characters/iruka/parado.png').convert('RGBA')
        tira([ir.crop((i * 192, 0, (i + 1) * 192, 136)).resize((134, 95), Image.NEAREST) for i in range(4)], f'{raiz}/iruka_ao_fundo.png')

    if cfg.get('suave'):                                        # construções e plantas com menos grão e contorno de sprite
        P = {nome: suavizar(im) for nome, im in P.items()}
    partes, guizos = [], 0
    for n, (pc, po) in enumerate(zip(cfg['partes'], original['partes'])):
        extra = cfg.get('extra', {}).get(n, 0)                  # trecho a mais no fim da parte (perseguição)
        W, d = po['largura'] * ESCALA + extra, f'{raiz}/p{n + 1}'
        os.makedirs(d, exist_ok=True)
        bruma = fundo_distante(pc['fundo'], d, linha=cfg.get('linha'), lua=pc.get('lua', False))
        parado = round(48 / (W - 640), 4)                      # o céu anda no máximo ~48 px na parte inteira
        camadas = [{'imagem': f'{d}/ceu.png', 'rolagem': parado, 'y': -8, 'longe': True}]
        for k, (arq, caixa, alt, frac) in enumerate(pc['longe'][:1]):
            im = recorte(arq, (0, divisa(arq) - 1, 1536, 1024), altura=int(alt * .85), largura_max=400, distante=True)
            q = np.array(im)
            q[..., :3] = veu(q[..., :3], bruma, .32, .78)
            Image.fromarray(q, 'RGBA').save(f'{d}/longe{k}.png', optimize=True)
            camadas.append({'imagem': f'{d}/longe{k}.png', 'rolagem': .3, 'x': 220 if n == 0 else int(260 + .3 * (W - 640)), 'y': 170 - im.height,
                            'longe': True, **FIXO})
        camadas.append({'imagem': f'{d}/copas.png', 'rolagem': .45, 'y': -8, 'longe': True})

        meio = Meio(W, P)
        meio.bruma = tuple(bruma)
        if 'rio' in pc:
            rio = recorte(pc['rio'][0], pc['rio'][1], escala=.36, aparar=False)
            meio.faixa(rio.crop((0, rio.getbbox()[1], rio.width, rio.getbbox()[3])), PE - 4)
        meio.arvoredo(pc.get('arvoredo', cfg.get('arvoredo')), semente=31 + n)
        meio.fileira(pc.get('fileira', cfg.get('fileira')), semente=11 + n, vao=pc.get('respiro', 0))
        grupos, avulsos = pc['grupos'], list(pc.get('miudos', cfg.get('miudos')))
        rng = np.random.default_rng(70 + n)
        larguras = []
        for g in grupos:
            sobrepoe = int(.12 * min(P[x].width for x in g)) if len(g) > 1 else 0
            larguras.append(sum(P[x].width for x in g) - sobrepoe * (len(g) - 1))
        borda = 110
        dentro, pa, pb = [], W, W                                # passagem (túnel, caverna...): nenhuma construção atrás dela
        if n in cfg.get('passagens', {}):
            nomes_, onde = cfg['passagens'][n]
            dentro, pa, pb = passagem(original, n, nomes_.split(), W, onde, d)
            pa, pb = pa - 40, pb + 40
        folga = W - 2 * borda - sum(larguras) - (pb - pa)
        pesos = rng.uniform(.65, 1.35, max(len(grupos) - 1, 1))
        vaos = folga * pesos / pesos.sum()
        postos, blocos, x = [], [], borda
        for k, g in enumerate(grupos):
            if x < pb and x + larguras[k] > pa:                  # cairia na passagem: vai para depois dela
                x = pb
            ini = int(min(x, W - borda - larguras[k]))
            sobrepoe = int(.12 * min(P[y].width for y in g)) if len(g) > 1 else 0
            lugares, cx0 = [], ini
            for nome in g:
                lugares.append((nome, cx0))
                cx0 += P[nome].width - sobrepoe
            # o maior vai atrás e 4 px acima; o menor, na frente
            ordem = sorted(lugares, key=lambda q: -P[q[0]].height)
            arv = str(rng.choice(pc.get('arvoredo', cfg.get('arvoredo'))))
            lado = ini - P[arv].width // 2 if k % 2 else ini + larguras[k] - P[arv].width // 2
            meio.por(arv, lado, PE - 3, nevoa=.22, sombra=False, espelhar=bool(k % 2), escala=float(rng.uniform(.72, .9)))
            for z, (nome, px) in enumerate(ordem):
                meio.por(nome, px, PE - 3 + 5 * z)
            postos += [(nome, px + P[nome].width // 2, P[nome].width) for nome, px in lugares]
            blocos.append((ini, ini + larguras[k], g))
            x += larguras[k] + (vaos[k] if k < len(grupos) - 1 else 0)

        for nome, cx, larg in postos:                            # árvores na frente de uma construção: (peça, posição 0-1, escala)
            for z, (item, onde, esc) in enumerate(cfg.get('frente', {}).get(nome, [])):
                lw = int(P[item].width * esc)
                meio.por(item, cx - larg // 2 + int(onde * larg) - lw // 2, PE + 5 + 2 * z, escala=esc)
        animados, alvos, luzes = [], [], []
        usados = n * 3
        for k, (ini, fim_g, g) in enumerate(blocos):
            anfitriao = next((h for h in g if h in ANFITRIOES), None)
            lista = ANFITRIOES.get(anfitriao) or avulsos
            for lado in range(2 if k % 2 else 1):
                item = lista[(usados + lado) % len(lista)]
                if item not in P:
                    continue
                direita = (k + lado) % 2 == 0
                px = fim_g - 10 if direita else ini - P[item].width + 10
                if not 0 <= px <= W - P[item].width:
                    continue
                meio.por(item, px, PE + 4)
                if item == 'alvo':
                    alvos.append(px + P[item].width // 2)
                if 'lampiao' in item or 'lanterna' in item:
                    luzes.append([px + P[item].width // 2, PE - P[item].height + 14])
            usados += 1
        if mod:
            ini, fim_g, _ = blocos[0]
            animados.append(animado(f'{raiz}/bandeira.png', fim_g + 34, 6, PE + 6))
            if pc.get('iruka'):
                ini, fim_g, _ = blocos[-2]
                animados.append(animado(f'{raiz}/iruka_ao_fundo.png', max(ini - 140, 0), 5, PE + 4))
        meio.chao(*pc['chao'], semente=3 + n)
        ondas = expandir_ondas(po['ondas'], W - extra, cfg.get('trocar'))
        pocas = sorted({(e['x'], e['y']) for o in ondas for e in o['inimigos'] if e.get('entrada') == 'poca'})
        for px, py in pocas:
            q = P['poca']
            meio.colar(q, px - q.width // 2, py - q.height // 2 + 4)
        camadas += meio.acabar(tufo, d, semente=5 + n) + dentro + [q for q in animados if not pa - 40 < q['x'] < pb]

        parte = {k: v for k, v in po.items() if k != 'camadas'}
        L0 = po['largura']
        parte['largura'] = W
        parte['camadas'] = camadas
        if 'ceu' in parte:
            parte['ceu'] = cfg.get('ceu', ['#2f86e0', '#7fc4f0'])
        parte['ondas'] = ondas
        parte['objetos'] = repetir_espalhado(po.get('objetos'), L0, W // L0, semente=20 + n)
        juntar(parte['objetos'], blocos, W)
        parte['itensChao'] = repetir_espalhado(po.get('itensChao'), L0, W // L0, semente=40 + n)
        if po.get('perigos'):
            parte['perigos'] = repetir_espalhado(po['perigos'], (W - extra) // ESCALA, ESCALA, semente=60 + n)
        amb = po.get('ambiente')
        if amb:
            amb = json.loads(json.dumps(amb))
            bichos = repetir_espalhado(amb.get('bichos'), L0, W // L0, semente=80 + n)
            for b in bichos:
                b['y'] = 229                                     # sem o poleiro da arte antiga, os passarinhos vão para o chão
            amb['bichos'] = bichos
            inter = []
            arvores = [cx for nome, cx, _ in postos if nome in ARVORES]
            for i, cx in enumerate(arvores):
                inter.append({'tipo': 'arvore', 'x': cx, **({'ninja': 'ninja_renegado'} if i % 3 == 1 else {'solta': 'ramen' if i % 3 == 0 else 'ryo'})})
            inter += [{'tipo': 'alvo', 'x': cx, 'ryo': 20} for cx in alvos]
            quantos = sum(1 for i in amb.get('interativos', []) if i['tipo'] == 'esconderijo')
            esconderijos = [cx for nome, cx, _ in postos if nome in ('bambu', 'rochedo', 'tronco_oco', 'caverna')]
            esconderijos += [cx for nome, cx, _ in postos if nome in ('pedras_alvo', 'torre') and len(esconderijos) < quantos]
            inter += [{'tipo': 'esconderijo', 'x': cx, 'solta': 'guizo'} for cx in esconderijos[:quantos]]
            guizos += min(quantos, len(esconderijos))
            amb['interativos'] = inter
            if amb.get('cameo') and arvores:
                amb['cameo']['x'], amb['cameo']['y'] = arvores[-1] + 26, 120
            parte['ambiente'] = amb
        # efeitos presos a posições da arte antiga
        fim = W - L0                                             # o que ficava no fim da parte continua no fim
        for ef in parte.get('efeitos') or []:
            if pocas:
                meia = (ef['ate'] - ef['de']) // 2
                ef['de'], ef['ate'], ef['y'] = pocas[0][0] - meia, pocas[0][0] + meia, pocas[0][1]
        eventos = json.loads(json.dumps(parte.get('eventos') or []))
        for ev in eventos:
            if ev['tipo'] == 'alarme':
                acesas = luzes + [[cx + (52 if nome == 'torre_noite' else 0), PE + 2 - P[nome].height + (46 if nome == 'torre_noite' else 14)]
                                  for nome, cx, _ in postos if 'lanterna' in nome or nome == 'torre_noite']
                ev['lanternas'] = sorted(acesas) or ev.get('lanternas')
            elif ev['tipo'] == 'chuvaKunai' and ev.get('ate'):
                ev['ate'] = W
            elif ev['tipo'] == 'chegadaChefe':
                alvo_ = [(nome, cx) for nome, cx, _ in postos][-2]
                ev['telhadoX'], ev['telhadoY'] = alvo_[1], PE + 2 - P[alvo_[0]].height + 16
            elif ev['tipo'] == 'ferido':
                ev['x'] += fim
            elif ev['tipo'] == 'corrente':
                ev['x'] = W // 2
        eventos += cfg.get('novos_eventos', {}).get(n, [])      # acontecimentos criados para os mapas novos
        for ev in eventos:
            ev.update(cfg.get('ajustes', {}).get((n, ev['tipo']), {}))
        if eventos:
            parte['eventos'] = eventos
        parte['decalques'] = {'imagens': []}                      # o chão novo já tem o próprio detalhe (sem isto a parte herda os da fase)
        partes.append(parte)
        panorama(camadas, W, f'{ORIG}/pano_{fid}_p{n + 1}.png')

    fase = dict(original)
    fase['partes'] = partes
    fase['largura'] = sum(p['largura'] for p in partes)
    fase['tempoPar'] = int(original['tempoPar'] * 1.75)
    fase['ceu'] = cfg.get('ceu', ['#2f86e0', '#7fc4f0'])
    if cfg.get('musica'):
        fase['musica'] = cfg['musica']
    fase['camadas'] = partes[0]['camadas']
    gravar(fase)
    print(fid, 'largura', fase['largura'], '| ondas', [len(p['ondas']) for p in partes], '| objetos', [len(p['objetos']) for p in partes], '| guizos', guizos)


# ---------------------------------------------------------------- Floresta, Estrada e Lago: três folhas 3x3 de marcos,
# uma de vegetação/objetos, três fundos (céu em cima, marco distante embaixo) e uma imagem de chãos.
NOMES = {
    'floresta': {
        'L1': 'palicada torre_noite lanterna_pedra deposito mural poco_noite santuario_noite arvore_sagrada carroca_noite',
        'L2': 'tronco_gigante tronco_caido gruta estatua_cipo teia cabana_velha arvore_kunai cogumelos raizes',
        'L3': 'cabana_mizuki altar alvos_lua fogueira colunas cedro jizo_velas placa_noite cascata',
        'V': 'pinheiro_n cedros_n arvore_n samambaias flores_azuis toco_n pedras_musgo bambu_n lampiao_n'},
    'estrada': {
        'L1': 'posto pousada placa_setas carroca_feno oratorio casa_palha cerca_porta poco_estrada canforeira',
        'L2': 'moinho_vento palafita_arroz espantalhos fardos pomar banca ponte_vala roda_agua sitio',
        'L3': 'cabana_pescador carroca_quebrada rocha_garras arvore_torta cha_ruina barco_cavalete barris_redes marco torii_velho',
        'V': 'pinheiro_e arvore_e bambu_e arbusto_e capim_e flores_e pedras_e toco_e poca'},
    'lago': {
        'L1': 'pier palafita_pesca botes redes farol peixaria lanterna_agua cabecos chorao',
        'L2': 'santuario_afundado espada ponte_quebrada pilar lampiao arvore_seca agulhas portal_agua barco_afundado',
        'L3': 'arvore_nevoa arvore_tombada rocha_musgo acampamento_velho raizes_gigantes juncal estatua_quebrada mirante arvore_cipos',
        'V': 'pinheiro_nv arvore_nua juncos vitorias rochas_nv moita_nv toco_nv samambaia_nv tronco_boia'},
}
ALT = {  # altura na tela; o que não estiver aqui usa 120
    'palicada': 104, 'torre_noite': 188, 'lanterna_pedra': 104, 'deposito': 140, 'mural': 108, 'poco_noite': 118, 'santuario_noite': 142,
    'arvore_sagrada': 204, 'carroca_noite': 108, 'tronco_gigante': 190, 'tronco_caido': 74, 'gruta': 138, 'estatua_cipo': 140, 'teia': 150,
    'cabana_velha': 140, 'arvore_kunai': 196, 'cogumelos': 92, 'raizes': 128, 'cabana_mizuki': 146, 'altar': 120, 'alvos_lua': 100,
    'fogueira': 66, 'colunas': 130, 'cedro': 214, 'jizo_velas': 68, 'placa_noite': 96, 'cascata': 170,
    'posto': 178, 'pousada': 182, 'placa_setas': 108, 'carroca_feno': 92, 'oratorio': 108, 'casa_palha': 178, 'cerca_porta': 84,
    'poco_estrada': 118, 'canforeira': 204, 'moinho_vento': 196, 'palafita_arroz': 130, 'espantalhos': 100, 'fardos': 96, 'pomar': 176,
    'banca': 112, 'ponte_vala': 76, 'roda_agua': 140, 'sitio': 184, 'cabana_pescador': 140, 'carroca_quebrada': 80, 'rocha_garras': 128,
    'arvore_torta': 180, 'cha_ruina': 140, 'barco_cavalete': 104, 'barris_redes': 90, 'marco': 70, 'torii_velho': 140,
    'pier': 80, 'palafita_pesca': 160, 'botes': 70, 'redes': 100, 'farol': 196, 'peixaria': 134, 'lanterna_agua': 100, 'cabecos': 76,
    'chorao': 200, 'santuario_afundado': 140, 'espada': 160, 'ponte_quebrada': 90, 'pilar': 150, 'lampiao': 130, 'arvore_seca': 180,
    'agulhas': 170, 'portal_agua': 140, 'barco_afundado': 84, 'arvore_nevoa': 196, 'arvore_tombada': 84, 'rocha_musgo': 116,
    'acampamento_velho': 110, 'raizes_gigantes': 150, 'juncal': 92, 'estatua_quebrada': 120, 'mirante': 170, 'arvore_cipos': 196,
    'pinheiro_n': 160, 'cedros_n': 190, 'arvore_n': 140, 'samambaias': 46, 'flores_azuis': 40, 'toco_n': 42, 'pedras_musgo': 40,
    'bambu_n': 130, 'lampiao_n': 70, 'pinheiro_e': 165, 'arvore_e': 140, 'bambu_e': 130, 'arbusto_e': 46, 'capim_e': 38, 'flores_e': 36,
    'pedras_e': 40, 'toco_e': 42, 'poca': 40, 'pinheiro_nv': 160, 'arvore_nua': 140, 'juncos': 56, 'vitorias': 26, 'rochas_nv': 46,
    'moita_nv': 46, 'toco_nv': 40, 'samambaia_nv': 44, 'tronco_boia': 30,
}


def pecas_de(missao):
    P = {}
    for folha_, nomes in NOMES[missao].items():
        nomes = nomes.split()
        alturas = {n: ALT.get(n, 120) for n in nomes}
        P.update(folha(f'{ORIG}/{missao}_{folha_}.png', nomes, alturas, linhas=3, vazado=('redes', 'teia', 'barris_redes')))
    return P


def chaos(missao, metade):
    return (f'{ORIG}/{missao}_F.png', (0, 8, 1536, 500) if metade == 0 else (0, 524, 1536, 1020))


def parte_de(missao, k, marcos, chao, longe_frac=.45, **extra):
    fundo = f'{ORIG}/{missao}_BG{k}.png'
    return {'fundo': fundo, 'longe': [(fundo, None, 160, longe_frac)], 'chao': chaos(missao, chao), 'grupos': [g.split() for g in marcos.split('|')], **extra}


FLORESTA = {
    'id': 'floresta_konoha_noite',
    'ajustes': {(0, 'silhuetas'): {'y': 168, 'atras': 'meio0'}},
    'passagens': {1: ('caverna_fundo caverna_piso_suave caverna_entrada caverna_saida caverna_frente_entrada caverna_frente_saida caverna_pedras', .5),
                  2: ('arvore_fundo arvore_piso_suave arvore_entrada arvore_saida arvore_pedras', .42)}, 'ceu': ['#070b22', '#1d2752'], 'linha': 160,
    'arvoredo': ['pinheiro_n', 'arvore_n', 'bambu_n', 'cedros_n'], 'fileira': ['samambaias', 'pedras_musgo', 'flores_azuis', 'toco_n'],
    'miudos': ['lampiao_n', 'flores_azuis', 'toco_n', 'pedras_musgo', 'samambaias'], 'vaos': ['lampiao_n', 'toco_n'],
    'partes': [
        parte_de('floresta', 1, lua=True, marcos='santuario_noite arvore_sagrada | torre_noite palicada | deposito carroca_noite | mural', chao=0),
        parte_de('floresta', 2, 'tronco_gigante gruta | arvore_kunai estatua_cipo | cedro teia | cogumelos cabana_velha', 0),
        parte_de('floresta', 3, lua=True, marcos='colunas cascata | alvos_lua fogueira | cabana_mizuki altar', chao=1),
    ],
}
ESTRADA = {
    'id': 'estrada_ondas',
    'passagens': {1: ('tunel_vista tunel_piso tunel_parede tunel_morro_e tunel_morro_s tunel_entrada tunel_saida', .5)}, 'ceu': ['#8fbde6', '#e6f2ff'], 'linha': 158,
    'arvoredo': ['pinheiro_e', 'arvore_e', 'bambu_e'], 'fileira': ['arbusto_e', 'capim_e', 'flores_e', 'pedras_e'],
    'miudos': ['flores_e', 'pedras_e', 'toco_e', 'capim_e', 'arbusto_e'], 'vaos': ['toco_e', 'pedras_e'], 'respiro': 60,
    'partes': [
        parte_de('estrada', 1, 'cerca_porta posto | pousada carroca_feno | casa_palha poco_estrada | canforeira', 0),
        parte_de('estrada', 2, 'sitio moinho_vento | espantalhos palafita_arroz | fardos pomar | roda_agua ponte_vala | banca', 0),
        parte_de('estrada', 3, 'cha_ruina arvore_torta | rocha_garras cabana_pescador | barco_cavalete torii_velho', 1),
    ],
}
LAGO = {
    'id': 'lago_nevoa',
    'passagens': {1: ('gruta_vista gruta_parede gruta_chao gruta_morro_e gruta_morro_s gruta_entrada gruta_saida', .5)}, 'ceu': ['#9aa8b4', '#d8e0e6'], 'linha': 160,
    'arvoredo': ['pinheiro_nv', 'arvore_nua'], 'fileira': ['juncos', 'rochas_nv', 'moita_nv', 'samambaia_nv'],
    'miudos': ['rochas_nv', 'toco_nv', 'tronco_boia', 'juncos', 'vitorias'], 'vaos': ['toco_nv', 'rochas_nv'], 'respiro': 120,
    'partes': [
        parte_de('lago', 1, 'pier palafita_pesca | botes farol | peixaria lanterna_agua | chorao', 0),
        parte_de('lago', 2, 'arvore_nevoa acampamento_velho | mirante raizes_gigantes | estatua_quebrada rocha_musgo | arvore_cipos', 1),
        parte_de('lago', 3, 'agulhas santuario_afundado | ponte_quebrada arvore_seca | portal_agua espada', 0),
    ],
}
MISSOES = {'floresta_konoha_noite': ('floresta', FLORESTA), 'estrada_ondas': ('estrada', ESTRADA), 'lago_nevoa': ('lago', LAGO)}


if __name__ == '__main__':
    quem = sys.argv[1] if len(sys.argv) > 1 else 'campo_treinamento'
    if quem == 'campo_treinamento':
        montar(CAMPO, *pecas_do_campo())
    else:
        nome, cfg = MISSOES[quem]
        montar(cfg, pecas_de(nome))
