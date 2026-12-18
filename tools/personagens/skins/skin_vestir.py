# Skins por "IA re-veste + volta ao contorno" (Frente 1, 2026-12-14).
# A IA (ChatGPT) recebe folhas com a referência da skin + N quadros do clássico e devolve a mesma folha com a roupa nova.
# Este script prepara as folhas e depois traz cada célula de volta para o quadro 1x ORIGINAL:
#   - a silhueta (alfa) é sempre a do clássico; só cores mudam;
#   - pixel cuja cor da IA ficou perto da original continua igual (rosto, cabelo, calça que não mudou);
#   - pixel que mudou vira a cor mais próxima da paleta da skin (paleta = cores da referência 1x + do clássico).
# Uso:
#   python skin_vestir.py ref     <id> <skin> <ref_ia.png> <escala> <pad>     -> trabalho/<id>_<skin>/ref1x.png e paleta.json
#   python skin_vestir.py folhas  <id> <skin> [--s2] [--n 11]                 -> trabalho/<id>_<skin>/folha_XX.png + manifesto.json
#   python skin_vestir.py voltar  <id> <skin> <XX> <saida_ia.png>             -> trabalho/<id>_<skin>/quadros/<anim>_<i>.png
#   python skin_vestir.py montar  <id> <skin>                                 -> assets/characters/<id>/skins/<skin>/<anim>.png
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from skin_materiais import vestir2
import numpy as np
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
TRAB = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'trabalho')
MAG = np.array([255, 0, 255])
T_IGUAL = float(os.environ.get('T_IGUAL', 48))     # distância RGB abaixo da qual a cor da IA conta como "não mudou"


def ficha(pid):
    return json.load(open(os.path.join(RAIZ, 'data', 'characters', f'{pid}.json'), encoding='utf-8'))


def quadros(pid, s2=False):
    d = ficha(pid); out = []
    for nome, f in d['folhas'].items():
        if nome.startswith('s2_') != s2 and not (s2 == 'todos'): continue
        im = Image.open(os.path.join(RAIZ, f['imagem'])).convert('RGBA'); w, h = f['larguraQuadro'], f['alturaQuadro']
        for i in range(im.width // w):
            q = im.crop((i * w, 0, i * w + w, h))
            if q.getbbox(): out.append((nome, i, q))
    return out


def eh_mag(v):
    return (v[..., 0] > 170) & (v[..., 2] > 170) & (v[..., 1] < 120)


def eh_franja(v):
    """cor misturada com o magenta do fundo (roxo/vinho na borda do desenho da IA)."""
    v = v.astype(float); return ((v[..., 0] - v[..., 1]) > 45) & ((v[..., 2] - v[..., 1]) > 45)


def amostrar(ia, X0, Y0, s, H, W):
    """cor da IA para cada pixel 1x: mediana do bloco s×s (sem magenta); devolve (cores HxWx3, valido HxW)."""
    cores = np.zeros((H, W, 3)); ok = np.zeros((H, W), bool)
    r = max(1, int(s * 0.3))
    for y in range(H):
        for x in range(W):
            cx = int(X0 + (x + 0.5) * s); cy = int(Y0 + (y + 0.5) * s)
            b = ia[max(0, cy - r):cy + r + 1, max(0, cx - r):cx + r + 1].reshape(-1, 3)
            b = b[~eh_mag(b) & ~eh_franja(b)]
            if len(b): cores[y, x] = np.median(b, 0); ok[y, x] = True
    return cores, ok


def alinhar(ia, q, X0, Y0, s, busca, escalas=(1.0,)):
    """melhor (iou, dx, dy, s2): a célula pode ter andado e mudado de escala em torno do pé/centro do boneco."""
    H, W = q.shape[:2]; alfa = q[..., 3] > 0
    ys, xs = np.mgrid[0:H, 0:W]
    yy, xx = np.nonzero(alfa); cx, cy = xx.mean(), yy.max()          # âncora: centro na horizontal, pé embaixo
    best = None
    for e in escalas:
        s2 = s * e
        bx = X0 + (cx + 0.5) * s - (cx + 0.5) * s2; by = Y0 + (cy + 0.5) * s - (cy + 0.5) * s2
        for passo in (2, 1):
            rng_ = range(-busca, busca + 1, 2) if passo == 2 else range(-2, 3)
            for dy in rng_:
                for dx in rng_:
                    ddx = dx + (best[1] if passo == 1 and best and best[3] == s2 else 0)
                    ddy = dy + (best[2] if passo == 1 and best and best[3] == s2 else 0)
                    X = np.clip((bx + ddx + (xs + 0.5) * s2).astype(int), 0, ia.shape[1] - 1)
                    Y = np.clip((by + ddy + (ys + 0.5) * s2).astype(int), 0, ia.shape[0] - 1)
                    corpo = ~eh_mag(ia[Y, X])
                    iou = (corpo & alfa).sum() / max(1, (corpo | alfa).sum())
                    if best is None or iou > best[0]: best = (iou, ddx, ddy, s2, bx, by)
    if len(best) == 4: return best
    iou, dx, dy, s2, bx, by = best
    return iou, bx + dx - X0, by + dy - Y0, s2


def classe_roupa(q, roupa):
    """máscara dos pixels cuja cor (ou a cor mais próxima do parado) é de roupa que muda."""
    if roupa is None or not len(roupa['todas']): return np.zeros(q.shape[:2], bool)
    todas = np.array(roupa['todas'], float); muda = np.array(roupa['muda'], bool)
    o = q[..., :3].reshape(-1, 3).astype(float)
    idx = np.array([((todas - c) ** 2).sum(1).argmin() for c in o])
    return muda[idx].reshape(q.shape[:2]) & (q[..., 3] > 0)


def vestir(q, cores, ok, pal, manter=None, roupa=None):
    q = q.copy(); alfa = q[..., 3] > 0
    o = q[..., :3].astype(float)
    dif = np.sqrt(((cores - o) ** 2).sum(2))
    forc = classe_roupa(q, roupa)
    mudar = alfa & ok & ((dif > T_IGUAL) | forc)
    if manter is not None: mudar &= ~manter
    # amostra que caiu no contorno escuro da IA, dentro do corpo: usa a cor clara mais comum dos vizinhos 5x5
    H, W = q.shape[:2]; lumc = cores.mean(2)
    for y, x in zip(*np.nonzero(mudar & forc & (lumc < 45))):
        viz = cores[max(0, y - 2):y + 3, max(0, x - 2):x + 3].reshape(-1, 3); okv = ok[max(0, y - 2):y + 3, max(0, x - 2):x + 3].reshape(-1)
        viz = viz[okv & (viz.mean(1) >= 45)]
        if len(viz) >= 6: cores[y, x] = np.median(viz, 0)
    lum = o.mean(2)
    borda = alfa & ~(np.roll(alfa, 1, 0) & np.roll(alfa, -1, 0) & np.roll(alfa, 1, 1) & np.roll(alfa, -1, 1))
    mudar &= ~(borda & (lum < 45))                          # contorno externo escuro do clássico continua contorno
    ys, xs = np.nonzero(mudar)
    for y, x in zip(ys, xs):
        i = ((pal - cores[y, x]) ** 2).sum(1).argmin(); q[y, x, :3] = pal[i]
    return q, int(mudar.sum())


def limpar_salpicos(q, orig, passes=1):
    """pixel trocado isolado (nenhum vizinho com a mesma cor nova) volta a seguir a maioria dos vizinhos."""
    q = q.copy(); H, W = q.shape[:2]
    for _ in range(passes):
        mud = (q[..., :3] != orig[..., :3]).any(2) & (q[..., 3] > 0)
        for y, x in zip(*np.nonzero(mud)):
            viz = [tuple(q[yy, xx, :3]) for yy in range(y - 1, y + 2) for xx in range(x - 1, x + 2)
                   if (yy, xx) != (y, x) and 0 <= yy < H and 0 <= xx < W and q[yy, xx, 3] > 0]
            c = tuple(q[y, x, :3])
            if viz and viz.count(c) == 0:
                from collections import Counter
                q[y, x, :3] = Counter(viz).most_common(1)[0][0]
    return q


def cmd_ref(pid, skin, ref_ia, escala, pad):
    """referência da IA (o `parado` q0 recortado na bbox, ampliado `escala`x, com `pad` px de margem) -> quadro 1x."""
    escala, pad = float(escala), int(pad)
    d = ficha(pid); f = d['folhas']['parado']
    q = np.asarray(Image.open(os.path.join(RAIZ, f['imagem'])).convert('RGBA').crop((0, 0, f['larguraQuadro'], f['alturaQuadro']))).copy()
    bb = Image.fromarray(q).getbbox()
    ia = np.asarray(Image.open(ref_ia).convert('RGB')).astype(float)
    # a IA devolve outro tamanho: escala real = largura da saída / largura enviada
    env_w = (bb[2] - bb[0]) * escala + 2 * pad
    k = ia.shape[1] / env_w; s = escala * k
    X0 = pad * k - bb[0] * s; Y0 = pad * k - bb[1] * s
    iou, dx, dy, s = alinhar(ia, q, X0, Y0, s, int(3 * s))
    cores, ok = amostrar(ia, X0 + dx, Y0 + dy, s, *q.shape[:2])
    # paleta da roupa nova: k-means simples nas cores que mudaram
    o = q[..., :3].astype(float); alfa = q[..., 3] > 0
    mud = alfa & ok & (np.sqrt(((cores - o) ** 2).sum(2)) > T_IGUAL)
    amostras = cores[mud]
    nk = min(14, max(4, len(amostras) // 40))
    rng = np.random.default_rng(1); cen = amostras[rng.choice(len(amostras), nk, replace=False)]
    for _ in range(25):
        lab = ((amostras[:, None] - cen[None]) ** 2).sum(2).argmin(1)
        cen = np.array([amostras[lab == j].mean(0) if (lab == j).any() else cen[j] for j in range(nk)])
    classico = set()
    for _, _, qq in quadros(pid)[:40]:
        a = np.asarray(qq); classico |= {tuple(c[:3]) for c in a[a[..., 3] > 0]}
    pal = np.array(sorted({tuple(int(v) for v in c) for c in cen} | classico), float)
    cs = [tuple(int(v) for v in c) for c in o[alfa]]
    from collections import Counter
    tot = Counter(cs); mc = Counter(tuple(int(v) for v in c) for c in o[mud])
    todas = sorted(tot); muda = [mc[c] / tot[c] > 0.5 and tot[c] >= 3 for c in todas]
    roupa = {'todas': [list(c) for c in todas], 'muda': muda}
    out, n = vestir(q, cores, ok, pal, roupa=roupa)
    out = limpar_salpicos(out, q)
    dst = os.path.join(TRAB, f'{pid}_{skin}'); os.makedirs(dst, exist_ok=True)
    json.dump(roupa, open(os.path.join(dst, 'roupa.json'), 'w'))
    Image.fromarray(out).save(os.path.join(dst, 'ref1x.png'))
    json.dump({'novas': [[int(v) for v in c] for c in cen], 'iou_ref': round(float(iou), 3)}, open(os.path.join(dst, 'paleta.json'), 'w'))
    big = Image.fromarray(out).resize((out.shape[1] * 4, out.shape[0] * 4), Image.NEAREST); big.save(os.path.join(dst, 'ref1x_4x.png'))
    print(pid, skin, 'iou %.2f' % iou, 'trocados', n, 'cores novas', nk)


def paleta(pid, skin):
    dst = os.path.join(TRAB, f'{pid}_{skin}')
    r = np.asarray(Image.open(os.path.join(dst, 'ref1x.png')).convert('RGBA'))
    cs = {tuple(int(v) for v in c[:3]) for c in r[r[..., 3] > 0]}
    cs |= {tuple(c) for c in json.load(open(os.path.join(dst, 'paleta.json')))['novas']}
    return np.array(sorted(cs), float)


def cmd_folhas(pid, skin, s2=False, n=17, cols=6, rows=3):
    dst = os.path.join(TRAB, f'{pid}_{skin}'); os.makedirs(dst, exist_ok=True)
    qs = quadros(pid, s2)
    # recorte comum: união das bboxes (mesma escala para todos)
    bbs = [q.getbbox() for _, _, q in qs]
    W = max(b[2] - b[0] for b in bbs) + 4; H = max(b[3] - b[1] for b in bbs) + 4
    ref = Image.open(os.path.join(dst, 'ref1x.png')); rb = ref.getbbox()
    W = max(W, rb[2] - rb[0] + 4); H = max(H, rb[3] - rb[1] + 4)
    gx, gy = 6, 6                                   # vão entre células (1x)
    larg1 = cols * W + (cols + 1) * gx; alt1 = rows * H + (rows + 1) * gy
    esc = max(1, min(1536 // larg1, 1024 // alt1))
    # tela 3:2 (1536x1024) para o gerador não esticar
    CW, CH = 1536, 1024
    ox = (CW - larg1 * esc) // 2; oy = (CH - alt1 * esc) // 2
    manif = {'pid': pid, 'skin': skin, 'esc': esc, 'W': W, 'H': H, 'tela': [CW, CH], 'folhas': []}
    pos = lambda k: (ox + (gx + (k % cols) * (W + gx)) * esc, oy + (gy + (k // cols) * (H + gy)) * esc)
    lote = n
    for fi in range(0, len(qs), lote):
        parte = qs[fi:fi + lote]
        tela = Image.new('RGBA', (CW, CH), (255, 0, 255, 255)); cel = []
        itens = [('__ref__', 0, ref)] + parte
        for k, (nome, i, q) in enumerate(itens):
            b = q.getbbox(); x, y = pos(k)
            # encosta os pés embaixo da célula e centra na horizontal
            ax = x + ((W - (b[2] - b[0])) // 2) * esc; ay = y + (H - 2 - (b[3] - b[1])) * esc
            cr = q.crop(b); cr = cr.resize((cr.width * esc, cr.height * esc), Image.NEAREST)
            tela.alpha_composite(cr, (ax, ay))
            # origem do quadro inteiro (0,0) na tela: ax - b[0]*esc
            cel.append({'anim': nome, 'i': i, 'x0': ax - b[0] * esc, 'y0': ay - b[1] * esc})
        nomef = f'folha_{fi // lote:02d}.png'
        tela.convert('RGB').save(os.path.join(dst, nomef))
        manif['folhas'].append({'arq': nomef, 'cel': cel})
    json.dump(manif, open(os.path.join(dst, 'manifesto.json'), 'w'), indent=1)
    print(pid, skin, len(qs), 'quadros em', len(manif['folhas']), 'folhas, escala', esc, 'célula', W, H)


def cmd_voltar(pid, skin, xx, saida):
    dst = os.path.join(TRAB, f'{pid}_{skin}'); m = json.load(open(os.path.join(dst, 'manifesto.json')))
    fo = m['folhas'][int(xx)]; pal = paleta(pid, skin); roupa = json.load(open(os.path.join(dst, 'roupa.json')))
    mapa = None
    if os.path.exists(os.path.join(dst, 'materiais.json')):
        from skin_materiais import Mapa
        classica = set()
        for _, _, qq in quadros(pid):
            a_ = np.asarray(qq); classica |= {tuple(int(v) for v in c[:3]) for c in a_[a_[..., 3] > 0]}
        mapa = Mapa(json.load(open(os.path.join(dst, 'materiais.json'))), classica)
    ia = np.asarray(Image.open(saida).convert('RGB')).astype(float)
    k = ia.shape[1] / m['tela'][0]; ky = ia.shape[0] / m['tela'][1]; s = m['esc'] * k
    d = ficha(pid); os.makedirs(os.path.join(dst, 'quadros'), exist_ok=True)
    rel = []
    for c in fo['cel'][1:]:
        f = d['folhas'][c['anim']]; w, h = f['larguraQuadro'], f['alturaQuadro']
        q = np.asarray(Image.open(os.path.join(RAIZ, f['imagem'])).convert('RGBA').crop((c['i'] * w, 0, c['i'] * w + w, h))).copy()
        X0, Y0 = c['x0'] * k, c['y0'] * ky
        iou, dx, dy, s2 = alinhar(ia, q, X0, Y0, s, int(4 * s), escalas=(0.94, 0.97, 1.0, 1.03, 1.06))
        cores, ok = amostrar(ia, X0 + dx, Y0 + dy, s2, h, w)
        if mapa: out, n, _ = vestir2(q, cores, ok, mapa)
        else:
            out, n = vestir(q, cores, ok, pal, roupa=roupa)
            out = limpar_salpicos(out, q)
        Image.fromarray(out).save(os.path.join(dst, 'quadros', f"{c['anim']}_{c['i']}.png"))
        rel.append((c['anim'], c['i'], round(float(iou), 2), n))
    for r in rel: print(*r)
    ruins = [r for r in rel if r[2] < 0.80]
    print('folha', xx, 'células', len(rel), 'iou<0.80:', ruins)


def cmd_montar(pid, skin, s2=False):
    dst = os.path.join(TRAB, f'{pid}_{skin}'); d = ficha(pid)
    out = os.path.join(RAIZ, 'assets', 'characters', pid, 'skins', skin); os.makedirs(out, exist_ok=True)
    feitas, faltam = [], []
    for nome, f in d['folhas'].items():
        if nome.startswith('s2_') and not s2: continue
        im = Image.open(os.path.join(RAIZ, f['imagem'])).convert('RGBA'); w, h = f['larguraQuadro'], f['alturaQuadro']
        n = im.width // w; nova = im.copy(); ok = True
        for i in range(n):
            if not im.crop((i * w, 0, i * w + w, h)).getbbox(): continue
            p = os.path.join(dst, 'quadros', f'{nome}_{i}.png')
            if not os.path.exists(p): ok = False; break
            nova.paste(Image.open(p).convert('RGBA'), (i * w, 0))
        if ok:
            alvo = os.path.join(out, os.path.basename(f['imagem']))
            if os.path.exists(alvo):
                ant = os.path.join(out, '_antigo'); os.makedirs(ant, exist_ok=True)
                os.replace(alvo, os.path.join(ant, os.path.basename(f['imagem'])))
            nova.save(alvo); feitas.append(nome)
        else: faltam.append(nome)
    print('montadas', len(feitas), 'faltam', faltam)


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'ref': cmd_ref(*a[1:6])
    elif a[0] == 'folhas': cmd_folhas(a[1], a[2], s2='--s2' in a, n=int(a[a.index('--n') + 1]) if '--n' in a else 17)
    elif a[0] == 'voltar': cmd_voltar(*a[1:5])
    elif a[0] == 'montar': cmd_montar(a[1], a[2], s2='--s2' in a)
