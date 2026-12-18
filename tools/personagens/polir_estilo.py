# Frente 1 — acabamento "estilo Naruto" nos quadros redesenhados por esqueleto (2026-12-04):
#   1) paleta fechada: as cores do quadro-base (<id>_base.png) reduzidas a N tons e um pouco mais saturadas; cada pixel dos quadros vira
#      o tom mais próximo dessa paleta (some o ruído/dither e os "fantasmas" translúcidos que o gerador deixa entre os tons);
#   2) contorno externo: todo pixel opaco que encosta no transparente vira a cor do contorno do Naruto (11,10,28) — silhueta preta e contínua;
#   3) contorno interno: tons muito escuros (luminância < 34) também viram a cor do contorno.
# Os originais ficam em quadros/_sem_polir/.  uso: python tools/personagens/polir_estilo.py <id> <base.png> [--cores 22] [--sat 1.18] [--prefixo n]
import argparse, colorsys, os, shutil
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CONTORNO = (11, 10, 28)


def paleta(base, n, sat):
    im = base.convert('RGBA'); px = [p[:3] for p in im.getdata() if p[3] >= 128]
    tira = Image.new('RGB', (len(px), 1)); tira.putdata(px)
    q = tira.quantize(colors=n, method=Image.Quantize.MEDIANCUT); pal = q.getpalette()[:n * 3]
    cores = []
    for i in range(n):
        r, g, b = pal[3 * i:3 * i + 3]
        h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
        if s > .12: s = min(1, s * sat)
        r, g, b = colorsys.hls_to_rgb(h, l, s); cores.append((round(r * 255), round(g * 255), round(b * 255)))
    if CONTORNO not in cores: cores.append(CONTORNO)
    return cores


def perto(c, cores, cache):
    if c in cache: return cache[c]
    r, g, b = c
    m = min(cores, key=lambda k: 2 * (k[0] - r) ** 2 + 4 * (k[1] - g) ** 2 + 3 * (k[2] - b) ** 2); cache[c] = m; return m


def polir(f, cores):
    f = f.convert('RGBA'); W, H = f.size; px = f.load(); cache = {}
    A = [[px[x, y][3] >= 128 for x in range(W)] for y in range(H)]
    out = Image.new('RGBA', (W, H), (0, 0, 0, 0)); po = out.load()
    for y in range(H):
        for x in range(W):
            if not A[y][x]: continue
            r, g, b, _ = px[x, y]
            borda = any(not (0 <= x + dx < W and 0 <= y + dy < H) or not A[y + dy][x + dx] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)))
            lum = .3 * r + .59 * g + .11 * b
            po[x, y] = (CONTORNO if borda or lum < 34 else perto((r, g, b), cores, cache)) + (255,)
    return out


if __name__ == '__main__':
    ap = argparse.ArgumentParser(); ap.add_argument('id'); ap.add_argument('base')
    ap.add_argument('--cores', type=int, default=22); ap.add_argument('--sat', type=float, default=1.18); ap.add_argument('--prefixo', default='n')
    a = ap.parse_args()
    q = os.path.join(RAIZ, 'assets', 'characters', a.id, '_referencia', 'quadros'); bk = os.path.join(q, '_sem_polir'); os.makedirs(bk, exist_ok=True)
    cores = paleta(Image.open(a.base), a.cores, a.sat); n = 0
    for nome in sorted(os.listdir(q)):
        if not (nome.startswith(a.prefixo) and nome.endswith('.png')): continue
        orig = os.path.join(bk, nome)
        if not os.path.exists(orig): shutil.copy(os.path.join(q, nome), orig)
        polir(Image.open(orig), cores).save(os.path.join(q, nome)); n += 1
    print(f'polidos {n} quadros com {len(cores)} cores')
