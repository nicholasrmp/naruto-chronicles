# FRENTE 2 — monta as tiras das habilidades da fauna da Floresta da Morte a partir dos quadros brutos do PixelLab
# (efeitos personagens/fauna_habilidades/bruto/<anim>/q_<i>.png, índice 0 = quadro de entrada) e liga na ficha.
# uso: python tools/personagens/montar_fauna_habilidades.py
import json, os, glob
from PIL import Image
import numpy as np
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')); os.chdir(RAIZ)
B = 'efeitos personagens/fauna_habilidades/bruto'
# (pasta bruta, personagem, anim, [quadros da animação, com repetição para o tempo do golpe], fps)
ANIMS = [
 ('tigre_bote',          'tigre_selvagem',    'bote_fera', [1,2,3,4,4,5, 6,7,8, 10,11,13,15], 15),
 ('aranha_teia',         'aranha_gigante',    'teia',      [0,1,2,3,4,5,6,7,9,11,12], 15),
 ('serpente_bote',       'serpente_gigante',  'bote_fera', [1,2,3,4, 5,6, 8,10,12,14,16], 15),
 ('serpente_constricao', 'serpente_gigante',  'constricao',[1,2,3,4, 5,6,7,8,9,10,11,12,13,14,15, 16,17,18,19,20], 15),
 ('centopeia_enrolar',   'centopeia_gigante', 'enrolar',   [1,2,3,4, 5,6,7,8,9,10, 13,14,15,16], 15),
 ('colossal_varredura',  'serpente_colossal', 'varredura', [1,2,3,4,6,8,9,9,9,9, 10,11, 12,13,14,15,17,19,20], 15),
 ('colossal_pancada',    'serpente_colossal', 'pancada',   [1,2,3,4,5,5,5,5,5,5,5, 6,7, 8,9,10,11,13,14,15,16], 15),
]
def mascara_teia(a):   # pixels claros e sem cor (cinza/branco) à direita do corpo da aranha: a bola de teia
    mn = a[:, :, :3].min(2).astype(int); mx = a[:, :, :3].max(2).astype(int)
    m = (a[:, :, 3] > 0) & (mn >= 70) & (mx - mn < 45); m[:, :104] = False; return m
def limpar_teia(im):   # tira só o branco da bola de teia solta (a bola vira o projétil fx:teia)
    return Image.fromarray(np.where(mascara_teia(np.array(im))[:, :, None], 0, np.array(im)).astype(np.uint8))
def quadros(pasta):
    fs = sorted(glob.glob(f'{B}/{pasta}/q_*.png'), key=lambda s: int(s.split('_')[-1][:-4]))
    return [Image.open(f).convert('RGBA') for f in fs]
fichas = {}
for pasta, pid, anim, lista, fps in ANIMS:
    ims = quadros(pasta)
    if pasta == 'aranha_teia':
        bola = [ims[6].copy(), ims[7].copy()]
        for i in (6, 7): ims[i] = limpar_teia(ims[i])
        # fx:teia: recorta a bola de cada um dos dois quadros (pixels brancos da região à direita da aranha)
        recs = []
        for b in bola:
            a = np.array(b); m = mascara_teia(a); ys, xs = np.where(m); recs.append((b, xs.min(), ys.min(), xs.max() + 1, ys.max() + 1, m))
        W = H = max(max(x1 - x0, y1 - y0) for _, x0, y0, x1, y1, _m in recs) + 4; o = Image.new('RGBA', (W * 2, H), (0, 0, 0, 0))
        for k, (b, x0, y0, x1, y1, m) in enumerate(recs):
            a = np.array(b); a[~m] = 0; c = Image.fromarray(a).crop((x0, y0, x1, y1))
            o.alpha_composite(c, (k * W + (W - c.width) // 2, (H - c.height) // 2))
        os.makedirs('assets/fx', exist_ok=True); o.save('assets/fx/teia.png'); print('fx teia', o.size)
    w, h = ims[0].size
    folha = Image.new('RGBA', (w * len(ims), h), (0, 0, 0, 0))
    for i, im in enumerate(ims): folha.alpha_composite(im, (i * w, 0))
    destino = f'assets/characters/{pid}/{anim}.png'; folha.save(destino)
    p = f'data/characters/{pid}.json'
    d = fichas.get(pid) or json.load(open(p, encoding='utf-8'))
    d['folhas'][anim] = {'imagem': destino, 'larguraQuadro': w, 'alturaQuadro': h}
    d['animacoes'][anim] = {'folha': anim, 'quadros': lista, 'fps': fps, 'repetir': False}
    fichas[pid] = d; print(pid, anim, folha.size, len(lista), 'quadros ->', round(len(lista) / fps * 60), 'ticks')
for pid, d in fichas.items():
    open(f'data/characters/{pid}.json', 'wb').write(json.dumps(d, indent=2, ensure_ascii=False).replace('\n', '\r\n').encode('utf-8'))
# fx:teia
p = 'data/fx/assets.json'; a = json.load(open(p, encoding='utf-8'))
a['folhas']['fx:teia'] = {'imagem': 'assets/fx/teia.png', 'larguraQuadro': Image.open('assets/fx/teia.png').height, 'alturaQuadro': Image.open('assets/fx/teia.png').height, 'quadros': 2, 'fps': 8, 'laco': True, 'ancora': 'centro'}
raw = open(p, 'rb').read(); nl = '\r\n' if b'\r\n' in raw else '\n'
open(p, 'wb').write(json.dumps(a, indent=2, ensure_ascii=False).replace('\n', nl).encode('utf-8'))
