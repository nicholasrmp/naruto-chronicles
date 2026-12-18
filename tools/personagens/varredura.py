# Frente 1 — varredura objetiva das tiras de um personagem (apoio à régua de docs/rubrica_personagens.md). Só mede; não altera nada.
# Para cada animação: pixels soltos (grupos pequenos colados só pela diagonal ou destacados), linha do pé por quadro, pares de quadros vizinhos
# quase iguais (IoU >= 0.97), quadros com menos de 2 tiques, quadro parado mais de 10 tiques, semitransparência e magenta.
# uso: python tools/personagens/varredura.py <id> [--json saida.json]
import json, os, sys
from PIL import Image
raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
pid = sys.argv[1]
d = json.load(open(os.path.join(raiz, 'data', 'characters', pid + '.json'), encoding='utf-8'))


def grupos4(q):
    """Componentes por vizinhança de 4 (pixels colados só na diagonal contam como soltos)."""
    w, h = q.size; a = q.getchannel('A').load(); visto = set(); out = []
    for y in range(h):
        for x in range(w):
            if a[x, y] == 0 or (x, y) in visto:
                continue
            pilha, g = [(x, y)], []
            visto.add((x, y))
            while pilha:
                cx, cy = pilha.pop(); g.append((cx, cy))
                for nx, ny in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if 0 <= nx < w and 0 <= ny < h and a[nx, ny] and (nx, ny) not in visto:
                        visto.add((nx, ny)); pilha.append((nx, ny))
            out.append(g)
    return out


res = {}
for nome, an in d['animacoes'].items():
    f = d['folhas'][nome]; im = Image.open(os.path.join(raiz, f['imagem'])).convert('RGBA'); w, h = f['larguraQuadro'], f['alturaQuadro']
    n = im.width // w; qs = [im.crop((i * w, 0, i * w + w, h)) for i in range(n)]
    soltos, base, semi, mag = [], [], 0, 0
    masks = []
    for i, q in enumerate(qs):
        bb = q.getbbox(); base.append(bb[3] - 1 if bb else None)
        gs = grupos4(q); maior = max((len(g) for g in gs), default=0)
        peq = [g for g in gs if len(g) < maior and len(g) <= 12]
        if peq:
            soltos.append((i, sum(len(g) for g in peq), len(peq)))
        px = q.load()
        for y in range(h):
            for x in range(w):
                p = px[x, y]
                if 0 < p[3] < 255: semi += 1
                if p[3] and p[0] > 200 and p[1] < 80 and p[2] > 200: mag += 1
        masks.append({(x, y) for g in gs for (x, y) in g})
    iguais = []
    for i in range(n - 1):
        u = len(masks[i] | masks[i + 1]); iou = len(masks[i] & masks[i + 1]) / u if u else 1
        if iou >= 0.97: iguais.append((i, i + 1, round(iou, 2)))
    seg = an.get('segurar') or {}; dur = [round(60 / an['fps'] + seg.get(str(i), 0) * 0.06, 1) for i in range(n)]
    res[nome] = {'quadros': n, 'soltos': soltos, 'base': base, 'iguais': iguais, 'curtos': [i for i, x in enumerate(dur) if x < 2], 'longos': [(i, x) for i, x in enumerate(dur) if x > 10 and i < n - 1],
                 'semi': semi, 'magenta': mag}
if '--json' in sys.argv:
    json.dump(res, open(sys.argv[sys.argv.index('--json') + 1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
tot_soltos = sum(len(r['soltos']) for r in res.values())
print(f"{len(res)} animações; quadros com pixels soltos: {tot_soltos}; pares quase iguais: {sum(len(r['iguais']) for r in res.values())}; semitransparentes: {sum(r['semi'] for r in res.values())}; magenta: {sum(r['magenta'] for r in res.values())}")
for nome, r in res.items():
    probs = []
    if r['soltos']: probs.append('soltos ' + ' '.join(f"q{i}:{px}px/{g}g" for i, px, g in r['soltos']))
    if r['iguais']: probs.append('iguais ' + ' '.join(f"q{a}=q{b}" for a, b, _ in r['iguais']))
    if r['curtos']: probs.append('curtos ' + str(r['curtos']))
    if r['longos']: probs.append('longos ' + str(r['longos']))
    if probs: print(f"  {nome}: " + ' | '.join(probs))
