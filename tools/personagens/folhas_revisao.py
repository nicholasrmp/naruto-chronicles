# Frente 1 — gera o material dos juízes (docs/rubrica_personagens.md) para um pacote de animações de um personagem:
#   <saida>/<anim>_<parte>.png  folha 5x, 4 quadros por imagem, com "anim quadro N"
#   <saida>/escala1x.png        todas as animações do pacote na escala do jogo, sobre fundo de grama
#   <saida>/ficha.md            o que cada animação deve mostrar, tiques por quadro e, se for golpe, o tique do acerto
# uso: python tools/personagens/folhas_revisao.py <id> <saida> <anim> [<anim> ...]
import json, os, sys
from PIL import Image, ImageDraw
raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
pid, saida, nomes = sys.argv[1], sys.argv[2], sys.argv[3:]
os.makedirs(saida, exist_ok=True)
d = json.load(open(os.path.join(raiz, 'data', 'characters', pid + '.json'), encoding='utf-8'))
_gf = os.path.join(raiz, 'data', 'golpes', pid + '.json')   # golpes da Frente 4 (CONTRATOS 1.1): mescla por cima do arquivo de arte
if os.path.exists(_gf):
    _g = json.load(open(_gf, encoding='utf-8'))
    for _k, _v in _g.items():
        d[_k] = {**d.get(_k, {}), **_v} if isinstance(_v, dict) and isinstance(d.get(_k), dict) else _v
modelo = json.load(open(os.path.join(raiz, 'data', 'characters', '_modelos', d['herda'] + '.json'), encoding='utf-8')) if d.get('herda') else {}
golpes = {**modelo.get('golpes', {}), **d.get('golpes', {})}
fichas_f = os.path.join(raiz, 'tools', 'personagens', f'fichas_{pid}.json')
fichas = json.load(open(fichas_f, encoding='utf-8')) if os.path.exists(fichas_f) else {}
K = 5
linhas1x, md = [], [f'# Ficha do pacote ({pid})', '',
                    'Tiques de 60 Hz. "segura" = fica nesse quadro até a animação/estado acabar. Quadro de contato = o que está na tela no tique do acerto.', '']
for a in nomes:
    f, an = d['folhas'][a], d['animacoes'][a]
    im = Image.open(os.path.join(raiz, f['imagem'])).convert('RGBA'); w, h = f['larguraQuadro'], f['alturaQuadro']
    seq = an.get('quadros') or list(range(im.width // w)); n = len(seq)        # ordem em que o jogo toca (pode repetir quadros da textura)
    bbs = [im.crop((seq[i] * w, 0, seq[i] * w + w, h)).getbbox() or (0, 0, w, h) for i in range(n)]
    x0 = max(0, min(b[0] for b in bbs) - 3); x1 = min(w, max(b[2] for b in bbs) + 3); y0 = max(0, min(b[1] for b in bbs) - 3)
    cw, ch = (x1 - x0) * K, (h - y0) * K + 14
    for p in range(0, n, 4):
        idx = list(range(p, min(n, p + 4)))
        t = Image.new('RGBA', (cw * len(idx), ch), (96, 108, 100, 255)); dr = ImageDraw.Draw(t)
        for j, i in enumerate(idx):
            q = im.crop((seq[i] * w + x0, y0, seq[i] * w + x1, h)); t.alpha_composite(q.resize((q.width * K, q.height * K), Image.NEAREST), (j * cw, 14))
            dr.text((j * cw + 3, 1), f'{a} quadro {i}', fill=(255, 255, 0, 255))
        t.convert('RGB').save(os.path.join(saida, f'{a}_{p // 4}.png'))
    # tira na escala do jogo
    t1 = Image.new('RGBA', (n * (x1 - x0) + 4, h - y0 + 12), (86, 122, 72, 255)); dr = ImageDraw.Draw(t1)
    for i in range(n):
        t1.alpha_composite(im.crop((seq[i] * w + x0, y0, seq[i] * w + x1, h)), (i * (x1 - x0), 12))
    dr.text((2, 0), a, fill=(255, 255, 255, 255)); linhas1x.append(t1)
    # ficha
    seg = an.get('segurar') or {}; base = 60 / an['fps']
    dur = [round(base + seg.get(str(i), 0) * 0.06, 1) for i in range(n)]
    ent, t = [], 0.0
    for x in dur:
        ent.append(round(t, 1)); t += x
    lin = f"- **{a}** ({n} quadros, {an['fps']} fps{', laço' if an.get('repetir') else ''}): {fichas.get(a, '')}. Entrada de cada quadro (tique): {ent}; duração: {dur}."
    usos = [(k, g) for k, g in golpes.items() if g.get('anim', k) == a and 'inicio' in g]
    for k, g in usos:
        ini = g['inicio']; qc = max(i for i, x in enumerate(ent) if x <= ini + 0.1)
        lin += f" Golpe `{k}`: inicio {ini}, ativo {g.get('ativo', 0)}, recuperacao {g.get('recuperacao', 0)} (total {ini + g.get('ativo', 0) + g.get('recuperacao', 0)}); quadro no acerto: {qc}."
    md.append(lin)
W = max(t.width for t in linhas1x)
cols, y, x, hmax, pos = [], 0, 0, 0, []
for t in linhas1x:           # empilha em colunas de até 900 px de altura
    pos.append((x, y)); y += t.height + 2
bg = Image.new('RGBA', (W, y), (86, 122, 72, 255))
for t, (px, py) in zip(linhas1x, pos): bg.alpha_composite(t, (px, py))
bg.convert('RGB').save(os.path.join(saida, 'escala1x.png'))
open(os.path.join(saida, 'ficha.md'), 'w', encoding='utf-8').write('\n'.join(md) + '\n')
print(saida, len(nomes), 'animações;', len(os.listdir(saida)), 'arquivos')
