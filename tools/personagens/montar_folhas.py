# Frente 1 — monta as tiras PNG do jogo a partir do ZIP exportado do PixelLab (direção east).
#
# Opção "pronta": caminho (a partir da raiz) de uma tira feita fora do pacote do personagem; só é copiada e registrada (usa larguraQuadro/alturaQuadro, fps, segurar).
# Opção "retoque": caminho (a partir da raiz) de uma tira já retocada à mão que substitui a montada quando tem o mesmo tamanho.
# uso: python montar_folhas.py <pasta_do_zip_extraido> <id> <mapa.json> [--json data/characters/<id>.json] [--saida <pasta de teste>] [--so tira1,tira2]
#
# mapa.json: { "<animacao_do_jogo>": { "de": "<nome da animação no PixelLab>", "quadros": [i, j, ...]?,
#                                      "fps": n, "repetir": bool, "chao": "fixo"|"por_quadro", "centroDe"?: i, "largura"?: px,
#                                      "altura"?: px, "centro"?: "corpo"|"pes", "segurar"?: {i: ms}, "semCiano"?: bool,
#                                      "ajusteX"?: px, "deslocar"?: {i: px},
#                                      "centroRef"?: ["animacao", i], "manterSoltos"?: bool, "semPoeira"?: bool | "grupos",
#                                      "sair_de"?: "<tira>", "laminaEscura"?: [i], "semVermelho"?: [i], "clarearSombra"?: [i], "remendos"?: {i: [ops]} },
#            "_pontes": { "<bruta>": ["<bruta hospedeira>", i] } }
#   chao "fixo"       -> a animação inteira sobe/desce junto (o pé do 1º quadro vai para a linha do chão)
#   chao "por_quadro" -> cada quadro tem o ponto mais baixo encostado no chão (pulo, aéreo, queda, levantar:
#                        a altura do pulo vem do eixo z do jogo, não do desenho)
#
# Padrão de quadro (CLAUDE.md §5): 160×128, pés na linha y=124, corpo centrado em x=80.
#   -> no JSON: "desenho": { "origemX": 0.5, "origemY": 0.96875 }
# Com --json, grava "folhas" e "animacoes" no JSON do personagem (o resto do arquivo fica igual).
import json, os, sys
from PIL import Image

LARG, ALT, CHAO = 160, 128, 124


def limpar_soltos(im, manter_soltos=False, minimo=50):
    """Apaga o que não é o corpo: por padrão fica só o maior grupo de pixels ligados (o gerador deixa riscos, rastros e
    pedaços de aura soltos). manter_soltos=True (efeito intencional, ex.: arco de um chute) apaga só os grupos < minimo."""
    w, h = im.size
    a = im.getchannel('A').load()
    px = im.load()
    visto = set()
    grupos = []
    for y in range(h):
        for x in range(w):
            if a[x, y] == 0 or (x, y) in visto:
                continue
            grupo, pilha = [], [(x, y)]
            visto.add((x, y))
            while pilha:
                cx, cy = pilha.pop()
                grupo.append((cx, cy))
                for nx in (cx - 1, cx, cx + 1):
                    for ny in (cy - 1, cy, cy + 1):
                        if 0 <= nx < w and 0 <= ny < h and (nx, ny) not in visto and a[nx, ny] > 0:
                            visto.add((nx, ny))
                            pilha.append((nx, ny))
            grupos.append(grupo)
    if not grupos:
        return 0
    maior = max(grupos, key=len)
    apagados = 0
    for grupo in grupos:
        if grupo is maior:
            continue
        if manter_soltos and len(grupo) >= minimo:
            # pedaço solto grande: fica se for parte do boneco (tem cor); arco/rastro branco do gerador sai (efeito vai em folha própria)
            brancos = sum(1 for gx, gy in grupo if min(px[gx, gy][:3]) > 170 and max(px[gx, gy][:3]) - min(px[gx, gy][:3]) < 45)
            if brancos < len(grupo) * 0.6:
                continue
        apagados += len(grupo)
        for gx, gy in grupo:
            px[gx, gy] = (0, 0, 0, 0)
    return apagados


def tirar_ciscos(im, maximo=2):
    """Cisco colado ao corpo só pela diagonal (1 ou 2 pixels): sai. Uma linha diagonal fina de verdade (ponta da bandana, lâmina) fica, porque cada
    pixel dela encosta em OUTRO grupo pequeno; o cisco só encosta no corpo principal (ou em nada)."""
    w, h = im.size
    a = im.getchannel('A').load(); px = im.load()
    rot = {}; grupos = []
    for y in range(h):
        for x in range(w):
            if a[x, y] == 0 or (x, y) in rot:
                continue
            pilha, g = [(x, y)], []
            rot[(x, y)] = len(grupos)
            while pilha:
                cx, cy = pilha.pop(); g.append((cx, cy))
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if 0 <= nx < w and 0 <= ny < h and a[nx, ny] and (nx, ny) not in rot:
                        rot[(nx, ny)] = len(grupos); pilha.append((nx, ny))
            grupos.append(g)
    if len(grupos) < 2:
        return 0
    principal = max(range(len(grupos)), key=lambda i: len(grupos[i]))
    tirados = 0
    for i, g in enumerate(grupos):
        if i == principal or len(g) > maximo:
            continue
        viz = {rot.get((x + dx, y + dy)) for x, y in g for dx in (-1, 0, 1) for dy in (-1, 0, 1)} - {None, i}
        if viz <= {principal}:          # só encosta no corpo (ou em nada)
            for x, y in g:
                px[x, y] = (0, 0, 0, 0)
            tirados += len(g)
    return tirados


def tirar_poeira_grupos(im, linhas=34, minimo=26):
    bb = im.getbbox()
    if not bb:
        return
    px = im.load()
    y0 = max(bb[1], bb[3] - linhas)
    claro = lambda p: p[3] > 127 and min(p[:3]) > 120 and max(p[:3]) - min(p[:3]) < 70
    visto = set()
    for y in range(y0, bb[3]):
        for x in range(bb[0], bb[2]):
            if (x, y) in visto or not claro(px[x, y]):
                continue
            pilha, grupo = [(x, y)], []
            visto.add((x, y))
            while pilha:
                a, b = pilha.pop(); grupo.append((a, b))
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        n = (a + dx, b + dy)
                        if n not in visto and bb[0] <= n[0] < bb[2] and y0 <= n[1] < bb[3] and claro(px[n]):
                            visto.add(n); pilha.append(n)
            if len(grupo) >= minimo:
                for a, b in grupo:
                    px[a, b] = (0, 0, 0, 0)


def clarear_sombra(im, tons=None, minimo=60):
    """Perna de trás pintada inteira no tom de sombra (o gerador escurece o membro distante em alguns quadros e em outros não):
    grupos grandes dos tons de sombra sobem um degrau na rampa do laranja. Dobras e sombras normais são pequenas e ficam."""
    tons = tons or {(188, 64, 1): (255, 113, 2), (148, 47, 3): (227, 95, 5)}
    px = im.load(); w, h = im.size
    visto = set()
    for y in range(h):
        for x in range(w):
            if (x, y) in visto or px[x, y][3] < 128 or px[x, y][:3] not in tons:
                continue
            pilha, grupo = [(x, y)], []
            visto.add((x, y))
            while pilha:
                a, b = pilha.pop(); grupo.append((a, b))
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        n = (a + dx, b + dy)
                        if n not in visto and 0 <= n[0] < w and 0 <= n[1] < h and px[n][3] > 127 and px[n][:3] in tons:
                            visto.add(n); pilha.append(n)
            if len(grupo) >= minimo:
                for a, b in grupo:
                    px[a, b] = tons[px[a, b][:3]] + (px[a, b][3],)


def carregar(pasta):
    meta = json.load(open(os.path.join(pasta, 'metadata.json'), encoding='utf-8'))
    st = meta['states'][0]
    return {nome: [os.path.join(pasta, f) for f in d.get('east', [])] for nome, d in st['frames']['animations'].items()}


def escurecer_lamina(im, tons=((70, 82, 122), (36, 44, 84))):
    """Kunai que o gerador pintou clara (prateada) num quadro e escura no outro: acha o grupo de pixels claros e sem cor mais
    afastado do centro do corpo (a lâmina) e pinta de azul-marinho, guardando o brilho como dois tons."""
    bb = im.getbbox()
    if not bb:
        return
    px = im.load(); w, h = im.size
    cx = (bb[0] + bb[2]) / 2
    claro = lambda p: p[3] and min(p[:3]) > 150 and max(p[:3]) - min(p[:3]) < 45
    visto = set(); grupos = []
    for y in range(bb[1], bb[3]):
        for x in range(bb[0], bb[2]):
            if (x, y) in visto or not claro(px[x, y]):
                continue
            pilha = [(x, y)]; visto.add((x, y)); g = []
            while pilha:
                a, b = pilha.pop(); g.append((a, b))
                for dx2 in (-1, 0, 1):
                    for dy2 in (-1, 0, 1):
                        n = (a + dx2, b + dy2)
                        if n not in visto and 0 <= n[0] < w and 0 <= n[1] < h and claro(px[n]):
                            visto.add(n); pilha.append(n)
            grupos.append(g)
    grupos = [g for g in grupos if len(g) >= 6]
    if not grupos:
        return
    lamina = max(grupos, key=lambda g: abs(sum(a for a, _ in g) / len(g) - cx))
    if abs(sum(a for a, _ in lamina) / len(lamina) - cx) < 18:      # perto do corpo: é gola/faixa, não lâmina
        return
    for a, b in lamina:
        r, g2, bl, al = px[a, b]
        px[a, b] = tons[0] + (al,) if (r + g2 + bl) / 3 > 215 else tons[1] + (al,)


def montar(quadros, modo, nome, ref=None, LARG=LARG, ALT=ALT, centro='corpo', semCiano=False, ajusteX=0, deslocar=None, manterSoltos=False, semPoeira=False, posicoes=None, laminaEscura=None, semVermelho=None, clarearSombra=None, remendos=None, laminaCinza=None, ajusteY=None, girar=None, encostar=False):
    CHAO = round(ALT * 124 / 128)   # mesma proporção da origem (desenho.origemY = 0.96875)
    ims = [Image.open(f).convert('RGBA') for f in quadros]
    # "remendos": { "<índice na tira>": [ {"apagar": [x0, y0, x1, y1]}, {"copiar": [x0, y0, x1, y1], "dx": px, "dy": px}, {"escurecer": [x0, y0, x1, y1]}, ... ] }
    # conserto pontual em coordenadas do quadro bruto, na ordem (ex.: pé de trás apontando para trás -> apaga e copia o pé da frente).
    for i, ops in (remendos or {}).items():
        im = ims[int(i)]
        for op in ops:
            if 'apagar' in op:
                x0, y0, x1, y1 = op['apagar']
                im.paste((0, 0, 0, 0), (x0, y0, x1, y1))
            if 'escurecer' in op:      # metal claro (lâmina de kunai) dentro da caixa -> azul-marinho em dois tons
                x0, y0, x1, y1 = op['escurecer']
                px = im.load()
                for yy in range(y0, y1):
                    for xx in range(x0, x1):
                        r, g, bl, al = px[xx, yy]
                        if al and min(r, g, bl) > 110 and (max(r, g, bl) - min(r, g, bl) < 60 or (r <= bl + 6 and max(r, g, bl) - min(r, g, bl) < 110)):
                            px[xx, yy] = ((189, 184, 179, al) if (r + g + bl) / 3 > 200 else (102, 100, 101, al)) if op.get('cinza') else ((70, 82, 122, al) if (r + g + bl) / 3 > 200 else (36, 44, 84, al))
            if 'recolorir' in op:      # {"recolorir": {"escuro": 48, "para": [r,g,b], "abaixo": 0.8}}: miolo (>= 2 px de espessura) de uma mancha quase preta -> azul da sandalia; o contorno de 1 px fica
                px = im.load(); rc = op['recolorir']; bbx = im.getbbox(); lim = rc.get('escuro', 48)
                ylim = bbx[1] + int((bbx[3] - bbx[1]) * rc.get('abaixo', 0.8))
                esc = lambda x, y: 0 <= x < im.width and 0 <= y < im.height and px[x, y][3] > 0 and max(px[x, y][:3]) < lim
                alvo = [(x, y) for y in range(ylim, bbx[3]) for x in range(im.width) if esc(x, y) and esc(x + 1, y) and esc(x - 1, y) and esc(x, y + 1) and esc(x, y - 1)]
                for x, y in alvo:
                    px[x, y] = tuple(rc['para']) + (px[x, y][3],)
            if 'suavizar' in op:       # {"suavizar": {"minimo": 18}}: mancha grande nos tons de sombra do laranja sobe um degrau na rampa (como clarearSombra, mas com mais tons)
                px = im.load(); minimo = op['suavizar'].get('minimo', 18)
                subir = {(203, 72, 1): (227, 95, 5), (188, 64, 1): (227, 95, 5), (148, 47, 3): (203, 72, 1)}
                visto = set()
                for yy in range(im.height):
                    for xx in range(im.width):
                        if (xx, yy) in visto or px[xx, yy][3] < 128 or px[xx, yy][:3] not in subir:
                            continue
                        pil, grp = [(xx, yy)], []
                        visto.add((xx, yy))
                        while pil:
                            a_, b_ = pil.pop(); grp.append((a_, b_))
                            for dx_ in (-1, 0, 1):
                                for dy_ in (-1, 0, 1):
                                    n_ = (a_ + dx_, b_ + dy_)
                                    if n_ not in visto and 0 <= n_[0] < im.width and 0 <= n_[1] < im.height and px[n_][3] >= 128 and px[n_][:3] in subir:
                                        visto.add(n_); pil.append(n_)
                        if len(grp) >= minimo:
                            for a_, b_ in grp:
                                px[a_, b_] = subir[px[a_, b_][:3]] + (px[a_, b_][3],)
            if 'copiar' in op:
                x0, y0, x1, y1 = op['copiar']
                pedaco = im.crop((x0, y0, x1, y1))
                im.alpha_composite(pedaco, (x0 + op.get('dx', 0), y0 + op.get('dy', 0)))
    # limpa pixels quase transparentes (resto de antisserrilhado)
    for im in ims:
        a = im.getchannel('A').point(lambda v: 255 if v >= 128 else 0)
        im.putalpha(a)
        if semCiano:   # tira auras/anéis de chakra ciano que o gerador desenha junto
            px = im.load()
            for yy in range(im.height):
                for xx in range(im.width):
                    r, g, b, al = px[xx, yy]
                    if al and ((b > 150 and g > 110 and r < 120 and b - r > 90) or (b > 180 and g > 170 and r < 170 and g - r > 40)):   # ciano forte ou ciano claro (faísca)
                        px[xx, yy] = (0, 0, 0, 0)
            # reflexo amarelo do chakra pintado na calça (só da cintura para baixo; o cabelo fica): volta para o laranja
            bb = im.getbbox()
            if bb:
                for yy in range(bb[1] + int((bb[3] - bb[1]) * 0.5), bb[3]):
                    for xx in range(im.width):
                        r, g, b, al = px[xx, yy]
                        if al and r > 225 and 150 < g < 245 and b < 110 and g - b > 110:
                            px[xx, yy] = (255, 113, 2, al)
        if semPoeira:  # tira a poeira clara que o gerador desenha no chão (freadas, pousos): pixels brancos ou cinza nas 9 linhas de baixo
            bb = im.getbbox(); px = im.load()
            for yy in range(max(0, bb[3] - 9), bb[3]):
                for xx in range(im.width):
                    r, g, b, al = px[xx, yy]
                    if al and min(r, g, b) > 80 and max(r, g, b) - min(r, g, b) < 60:   # branco e cinza (poeira); sandália azul e contorno ficam
                        px[xx, yy] = (0, 0, 0, 0)
        if semPoeira == 'grupos':   # nuvem de poeira grande colada ao pé (passa das 9 linhas): grupos claros e sem cor com 26+ pixels
            tirar_poeira_grupos(im)   # nas 34 linhas de baixo; as faixas brancas da canela têm até ~24 pixels e ficam
        limpar_soltos(im, manter_soltos=manterSoltos)
    # (depois da limpeza, para o centro não contar riscos soltos) "girar": { "<índice>": graus (múltiplo de 90, horário) } — gira o desenho em volta do centro da própria silhueta (sem perda em pixel art).
    # Serve para giros de corpo: o mesmo quadro em 0°, 90°, 180° e 270° dá um mortal de passos iguais que fecha o laço.
    for i, graus in (girar or {}).items():
        im = ims[int(i)]; bb = im.getbbox()
        if not bb or not graus:
            continue
        rec = im.crop(bb).rotate(-int(graus), expand=True)
        cx, cy = (bb[0] + bb[2]) // 2, (bb[1] + bb[3]) // 2
        novo = Image.new('RGBA', im.size, (0, 0, 0, 0))
        novo.alpha_composite(rec, (max(0, cx - rec.width // 2), max(0, cy - rec.height // 2)))
        ims[int(i)] = novo
    for i in (semVermelho or []):       # risco/rajada vermelha de impacto que o gerador desenha colado ao corpo
        px = ims[i].load()
        for yy in range(ims[i].height):
            for xx in range(ims[i].width):
                r, g, b, al = px[xx, yy]
                if al and r > 190 and g < 75 and b < 75:
                    px[xx, yy] = (0, 0, 0, 0)
        limpar_soltos(ims[i])
    for i in (laminaEscura or []):
        escurecer_lamina(ims[i])
    for i in (laminaCinza or []):      # lâmina nos cinzas neutros do item fx:kunai (lê melhor que o azul-marinho)
        escurecer_lamina(ims[i], tons=((189, 184, 179), (102, 100, 101)))
    for i in (clarearSombra or []):
        clarear_sombra(ims[i])
    for im in ims:                     # último passo de limpeza: ciscos de 1 ou 2 pixels presos só pela diagonal
        tirar_ciscos(im)
    # centro horizontal: o corpo em pé do quadro 0 da animação original (ref), mesmo que ele não entre na tira;
    # assim um golpe que recua o corpo no começo não fica deslocado
    b0 = (Image.open(ref).convert('RGBA') if ref else ims[0]).getbbox()
    cx0 = (b0[0] + b0[2]) / 2
    if centro == 'pes':
        # centro = média da posição dos pés (6 linhas de baixo) em todos os quadros: o corpo não escorrega na preparação
        xs = []
        for im in ims:
            bb = im.getbbox(); a2 = im.getchannel('A').load()
            for yy in range(max(0, bb[3] - 6), bb[3]):
                xs += [xx for xx in range(im.width) if a2[xx, yy] > 0]
        cx0 = sum(xs) / max(1, len(xs))
    # chão = o pé mais baixo da animação inteira (quadros no ar, como na corrida, não puxam o chão para cima)
    pe0 = max(im.getbbox()[3] for im in ims if im.getbbox())
    tira = Image.new('RGBA', (LARG * len(ims), ALT), (0, 0, 0, 0))
    cortes = 0
    usadas = []
    for i, im in enumerate(ims):
        bb = im.getbbox()
        if not bb:
            continue
        pe = bb[3] if modo == 'por_quadro' else pe0
        # ajusteX: empurra a animação inteira; deslocar {i: px}: só o quadro i (ex.: tirar do desenho o passo
        # à frente de um soco e deixar o jogo andar a mesma distância com "avanco" no golpe)
        dx = round(LARG / 2 - cx0) + ajusteX + int((deslocar or {}).get(str(i), 0))
        dy = CHAO - pe + int((ajusteY or {}).get(str(i), 0))   # ajusteY {i: px}: desce (+) ou sobe (-) só o quadro i
        if posicoes:                       # posição imposta (tiras de saída "<anim>_sai": ver "sair_de" no mapa)
            dx, dy = posicoes[i]
            if encostar:                   # saída é sempre no chão: o pé de cada quadro vai para a linha do chão (sem 1-2 px de sobe e desce)
                dy = CHAO - bb[3] + int((ajusteY or {}).get(str(i), 0))
        usadas.append((dx, dy))
        q = Image.new('RGBA', (LARG, ALT), (0, 0, 0, 0))
        # cola com recorte manual (alpha_composite não aceita deslocamento negativo)
        src_x0, src_y0 = max(0, -dx), max(0, -dy)
        dst_x0, dst_y0 = max(0, dx), max(0, dy)
        w = min(im.width - src_x0, LARG - dst_x0)
        h = min(im.height - src_y0, ALT - dst_y0)
        recorte = im.crop((src_x0, src_y0, src_x0 + w, src_y0 + h))
        q.alpha_composite(recorte, (dst_x0, dst_y0))
        # conta pixels perdidos no recorte
        if q.getchannel('A').histogram()[255] < im.getchannel('A').histogram()[255]:
            cortes += 1
        tira.alpha_composite(q, (i * LARG, 0))
    if cortes:
        print(f'  aviso: {nome}: {cortes} quadro(s) passaram da borda de {LARG}x{ALT} e foram cortados')
    return tira, len(ims), usadas


def main():
    pasta, pid, mapa_f = sys.argv[1], sys.argv[2], sys.argv[3]
    json_f = sys.argv[sys.argv.index('--json') + 1] if '--json' in sys.argv else None
    raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    saida = os.path.join(raiz, 'assets', 'characters', pid)
    # --saida <pasta>: grava as tiras numa pasta de teste (não toca em assets/); --so a,b,c: monta só essas tiras (e as hospedeiras de que dependem)
    if '--saida' in sys.argv:
        saida = sys.argv[sys.argv.index('--saida') + 1]
    so = set(sys.argv[sys.argv.index('--so') + 1].split(',')) if '--so' in sys.argv else None
    os.makedirs(saida, exist_ok=True)
    anims = carregar(pasta)
    mapa = json.load(open(mapa_f, encoding='utf-8'))
    # "_pontes": { "<ponte bruta>": ["<bruta hospedeira>", índice] } — ponte = animação gerada a partir de um quadro de outra
    # (custom_start_frame). O PixelLab regrava a ponte num quadro de outro tamanho; aqui ela volta para as coordenadas da hospedeira:
    # o quadro 0 da ponte É o quadro inicial, então basta alinhar as caixas dos dois e aplicar o mesmo deslocamento aos demais.
    for ponte, reg in (mapa.get('_pontes') or {}).items():
        # 3º item opcional: qual quadro da ponte casa com o quadro da hospedeira (padrão 0 = o inicial; 4 = o final, que o gerador
        # desenha quase igual ao quadro-alvo). Serve para pontes que CHEGAM numa animação (ex.: guarda -> soco).
        host, idx, casa = reg[0], reg[1], (reg[2] if len(reg) > 2 else 0)
        if ponte not in anims or host not in anims:
            print(f'  FALTA para registrar a ponte: {ponte} ou {host}')
            continue
        alvo = Image.open(anims[host][idx]).convert('RGBA')
        b_alvo = alvo.getbbox()
        b_p0 = Image.open(anims[ponte][casa]).convert('RGBA').getbbox()
        dx, dy = b_alvo[0] - b_p0[0], b_alvo[3] - b_p0[3]            # alinha pela esquerda e pelos pés
        os.makedirs(os.path.join(pasta, '_registradas', ponte), exist_ok=True)
        novos = []
        for i, f in enumerate(anims[ponte]):
            im = Image.open(f).convert('RGBA')
            tela = Image.new('RGBA', alvo.size, (0, 0, 0, 0))
            tela.paste(im, (dx, dy))
            destino = os.path.join(pasta, '_registradas', ponte, f'q{i}.png')
            tela.save(destino)
            novos.append(destino)
        anims[ponte] = novos
    folhas, animacoes = {}, {}
    pos = {}            # tira do jogo -> [(dx, dy) de cada quadro] e largura, para posicionar as tiras de saída
    # 1ª passada: tiras normais. 2ª: tiras "sair_de" (ponte do último quadro da hospedeira até a guarda), que precisam das posições das outras.
    ordem = [j for j in mapa if not j.startswith('_') and 'sair_de' not in mapa[j]] + [j for j in mapa if not j.startswith('_') and 'sair_de' in mapa[j]]
    if so:                                 # inclui a guarda e as hospedeiras das saídas pedidas (precisam das posições)
        so |= {'parado'} | {mapa[j]['sair_de'] for j in so if j in mapa and 'sair_de' in mapa[j]}
    for jogo in ordem:
        if so and jogo not in so:
            continue
        cfg = mapa[jogo]
        if cfg.get('pronta'):           # tira feita fora do pacote do personagem (ex.: henge, montada por montar_henge.py): só copia e registra
            pr = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), cfg['pronta'])
            tp = Image.open(pr).convert('RGBA'); lq, aq = cfg.get('larguraQuadro', LARG), cfg.get('alturaQuadro', ALT)
            tp.save(os.path.join(saida, f'{jogo}.png'), optimize=True)
            nq = tp.width // lq
            print(f'{jogo}: {nq} quadros <- tira pronta {cfg["pronta"]}')
            folhas[jogo] = {'imagem': f'assets/characters/{pid}/{jogo}.png', 'larguraQuadro': lq, 'alturaQuadro': aq}
            animacoes[jogo] = {'folha': jogo, 'quadros': list(range(nq)), 'fps': cfg.get('fps', 10), 'repetir': bool(cfg.get('repetir', False))}
            if cfg.get('segurar'): animacoes[jogo]['segurar'] = cfg['segurar']
            continue
        orig = cfg['de']
        if orig not in anims:
            print(f'  FALTA no PixelLab: {orig} (para {jogo})')
            continue
        quadros = anims[orig]
        if cfg.get('quadros'):
            # cada item é um índice da animação "de" ou um par ["outra_animacao", índice] (quadro emprestado)
            quadros = [anims[i[0]][i[1]] if isinstance(i, list) else quadros[i] for i in cfg['quadros']]
        # "centroDe": índice (na lista escolhida) do quadro cujo corpo vai ao centro; ex.: -1 = o último (dano que recua
        # e precisa terminar onde a guarda começa). Sem ele, usa o corpo em pé do quadro 0 da animação original.
        ref = quadros[cfg['centroDe']] if 'centroDe' in cfg else anims[orig][0]
        if 'centroRef' in cfg:             # ["animacao", índice]: centraliza pelo corpo de um quadro de qualquer animação
            ref = anims[cfg['centroRef'][0]][cfg['centroRef'][1]]
        larg = cfg.get('largura', LARG)   # golpes de alcance longo podem pedir quadro mais largo (corpo continua no centro)
        alt = cfg.get('altura', ALT)       # pulos altos podem pedir quadro mais alto (pés continuam na mesma proporção)
        posicoes = None
        if 'sair_de' in cfg:
            # "sair_de": "<tira>" — os quadros desta tira são a ponte (já nas coordenadas brutas da hospedeira) do ÚLTIMO quadro
            # da tira hospedeira até a guarda. O 1º quadro continua de onde a hospedeira parou e o deslocamento vai sumindo
            # até a posição em que a tira "parado" desenha a guarda: sem tranco na entrada nem na saída.
            host, guarda = pos.get(cfg['sair_de']), pos.get(cfg.get('guarda', 'parado'))
            if not host or not guarda:
                print(f'  FALTA a tira {cfg["sair_de"]} ou parado para posicionar {jogo}')
                continue
            (hx, hy), hl = host['xy'][-1], host['larg']
            (gx, gy), gl = guarda['xy'][0], guarda['larg']
            hx, gx = hx - hl / 2, gx - gl / 2              # relativos ao centro do quadro
            hy, gy = hy - host['alt'], gy - guarda['alt']   # relativos à base do quadro
            total = len(quadros)
            posicoes = []
            for k in range(1, len(quadros) + 1):
                f = 1 - k / total          # o último quadro da saída já fica na posição exata da guarda
                posicoes.append((round(larg / 2 + gx + (hx - gx) * f), round(alt + gy + (hy - gy) * f)))
        tira, n, usadas = montar(quadros, cfg.get('chao', 'fixo'), jogo, ref=ref, LARG=larg, ALT=alt,
                         centro=cfg.get('centro', 'corpo'), semCiano=cfg.get('semCiano', False),
                         ajusteX=cfg.get('ajusteX', 0), deslocar=cfg.get('deslocar'), manterSoltos=cfg.get('manterSoltos', False),
                         semPoeira=cfg.get('semPoeira', False), posicoes=posicoes, laminaEscura=cfg.get('laminaEscura'), semVermelho=cfg.get('semVermelho'), clarearSombra=cfg.get('clarearSombra'), remendos=cfg.get('remendos'), laminaCinza=cfg.get('laminaCinza'), ajusteY=cfg.get('ajusteY'), girar=cfg.get('girar'), encostar=('sair_de' in cfg and cfg.get('encostar', True)))
        pos[jogo] = {'xy': usadas, 'larg': larg, 'alt': alt}
        caminho = os.path.join(saida, f'{jogo}.png')
        if cfg.get('retoque'):          # retoque à mão: "retoque": "tools/personagens/retoques/<id>/<tira>.png" (mesmo tamanho da tira montada)
            rp = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))), cfg['retoque'])
            rt = Image.open(rp).convert('RGBA') if os.path.exists(rp) else None
            if rt is not None and rt.size == tira.size: tira = rt; print(f'   {jogo}: usando o retoque {cfg["retoque"]}')
            else: print(f'   AVISO {jogo}: retoque {cfg["retoque"]} ausente ou de outro tamanho ({rt.size if rt else "-"} x {tira.size}); usando a montagem')
        tira.save(caminho, optimize=True)
        print(f'{jogo}: {n} quadros <- {orig}')
        folhas[jogo] = {'imagem': f'assets/characters/{pid}/{jogo}.png', 'larguraQuadro': larg, 'alturaQuadro': alt}
        animacoes[jogo] = {'folha': jogo, 'quadros': list(range(n)), 'fps': cfg.get('fps', 10), 'repetir': bool(cfg.get('repetir', False))}
        if cfg.get('segurar'):
            animacoes[jogo]['segurar'] = cfg['segurar']   # { "<índice>": ms a mais naquele desenho }
    if json_f:
        d = json.load(open(json_f, encoding='utf-8'))
        d['folhas'] = folhas
        d['animacoes'] = animacoes
        d.setdefault('desenho', {})
        d['desenho'].update({'escala': 1, 'origemX': 0.5, 'origemY': CHAO / ALT, 'olhaEsquerda': False})
        if os.path.exists(os.path.join(saida, 'retrato.png')):
            d['retrato'] = f'assets/characters/{pid}/retrato.png'
        json.dump(d, open(json_f, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
        print('JSON atualizado:', json_f)


if __name__ == '__main__':
    main()
