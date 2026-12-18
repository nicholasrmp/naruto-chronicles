# Frente 1 — marcas do Selo Amaldiçoado nível 1 do Quarteto do Som, desenhadas por código como no anime
# (referência: docs/revisao_jutsus/quarteto_selo1_referencia_anime.jpg, Narutopedia):
#   jirobo   — corrente de triângulos (fileiras diagonais de dentes pretos)
#   kidomaru — espirais entrelaçadas, tipo vinha
#   sakon    — manchas e pingos (Sakon e Ukon)
#   tayuya   — linhas retas quebradas em zigue-zague (rachaduras)
#   sasuke   — línguas de chama pretas e onduladas, empilhadas no rosto e em corrente pelos braços
# Tudo em preto, só na pele (o rosto, os olhos e o contorno ficam limpos).
# uso: python tools/personagens/marca_selo1_quarteto.py <id> <entrada.png> <saida.png> [--crescer | --recolher]
#   --crescer: as marcas nascem do pescoço e se espalham ao longo dos quadros (transformação)
#   --recolher: o contrário (fim)
import sys, math, random
from PIL import Image

LINHA = (22, 16, 22, 255)

# centros de cor (quantização da tira parado) e quais deles são pele
CENTROS = {
    'jirobo': ([[223, 204, 202], [251, 183, 155], [240, 166, 139], [228, 180, 153], [216, 156, 131], [182, 144, 129], [212, 131, 108], [166, 116, 99], [223, 103, 69], [161, 113, 167], [159, 74, 60], [130, 92, 127], [105, 72, 95], [77, 50, 52], [58, 39, 40], [40, 22, 22], [27, 12, 13], [18, 6, 10], [6, 2, 3], [12, 4, 7]], {1, 2, 6}),
    'kidomaru': ([[190, 181, 174], [164, 156, 152], [206, 130, 84], [182, 112, 72], [141, 126, 138], [153, 92, 59], [125, 72, 47], [115, 101, 115], [89, 67, 97], [47, 42, 62], [41, 37, 53], [35, 31, 39], [26, 24, 36], [37, 10, 19], [23, 19, 25], [15, 12, 17], [22, 9, 7], [21, 2, 18], [5, 2, 3], [11, 5, 9]], {2, 3, 5, 6}),
    'sakon': ([[244, 187, 168], [231, 167, 149], [205, 190, 198], [154, 146, 181], [136, 128, 158], [204, 142, 126], [170, 115, 111], [147, 96, 93], [122, 98, 137], [119, 75, 74], [107, 69, 117], [86, 56, 94], [63, 47, 51], [47, 34, 37], [36, 24, 27], [26, 13, 20], [18, 8, 14], [12, 7, 8], [6, 2, 4], [12, 2, 10]], {0, 1, 5}),
    'sasuke': ([[234, 232, 217], [226, 190, 171], [172, 167, 156], [197, 147, 131], [151, 132, 129], [0, 0, 0], [145, 89, 100], [99, 87, 87], [73, 62, 70], [15, 55, 119], [50, 45, 54], [39, 51, 75], [32, 41, 64], [30, 28, 47], [11, 43, 99], [5, 28, 76], [26, 8, 34], [6, 17, 51], [7, 8, 24], [0, 0, 0]], {1, 3}),
    'tayuya': ([[247, 195, 173], [223, 167, 149], [198, 144, 129], [169, 118, 107], [202, 62, 69], [138, 90, 83], [165, 49, 55], [119, 71, 125], [93, 52, 94], [70, 46, 54], [129, 37, 43], [56, 35, 45], [40, 23, 29], [70, 18, 20], [30, 16, 21], [38, 8, 12], [19, 6, 9], [23, 8, 17], [4, 1, 2], [11, 3, 6]], {0}),
}

# tons que só contam como pele dentro da caixa da cabeça (fora dela são roupa/faixa)
PELE_CABECA = {'sakon': {2}, 'tayuya': {1, 2}}
_cache = {}

def cluster(pid, p):
    k = (pid, p[:3])
    if k not in _cache:
        cs, _ = CENTROS[pid]
        _cache[k] = min(range(len(cs)), key=lambda j: sum((a - b) ** 2 for a, b in zip(cs[j], p[:3])))
    return _cache[k]


# Rochas que o Jirōbō ergue acima da cabeça (bloco, secreto): têm tom de pele. Elas foram coladas nas tiras a partir
# destes efeitos reduzidos (LANCZOS) — as mesmas cores voltam aqui, e nada nas linhas da rocha recebe marca.
import os as _os
_RAIZ = _os.path.abspath(_os.path.join(_os.path.dirname(__file__), '..', '..'))
ROCHAS = {'jirobo': [('assets/fx/jiro_bloco.png', (0, 0, 124, 124), 108), ('assets/fx/jiro_pedra_gigante.png', None, 120)]}
_rocha = {}


def cores_rocha(pid):
    if pid not in _rocha:
        cores = set()
        for f, corte, larg in ROCHAS.get(pid, []):
            s = Image.open(_os.path.join(_RAIZ, f)).convert('RGBA')
            if corte:
                s = s.crop(corte)
            s = s.crop(s.getbbox())
            r = s.resize((larg, round(s.height * larg / s.width)), Image.LANCZOS)
            cores |= {c[:3] for c in r.getdata() if c[3] >= 128}
        pele = set()
        if cores:
            for c in Image.open(_os.path.join(_RAIZ, 'assets/characters', pid, 'parado.png')).convert('RGBA').getdata():
                if c[3] > 200:
                    pele.add(c[:3])
        _rocha[pid] = cores - pele
    return _rocha[pid]


def teto(pid, im):
    """Primeira linha livre abaixo de uma rocha erguida (0 se não há rocha no quadro)."""
    R = cores_rocha(pid)
    if not R:
        return 0
    px = im.load(); W, H = im.size; ult = -1
    for y in range(H):
        if sum(1 for x in range(W) if px[x, y][3] > 200 and px[x, y][:3] in R) > 8:
            ult = y
    return ult + 1


TOM_PELE = {'sasuke': (36, 42)}   # r-g e r-b mínimos


def eh_pele(pid, p, cab=False):
    if p[3] < 200:
        return False
    if pid in TOM_PELE:   # pele = tom quente; branco/cinza da roupa e faixas bege ficam de fora (pedido do usuário: marca nunca na roupa)
        r, g, b = p[:3]
        if r - g < TOM_PELE[pid][0] or r - b < TOM_PELE[pid][1]:
            return False
    i = cluster(pid, p)
    return i in CENTROS[pid][1] or (cab and i in PELE_CABECA.get(pid, ()))


# ---------- texturas (deslocamentos em volta da âncora da cabeça) ----------
def tex_triangulos(s=11):
    """Fileiras diagonais de dentes (triângulo apontando para baixo) ligados: a 'corrente de triângulos' do Jirōbō."""
    rnd = random.Random(s); t = set()
    ang = math.radians(62); dx, dy = math.cos(ang), math.sin(ang)   # desce para a direita, bem inclinada
    for linha in range(-48, 49):
        ox = linha * 5 + rnd.randint(-1, 1)
        passo = 0.0
        while passo < 260:
            x = round(ox + dx * (passo - 130)); y = round(dy * (passo - 130))
            # dente: 3 px em cima, 1 px embaixo (aponta para baixo)
            for a in (-1, 0, 1):
                t.add((x + a, y))
            t.add((x, y + 1))
            passo += 3.4 + rnd.random() * 0.6
            if rnd.random() < 0.10:
                passo += 4   # falha na corrente
    return t


ESPIRAIS = [
    [".###.",
     "#...#",
     "#.#.#",
     "#.##.",
     "#....",
     ".#..."],
    [".##..",
     "#..#.",
     "#.#.#",
     "#..#.",
     ".#...",
     "..#.."],
]


def tex_espirais(s=5):
    """Espirais pequenas com um rabo de vinha: o padrão do Kidōmaru."""
    rnd = random.Random(s); t = set()
    for gy in range(-18, 19):
        for gx in range(-18, 19):
            if rnd.random() < 0.08:
                continue
            cx = gx * 6 + (3 if gy % 2 else 0) + rnd.randint(-1, 1); cy = gy * 6 + rnd.randint(-1, 1)
            g = rnd.choice(ESPIRAIS); fx = rnd.random() < 0.5; fy = rnd.random() < 0.3
            for j, lin in enumerate(g):
                for i, ch in enumerate(lin):
                    if ch == '#':
                        x = (4 - i) if fx else i; y = (5 - j) if fy else j
                        t.add((cx + x - 2, cy + y - 3))
    return t


def tex_manchas(s=3):
    """Manchas e pingos amontoados: o padrão de Sakon e Ukon."""
    rnd = random.Random(s); t = set()
    for gy in range(-60, 61, 3):
        for gx in range(-60, 61, 3):
            if rnd.random() < 0.8:
                x = gx + rnd.randint(0, 1); y = gy + rnd.randint(0, 1)
                r = rnd.random()
                forma = [(0, 0), (1, 0)] if r < 0.3 else [(0, 0), (0, 1)] if r < 0.5 else [(0, 0), (1, 0), (0, 1)] if r < 0.7 else [(0, 0), (1, 0), (0, 1), (1, 1)]
                for a, b in forma:
                    t.add((x + a, y + b))
    return t


def tex_rachaduras(s=9, passo=5):
    """Bordas de células (Voronoi) com pontos tremidos: linhas retas quebradas em zigue-zague, como vidro trincado (Tayuya)."""
    rnd = random.Random(s); sem = []
    for gy in range(-20, 21):
        for gx in range(-20, 21):
            sem.append((gx * passo + rnd.uniform(-2.6, 2.6), gy * passo + rnd.uniform(-2.6, 2.6)))
    t = set()
    from bisect import bisect_left
    sem.sort()
    xs = [a for a, _ in sem]
    for y in range(-120, 121):
        for x in range(-120, 121):
            i0 = bisect_left(xs, x - 2 * passo); i1 = bisect_left(xs, x + 2 * passo)
            ds = sorted((a - x) ** 2 + (b - y) ** 2 for a, b in sem[i0:i1] if abs(b - y) < 2 * passo)
            if len(ds) >= 2 and math.sqrt(ds[1]) - math.sqrt(ds[0]) < 0.75:
                t.add((x, y))
    return t


CHAMAS = [          # línguas de chama de 3 px de largura: ponta fina em cima, base cheia embaixo
    ["..#",
     ".#.",
     ".##",
     "##.",
     "###"],
    ["#..",
     ".#.",
     "##.",
     ".##",
     "###"],
    [".#.",
     "..#",
     ".##",
     "##.",
     ".##"],
]


def tex_chamas(s=7):
    """Línguas de chama pretas e onduladas, apontando para cima, em colunas: o Selo 1 do Sasuke."""
    rnd = random.Random(s); t = set()
    for gx in range(-30, 31):
        ox = gx * 4 + rnd.randint(-1, 0)
        y = -130 + rnd.randint(0, 6) + (gx % 2) * 3
        while y < 130:
            if rnd.random() < 0.9:
                g = rnd.choice(CHAMAS); fx = rnd.random() < 0.5
                for j, lin in enumerate(g):
                    for i, ch in enumerate(lin):
                        if ch == '#':
                            t.add((ox + ((2 - i) if fx else i) - 1, y + j))
            y += 6 + rnd.randint(0, 1)
    return t


GERADORES = {'sasuke': tex_chamas, 'jirobo': tex_triangulos, 'kidomaru': tex_espirais, 'sakon': tex_manchas, 'tayuya': tex_rachaduras}
_tex = {}


def textura(pid):
    if pid not in _tex:
        _tex[pid] = GERADORES[pid]()
    return _tex[pid]


def ancora(pid, im):
    """Âncora da textura: centro da pele da cabeça (faixa de cima da pele). Devolve também o pescoço (de onde a marca nasce)."""
    px = im.load(); W, H = im.size; t0 = teto(pid, im)
    pts = [(x, y) for y in range(t0, H) for x in range(W) if eh_pele(pid, px[x, y])]
    if not pts:
        return None, None
    y0 = min(y for _, y in pts)
    cab = [(x, y) for x, y in pts if y <= y0 + 12]
    ax = round(sum(x for x, _ in cab) / len(cab)); ay = y0
    return (ax, ay), (ax, y0 + 13)


def marcar(pid, im, frac=1.0):
    """frac: 0..1, quanto da marca já se espalhou a partir do pescoço (1 = inteira)."""
    im = im.copy(); px = im.load(); W, H = im.size
    a, pesc = ancora(pid, im)
    if not a:
        return im
    raio = 999 if frac >= 1 else frac * 60
    t0 = teto(pid, im)
    topo = a[1]; base_cab = a[1] + 15   # caixa da cabeça: ali a marca não encosta em olho, boca nem contorno
    def borda(x, y):
        cab = topo <= y <= base_cab
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            q = (x + dx, y + dy)
            if not (0 <= q[0] < W and 0 <= q[1] < H):
                return True
            c = px[q]
            if c[3] == 0:
                return True
            if c != LINHA and not eh_pele(pid, c, cab) and sum(c[:3]) < (110 if cab else 70):
                return True
        return False
    pintar = []
    for (tx, ty) in textura(pid):
        x, y = a[0] + tx, a[1] + ty
        if 0 <= x < W and t0 <= y < H and eh_pele(pid, px[x, y], topo <= y <= base_cab) and math.hypot(x - pesc[0], y - pesc[1]) <= raio and not borda(x, y):
            pintar.append((x, y))
    for p in pintar:
        px[p] = LINHA
    return im


def tira(pid, ent, sai, lq, aq, modo=None):
    im = Image.open(ent).convert('RGBA'); n = im.width // lq
    out = Image.new('RGBA', im.size, (0, 0, 0, 0))
    for i in range(n):
        q = im.crop((i * lq, 0, (i + 1) * lq, aq))
        if modo == 'crescer':
            f = i / max(1, n - 1)
        elif modo == 'recolher':
            f = 1 - i / max(1, n - 1)
        else:
            f = 1.0
        out.paste(marcar(pid, q, f), (i * lq, 0))
    out.save(sai)


if __name__ == '__main__':
    a = sys.argv
    modo = 'crescer' if '--crescer' in a else 'recolher' if '--recolher' in a else None
    tira(a[1], a[2], a[3], int(a[4]) if len(a) > 4 and a[4].isdigit() else 192, int(a[5]) if len(a) > 5 and a[5].isdigit() else 160, modo)
