# Frente 1 — dá aos quadros do Manto da Raposa o mesmo halo vermelho vivo da guarda (k1_parado), sem gerar.
# Borda do boneco com vermelho escuro/marrom -> vermelho vivo; onde a borda não é vermelha, acrescenta 1 px de halo por fora.
#   python tools/personagens/halo_k1.py <anim>[:q1,q2,...] ...      (sem lista = todos os quadros)
import sys, os, json, shutil, colorsys
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(RAIZ, 'assets', 'characters', 'naruto'); d = json.load(open(os.path.join(RAIZ, 'data/characters/naruto.json'), encoding='utf-8'))
VIVO, HALO = (209, 58, 44), (190, 54, 39)
def vermelho_vivo(c): return c[0] >= 180 and c[1] < 75 and c[2] < 60
def escuro(c):
    h, s, v = colorsys.rgb_to_hsv(*[a / 255 for a in c[:3]]); return (h < 0.08 or h > 0.95) and v < 0.62
for arg in sys.argv[1:]:
    anim, _, qs = arg.partition(':'); p = os.path.join(D, f'k1_{anim}.png'); lq = d['folhas'][f'k1_{anim}']['larguraQuadro']
    b = os.path.join(D, '_antigo', f'k1_{anim}_antes_halo.png')
    if not os.path.exists(b): shutil.copy(p, b)
    t = Image.open(p).convert('RGBA'); n = t.width // lq; quadros = [int(q) for q in qs.split(',')] if qs else range(n); tot = 0
    for k in quadros:
        fr = t.crop((k * lq, 0, k * lq + lq, 128)); fp = fr.load(); out = fr.copy(); op = out.load()
        for y in range(128):
            for x in range(lq):
                viz = [(x + dx, y + dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))]
                if fp[x, y][3]:
                    if any(not (0 <= u < lq and 0 <= v < 128) or fp[u, v][3] == 0 for u, v in viz) and escuro(fp[x, y]):
                        op[x, y] = VIVO + (255,); tot += 1
                else:
                    vizop = [fp[u, v] for u, v in viz if 0 <= u < lq and 0 <= v < 128 and fp[u, v][3]]
                    if vizop and not any(vermelho_vivo(c) for c in vizop) and 1 <= y < 126 and 1 <= x < lq - 1:
                        op[x, y] = HALO + (255,); tot += 1
        t.paste(Image.new('RGBA', (lq, 128), (0, 0, 0, 0)), (k * lq, 0)); t.alpha_composite(out, (k * lq, 0))
    t.save(p); print(f'{anim}: {tot} px')
