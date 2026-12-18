# Frente 1 — monta as tiras do sapo da invocação (Kuchiyose) a partir dos quadros do PixelLab guardados em
# assets/characters/sapo/_referencia/quadros/ (parado_0..4, pulo_0..8; 192x192, sapo sentado com ~121 px, perfil olhando para a direita;
# a 1ª versão, de 184 px, ficou grande demais na tela e está em _antigo/v1_184px e _referencia/quadros_184).
# uso: python tools/personagens/montar_sapo.py
# Cada quadro: fica só o maior grupo de pixels ligados (tira riscos e poeira do gerador), alfa binário, base do desenho encostada
# na base (BASE px acima da borda de baixo; o salto é feito pelo código: os quadros "no ar" também ficam apoiados na base, salvo os de
# pernas encolhidas, alinhados pelo topo) e centro em x mantido. Imprime o topo da cabeça por quadro (onde o dono monta).
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from montar_folhas import limpar_soltos

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORIG = os.path.join(RAIZ, 'assets', 'characters', 'sapo', '_referencia', 'quadros')
DEST = os.path.join(RAIZ, 'assets', 'characters', 'sapo')
L, A = 192, 192
BASE = 4                       # folga sob os pés (px): o pé não encosta na borda do quadro; a origem no jogo é (0.5, (A-BASE)/A)
# nome -> lista de (animação de origem, índice[, altura do topo acima da base]). Sem o 3º valor o desenho fica apoiado na base;
# com ele o TOPO do desenho fica nessa altura (quadros de voo com as pernas encolhidas: os pés sobem, a cabeça não desce).
# "ergue" e "voo" são gerações de 2026-12-03 (animate_image_pixminimax): ergue = pulo_1 -> pulo_2 em 4 passos; voo = pulo_2 -> pulo_7 em 8.
TIRAS = {
    'parado': [('parado', 1), ('parado', 2), ('parado', 3)],   # sem o quadro 0 (barriga murcha, destoava); o laço e a piscada são da animação (sapo.json)
    'preparo': [('ergue', 0), ('ergue', 1), ('ergue', 3), ('ergue', 4)],
    'pulo': [('voo', 2, 180), ('voo', 3, 180), ('voo', 4, 180), ('voo', 6, 175), ('voo', 7)],   # topo = o do gerador (186 - y do topo no bruto)
    'pouso': [('voo', 8), ('ergue', 1)],     # amortece a queda: agachado de pouso -> semi-agachado segurado; depois o jogo volta ao parado
}

def tapar_furos(tira, w, maxarea=2):
    """Furos transparentes de até `maxarea` px cercados pelo desenho (restos do gerador) recebem a cor vizinha mais comum."""
    from collections import Counter
    px = tira.load(); W, H = tira.size; n = 0
    for q in range(W // w):
        x0 = q * w
        fora = {(x, y) for x in range(x0, x0 + w) for y in (0, H - 1) if px[x, y][3] == 0} | {(x, y) for y in range(H) for x in (x0, x0 + w - 1) if px[x, y][3] == 0}
        pil = list(fora)
        while pil:
            a, b = pil.pop()
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                m = (a + dx, b + dy)
                if x0 <= m[0] < x0 + w and 0 <= m[1] < H and m not in fora and px[m][3] == 0:
                    fora.add(m); pil.append(m)
        visto = set()
        for y in range(H):
            for x in range(x0, x0 + w):
                if px[x, y][3] == 0 and (x, y) not in fora and (x, y) not in visto:
                    g, pil = [], [(x, y)]; visto.add((x, y))
                    while pil:
                        a, b = pil.pop(); g.append((a, b))
                        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                            m = (a + dx, b + dy)
                            if x0 <= m[0] < x0 + w and 0 <= m[1] < H and m not in visto and m not in fora and px[m][3] == 0:
                                visto.add(m); pil.append(m)
                    if len(g) <= maxarea:
                        for a, b in g:
                            viz = [px[a + dx, b + dy][:3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if px[a + dx, b + dy][3]]
                            cores = [c for c in viz if sum(c) > 120] or viz
                            if cores: px[a, b] = Counter(cores).most_common(1)[0][0] + (255,); n += 1
    return n


for nome, quadros in TIRAS.items():
    tira = Image.new('RGBA', (L * len(quadros), A), (0, 0, 0, 0))
    cabeca = []
    for i, (orig, idx, *topo) in enumerate(quadros):
        im = Image.open(os.path.join(ORIG, f'{orig}_{idx}.png')).convert('RGBA')
        px = im.load()
        for y in range(im.height):
            for x in range(im.width):
                r, g, b, a = px[x, y]
                px[x, y] = (r, g, b, 255) if a >= 128 else (0, 0, 0, 0)
        limpar_soltos(im)
        bb = im.getbbox()
        c = im.crop(bb)
        cx = (bb[0] + bb[2]) // 2
        x = max(0, min(L - c.width, cx - c.width // 2))
        y = A - BASE - (topo[0] if topo else c.height)
        tira.alpha_composite(c, (i * L + x, y))
        cp = c.load()                                   # topo da cabeça: x médio das 4 linhas de cima (a partir do centro), altura acima da base
        xs = [x + xx for yy in range(4) for xx in range(c.width) if cp[xx, yy][3]]
        cabeca.append([round(sum(xs) / len(xs)) - L // 2, A - BASE - y])
    if nome == 'parado':            # a piscada (3º quadro) é o MESMO desenho do 1º, só com o olho fechado colado de parado_3 (não muda o corpo)
        olho = tira.crop((2 * L + 124, 78, 2 * L + 139, 89))
        tira.paste(tira.crop((0, 0, L, A)), (2 * L, 0)); tira.paste(olho, (2 * L + 124, 78))
    tapar_furos(tira, L)
    tira.save(os.path.join(DEST, f'{nome}.png'))
    print(nome, len(quadros), 'quadros; cabeca (para ARTE.cabeca em src/combat/Invocacao.js):', cabeca)
