# FRENTE INTERFACE — gera as fontes pixel do jogo (BMFont: PNG + XML) com todos os acentos do português.
# Uso:  python assets/ui/fontes/gerar_fontes.py
# Saída (nesta pasta):
#   pixel.png/.xml          texto comum (branco, sem contorno)          -> menus, painéis
#   pixel_borda.png/.xml    texto comum com contorno preto de 1 px       -> HUD sobre a luta
#   pixel_negrito.png/.xml  negrito com contorno preto (usar em 1x/2x/3x) -> títulos, números grandes
#   pixel_forte.png/.xml    negrito SEM contorno                         -> títulos escuros sobre papel
# A cor vem do setTint do Phaser (o glifo é branco; o contorno continua preto).
# Também serve de biblioteca: desenhar_texto(img, x, y, texto, ...) para mockups em PIL.
import os
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))

# Célula: 2 linhas de acento + 7 de corpo (maiúsculas) + 2 de descendente = 11. Linha de base depois da linha 8.
ACENTO, CORPO, DESC = 2, 7, 2
ALTURA = ACENTO + CORPO + DESC

MAIUSC = {
'A': ".###.|#...#|#...#|#####|#...#|#...#|#...#",
'B': "####.|#...#|#...#|####.|#...#|#...#|####.",
'C': ".###.|#...#|#....|#....|#....|#...#|.###.",
'D': "####.|#...#|#...#|#...#|#...#|#...#|####.",
'E': "#####|#....|#....|####.|#....|#....|#####",
'F': "#####|#....|#....|####.|#....|#....|#....",
'G': ".###.|#...#|#....|#.###|#...#|#...#|.####",
'H': "#...#|#...#|#...#|#####|#...#|#...#|#...#",
'I': "###|.#.|.#.|.#.|.#.|.#.|###",
'J': "....#|....#|....#|....#|#...#|#...#|.###.",
'K': "#...#|#..#.|#.#..|##...|#.#..|#..#.|#...#",
'L': "#....|#....|#....|#....|#....|#....|#####",
'M': "#...#|##.##|#.#.#|#.#.#|#...#|#...#|#...#",
'N': "#...#|##..#|#.#.#|#..##|#...#|#...#|#...#",
'O': ".###.|#...#|#...#|#...#|#...#|#...#|.###.",
'P': "####.|#...#|#...#|####.|#....|#....|#....",
'Q': ".###.|#...#|#...#|#...#|#.#.#|#..#.|.##.#",
'R': "####.|#...#|#...#|####.|#.#..|#..#.|#...#",
'S': ".####|#....|#....|.###.|....#|....#|####.",
'T': "#####|..#..|..#..|..#..|..#..|..#..|..#..",
'U': "#...#|#...#|#...#|#...#|#...#|#...#|.###.",
'V': "#...#|#...#|#...#|#...#|.#.#.|.#.#.|..#..",
'W': "#...#|#...#|#...#|#.#.#|#.#.#|##.##|#...#",
'X': "#...#|#...#|.#.#.|..#..|.#.#.|#...#|#...#",
'Y': "#...#|#...#|.#.#.|..#..|..#..|..#..|..#..",
'Z': "#####|....#|...#.|..#..|.#...|#....|#####",
}

# Minúsculas: 9 linhas (7 acima da base + 2 de descendente)
MINUSC = {
'a': ".....|.....|.###.|....#|.####|#...#|.####|.....|.....",
'b': "#....|#....|####.|#...#|#...#|#...#|####.|.....|.....",
'c': ".....|.....|.###.|#....|#....|#....|.###.|.....|.....",
'd': "....#|....#|.####|#...#|#...#|#...#|.####|.....|.....",
'e': ".....|.....|.###.|#...#|#####|#....|.###.|.....|.....",
'f': "..##|.#..|####|.#..|.#..|.#..|.#..|....|....",
'g': ".....|.....|.####|#...#|#...#|#...#|.####|....#|.###.",
'h': "#....|#....|####.|#...#|#...#|#...#|#...#|.....|.....",
'i': "#|.|#|#|#|#|#|.|.",
'j': "..#|...|..#|..#|..#|..#|..#|..#|##.",
'k': "#...|#...|#..#|#.#.|##..|#.#.|#..#|....|....",
'l': "#.|#.|#.|#.|#.|#.|.#|..|..",
'm': ".....|.....|##.#.|#.#.#|#.#.#|#.#.#|#.#.#|.....|.....",
'n': ".....|.....|####.|#...#|#...#|#...#|#...#|.....|.....",
'o': ".....|.....|.###.|#...#|#...#|#...#|.###.|.....|.....",
'p': ".....|.....|####.|#...#|#...#|#...#|####.|#....|#....",
'q': ".....|.....|.####|#...#|#...#|#...#|.####|....#|....#",
'r': "....|....|#.##|##..|#...|#...|#...|....|....",
's': ".....|.....|.####|#....|.###.|....#|####.|.....|.....",
't': ".#..|.#..|####|.#..|.#..|.#..|..##|....|....",
'u': ".....|.....|#...#|#...#|#...#|#...#|.####|.....|.....",
'v': ".....|.....|#...#|#...#|#...#|.#.#.|..#..|.....|.....",
'w': ".....|.....|#...#|#...#|#.#.#|#.#.#|.#.#.|.....|.....",
'x': ".....|.....|#...#|.#.#.|..#..|.#.#.|#...#|.....|.....",
'y': ".....|.....|#...#|#...#|#...#|#...#|.####|....#|.###.",
'z': ".....|.....|#####|...#.|..#..|.#...|#####|.....|.....",
}

OUTROS = {  # 7 linhas (ou 9 quando desce abaixo da base)
'0': ".###.|#...#|#..##|#.#.#|##..#|#...#|.###.",
'1': "..#..|.##..|..#..|..#..|..#..|..#..|.###.",
'2': ".###.|#...#|....#|...#.|..#..|.#...|#####",
'3': "####.|....#|....#|.###.|....#|....#|####.",
'4': "...#.|..##.|.#.#.|#..#.|#####|...#.|...#.",
'5': "#####|#....|####.|....#|....#|#...#|.###.",
'6': ".###.|#....|#....|####.|#...#|#...#|.###.",
'7': "#####|....#|...#.|..#..|..#..|..#..|..#..",
'8': ".###.|#...#|#...#|.###.|#...#|#...#|.###.",
'9': ".###.|#...#|#...#|.####|....#|....#|.###.",
'.': ".|.|.|.|.|.|#",
',': "..|..|..|..|..|..|.#|#.|..",
'!': "#|#|#|#|#|.|#",
'?': ".###.|#...#|....#|...#.|..#..|.....|..#..",
':': ".|.|#|.|.|.|#",
';': "..|..|.#|..|..|..|.#|#.|..",
'-': "....|....|....|####|....|....|....",
'+': ".....|..#..|..#..|#####|..#..|..#..|.....",
'(': "..#|.#.|#..|#..|#..|.#.|..#",
')': "#..|.#.|..#|..#|..#|.#.|#..",
'[': "###|#..|#..|#..|#..|#..|###",
']': "###|..#|..#|..#|..#|..#|###",
'/': "....#|....#|...#.|..#..|.#...|#....|#....",
'%': "##..#|##.#.|...#.|..#..|.#...|.#.##|#..##",
'*': ".....|#.#.#|.###.|#####|.###.|#.#.#|.....",
'=': "....|....|####|....|####|....|....",
'_': ".....|.....|.....|.....|.....|.....|.....|#####|.....",
'"': "#.#|#.#|...|...|...|...|...",
"'": "#|#|.|.|.|.|.",
'<': "...#|..#.|.#..|#...|.#..|..#.|...#",
'>': "#...|.#..|..#.|...#|..#.|.#..|#...",
'#': ".#.#.|#####|.#.#.|.#.#.|.#.#.|#####|.#.#.",
'&': ".##..|#..#.|#.#..|.#...|#.#.#|#..#.|.##.#",
'$': "..#..|.####|#.#..|.###.|..#.#|####.|..#..",
'×': ".....|#...#|.#.#.|..#..|.#.#.|#...#|.....",
'•': "...|...|###|###|###|...|...",
'·': ".|.|.|#|.|.|.",
'—': ".......|.......|.......|#######|.......|.......|.......",
'–': ".....|.....|.....|#####|.....|.....|.....",
'º': "###|#.#|###|...|###|...|...",
'ª': ".##|#.#|.##|...|###|...|...",
'°': ".#.|#.#|.#.|...|...|...|...",
'©': ".#####.|#.....#|#..##.#|#.#...#|#..##.#|#.....#|.#####.",
'▶': "#....|##...|###..|####.|###..|##...|#....",
'◀': "....#|...##|..###|.####|..###|...##|....#",
'▲': ".......|...#...|..###..|.#####.|#######|.......|.......",
'▼': ".......|.......|#######|.#####.|..###..|...#...|.......",
'★': "...#...|..###..|#######|.#####.|..###..|.##.##.|##...##",
'✔': "......|.....#|....##|#..##.|####..|.##...|......",
'✕': ".......|##...##|.##.##.|..###..|.##.##.|##...##|.......",
'○': "..###..|.#...#.|#.....#|#.....#|#.....#|.#...#.|..###..",
'□': ".......|######.|#....#.|#....#.|#....#.|######.|.......",
'△': "...#...|..#.#..|..#.#..|.#...#.|.#...#.|#######|.......",
'✚': ".......|..###..|..###..|#######|..###..|..###..|.......",
'♥': ".......|.##.##.|#######|#######|.#####.|..###..|...#...",
'…': ".....|.....|.....|.....|.....|.....|#.#.#",
'«': ".....|..#.#|.#.#.|#.#..|.#.#.|..#.#|.....",
'»': ".....|#.#..|.#.#.|..#.#|.#.#.|#.#..|.....",
'↑': "..#..|.###.|#.#.#|..#..|..#..|..#..|..#..",
'↓': "..#..|..#..|..#..|..#..|#.#.#|.###.|..#..",
'←': ".......|..#....|.#.....|#######|.#.....|..#....|.......",
'→': ".......|....#..|.....#.|#######|.....#.|....#..|.......",
}

# Acentos (2 linhas, centralizados sobre a letra)
MARCAS = {
    'agudo': "..#|.#.",
    'grave': "#..|.#.",
    'circ': ".#.|#.#",
    'til': ".#.#|#.#.",
    'trema': "...|#.#",
    'macron': "....|####",
}
COMPOSTOS = {
    'Á': ('A', 'agudo'), 'À': ('A', 'grave'), 'Â': ('A', 'circ'), 'Ã': ('A', 'til'), 'Ä': ('A', 'trema'),
    'É': ('E', 'agudo'), 'È': ('E', 'grave'), 'Ê': ('E', 'circ'), 'Ë': ('E', 'trema'),
    'Í': ('I', 'agudo'), 'Ì': ('I', 'grave'), 'Î': ('I', 'circ'), 'Ï': ('I', 'trema'),
    'Ó': ('O', 'agudo'), 'Ò': ('O', 'grave'), 'Ô': ('O', 'circ'), 'Õ': ('O', 'til'), 'Ö': ('O', 'trema'),
    'Ú': ('U', 'agudo'), 'Ù': ('U', 'grave'), 'Û': ('U', 'circ'), 'Ü': ('U', 'trema'),
    'Ñ': ('N', 'til'), 'Ō': ('O', 'macron'), 'Ū': ('U', 'macron'),
    'á': ('a', 'agudo'), 'à': ('a', 'grave'), 'â': ('a', 'circ'), 'ã': ('a', 'til'), 'ä': ('a', 'trema'),
    'é': ('e', 'agudo'), 'è': ('e', 'grave'), 'ê': ('e', 'circ'), 'ë': ('e', 'trema'),
    'í': ('ı', 'agudo'), 'ì': ('ı', 'grave'), 'î': ('ı', 'circ'), 'ï': ('ı', 'trema'),
    'ó': ('o', 'agudo'), 'ò': ('o', 'grave'), 'ô': ('o', 'circ'), 'õ': ('o', 'til'), 'ö': ('o', 'trema'),
    'ú': ('u', 'agudo'), 'ù': ('u', 'grave'), 'û': ('u', 'circ'), 'ü': ('u', 'trema'),
    'ñ': ('n', 'til'), 'ō': ('o', 'macron'), 'ū': ('u', 'macron'),
}
MINUSC['ı'] = ".|.|#|#|#|#|#|.|."  # i sem pingo (base dos acentos)


def _linhas(s):
    return s.split('|')


def glifos():
    """Devolve {caractere: matriz de 0/1 com ALTURA linhas}."""
    g = {}

    def montar(ch, linhas, topo):
        larg = len(linhas[0])
        assert all(len(l) == larg for l in linhas), (ch, linhas)
        m = [[0] * larg for _ in range(ALTURA)]
        for y, l in enumerate(linhas):
            for x, c in enumerate(l):
                if c == '#':
                    m[topo + y][x] = 1
        g[ch] = m

    for ch, s in MAIUSC.items():
        l = _linhas(s); assert len(l) == 7, ch; montar(ch, l, ACENTO)
    for ch, s in MINUSC.items():
        l = _linhas(s); assert len(l) == 9, ch; montar(ch, l, ACENTO)
    for ch, s in OUTROS.items():
        l = _linhas(s); assert len(l) in (7, 9), ch; montar(ch, l, ACENTO)
    for ch, (base, marca) in COMPOSTOS.items():
        m = [row[:] for row in g[base]]
        larg = len(m[0])
        ml = _linhas(MARCAS[marca])
        mw = len(ml[0])
        if mw > larg:  # letra estreita (i): alarga a matriz
            extra = mw - larg
            m = [[0] * (extra // 2) + row + [0] * (extra - extra // 2) for row in m]
            larg = mw
        x0 = (larg - mw + 1) // 2
        # minúsculas: acento desce 1 linha (fica logo acima da altura-x, com 1 linha de folga)
        dy = 1 if base.islower() or base == 'ı' else 0
        for y, l in enumerate(ml):
            for x, c in enumerate(l):
                if c == '#':
                    m[y + dy][x0 + x] = 1
        g[ch] = m
    # Ç / ç: cedilha embaixo
    for ch, base in (('Ç', 'C'), ('ç', 'c')):
        m = [row[:] for row in g[base]]
        m[ACENTO + CORPO][2] = 1
        m[ACENTO + CORPO + 1][1] = 1
        m[ACENTO + CORPO + 1][2] = 1
        g[ch] = m
    del g['ı']
    return g


def negrito(m):
    """Engrossa 1 px para a direita."""
    h, w = len(m), len(m[0])
    out = [[0] * (w + 1) for _ in range(h)]
    for y in range(h):
        for x in range(w):
            if m[y][x]:
                out[y][x] = out[y][x + 1] = 1
    return out


def com_contorno(m):
    """1 = glifo, 2 = contorno preto (8 vizinhos). Matriz cresce 1 px em cada lado."""
    h, w = len(m), len(m[0])
    out = [[0] * (w + 2) for _ in range(h + 2)]
    for y in range(h):
        for x in range(w):
            if m[y][x]:
                for dy in (-1, 0, 1):
                    for dx in (-1, 0, 1):
                        if out[y + 1 + dy][x + 1 + dx] == 0:
                            out[y + 1 + dy][x + 1 + dx] = 2
    for y in range(h):
        for x in range(w):
            if m[y][x]:
                out[y + 1][x + 1] = 1
    return out


ESPACO = 3


def gerar(nome, transformar=None, contorno=False):
    g = glifos()
    itens = []
    for ch in sorted(g, key=ord):
        m = g[ch]
        avanco = len(m[0]) + 1
        if transformar:
            m = transformar(m)
            avanco = len(m[0]) + 1
        if contorno:
            m = com_contorno(m)
        itens.append((ch, m, avanco))
    # Atlas: linhas de até 256 px; (0,0) fica transparente para o espaço.
    larg_atlas, x, y, alt_linha = 256, 2, 0, 0
    pos = []
    for ch, m, av in itens:
        w, h = len(m[0]), len(m)
        if x + w + 1 > larg_atlas:
            x, y = 0, y + alt_linha + 1
            alt_linha = 0
        pos.append((x, y))
        x += w + 1
        alt_linha = max(alt_linha, h)
    alt_atlas = y + alt_linha + 1
    alt_atlas = 1 << (alt_atlas - 1).bit_length()
    img = Image.new('RGBA', (larg_atlas, alt_atlas), (0, 0, 0, 0))
    px = img.load()
    for (ch, m, av), (ax, ay) in zip(itens, pos):
        for yy, row in enumerate(m):
            for xx, v in enumerate(row):
                if v == 1:
                    px[ax + xx, ay + yy] = (255, 255, 255, 255)
                elif v == 2:
                    px[ax + xx, ay + yy] = (0, 0, 0, 255)
    img.save(os.path.join(AQUI, nome + '.png'))

    off = -1 if contorno else 0
    alt_linha_txt = ALTURA + 1 + (2 if contorno else 0)
    chars = [f'    <char id="32" x="0" y="0" width="1" height="1" xoffset="0" yoffset="0" xadvance="{ESPACO + (1 if transformar else 0)}" page="0" chnl="15"/>']
    for (ch, m, av), (ax, ay) in zip(itens, pos):
        chars.append(f'    <char id="{ord(ch)}" x="{ax}" y="{ay}" width="{len(m[0])}" height="{len(m)}" '
                     f'xoffset="{off}" yoffset="{off}" xadvance="{av}" page="0" chnl="15"/>')
    xml = (f'<?xml version="1.0"?>\n<font>\n  <info face="{nome}" size="{ALTURA}" bold="{1 if transformar else 0}" italic="0" '
           f'charset="" unicode="1" stretchH="100" smooth="0" aa="0" padding="0,0,0,0" spacing="1,1"/>\n'
           f'  <common lineHeight="{alt_linha_txt}" base="{ACENTO + CORPO}" scaleW="{larg_atlas}" scaleH="{alt_atlas}" pages="1" packed="0"/>\n'
           f'  <pages>\n    <page id="0" file="{nome}.png"/>\n  </pages>\n  <chars count="{len(chars)}">\n'
           + '\n'.join(chars) + '\n  </chars>\n</font>\n')
    with open(os.path.join(AQUI, nome + '.xml'), 'w', encoding='utf-8') as f:
        f.write(xml)
    return len(chars)


# ---------- uso em PIL (mockups) ----------
_cache = {}


def _fonte(tipo):
    if tipo not in _cache:
        g = glifos()
        d = {}
        for ch, m in g.items():
            av = len(m[0]) + 1
            if tipo in ('negrito',):
                m = negrito(m); av = len(m[0]) + 1
            if tipo in ('borda', 'negrito'):
                m = com_contorno(m)
            d[ch] = (m, av)
        _cache[tipo] = d
    return _cache[tipo]


def medir(texto, tipo='pixel', escala=1):
    f = _fonte(tipo)
    w = 0
    for ch in texto:
        w += (ESPACO + (1 if tipo == 'negrito' else 0)) if ch == ' ' else f.get(ch, f['?'])[1]
    return w * escala


def desenhar_texto(img, x, y, texto, cor=(255, 255, 255), tipo='pixel', escala=1, alinhar='esq', sombra=None):
    """y = topo da célula (a linha de acento). Retorna a largura."""
    f = _fonte(tipo)
    w = medir(texto, tipo, escala)
    if alinhar == 'centro':
        x -= w // 2
    elif alinhar == 'dir':
        x -= w
    px = img.load()
    off = -1 if tipo in ('borda', 'negrito') else 0
    cx = x
    for ch in texto:
        if ch == ' ':
            cx += (ESPACO + (1 if tipo == 'negrito' else 0)) * escala
            continue
        m, av = f.get(ch, f['?'])
        for yy, row in enumerate(m):
            for xx, v in enumerate(row):
                if not v:
                    continue
                c = (*cor, 255) if v == 1 else (0, 0, 0, 255)
                for sy in range(escala):
                    for sx in range(escala):
                        X = cx + (xx + off) * escala + sx
                        Y = y + (yy + off) * escala + sy
                        if sombra and v:
                            Xs, Ys = X + sombra[0], Y + sombra[1]
                            if 0 <= Xs < img.width and 0 <= Ys < img.height:
                                px[Xs, Ys] = (*sombra[2], 255)
                        if 0 <= X < img.width and 0 <= Y < img.height:
                            px[X, Y] = c
        cx += av * escala
    return w


if __name__ == '__main__':
    print('pixel', gerar('pixel'))
    print('pixel_borda', gerar('pixel_borda', contorno=True))
    print('pixel_negrito', gerar('pixel_negrito', transformar=negrito, contorno=True))
    print('pixel_forte', gerar('pixel_forte', transformar=negrito))
    # amostra
    amostra = Image.new('RGBA', (320, 120), (20, 20, 32, 255))
    desenhar_texto(amostra, 4, 2, 'AÇÃO! Missão cumprida: +1.250 Ryō', (255, 154, 31), 'pixel')
    desenhar_texto(amostra, 4, 16, 'Olá, Sasuke-kun! Você é chūnin? ÁÉÍÓÚ ÂÊÔ ÃÕ Ç', (255, 255, 255), 'pixel')
    desenhar_texto(amostra, 4, 30, 'áéíóú âêô ãõ ç à ü — 0123456789 ▶ ★ ✔', (255, 255, 255), 'borda')
    desenhar_texto(amostra, 4, 46, 'ESCOLHA SEU NINJA', (255, 154, 31), 'negrito', 2)
    desenhar_texto(amostra, 4, 80, 'Pausa · Opções', (120, 190, 255), 'negrito', 2)
    amostra = amostra.resize((amostra.width * 3, amostra.height * 3), Image.NEAREST)
    amostra.save(os.path.join(AQUI, '_amostra.png'))
