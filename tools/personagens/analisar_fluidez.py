# Frente 1 — mede a fluidez das animações de um personagem a partir das tiras e do JSON.
# uso: python analisar_fluidez.py <id>
#  - quadros repetidos: quadros consecutivos com silhuetas quase idênticas (>= 97% de sobreposição e < 2% de pixels de cor diferentes)
#  - emenda dos loops: último -> primeiro
#  - transições que acontecem no jogo: último quadro de A -> primeiro de B
# Métrica: IoU da silhueta (0..1, 1 = idêntica), deslocamento do tronco (px, mediana da faixa do tronco) e diferença de altura (px).
import json, os, sys
from PIL import Image

pid = sys.argv[1]
raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
d = json.load(open(os.path.join(raiz, 'data', 'characters', f'{pid}.json'), encoding='utf-8'))


def quadros(nome):
    a = d['animacoes'].get(nome)
    if not a:
        return []
    f = d['folhas'][a['folha']]
    W, H = f['larguraQuadro'], f['alturaQuadro']
    im = Image.open(os.path.join(raiz, f['imagem'])).convert('RGBA')
    fr = []
    for q in a['quadros']:
        c = im.crop((q * W, 0, q * W + W, H))
        # normaliza para 192x160, centralizado e com os pés na mesma linha (155), para comparar folhas de tamanhos diferentes
        n = Image.new('RGBA', (192, 160), (0, 0, 0, 0)); n.alpha_composite(c, ((192 - W) // 2, 155 - round(H * 124 / 128))); fr.append(n)
    return fr


def tronco(im):
    """Centro horizontal do tronco: média x dos pixels na faixa 35%..60% da altura do corpo (braços esticados pesam pouco)."""
    bb = im.getbbox(); a = im.getchannel('A').load(); h = bb[3] - bb[1]
    xs = [x for y in range(bb[1] + int(h * .35), bb[1] + int(h * .6)) for x in range(bb[0], bb[2]) if a[x, y] > 0]
    xs.sort()
    return xs[len(xs) // 2] if xs else (bb[0] + bb[2]) / 2


def comparar(a, b):
    pa, pb = a.load(), b.load()
    w, h = a.size
    uniao = inter = cor = 0
    for y in range(h):
        for x in range(w):
            oa, ob = pa[x, y][3] > 0, pb[x, y][3] > 0
            if oa or ob:
                uniao += 1
            if oa and ob:
                inter += 1
                if sum(abs(pa[x, y][i] - pb[x, y][i]) for i in range(3)) > 60:
                    cor += 1
    ba, bb = a.getbbox(), b.getbbox()
    dx = tronco(b) - tronco(a)
    dh = (bb[3] - bb[1]) - (ba[3] - ba[1])
    return inter / max(1, uniao), cor / max(1, inter), dx, dh


print('== quadros repetidos (consecutivos quase idênticos) ==')
for nome in d['animacoes']:
    fr = quadros(nome)
    rep = []
    for i in range(len(fr) - 1):
        iou, cor, dx, dh = comparar(fr[i], fr[i + 1])
        if iou >= 0.97 and cor < 0.02:
            rep.append(f'{i}-{i + 1}')
    a = d['animacoes'][nome]
    print(f'{nome:16s} {len(fr):2d} quadros {a["fps"]:>2} fps  repetidos: {", ".join(rep) or "nenhum"}')

print('\n== emenda dos loops (último -> primeiro) ==')
for nome, a in d['animacoes'].items():
    if a.get('repetir'):
        fr = quadros(nome)
        iou, cor, dx, dh = comparar(fr[-1], fr[0])
        print(f'{nome:16s} IoU {iou:.2f}  centro {dx:+.0f}px  altura {dh:+.0f}px')

TRANS = [('parado', 'andar'), ('andar', 'parado'), ('andar', 'correr'), ('correr', 'parado'), ('parado', 'pulo'), ('pulo', 'parado'),
         ('pulo', 'aereo'), ('aereo', 'parado'), ('parado', 'ataque1'), ('ataque1', 'ataque2'), ('ataque2', 'ataque3'), ('ataque3', 'parado'),
         ('ataque1', 'parado'), ('ataque2', 'parado'), ('correr', 'corrida_ataque'), ('corrida_ataque', 'parado'), ('parado', 'defesa'),
         ('defesa', 'parado'), ('parado', 'dano'), ('dano', 'parado'), ('dano', 'caido'), ('caido', 'levantando'), ('levantando', 'parado'),
         ('caido', 'ko'), ('parado', 'jutsu'), ('jutsu', 'parado'), ('parado', 'especial'), ('especial', 'parado'), ('parado', 'rasengan'),
         ('rasengan', 'parado'), ('parado', 'parado_ferido'), ('parado_ferido', 'andar')]
print('\n== transições (último de A -> primeiro de B); IoU baixo + centro/altura grandes = salto visível ==')
for a, b in TRANS:
    fa, fb = quadros(a), quadros(b)
    if not fa or not fb:
        continue
    iou, cor, dx, dh = comparar(fa[-1], fb[0])
    alerta = '  <-- SALTO' if (iou < 0.45 or abs(dx) > 12 or abs(dh) > 14) else ''
    print(f'{a:>14s} -> {b:<14s} IoU {iou:.2f}  centro {dx:+4.0f}px  altura {dh:+4.0f}px{alerta}')
