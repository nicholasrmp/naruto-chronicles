# Frente 1 (2026-12-07): tira a "franja" das bordas dos quadros BRUTOS importados do ChatGPT
# (assets/characters/<id>/_referencia/quadros/<prefixo>_<i>.png).
# Franja = pixel na borda da silhueta (encosta no transparente) com cor diferente do contorno da guarda.
#   - se ele encosta num pixel de contorno -> é halo do lado de fora: apaga;
#   - se não encosta -> falta contorno ali: pinta com a cor do contorno.
# Os originais vão para assets/characters/<id>/_referencia/quadros/_antigo_franja/ (não se apaga arte).
# uso: python -X utf8 tools/personagens/limpar_franja.py <id> <prefixo> [<prefixo> ...] [--so-medir]
import os, sys, glob, shutil
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
a = sys.argv[1:]
MEDIR = '--so-medir' in a
if MEDIR: a.remove('--so-medir')
PID, PREF = a[0], a[1:]
DQ = os.path.join(RAIZ, 'assets', 'characters', PID, '_referencia', 'quadros')
g = Image.open(os.path.join(DQ, 'nparado_0.png') if os.path.exists(os.path.join(DQ, 'nparado_0.png')) else (sorted(glob.glob(os.path.join(DQ, 'guarda_gpt_0.png'))) or [os.path.join(DQ, 'parado_0.png')])[0]).convert('RGBA')
pal = [p[:3] for p in g.getdata() if p[3]]
CONT = min(set(pal), key=sum)
V4 = ((1, 0), (-1, 0), (0, 1), (0, -1))


def limpar(im):
    px = im.load(); W, H = im.size; apagar, pintar = [], []
    for y in range(H):
        for x in range(W):
            p = px[x, y]
            if not p[3] or p[:3] == CONT: continue
            viz = [px[x + dx, y + dy] if 0 <= x + dx < W and 0 <= y + dy < H else (0, 0, 0, 0) for dx, dy in V4]
            if not any(v[3] == 0 for v in viz): continue
            (apagar if any(v[3] and v[:3] == CONT for v in viz) else pintar).append((x, y))
    if not MEDIR:
        for x, y in apagar: px[x, y] = (0, 0, 0, 0)
        for x, y in pintar: px[x, y] = CONT + (255,)
    return len(apagar), len(pintar)


bak = os.path.join(DQ, '_antigo_franja'); os.makedirs(bak, exist_ok=True)
for pref in PREF:
    for f in sorted(glob.glob(os.path.join(DQ, f'{pref}_[0-9]*.png'))):
        im = Image.open(f).convert('RGBA'); tot = (0, 0)
        for _ in range(2):
            r = limpar(im); tot = (tot[0] + r[0], tot[1] + r[1])
            if MEDIR: break
        if not MEDIR and sum(tot):
            if not os.path.exists(os.path.join(bak, os.path.basename(f))): shutil.copy2(f, bak)
            im.save(f)
        print(os.path.basename(f), 'apagados', tot[0], 'pintados', tot[1])
