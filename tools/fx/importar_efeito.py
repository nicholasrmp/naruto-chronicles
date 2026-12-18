# Frente 1 — importa uma folha de efeito feita no ChatGPT (ou em qualquer gerador) para o jogo.
#
# uso: python tools/fx/importar_efeito.py <imagem> <chave> --quadros N --tamanho LxA [--grade CxL] [--ancora centro|base|celula]
#                                          [--fps 12] [--laco] [--cores 24] [--tolerancia 90]
#   ex.: python tools/fx/importar_efeito.py entrada/rasengan.png rasengan --quadros 6 --tamanho 48x48 --laco
#   --linhas 4,3  quando as linhas têm quantidades diferentes de quadros · --usar 0,1,2,4  para escolher/reordenar quadros
#   Linhas de grade desenhadas pelo gerador (roxo-escuro) são apagadas sozinhas.
#
# O que faz:
#   1. tira o fundo liso (cor dos cantos; magenta #FF00FF pelo padrão dos prompts) e a franja colorida da borda;
#   2. separa os quadros pela grade (--grade colunas x linhas; padrão: 1 linha) procurando as faixas vazias entre eles;
#   3. reduz todos pela MESMA escala para caber em LxA (mantém o tamanho relativo entre os quadros), sem suavizar a borda;
#   4. limita a paleta (--cores) com uma paleta única para a folha inteira;
#   5. grava assets/fx/<chave>.png (tira horizontal), a prévia assets/fx/_previas/<chave>.gif e registra em data/fx/assets.json
#      como folha "fx:<chave>" (o BootScene carrega sozinho; o combate usa se existir, senão desenha o provisório em código).
# Âncora: centro = cada quadro centralizado pelo próprio desenho; base = desenho encostado embaixo e centralizado na horizontal;
#         celula = mantém a posição que o desenho tinha dentro da célula original (para efeitos que sobem ou andam).
import argparse, json, os, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


FUNDO_ESTRITO = False   # --fundoEstrito: só some o que é MESMO magenta (não pega roxo/lilás do desenho)


def tirar_fundo(im, tol):
    im = im.convert('RGBA')
    w, h = im.size
    px = im.load()
    tirar_linhas_grade(im)
    # fundo = cor mais comum numa amostra da imagem (os cantos podem cair em cima de uma linha de grade)
    amostra = {}
    for y in range(4, h - 4, max(1, h // 60)):
        for x in range(4, w - 4, max(1, w // 60)):
            c = px[x, y]
            if c[3] < 128:
                continue
            k = (c[0] // 12, c[1] // 12, c[2] // 12)
            amostra.setdefault(k, []).append(c)
    grupo = max(amostra.values(), key=len)
    fundo = tuple(sorted(c[i] for c in grupo)[len(grupo) // 2] for i in range(3))
    magenta = fundo[1] < 60 and fundo[0] > 200 and fundo[2] > 200
    def dist(p):
        return ((p[0] - fundo[0]) ** 2 + (p[1] - fundo[1]) ** 2 + (p[2] - fundo[2]) ** 2) ** 0.5
    for y in range(h):
        for x in range(w):
            p = px[x, y]
            # fundo = perto da cor de fundo OU da família do magenta (verde baixo, vermelho ~ azul): pega também a mistura com a grade
            familia = (magenta and p[1] < 55 and p[0] > 110 and p[2] > 100 and abs(p[0] - p[2]) < 70 and p[0] - p[1] > 90) if FUNDO_ESTRITO else (magenta and p[1] < 70 and abs(p[0] - p[2]) < 70 and p[0] > 70)
            if p[3] < 128 or dist(p) < tol or familia:
                px[x, y] = (0, 0, 0, 0)
    # franja: pixels de borda ainda puxados para a cor do fundo (mistura) somem; 2 passadas
    for _ in range(2):
        apagar = []
        for y in range(h):
            for x in range(w):
                p = px[x, y]
                if p[3] == 0 or dist(p) > tol * 1.9:
                    continue
                if any(0 <= x + dx < w and 0 <= y + dy < h and px[x + dx, y + dy][3] == 0 for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    apagar.append((x, y))
        for x, y in apagar:
            px[x, y] = (0, 0, 0, 0)
    return im, fundo


def tirar_linhas_grade(im):
    """O gerador às vezes desenha a grade (linhas roxo-escuras de 2-3 px entre as células e na borda): apaga essas linhas."""
    w, h = im.size
    px = im.load()
    def roxo(p):
        return p[3] > 0 and p[1] < 50 and p[0] < 150 and p[2] < 190 and p[2] > p[0]
    cols = [x for x in range(w) if sum(1 for y in range(0, h, 4) if roxo(px[x, y])) > (h // 4) * 0.6]
    lins = [y for y in range(h) if sum(1 for x in range(0, w, 4) if roxo(px[x, y])) > (w // 4) * 0.6]
    for x in cols:
        for xx in range(max(0, x - 3), min(w, x + 4)):
            for y in range(h):
                px[xx, y] = (0, 0, 0, 0)
    for y in lins:
        for yy in range(max(0, y - 3), min(h, y + 4)):
            for x in range(w):
                px[x, yy] = (0, 0, 0, 0)
    return len(cols), len(lins)


def caixa_sem_ciscos(c, minimo=3):
    """Caixa do desenho ignorando ciscos: só contam linhas e colunas com pelo menos 'minimo' pixels opacos
    (sobras de 1 px da grade ou do fundo inflariam a caixa e encolheriam o efeito inteiro)."""
    if not c.getbbox():
        return None
    al = c.getchannel('A').point(lambda v: 1 if v else 0)
    w, h = c.size
    px = al.load()
    lin = [sum(px[x, y] for x in range(w)) for y in range(h)]
    col = [sum(px[x, y] for y in range(h)) for x in range(w)]
    ys = [y for y, v in enumerate(lin) if v >= minimo]
    xs = [x for x, v in enumerate(col) if v >= minimo]
    if not ys or not xs:
        return c.getbbox()
    return (xs[0], ys[0], xs[-1] + 1, ys[-1] + 1)


def cortes(perfil, partes):
    """Divide um perfil (quantidade de pixels opacos por coluna/linha) em 'partes', cortando na faixa mais vazia perto de cada divisa."""
    # As folhas vêm em células iguais na imagem inteira: o alvo de cada corte é a divisa da célula; procura a faixa vazia ali perto.
    n = len(perfil)
    ini, fim = 0, n
    passo = n / partes
    limites = [0]
    for k in range(1, partes):
        alvo = k * passo
        a, b = int(alvo - passo * 0.3), int(alvo + passo * 0.3)
        melhor, custo = int(alvo), None
        for x in range(max(1, a), min(n - 1, b)):
            c = sum(perfil[max(0, x - 3):x + 4]) + abs(x - alvo) * 0.02
            if custo is None or c < custo:
                melhor, custo = x, c
        limites.append(melhor)
    limites.append(n)
    return limites


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('imagem'); ap.add_argument('chave')
    ap.add_argument('--quadros', type=int, required=True)
    ap.add_argument('--tamanho', required=True)
    ap.add_argument('--grade', default=None)
    ap.add_argument('--linhas', default=None, help='quadros por linha quando as linhas são desiguais, ex.: 4,3')
    ap.add_argument('--margem', type=int, default=1, help='pixels livres em volta do desenho dentro do quadro (padrão 1)')
    ap.add_argument('--semRosa', action='store_true', help='troca tons de rosa (que o gerador usa em poeira) por bege')
    ap.add_argument('--usar', default=None, help='índices (a partir de 0) dos quadros a manter, na ordem, ex.: 0,1,2,4')
    ap.add_argument('--ancora', default='centro', choices=['centro', 'base', 'celula'])
    ap.add_argument('--fps', type=int, default=12)
    ap.add_argument('--laco', action='store_true')
    ap.add_argument('--cores', type=int, default=24)
    ap.add_argument('--tolerancia', type=float, default=90)
    ap.add_argument('--vizinho', action='store_true', help='reduz pelo vizinho mais próximo (guarda as cores vivas de pixel art já pronta; a média por caixa acinzenta detalhes finos)')
    ap.add_argument('--fundoEstrito', action='store_true', help='só apaga o que é magenta de verdade (para desenhos roxos/lilás; senão a regra da "família do magenta" fura o corpo)')
    ap.add_argument('--saida', default=None, help='pasta de saída (padrão: assets/fx do projeto); com --saida não registra no JSON')
    a = ap.parse_args()
    tw, th = (int(v) for v in a.tamanho.lower().split('x'))
    col, lin = (int(v) for v in a.grade.lower().split('x')) if a.grade else (a.quadros, 1)
    if not a.linhas and col * lin < a.quadros:
        sys.exit(f'grade {col}x{lin} não comporta {a.quadros} quadros')

    global FUNDO_ESTRITO
    FUNDO_ESTRITO = a.fundoEstrito
    im, fundo = tirar_fundo(Image.open(a.imagem), a.tolerancia)
    w, h = im.size
    alfa = im.getchannel('A').load()
    por_linha = [int(v) for v in a.linhas.split(',')] if a.linhas else [col] * lin
    lin = len(por_linha)
    ys = cortes([sum(1 for x in range(w) if alfa[x, y]) for y in range(h)], lin)
    celulas = []
    for li in range(lin):
        y0, y1 = ys[li], ys[li + 1]
        xs = cortes([sum(1 for y in range(y0, y1) if alfa[x, y]) for x in range(w)], por_linha[li])
        for ci in range(por_linha[li]):
            celulas.append((xs[ci], y0, xs[ci + 1], y1))
    celulas = celulas[:a.quadros]
    if a.usar:
        celulas = [celulas[int(i)] for i in a.usar.split(',')]
        a.quadros = len(celulas)
    recortes = []
    for (x0, y0, x1, y1) in celulas:
        c = im.crop((x0, y0, x1, y1)); bb = caixa_sem_ciscos(c)
        recortes.append((c, bb))
        if not bb:
            print(f'  aviso: célula {len(recortes)} vazia')
    cheios = [(c, bb) for c, bb in recortes if bb]
    if a.ancora == 'celula':
        cw = max(c.width for c, _ in recortes); chh = max(c.height for c, _ in recortes)
        escala = min(tw / cw, th / chh)
    else:
        mg = a.margem
        escala = min((tw - 2 * mg) / max(bb[2] - bb[0] for _, bb in cheios), (th - (mg if a.ancora == 'base' else 2 * mg)) / max(bb[3] - bb[1] for _, bb in cheios))
    tira = Image.new('RGBA', (tw * a.quadros, th), (0, 0, 0, 0))
    for i, (c, bb) in enumerate(recortes):
        if not bb:
            continue
        if a.ancora == 'celula':
            alvo = c; ox = (tw - c.width * escala) / 2; oy = th - c.height * escala if True else 0
        else:
            alvo = c.crop(bb)
        nw, nh = max(1, round(alvo.width * escala)), max(1, round(alvo.height * escala))
        # redução por média com alfa pré-multiplicado (não vaza a cor do fundo) e alfa binário
        pm = Image.new('RGBA', alvo.size, (0, 0, 0, 0)); pm.alpha_composite(alvo)
        r, g, b, al = pm.split()
        filtro = Image.NEAREST if a.vizinho else Image.BOX
        pequeno = Image.merge('RGBA', [Image.composite(ch, Image.new('L', alvo.size, 0), al).resize((nw, nh), filtro) for ch in (r, g, b)] + [al.resize((nw, nh), filtro)])
        pp = pequeno.load()
        for y in range(nh):
            for x in range(nw):
                R, G, B, A = pp[x, y]
                pp[x, y] = (min(255, R * 255 // A), min(255, G * 255 // A), min(255, B * 255 // A), 255) if A >= 110 else (0, 0, 0, 0)
        if a.ancora == 'centro':
            x, y = (tw - nw) // 2, (th - nh) // 2
        elif a.ancora == 'base':
            x, y = (tw - nw) // 2, th - nh
        else:
            x, y = round(ox), round(oy)
        tira.alpha_composite(pequeno, (i * tw + max(0, x), max(0, y)))
    if a.semRosa:
        tp = tira.load()
        for y in range(tira.height):
            for x in range(tira.width):
                R, G, B, A = tp[x, y]
                if A and R > 180 and R - G > 45 and B > G + 15 and R >= B:     # rosa / rosa-choque
                    m = (R + G + B) // 3
                    tp[x, y] = (min(255, m + 40), min(255, m + 12), max(0, m - 38), A)
    # paleta única
    al = tira.getchannel('A')
    q = tira.convert('RGB').quantize(colors=a.cores, method=Image.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    tira = Image.merge('RGBA', (*q.split(), al))

    pasta = a.saida or os.path.join(RAIZ, 'assets', 'fx')
    os.makedirs(os.path.join(pasta, '_previas'), exist_ok=True)
    destino = os.path.join(pasta, f'{a.chave}.png')
    if os.path.exists(destino) and not a.saida:
        os.makedirs(os.path.join(pasta, '_antigo'), exist_ok=True)
        os.replace(destino, os.path.join(pasta, '_antigo', f'{a.chave}.png'))
    tira.save(destino)
    quadros = []
    for i in range(a.quadros):
        f = Image.new('RGBA', (tw, th), (40, 48, 44, 255)); f.alpha_composite(tira.crop((i * tw, 0, i * tw + tw, th)))
        k = max(1, 256 // max(tw, th))
        quadros.append(f.resize((tw * k, th * k), Image.NEAREST))
    quadros[0].save(os.path.join(pasta, '_previas', f'{a.chave}.gif'), save_all=True, append_images=quadros[1:], duration=int(1000 / a.fps), loop=0)
    if not a.saida:
        jf = os.path.join(RAIZ, 'data', 'fx', 'assets.json')
        d = json.load(open(jf, encoding='utf-8'))
        d.setdefault('folhas', {})[f'fx:{a.chave}'] = {'imagem': f'assets/fx/{a.chave}.png', 'larguraQuadro': tw, 'alturaQuadro': th,
                                                      'quadros': a.quadros, 'fps': a.fps, 'laco': a.laco, 'ancora': a.ancora}
        json.dump(d, open(jf, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(f'ok {a.chave}: {a.quadros} quadros de {tw}x{th}, fundo {fundo}, escala {escala:.3f} -> {destino}')


if __name__ == '__main__':
    main()
