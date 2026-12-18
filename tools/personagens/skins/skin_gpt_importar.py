# Frente 1 (2026-12-16) — piloto: importa a folha do ChatGPT que vestiu uma tira com a roupa da skin.
# Acha os bonecos no fundo magenta (ordem: fileiras de cima para baixo, esquerda para a direita), reduz todos com a MESMA
# escala (mediana da razão de altura contra os quadros originais), trava as cores na paleta da skin aprovada e encaixa
# cada quadro em cima do quadro original (deslocamento de maior sobreposição). Grava a tira + prévia comparativa.
# uso: python tools/personagens/skins/skin_gpt_importar.py <id> <skin> <folha> <imagem_gpt> <saida.png> [--usar 0,1,2,...]
import sys, os, json
from collections import deque
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
a = sys.argv; pid, skin, folha, gpt, sai = a[1:6]
usar = [int(x) for x in a[a.index('--usar') + 1].split(',')] if '--usar' in a else None
d = json.load(open(os.path.join(RAIZ, 'data', 'characters', pid + '.json'), encoding='utf8'))
F = d['folhas'][folha]; sk = d['skins'][skin]; pasta = os.path.join(RAIZ, 'assets', 'characters', pid, sk['pasta'] if isinstance(sk, dict) else sk)
orig = Image.open(a[a.index('--fonte') + 1] if '--fonte' in a else os.path.join(RAIZ, F['imagem'])).convert('RGBA'); lw, lh = F['larguraQuadro'], F['alturaQuadro']; n = orig.width // lw
oq = [orig.crop((i * lw, 0, (i + 1) * lw, lh)) for i in range(n)]
if '--orig' in a:
    oq = [oq[int(x)] for x in a[a.index('--orig') + 1].split(',')]; n = len(oq)
# paleta da skin: cores das tiras já aprovadas
pal = {}
for nm in ('parado', 'andar', 'ataque1', 'ataque2', 'ataque3', 'jutsu'):
    p = os.path.join(pasta, nm + '.png')
    if os.path.exists(p):
        for c, (r, g, b, al) in Image.open(p).convert('RGBA').getcolors(1 << 20) or []:
            if al > 200: pal[(r, g, b)] = pal.get((r, g, b), 0) + c
for c, (r, g, b, al) in orig.getcolors(1 << 20) or []:
    if al > 200 and c >= 6: pal[(r, g, b)] = pal.get((r, g, b), 0) + c
pal = [k for k, v in sorted(pal.items(), key=lambda kv: -kv[1]) if v >= 6]
cache = {}
def perto(c):
    if c not in cache:
        cache[c] = min(pal, key=lambda p: (p[0] - c[0]) ** 2 * 2 + (p[1] - c[1]) ** 2 * 4 + (p[2] - c[2]) ** 2 * 3)
    return cache[c]
# 1) fundo magenta fora
g = Image.open(gpt).convert('RGB'); W, H = g.size; gp = g.load()
m = Image.new('L', (W, H)); mp = m.load()
for y in range(H):
    for x in range(W):
        r, gg, b = gp[x, y]
        if not (r - gg > 90 and b - gg > 90): mp[x, y] = 255
# 2) componentes (bonecos)
vis = bytearray(W * H); comps = []
for y in range(0, H, 2):
    for x in range(0, W, 2):
        if mp[x, y] and not vis[y * W + x]:
            q = deque([(x, y)]); vis[y * W + x] = 1; x0 = x1 = x; y0 = y1 = y; k = 0
            while q:
                u, v = q.popleft(); k += 1
                x0 = min(x0, u); x1 = max(x1, u); y0 = min(y0, v); y1 = max(y1, v)
                for du, dv in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    uu, vv = u + du, v + dv
                    if 0 <= uu < W and 0 <= vv < H and mp[uu, vv] and not vis[vv * W + uu]:
                        vis[vv * W + uu] = 1; q.append((uu, vv))
            if k > 400: comps.append([x0, y0, x1 + 1, y1 + 1, k])
# junta pedaços do mesmo boneco (caixas que se tocam na horizontal e se sobrepõem na vertical)
comps.sort(key=lambda c: -c[4]); bon = []
for c in comps:
    for b in bon:
        if c[0] < b[2] + 6 and c[2] > b[0] - 6 and c[1] < b[3] + 6 and c[3] > b[1] - 6:
            b[0] = min(b[0], c[0]); b[1] = min(b[1], c[1]); b[2] = max(b[2], c[2]); b[3] = max(b[3], c[3]); break
    else: bon.append(c[:4])
# fileiras
bon.sort(key=lambda b: (b[1] + b[3]) / 2); fil = []
for b in bon:
    cy = (b[1] + b[3]) / 2
    if fil and abs(cy - fil[-1][0]) < (b[3] - b[1]) * 0.5: fil[-1][1].append(b)
    else: fil.append([cy, [b]])
bon = [b for _, f in fil for b in sorted(f, key=lambda b: b[0])]
print('bonecos achados', len(bon), [(b[2] - b[0], b[3] - b[1]) for b in bon])
if usar: bon = [bon[i] for i in usar]
elif len(bon) == n + 1: bon = bon[1:]; print('pulei a referência repetida')
assert len(bon) == n, f'esperava {n} quadros, achei {len(bon)} (use --usar)'
# 3) escala única
alt = lambda im: (lambda bb: bb[3] - bb[1])(im.getbbox())
s = sorted(alt(oq[i]) / (bon[i][3] - bon[i][1]) for i in range(n))[n // 2]
s = float(a[a.index('--escala') + 1]) if '--escala' in a else s
print('escala', round(s, 4), 'razões', [round(alt(oq[i]) / (bon[i][3] - bon[i][1]), 3) for i in range(n)])
out = Image.new('RGBA', (lw * n, lh)); prev = Image.new('RGBA', (lw * n, lh * 2), (60, 60, 70, 255))
for i, b in enumerate(bon):
    cr = g.crop(b); cm = m.crop(b)
    w2, h2 = max(1, round(cr.width * s)), max(1, round(cr.height * s))
    ra = cr.convert('RGBA'); ra.putalpha(cm)
    rc = ra.convert('RGBa').resize((w2, h2), Image.BOX).convert('RGBA').convert('RGB'); am = cm.resize((w2, h2), Image.BOX)
    q = Image.new('RGBA', (w2, h2)); qp = q.load(); rp = rc.load(); ap = am.load()
    for y in range(h2):
        for x in range(w2):
            if ap[x, y] >= 140: qp[x, y] = perto(rp[x, y]) + (255,)
    # ilhas < 4 px fora
    vv = set(); qa = q.load()
    for y in range(h2):
        for x in range(w2):
            if qa[x, y][3] and (x, y) not in vv:
                fila = deque([(x, y)]); vv.add((x, y)); c = []
                while fila:
                    u, v = fila.popleft(); c.append((u, v))
                    for du in (-1, 0, 1):
                        for dv in (-1, 0, 1):
                            uu, v2 = u + du, v + dv
                            if 0 <= uu < w2 and 0 <= v2 < h2 and qa[uu, v2][3] and (uu, v2) not in vv:
                                vv.add((uu, v2)); fila.append((uu, v2))
                if len(c) < 4:
                    for u, v in c: qa[u, v] = (0, 0, 0, 0)
    # 4) encaixe sobre o original: pés na mesma linha, x pela maior sobreposição
    ob = oq[i].getbbox(); oa = oq[i].getchannel('A').load()
    qb = q.getbbox(); qal = q.getchannel('A').load()
    y0 = ob[3] - qb[3]; melhor = None
    for dy in range(y0 - 3, y0 + 4):
        for dx in range(ob[0] - qb[0] - 14, ob[0] - qb[0] + 15):
            sc = 0
            for y in range(qb[1], qb[3], 2):
                for x in range(qb[0], qb[2], 2):
                    if qal[x, y]:
                        X, Y = x + dx, y + dy
                        sc += 1 if (0 <= X < lw and 0 <= Y < lh and oa[X, Y]) else -1
            if melhor is None or sc > melhor[0]: melhor = (sc, dx, dy)
    fr = Image.new('RGBA', (lw, lh)); fr.alpha_composite(q, (max(0, melhor[1]), max(0, melhor[2])) if melhor[1] >= 0 and melhor[2] >= 0 else (0, 0))
    if melhor[1] < 0 or melhor[2] < 0:
        fr = Image.new('RGBA', (lw, lh)); fr.paste(q, (melhor[1], melhor[2]), q)
    out.alpha_composite(fr, (i * lw, 0)); prev.alpha_composite(oq[i], (i * lw, 0)); prev.alpha_composite(fr, (i * lw, lh))
out.save(sai)
prev.resize((prev.width * 2, prev.height * 2), Image.NEAREST).save(os.path.splitext(sai)[0] + '_previa.png')
print('ok', sai, out.size, 'paleta', len(pal))
