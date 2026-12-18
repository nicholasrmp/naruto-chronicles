# FRENTE CENÁRIOS — instala uma animação de inimigo a partir de quadros soltos (ex.: baixados do PixelLab).
# Faz: cores puxadas para a paleta do parado.png, sobras soltas apagadas, linha do pé igual à do parado, tira horizontal.
# A tira antiga vai para assets/characters/<id>/_antigo/antes_1212/ (só na primeira vez).
# Uso: python tools/cenarios/instalar_animacao.py <id> <animacao> <pasta_dos_quadros> <prefixo> <indices "0,2,4"> [--pe-livre] [--dx=-6] [--largura=310]
# --largura: folga à direita (o quadro fica mais largo; com origemX fixa, isso recua o desenho na tela)
# --pe-livre: um só ajuste de altura para todos os quadros (mantém pulos e ondulação); --dx: desloca na horizontal.
import os, shutil, sys
import numpy as np
from PIL import Image
from scipy.ndimage import label

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ident, anim, pasta, prefixo, indices = sys.argv[1:6]
pe_livre = '--pe-livre' in sys.argv
dx = next((int(a[5:]) for a in sys.argv if a.startswith('--dx=')), 0)
P = os.path.join(RAIZ, 'assets', 'characters', ident)
guarda = np.array(Image.open(os.path.join(P, 'parado.png')).convert('RGBA'))
quadros = [Image.open(os.path.join(pasta, f'{prefixo}_{i}.png')).convert('RGBA') for i in indices.split(',')]
w, h = quadros[0].size
L = next((int(a[10:]) for a in sys.argv if a.startswith('--largura=')), w)
paleta = np.unique(guarda[guarda[..., 3] > 200][:, :3], axis=0).astype(int)
pe = np.where(guarda[:, :w, 3].max(1) > 128)[0].max()

bases = [np.where((np.array(q)[..., 3] >= 128).max(1))[0].max() for q in quadros]
comum = pe - int(np.median(bases))
tira = Image.new('RGBA', (L * len(quadros), h), (0, 0, 0, 0))
for n, q in enumerate(quadros):
    a = np.array(q)
    a[a[..., 3] < 128] = 0
    a[a[..., 3] >= 128, 3] = 255
    marcas, k = label(a[..., 3] > 0, structure=np.ones((3, 3)))
    if k > 1 and '--soltos' not in sys.argv:             # riscos, faíscas e pedaços soltos (efeito não vai no sprite); --soltos mantém
        areas = np.bincount(marcas.ravel())[1:]
        for j, area in enumerate(areas, 1):
            if area < areas.max() * 0.12:
                a[marcas == j] = 0
    op = a[..., 3] > 0
    cor = a[op][:, :3].astype(int)
    a[op, :3] = paleta[((cor[:, None, :] - paleta[None]) ** 2).sum(2).argmin(1)]
    dy = comum if pe_livre else pe - np.where((a[..., 3] > 0).max(1))[0].max()
    im = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    im.paste(Image.fromarray(a), (dx, int(dy)))              # desloca sem dar a volta (o que sai do quadro se perde, não reaparece)
    a = np.array(im)
    tira.paste(Image.fromarray(a), (n * L, 0))

destino = os.path.join(P, anim + '.png')
antes = os.path.join(P, '_antigo', 'antes_1212')
if os.path.exists(destino) and not os.path.exists(os.path.join(antes, anim + '.png')):
    os.makedirs(antes, exist_ok=True)
    shutil.copy(destino, antes)
tira.save(destino)
print(ident, anim, f'{len(quadros)} quadros {L}x{h}, pé em y={pe}')
