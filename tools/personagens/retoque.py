# Frente 1 — retoques de pixel nos quadros soltos (assets/characters/<id>/_referencia/quadros/<bruta>_<i>.png), sem gerar nada.
# Guarda o original em assets/characters/<id>/_antigo/antes_retoque/ na primeira vez.
#   furo  <id> <bruta> <i> <x> <y> [--cor x,y] [--borda]   preenche o buraco transparente FECHADO que contém (x,y) com a cor do ponto --cor
#                                                          (padrão: cor mais comum em volta); --borda também pinta o contorno escuro em volta do buraco
#   apagar <id> <bruta> <i> x0,y0,x1,y1 [...]               apaga (transparente) retângulos
#   pintar <id> <bruta> <i> <x0,y0,x1,y1> <x,y da cor> [--so-escuro|--so-claro|--so-opaco]   pinta um retângulo com a cor de um ponto
#   ilhas <id> <bruta> <i> [--min N]                       apaga pedaços opacos soltos menores que N px (padrão 12)
import os, sys, shutil
from collections import deque, Counter
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def caminho(pid, b, i):
    return os.path.join(RAIZ, 'assets', 'characters', pid, '_referencia', 'quadros', f'{b}_{i}.png')


def abrir(pid, b, i):
    c = caminho(pid, b, i); bk = os.path.join(RAIZ, 'assets', 'characters', pid, '_antigo', 'antes_retoque')
    os.makedirs(bk, exist_ok=True)
    if not os.path.exists(os.path.join(bk, os.path.basename(c))): shutil.copy(c, bk)
    return Image.open(c).convert('RGBA')


def escuro(px): return px[3] > 0 and px[0] + px[1] + px[2] <= 150


def main():
    a = sys.argv[1:]; cmd, pid, b, i = a[0], a[1], a[2], a[3]; im = abrir(pid, b, i); p = im.load(); W, H = im.size
    if cmd == 'furo':
        x, y = int(a[4]), int(a[5]); assert p[x, y][3] == 0, 'ponto não é transparente'
        q = deque([(x, y)]); comp = {(x, y)}
        while q:
            u, v = q.popleft()
            for d, e in ((u + 1, v), (u - 1, v), (u, v + 1), (u, v - 1)):
                if 0 <= d < W and 0 <= e < H and (d, e) not in comp and p[d, e][3] == 0:
                    assert d not in (0, W - 1) and e not in (0, H - 1), 'buraco não é fechado'
                    comp.add((d, e)); q.append((d, e))
        borda = set()
        if '--borda' in a:
            for u, v in comp:
                for d in (-1, 0, 1):
                    for e in (-1, 0, 1):
                        k = (u + d, v + e)
                        if k not in comp and escuro(p[k]): borda.add(k)
        if '--cor' in a:
            cx, cy = map(int, a[a.index('--cor') + 1].split(',')); cor = p[cx, cy]
        else:
            viz = Counter()
            for u, v in comp:
                for d in range(-4, 5):
                    for e in range(-4, 5):
                        k = (u + d, v + e)
                        if 0 <= k[0] < W and 0 <= k[1] < H and p[k][3] > 0 and not escuro(p[k]): viz[p[k]] += 1
            cor = viz.most_common(1)[0][0]
        for k in comp | borda: p[k] = cor
        print(f'{b}_{i}: furo {len(comp)} px + borda {len(borda)} -> {cor}')
    elif cmd == 'apagar':
        for r in a[4:]:
            x0, y0, x1, y1 = map(int, r.split(','))
            for u in range(x0, x1 + 1):
                for v in range(y0, y1 + 1): p[u, v] = (0, 0, 0, 0)
        print(f'{b}_{i}: apagado {a[4:]}')
    elif cmd == 'pintar':
        x0, y0, x1, y1 = map(int, a[4].split(',')); cx, cy = map(int, a[5].split(',')); cor = p[cx, cy]; n = 0
        for u in range(x0, x1 + 1):
            for v in range(y0, y1 + 1):
                px = p[u, v]
                if '--so-escuro' in a and not escuro(px): continue
                if '--so-claro' in a and (px[3] == 0 or escuro(px)): continue
                if '--so-opaco' in a and px[3] == 0: continue
                p[u, v] = cor; n += 1
        print(f'{b}_{i}: pintados {n} px -> {cor}')
    elif cmd == 'ilhas':
        mn = int(a[a.index('--min') + 1]) if '--min' in a else 12; vis = set(); comps = []
        for y in range(H):
            for x in range(W):
                if p[x, y][3] == 0 or (x, y) in vis: continue
                q = deque([(x, y)]); vis.add((x, y)); c = []
                while q:
                    u, v = q.popleft(); c.append((u, v))
                    for d in (-1, 0, 1):
                        for e in (-1, 0, 1):
                            k = (u + d, v + e)
                            if 0 <= k[0] < W and 0 <= k[1] < H and k not in vis and p[k][3] > 0: vis.add(k); q.append(k)
                comps.append(c)
        comps.sort(key=len, reverse=True); n = 0
        for c in comps[1:]:
            if len(c) < mn:
                for k in c: p[k] = (0, 0, 0, 0)
                n += 1
        print(f'{b}_{i}: {n} ilhas apagadas (maior pedaço {len(comps[0])} px)')
    im.save(caminho(pid, b, i))


main()
