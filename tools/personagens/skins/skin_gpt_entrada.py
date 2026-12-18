# Frente 1 (2026-12-16) — piloto: monta a imagem de entrada para o ChatGPT vestir uma tira com a roupa de uma skin.
# Célula 1 = referência (quadro da skin aprovada), células 2.. = quadros da tira original, todas do mesmo tamanho
# (caixa que cobre todos os quadros), ampliadas K× em fundo magenta, grade de C colunas.
# uso: python tools/personagens/skins/skin_gpt_entrada.py <id> <skin> <folha> <saida.png> [--ref parado:0] [--col 4] [--k 2]
import sys, os, json
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..', '..'))
a = sys.argv; pid, skin, folha, sai = a[1:5]
op = lambda n, d: a[a.index(n) + 1] if n in a else d
refn, refq = op('--ref', 'parado:0').split(':'); C = int(op('--col', '4')); K = int(op('--k', '2')); G = 12
d = json.load(open(os.path.join(RAIZ, 'data', 'characters', pid + '.json'), encoding='utf8'))
F = d['folhas'][folha]; sk = d['skins'][skin]; pasta = os.path.join(RAIZ, 'assets', 'characters', pid, sk['pasta'] if isinstance(sk, dict) else sk)
im = Image.open(op('--fonte', os.path.join(RAIZ, F['imagem']))).convert('RGBA'); lw, lh = F['larguraQuadro'], F['alturaQuadro']; n = im.width // lw
qs = [im.crop((i * lw, 0, (i + 1) * lw, lh)) for i in range(n)]
fr = d['folhas'][refn]; ri = Image.open(os.path.join(pasta, os.path.basename(fr['imagem']))).convert('RGBA')
ref = ri.crop((int(refq) * fr['larguraQuadro'], 0, (int(refq) + 1) * fr['larguraQuadro'], fr['alturaQuadro']))
bbs = [q.getbbox() for q in qs]
x0 = min(b[0] for b in bbs) - 2; y0 = min(b[1] for b in bbs) - 2; x1 = max(b[2] for b in bbs) + 2; y1 = max(b[3] for b in bbs) + 2
cw, ch = x1 - x0, y1 - y0
rb = ref.getbbox(); rw, rh = rb[2] - rb[0], rb[3] - rb[1]
cw = max(cw, rw + 4); ch = max(ch, rh + 4)
cel = []
r = Image.new('RGBA', (cw, ch)); r.alpha_composite(ref.crop(rb), ((cw - rw) // 2, ch - 2 - rh)); cel.append(r)
for q in qs:
    c = Image.new('RGBA', (cw, ch)); c.alpha_composite(q.crop((x0, y0, x1, y1)), (0, 0)); cel.append(c)
L = (len(cel) + C - 1) // C
if K == 0:
    K = max(1, min(4, int(1600 // max(C * cw, L * ch * 1.5))))
W = C * cw * K + (C + 1) * G; H = L * ch * K + (L + 1) * G
o = Image.new('RGB', (W, H), (255, 0, 255))
for i, c in enumerate(cel):
    X = G + (i % C) * (cw * K + G); Y = G + (i // C) * (ch * K + G)
    o.paste(c.resize((cw * K, ch * K), Image.NEAREST), (X, Y), c.resize((cw * K, ch * K), Image.NEAREST))
o.save(sai)
json.dump({'pid': pid, 'skin': skin, 'folha': folha, 'n': n, 'lw': lw, 'lh': lh, 'caixa': [x0, y0, x1, y1], 'cw': cw, 'ch': ch, 'K': K, 'G': G, 'C': C, 'W': W, 'H': H},
          open(os.path.splitext(sai)[0] + '.json', 'w'), indent=1)
print(o.size, 'células', len(cel), 'caixa', cw, ch)
