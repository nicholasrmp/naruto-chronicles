# FRENTE CENÁRIOS — tira o roxo/lilás que sobra da mistura com o fundo magenta nas folhas de efeito de cenário (assets/fx/cen_*.png).
# Claros viram cinza (mesma luminância), escuros viram o contorno verde-azulado da paleta (#32494e). Idempotente.
# Uso: python tools/cenarios/limpar_roxo_fx.py [chave ...]   (padrão: todas as cen_*)
# Madeira/barro/fogo/pano: o escuro vira o marrom do contorno da âncora (#281b17). Água: o azul-violeta escuro também vira verde-azulado.
import os, sys, glob
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
arqs = [os.path.join(RAIZ, 'assets/fx', k + '.png') for k in sys.argv[1:]] or glob.glob(os.path.join(RAIZ, 'assets/fx/cen_*.png'))
for f in arqs:
    a = np.array(Image.open(f).convert('RGBA')).astype(float)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    roxo = (al > 0) & (r > g + 14) & (b > g + 14) & (np.abs(r - b) < 90)
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    claro = roxo & (lum > 110); escuro = roxo & ~claro
    for c in range(3): a[..., c] = np.where(claro, lum * [0.98, 1.0, 1.0][c], a[..., c])
    nome = os.path.basename(f)
    marrom = any(k in nome for k in ('lascas', 'cacos', 'fogueira', 'pano', 'lanterna'))
    if not marrom and any(k in nome for k in ('respingo', 'onda', 'espuma', 'agua')):
        violeta = (al > 0) & (b > g + 18) & (b > r + 6) & (lum < 120) & ~((g > r + 20))   # azul-violeta (não o verde-azulado)
        escuro = escuro | violeta
    a[escuro, :3] = [40, 27, 23] if marrom else [50, 73, 78]
    Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(f)
    print(os.path.basename(f), 'roxo claro', int(claro.sum()), 'escuro', int(escuro.sum()))
