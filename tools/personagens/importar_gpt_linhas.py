# Frente 1 (2026-12-11) — importa uma folha do ChatGPT com VÁRIAS FILEIRAS (fundo magenta) em quadros brutos soltos
# para assets/characters/<id>/_referencia/quadros/<nome>_<i>.png (i desde 0), no padrão de montar_soltos.py
# (quadro 382x162, pé na linha 150, centro do quadril no mesmo x do parado_1 bruto). Feito para o Zaku e o Dosu.
#
# uso: python -X utf8 tools/personagens/importar_gpt_linhas.py <id> "<folha>" nome1:N1,nome2:N2[,...] [--previa saida.png]
#   - cada fileira da folha vira uma animação, na ordem; Nk = quantidade de quadros da fileira;
#   - ESCALA ÚNICA para a folha toda: o 1º quadro da 1ª fileira é a guarda e fica com a altura da guarda do jogo (parado_1);
#   - paleta travada na do parado do jogo; alfa 0/255; ilhas soltas < 4 px saem;
#   - altura: o chão de cada fileira é a base do 1º quadro dela (a guarda); quadros no ar mantêm a altura relativa.
import os, sys, glob
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importar_folha_personagem as imp

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
W, H, PE = 382, 162, 150   # CX = quadril do parado_1 bruto do personagem (Zaku: 83)


def roxo(p):
    return p[0] > p[1] + 30 and p[2] > p[1] + 30 and p[2] > p[0] - 40


def quadril(r):
    a = r.getchannel('A').load(); w, h = r.size
    xs = [x for y in range(int(h * 0.50), int(h * 0.60) + 1) for x in range(w) if a[x, y]]
    return sum(xs) / len(xs) if xs else w / 2


def so_maior(r, fr=0.03):
    # tira pedaços soltos pequenos (pé do quadro vizinho que entrou no corte): menos de 3% do maior pedaço
    from collections import deque
    px = r.load(); w, h = r.size; vis = set(); comps = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and (x, y) not in vis:
                q = deque([(x, y)]); vis.add((x, y)); c = []
                while q:
                    a, b = q.popleft(); c.append((a, b))
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            u, v = a + dx, b + dy
                            if 0 <= u < w and 0 <= v < h and px[u, v][3] and (u, v) not in vis: vis.add((u, v)); q.append((u, v))
                comps.append(c)
    m = max((len(c) for c in comps), default=0)
    for c in comps:
        if len(c) < m * fr:
            for p in c: px[p] = (0, 0, 0, 0)


def fileiras(img):
    a = img.getchannel('A').load(); w, h = img.size
    occ = [any(a[x, y] for x in range(0, w, 2)) for y in range(h)]
    f = []; y = 0
    while y < h:
        if occ[y]:
            y0 = y
            while y < h and occ[y]: y += 1
            if y - y0 > 20: f.append((y0, y))
        else: y += 1
    return f


def main():
    pid, folha, spec = sys.argv[1], sys.argv[2], sys.argv[3]
    previa = sys.argv[sys.argv.index('--previa') + 1] if '--previa' in sys.argv else None
    linhas = [(s.split(':')[0], int(s.split(':')[1])) for s in spec.split(',')]
    qd = os.path.join(RAIZ, 'assets', 'characters', pid, '_referencia', 'quadros')
    # 2026-12-15 (Quarteto): --quadro L,A,PE (ex.: 192,160,156), --guarda <bruto.png> e --paleta <prefixo1,prefixo2> para as formas
    global W, H, PE
    if '--quadro' in sys.argv: W, H, PE = (int(v) for v in sys.argv[sys.argv.index('--quadro') + 1].split(','))
    gnome = sys.argv[sys.argv.index('--guarda') + 1] if '--guarda' in sys.argv else 'parado_1.png'
    prefs = sys.argv[sys.argv.index('--paleta') + 1].split(',') if '--paleta' in sys.argv else ['parado', 'andar']
    g = Image.open(os.path.join(qd, gnome)).convert('RGBA'); bb = g.getchannel('A').getbbox(); alvo = bb[3] - bb[1]
    global CX; CX = round(bb[0] + quadril(g.crop(bb)))
    pal = set()
    for f in [x for pr in prefs for x in glob.glob(os.path.join(qd, pr + '_*.png'))]:
        pal |= set(p[:3] for p in Image.open(f).convert('RGBA').get_flattened_data() if p[3])
    pal = sorted(c for c in pal if not roxo(c)); contorno = min(pal, key=sum) + (255,)
    img = imp.tirar_magenta(Image.open(folha))
    fs = fileiras(img)
    print('fileiras', fs)
    if len(fs) != len(linhas): sys.exit(f'esperava {len(linhas)} fileiras, achei {len(fs)}')
    esc = None; saidas = []
    for (y0, y1), (nome, n) in zip(fs, linhas):
        row = img.crop((0, y0, img.width, y1))
        faixas = imp.separar(row, n)
        cortes = [row.crop((a, 0, b, row.height)) for a, b in faixas]
        bbs = [c.getchannel('A').getbbox() for c in cortes]
        if esc is None: esc = alvo / (bbs[0][3] - bbs[0][1]); print(f'escala {esc:.4f}')
        chao_fil = bbs[0][3]
        print(nome, len(faixas), 'quadros; larguras', [b - a for a, b in faixas])
        for i, (c, b) in enumerate(zip(cortes, bbs)):
            r = imp.reduzir(c.crop(b), esc, pal); imp.ilhas_pequenas(r); so_maior(r)
            px = r.load(); w, h = r.size
            for y in range(h):
                for x in range(w):
                    p = px[x, y]
                    if p[3] and roxo(p): px[x, y] = contorno
            r = r.crop(r.getchannel('A').getbbox())
            q = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            altura = round((chao_fil - b[3]) * esc)
            q.alpha_composite(r, (round(CX - quadril(r)), PE - altura - r.height))
            q.save(os.path.join(qd, f'{nome}_{i}.png')); saidas.append(q)
    if previa:
        cols = max(n for _, n in linhas); E = 2
        pv = Image.new('RGBA', (cols * 200 * E, len(linhas) * H * E), (40, 40, 48, 255)); k = 0
        for li, (nome, n) in enumerate(linhas):
            for i in range(n):
                q = saidas[k].crop((CX - 100, 0, CX + 100, H)).resize((200 * E, H * E), Image.NEAREST); k += 1
                pv.alpha_composite(q, (i * 200 * E, li * H * E))
        pv.save(previa)


main()
