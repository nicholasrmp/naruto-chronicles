# Frente 1 — tiras do boneco de treino feitas por ROTAÇÃO RÍGIDA do desenho parado (objeto de madeira: não pode entortar nem mudar de
# desenho entre quadros; os quadros do gerador curvavam o poste). Sem gasto de PixelLab.
# uso: python tools/personagens/montar_boneco.py [--json]
# Origem: assets/characters/boneco_treino/_referencia/quadros/dano_0.png (o boneco em pé, 176x176, base na linha y=150).
# Cada quadro = o mesmo desenho girado em torno do canto de trás da base (ampliado 8x, girado e reduzido por vizinho mais próximo,
# para a borda continuar de pixel art), com o ponto mais baixo encostado no chão.
import json, math, os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from montar_folhas import limpar_soltos

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PASTA = os.path.join(RAIZ, 'assets', 'characters', 'boneco_treino')
L, A, CHAO, K = 224, 128, 124, 8          # quadro largo: o pivô (canto de trás da base) fica parado e o poste deitado ainda cabe
# ângulo em graus (positivo = tomba para trás, isto é, para a esquerda de quem olha para a direita)
TIRAS = {
    'parado': ([0], 1, False),
    'dano': ([(0, 3), (0, -2), (0, 1), (0, 0)], 20, False),   # tremor sem giro (o giro em ângulo pequeno quebrava anéis e base: juízes, 4ª rodada)
    'caido': ([10, 30, 55, 80, 90], 12, False),
    'ko': ([90], 1, False),
    'levantando': ([90, 70, 48, 26, 0], 12, False),         # sem 10 e -3 graus (giro pequeno deformava o poste)
}


def base():
    im = Image.open(os.path.join(PASTA, '_referencia', 'quadros', 'dano_0.png')).convert('RGBA')
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a >= 128 and r - g > 25 and b - g > 25:                            # resto magenta/roxo do fundo (madeira, corda e pano não têm azul > verde)
                a = 0
            px[x, y] = (r, g, b, 255) if a >= 128 else (0, 0, 0, 0)
    limpar_soltos(im)
    sp = im.crop(im.getbbox())
    endireitar_pino(sp)
    return sp


def endireitar_pino(sp):
    """O gerador desenhou o pino de cima em gancho (descia na linha 28). Redesenha como toco reto: linhas 24-28, colunas 16-22 do desenho recortado."""
    px = sp.load()
    contorno, madeira, sombra = px[16, 24], px[20, 26], px[19, 28]
    for y in range(24, 30):
        for x in range(17, 23):
            px[x, y] = (0, 0, 0, 0)
    for x in range(16, 23):
        px[x, 24] = contorno; px[x, 28] = contorno
    for y in range(25, 28):
        px[22, y] = contorno
        for x in range(17, 22):
            px[x, y] = madeira if y < 27 else sombra


def scale2x(im):
    """EPX/Scale2x: amplia 2x mantendo diagonais de pixel art (o giro depois não entorta as bordas)."""
    w, h = im.size
    src = im.load()
    out = Image.new('RGBA', (w * 2, h * 2))
    dst = out.load()
    g = lambda x, y: src[min(max(x, 0), w - 1), min(max(y, 0), h - 1)]
    for y in range(h):
        for x in range(w):
            P = src[x, y]; A = g(x, y - 1); B = g(x + 1, y); C = g(x - 1, y); D = g(x, y + 1)
            e0 = A if (C == A and C != D and A != B) else P
            e1 = B if (A == B and A != C and B != D) else P
            e2 = C if (D == C and D != B and C != A) else P
            e3 = D if (B == D and B != A and D != C) else P
            dst[2 * x, 2 * y], dst[2 * x + 1, 2 * y], dst[2 * x, 2 * y + 1], dst[2 * x + 1, 2 * y + 1] = e0, e1, e2, e3
    return out


def girado(sprite, graus):
    """Devolve (desenho, dx do canto de baixo-esquerda). Ângulo pequeno: cisalhamento (linhas inteiras deslocadas, sem redesenhar);
    90: giro exato; outros: Scale2x x3, giro e amostragem no centro de cada bloco de 8x8."""
    w, h = sprite.size
    if graus == 0:
        return sprite, 0
    if False:                                                       # cisalhamento desativado: lia como dobra em degraus (juízes, 3ª rodada)
        t = math.tan(math.radians(graus))
        desl = [round((h - 1 - y) * t) for y in range(h)]           # topo vai para a esquerda quando graus > 0
        mn, mx = min(desl + [0]), max(desl + [0])
        out = Image.new('RGBA', (w + mx - mn, h), (0, 0, 0, 0))
        for y in range(h):
            out.alpha_composite(sprite.crop((0, y, w, y + 1)), (mx - desl[y], y))
        return out, -mx
    if graus == 90:
        return sprite.transpose(Image.ROTATE_90), -h                # o poste deita para a esquerda do pivô
    big = scale2x(scale2x(scale2x(sprite)))
    lado = 2 * (big.width + big.height)
    tela = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
    tela.alpha_composite(big, (lado // 2, lado // 2 - big.height))
    g = tela.rotate(graus, resample=Image.NEAREST, center=(lado // 2, lado // 2))
    n = lado // 8
    small = Image.new('RGBA', (n, n), (0, 0, 0, 0)); sp = small.load(); gp = g.load()
    for y in range(n):
        for x in range(n):
            c = gp[x * 8 + 4, y * 8 + 4]
            sp[x, y] = c if c[3] >= 128 else (0, 0, 0, 0)
    bb = small.getbbox()
    return small.crop(bb), bb[0] - n // 2


def main():
    sprite = base()
    w = sprite.width
    folhas, anims = {}, {}
    for nome, (angulos, fps, repetir) in TIRAS.items():
        tira = Image.new('RGBA', (L * len(angulos), A), (0, 0, 0, 0))
        for i, ang in enumerate(angulos):
            ang, desl = ang if isinstance(ang, tuple) else (ang, 0)   # (ângulo, deslocamento x em px)
            q, dx = girado(sprite, ang)
            dx += desl
            pivo_x = L // 2 - w // 2 + 24                                   # pivô fixo (o mesmo em todos os quadros)
            x = min(max(0, pivo_x + dx), L - q.width)
            tira.alpha_composite(q, (i * L + x, CHAO - q.height))
        tira.save(os.path.join(PASTA, f'{nome}.png'))
        folhas[nome] = {'imagem': f'assets/characters/boneco_treino/{nome}.png', 'larguraQuadro': L, 'alturaQuadro': A}
        anims[nome] = {'folha': nome, 'quadros': list(range(len(angulos))), 'fps': fps, 'repetir': repetir}
        print(nome, len(angulos), 'quadros', angulos)
    if '--json' in sys.argv:
        cam = os.path.join(RAIZ, 'data', 'characters', 'boneco_treino.json')
        d = json.load(open(cam, encoding='utf-8'))
        d['folhas'], d['animacoes'] = folhas, anims
        d.setdefault('desenho', {}).update({'escala': 1, 'origemX': 0.5, 'origemY': round(CHAO / A, 5), 'olhaEsquerda': False})
        json.dump(d, open(cam, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
        print('gravado', cam)


if __name__ == '__main__':
    main()
