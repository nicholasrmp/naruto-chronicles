# Frente 1 — liga as tiras do Manto da Raposa ao jogo SEM a cauda e com a cauda desenhada (3ª rodada, 2026-12-03).
#   python tools/personagens/aplicar_cauda_k1.py <anim>=<tira.png>[@<largura>] ...
# Para cada tira: tira a cauda (cauda_k1.analisar), grava assets/characters/naruto/k1_<anim>.png, mede a âncora de cada quadro,
# acerta larguraQuadro da folha em data/characters/naruto.json e grava as âncoras em transformacoes.k1.cauda.
import sys, json, re, os, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cauda_k1
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(RAIZ, 'assets', 'characters', 'naruto'); P = os.path.join(RAIZ, 'data', 'characters', 'naruto.json')
s = open(P, encoding='utf-8').read(); d = json.loads(s)
cauda = (d['transformacoes']['k1'].get('cauda') or {"folha": "k1_cauda", "pivo": [100, 84], "tamanho": 120, "fps": 10, "ancoras": {}})
os.makedirs(os.path.join(D, '_antigo'), exist_ok=True)
for arg in sys.argv[1:]:
    anim, resto = arg.split('=', 1); tira, lq = (resto.split('@') + ['160'])[:2]; lq = int(lq)
    t = Image.open(tira).convert('RGBA'); n = t.width // lq; out = t.copy(); po = out.load(); anc = []
    for k in range(n):
        fr = t.crop((k * lq, 0, k * lq + lq, t.height)); pts, raiz, ang = cauda_k1.analisar(fr)
        for (x, y) in pts: po[k * lq + x, y] = (0, 0, 0, 0)
        anc.append([round(raiz[0]), round(raiz[1])] if raiz else None)
    # quadros sem cauda detectada herdam a âncora do vizinho (a cauda continua aparecendo)
    for k in range(n):
        if anc[k] is None: anc[k] = next((anc[j] for j in list(range(k - 1, -1, -1)) + list(range(k + 1, n)) if anc[j]), None)
    dest = os.path.join(D, f'k1_{anim}.png')
    if os.path.exists(dest): shutil.copy(dest, os.path.join(D, '_antigo', f'k1_{anim}_antes_cauda.png'))
    out.save(dest); cauda['ancoras'][f'k1_{anim}'] = anc
    lin = re.compile(r'^    "k1_' + anim + r'": \{ "imagem": "[^"]+", "larguraQuadro": \d+, "alturaQuadro": 128 \},$', re.M)
    assert len(lin.findall(s)) == 1, anim
    s = lin.sub(f'    "k1_{anim}": {{ "imagem": "assets/characters/naruto/k1_{anim}.png", "larguraQuadro": {lq}, "alturaQuadro": 128 }},', s)
    print(f'{anim}: {n} quadros de {lq}, âncoras {anc}')
# folha da cauda
if '"k1_cauda"' not in s:
    s = s.replace('  "folhas": {\n', '  "folhas": {\n    "k1_cauda": { "imagem": "assets/characters/naruto/k1_cauda.png", "larguraQuadro": 120, "alturaQuadro": 120 },\n', 1)
# bloco "cauda" da forma, numa linha só, logo depois de "prefixo"
linha = '      "cauda": ' + json.dumps(cauda, ensure_ascii=False, separators=(', ', ': ')) + ','
if re.search(r'^      "cauda": .*,$', s, re.M): s = re.sub(r'^      "cauda": .*,$', lambda m: linha, s, count=1, flags=re.M)
else:
    m = re.search(r'^      "prefixo": "k1_",$', s, re.M); assert m
    s = s[:m.end()] + '\n' + linha + s[m.end():]
json.loads(s); open(P, 'w', encoding='utf-8').write(s); print('naruto.json atualizado')
