# Remove o fundo ciano das 2 imagens do usuário e reduz para a escala do jogo.
import os, sys, importlib.util
from PIL import Image
RAIZ = r'C:/Users/Niczin/Downloads/beat and up - Naruto'
OUT = r'C:/Users/Niczin/AppData/Local/Temp/claude/s/453496941305/scratchpad/sus'
spec = importlib.util.spec_from_file_location('imp', os.path.join(RAIZ, 'tools', 'personagens', 'importar_folha_personagem.py'))
imp = importlib.util.module_from_spec(spec); spec.loader.exec_module(imp)
ESCS = {'fase1_esqueleto': 220 / 978, 'fase2_completo': 380 / 896}

def fundo(p):
    r, g, b = p[:3]
    return g > 140 and b > 140 and r < 100 and abs(g - b) < 50

def ciano(p):
    r, g, b = p[:3]
    return g > r + 10 and b > r - 10

for nome in ['fase1_esqueleto', 'fase2_completo']:
    im = Image.open(os.path.join(RAIZ, 'efeitos personagens', f'77. susanoo_usuario_{nome}.webp')).convert('RGBA')
    px = im.load(); W, H = im.size
    for y in range(H):
        for x in range(W):
            if fundo(px[x, y]): px[x, y] = (0, 0, 0, 0)
    for _ in range(3):
        tira = [(x, y) for y in range(H) for x in range(W) if px[x, y][3] and ciano(px[x, y]) and any(
            not (0 <= x + dx < W and 0 <= y + dy < H) or px[x + dx, y + dy][3] == 0 for dx, dy in ((1,0),(-1,0),(0,1),(0,-1)))]
        for x, y in tira: px[x, y] = (0, 0, 0, 0)
    bb = im.getbbox(); print(nome, 'bbox fonte', bb)
    r = imp.reduzir(im.crop(bb), ESCS[nome], None)
    a = r.getchannel('A')
    q = r.convert('RGB').quantize(32, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGBA')
    q.putalpha(a)
    imp.ilhas_pequenas(q)
    # sobra ciana no reduzido
    qp = q.load()
    n = 0
    for y in range(q.height):
        for x in range(q.width):
            if qp[x, y][3] and ciano(qp[x, y]): qp[x, y] = (0, 0, 0, 0); n += 1
    q.save(os.path.join(OUT, f'{nome}.png'))
    cores = len(set(p for p in q.getdata() if p[3]))
    print(nome, 'tam', q.size, 'cores', cores, 'cianos removidos', n, 'offset fonte', bb[:2])
