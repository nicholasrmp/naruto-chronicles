# Frente 1 — mede, para TODAS as animações de um personagem: a entrada (guarda -> 1º quadro), a saída (último quadro -> guarda
# normal e -> guarda de pouca vida) e os saltos internos (quadro i -> i+1). IoU da silhueta e deslocamento do centro (px).
# uso: python tools/personagens/medir_transicoes.py <id> [--csv]
import json, os, sys
from PIL import Image
pid = sys.argv[1]
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
d = json.load(open(os.path.join(RAIZ, 'data', 'characters', f'{pid}.json'), encoding='utf-8'))

def quadros(nome):
    f = d['folhas'][d['animacoes'][nome]['folha']]
    im = Image.open(os.path.join(RAIZ, f['imagem'])).convert('RGBA')
    w, h = f['larguraQuadro'], f['alturaQuadro']
    out = []
    for i in d['animacoes'][nome]['quadros']:
        q = im.crop((i * w, 0, i * w + w, h))
        tela = Image.new('L', (224, 192), 0)                       # mesma tela para todos: centro em x, pés na mesma linha
        tela.paste(q.getchannel('A').point(lambda v: 255 if v > 40 else 0), ((224 - w) // 2, 192 - h))
        out.append(tela)
    return out

def cmp(a, b):
    pa, pb = a.load(), b.load()
    inter = uni = 0
    for y in range(0, 192):
        for x in range(0, 224):
            A, B = pa[x, y] > 0, pb[x, y] > 0
            inter += A and B; uni += A or B
    ba, bb = a.getbbox(), b.getbbox()
    cx = lambda q: (q[0] + q[2]) / 2
    return (inter / uni if uni else 1), (cx(bb) - cx(ba) if ba and bb else 0), ((bb[3] - bb[1]) - (ba[3] - ba[1]) if ba and bb else 0)

Q = {n: quadros(n) for n in d['animacoes']}
G, F = Q['parado'][0], Q.get('parado_ferido', Q['parado'])[0]
print(f'{"animacao":22} {"n":>2} {"entra":>6} {"sai>guarda":>10} {"dx":>4} {"sai>ferido":>10} {"dx":>4}  pior salto interno')
for n, qs in Q.items():
    e = cmp(G, qs[0]); s = cmp(qs[-1], G); sf = cmp(qs[-1], F)
    internos = [(cmp(qs[i], qs[i + 1])[0], i) for i in range(len(qs) - 1)]
    pior = min(internos) if internos else (1, -1)
    rep = d['animacoes'][n].get('repetir')
    print(f'{n:22} {len(qs):>2} {e[0]:6.2f} {s[0]:10.2f} {s[1]:+4.0f} {sf[0]:10.2f} {sf[1]:+4.0f}  {pior[0]:.2f} (q{pior[1]}->q{pior[1]+1}){" laco" if rep else ""}')
