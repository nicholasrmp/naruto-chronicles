"""Frente 1 (2026-12-15) — limpa um quadro bruto do pixminimax (risco/efeito que veio pintado no corpo).

  python tools/personagens/limpar_quadro.py <id> <bruta> <i> [opções]
grava assets/characters/<id>/_referencia/quadros/<bruta>L_<i>.png (o original fica).

Opções (podem juntar):
  --maior                 guarda só a maior mancha ligada (+ manchas >= 40 px que tocam a caixa dela)
  --semCor azul|teal|branco|cinza   apaga pixels dessa família de cor
  --so x0,y0,x1,y1        o --semCor só vale dentro deste retângulo
  --apagar x0,y0,x1,y1    apaga o retângulo inteiro (pode repetir)
"""
import os, sys
from collections import deque
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def cor_ok(fam, r, g, b):
    if fam == 'azul':
        return b > 140 and b > r + 50 and b > g + 20
    if fam == 'teal':
        return g > 130 and b > 130 and r < 150 and (g + b) / 2 > r + 45
    if fam == 'branco':
        return r > 215 and g > 215 and b > 215
    if fam == 'cinza':
        return abs(r - g) < 18 and abs(g - b) < 22 and r > 150
    raise SystemExit('cor desconhecida ' + fam)


def manchas(im):
    w, h = im.size; px = im.load(); vis = [[False] * w for _ in range(h)]; out = []
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and not vis[y][x]:
                q = deque([(x, y)]); vis[y][x] = True; pts = []
                while q:
                    cx, cy = q.popleft(); pts.append((cx, cy))
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            nx, ny = cx + dx, cy + dy
                            if 0 <= nx < w and 0 <= ny < h and not vis[ny][nx] and px[nx, ny][3]:
                                vis[ny][nx] = True; q.append((nx, ny))
                out.append(pts)
    return out


def main(a):
    pid, bruta, i = a[0], a[1], a[2]
    pasta = os.path.join(RAIZ, 'assets', 'characters', pid, '_referencia', 'quadros')
    im = Image.open(os.path.join(pasta, f'{bruta}_{i}.png')).convert('RGBA'); px = im.load(); w, h = im.size
    so = None
    if '--so' in a:
        so = [int(v) for v in a[a.index('--so') + 1].split(',')]
    k = 0
    while k < len(a):
        if a[k] == '--apagar':
            x0, y0, x1, y1 = [int(v) for v in a[k + 1].split(',')]
            for y in range(max(0, y0), min(h, y1)):
                for x in range(max(0, x0), min(w, x1)):
                    px[x, y] = (0, 0, 0, 0)
        if a[k] == '--semCor':
            fam = a[k + 1]
            for y in range(h):
                for x in range(w):
                    if so and not (so[0] <= x < so[2] and so[1] <= y < so[3]):
                        continue
                    r, g, b, al = px[x, y]
                    if al and cor_ok(fam, r, g, b):
                        px[x, y] = (0, 0, 0, 0)
        k += 1
    if '--maior' in a:
        ms = sorted(manchas(im), key=len, reverse=True)
        if ms:
            big = ms[0]; bx0 = min(p[0] for p in big); bx1 = max(p[0] for p in big); by0 = min(p[1] for p in big); by1 = max(p[1] for p in big)
            for m in ms[1:]:
                toca = len(m) >= 40 and any(bx0 <= x <= bx1 and by0 <= y <= by1 for x, y in m)
                if not toca:
                    for x, y in m:
                        px[x, y] = (0, 0, 0, 0)
    dst = os.path.join(pasta, f'{bruta}L_{i}.png'); im.save(dst); print(dst, im.getbbox())


if __name__ == '__main__':
    main(sys.argv[1:])
