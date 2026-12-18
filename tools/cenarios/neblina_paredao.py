# FRENTE CENÁRIOS — hierarquia de valor/profundidade (2026-12-04): o paredão tinha o mesmo contraste e a mesma saturação da faixa de luta, o que achatava a
# profundidade (juízes: Profundidade 6,5). Aqui o paredão ganha névoa de distância: mais clara e menos saturada no alto (copa distante), mais limpa perto do chão,
# com força que varia na horizontal (senos com ciclos inteiros: a faixa continua repetindo sem emenda). Parte sempre do original (kit/_antigo/<nome>_semneblina.png).
# Uso: python tools/cenarios/neblina_paredao.py <fase> <mata_pN.png> <#cor> [força 0..1, padrão 0.35] [contraste 0..1, padrão 0.94]
import os, sys, shutil
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
fase, nome, cor = sys.argv[1], sys.argv[2], sys.argv[3].lstrip('#')
forca = float(sys.argv[4]) if len(sys.argv) > 4 else 0.35
contr = float(sys.argv[5]) if len(sys.argv) > 5 else 0.94
K = os.path.join(RAIZ, 'assets/stages', fase, 'kit'); f = os.path.join(K, nome)
bk = os.path.join(K, '_antigo', nome[:-4] + '_semneblina.png'); os.makedirs(os.path.dirname(bk), exist_ok=True)
if not os.path.exists(bk): shutil.copy(f, bk)
a = np.array(Image.open(bk).convert('RGB')).astype(float)
H, W = a.shape[:2]
c = np.array([int(cor[i:i + 2], 16) for i in (0, 2, 4)], float)
x = np.arange(W)[None, :] / W
rng = np.random.default_rng(3)
ruido = sum(np.sin(2 * np.pi * (k * x + rng.random())) * (1 / k) for k in (2, 3, 5, 8)) / 2.2        # ciclos inteiros: periódico
vari = np.clip(0.65 + 0.35 * ruido, 0.25, 1.1)
y = np.arange(H)[:, None] / (H - 1)
alt = np.clip(1 - y / 0.72, 0, 1) ** 1.3                                                           # 1 no topo, 0 a 72% da altura
w = (forca * alt * vari)[..., None]
med = a.mean(axis=(0, 1))
b = (a - med) * contr + med                                                                          # contraste um pouco menor
g = (b @ np.array([.3, .59, .11]))[..., None]
b = b * (1 - 0.12 * alt[..., None]) + g * 0.12 * alt[..., None]                                      # dessatura no alto
out = b * (1 - w) + c * w
Image.fromarray(out.clip(0, 255).astype(np.uint8)).save(f)
print(nome, W, 'x', H, 'névoa', cor, forca)
