# Tiras dos golpes do Susanoo COMPLETO a partir dos brutos do PixelLab (animate_image_pixminimax).
# O completo foi animado a 190 px de altura (tela de 256, limite do PixelLab) e é ampliado 2x (vizinho mais próximo)
# para os 380 px do jogo. Corpo no centro do quadro, base na última linha (mesma âncora 0,5/1 das outras tiras do Susanoo).
# Rodar da raiz do projeto: python tools/personagens/susanoo_completo_tiras.py [expansao]   (com 'expansao' refaz só ela)
import os
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DEST = os.path.join(RAIZ, 'assets', 'characters', 'itachi', 'susanoo')
PL = os.path.join(DEST, '_pixellab')
CX, BASE = 127, 252          # na tela de 256: eixo do corpo (bate com o surgir/esq_completar a ±0 px) e linha da base (62 + 190)

TIRAS = {
    'parado':     ('comp_parado', range(8)),                       # laço (o 8 repete o 0)
    'corte':      ('comp_corte', range(1, 13)),
    'corte_sobe': ('comp_corte_sobe', [1, 4, 5, 6, 7, 8, 9, 10, 11, 12]),  # sem o arco de descida do começo
    'soco':       ('comp_soco', range(1, 13)),                     # empurrão com o escudo Yata
    'investida':  ('comp_investida', range(1, 13)),
    'magatama':   ('comp_magatama', range(1, 13)),
    'selamento':  ('comp_selamento', range(1, 13)),                # para no último (estocada segurada)
    'escudo':     ('comp_escudo', [1, 2, 3, 4, 5]),                # para no anel de luz aceso
}

def bruto(pasta, i):
    im = Image.open(os.path.join(PL, pasta, f'{i}.png')).convert('RGBA')
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and a < 255: px[x, y] = (r, g, b, 255 if a >= 128 else 0)
    return im

def montar():
    todos = {n: [bruto(p, i) for i in idx] for n, (p, idx) in TIRAS.items()}
    # meia-largura e altura que cabem em TODOS os quadros (o mesmo quadro para todas as tiras)
    meia, topo = 0, BASE
    for qs in todos.values():
        for q in qs:
            bb = q.getbbox()
            if not bb: continue
            meia = max(meia, CX - bb[0], bb[2] - CX); topo = min(topo, bb[1])
    FW, FH = 2 * (2 * meia + 1), 2 * (BASE - topo)
    for nome, qs in todos.items():
        t = Image.new('RGBA', (FW * len(qs), FH), (0, 0, 0, 0))
        for k, q in enumerate(qs):
            c = q.crop((CX - meia, topo, CX + meia + 1, BASE)).resize((FW, FH), Image.NEAREST)
            t.paste(c, (k * FW, 0))
        t.save(os.path.join(DEST, f'{nome}.png')); print(nome, len(qs), (FW, FH))
    return FW, FH

# Expansão: a explosão de chamas enche a tela de 256 inteira; sai à parte, no MESMO quadro das outras tiras (518×500),
# e a borda reta onde as chamas batem no limite da tela vira uma borda recortada em pétalas (o corpo nunca é cortado).
EXPANSAO = ('comp_expansao', [1, 3, 5, 6, 7, 8, 9, 10, 11, 12])   # sem metade da preparação: o estouro cai no quadro 18 do golpe
FW_FIXO, FH_FIXO = 518, 500

def montar_expansao():
    import math
    from PIL import ImageFilter
    meia, topo = (FW_FIXO // 2 - 1) // 2, BASE - FH_FIXO // 2
    corpo = bruto(EXPANSAO[0], 0).getchannel('A').point(lambda a: 255 if a else 0).filter(ImageFilter.MaxFilter(13))
    cp = corpo.load()
    qs = []
    for i in EXPANSAO[1]:
        q = bruto(EXPANSAO[0], i); px = q.load()
        for y in range(q.height):
            for x in range(q.width):
                if not px[x, y][3] or cp[x, y]: continue
                dx, dy = x - CX, y - 150
                r = 112 + 9 * math.cos(10 * math.atan2(dy, dx))
                if math.hypot(dx, dy * 0.9) > r: px[x, y] = (0, 0, 0, 0)
        qs.append(q)
    t = Image.new('RGBA', (FW_FIXO * len(qs), FH_FIXO), (0, 0, 0, 0))
    for k, q in enumerate(qs):
        c = q.crop((CX - meia, topo, CX + meia + 1, BASE)).resize((FW_FIXO, FH_FIXO), Image.NEAREST)
        t.paste(c, (k * FW_FIXO, 0))
    t.save(os.path.join(DEST, 'expansao.png')); print('expansao', len(qs), (FW_FIXO, FH_FIXO))

if __name__ == '__main__':
    import sys
    if 'expansao' in sys.argv: montar_expansao()
    else: montar(); montar_expansao()
