# FRENTE CENÁRIOS — kit de uma PARTE com fundo próprio (rodada 3 dos juízes: "várias partes com o mesmo fundo").
# A partir de uma âncora extra da fase (assets/stages/<fase>/ancora/<ancora>.png, PixelLab pro):
#   1. chama kit_mata_base.py para o chão (kit/chao<suf>.png);
#   2. monta o paredão kit/mata<suf>.png = colunas x0..x1 da âncora (linhas base-198..base) + o mesmo trecho espelhado (emenda perfeita),
#      sem os marcos únicos (eles não se repetem a cada trecho);
#   3. recorta cada marco único como peça própria kit/<nome><suf>.png, com bordas esfumadas ("borda") ou com alfa pelo brilho ("brilho",
#      para a lua) — no JSON ele entra uma vez só;
#   4. "apagar": antes de espelhar, cobre uma região do trecho com as colunas ao lado (ex.: tirar a lua do céu do módulo).
# Uso: python tools/cenarios/kit_parte.py <fase> <ancora.png> <suf> <base> <x0> <x1> [marco:nome:x0,y0,x1,y1[:brilho]] [apagar:x0,y0,x1,y1:dx]
#   (coordenadas dos marcos/apagar em pixels da âncora 640×360)
import os, sys, subprocess
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
fase, anc_nome, suf, base, x0, x1 = sys.argv[1], sys.argv[2], sys.argv[3], int(sys.argv[4]), int(sys.argv[5]), int(sys.argv[6])
P = os.path.join(RAIZ, 'assets/stages', fase)
K = os.path.join(P, 'kit')
subprocess.run([sys.executable, os.path.join(RAIZ, 'tools/cenarios/kit_mata_base.py'), fase, str(base), '3', '600', anc_nome, suf], check=True)
A = np.array(Image.open(os.path.join(P, 'ancora', anc_nome)).convert('RGB')).astype(float)
TOPO = 198
faixa = A[base - TOPO:base].copy()                     # linhas do paredão → y 0..198 da tela

for arg in sys.argv[7:]:
    tipo, resto = arg.split(':', 1)
    if tipo == 'apagar':
        caixa, dx = resto.split(':'); a0, b0, a1, b1 = map(int, caixa.split(',')); dx = int(dx)
        yy0, yy1 = max(0, b0 - (base - TOPO)), b1 - (base - TOPO)
        faixa[yy0:yy1, a0:a1] = faixa[yy0:yy1, a0 + dx:a1 + dx]
        print('apagado', caixa)

trecho = faixa[:, x0:x1]
mata = np.concatenate([trecho, trecho[:, ::-1]], axis=1)
Image.fromarray(mata.clip(0, 255).astype(np.uint8)).save(os.path.join(K, f'mata{suf}.png'))
print('mata' + suf, mata.shape[1], 'x', mata.shape[0], '(período)')

for arg in sys.argv[7:]:
    tipo, resto = arg.split(':', 1)
    if tipo != 'marco': continue
    partes = resto.split(':')
    nome, caixa = partes[0], partes[1]; modo = partes[2] if len(partes) > 2 else 'borda'
    a0, b0, a1, b1 = map(int, caixa.split(','))
    p = A[b0:b1, a0:a1]; h, w = p.shape[:2]
    if modo == 'brilho':
        lum = p @ np.array([0.3, 0.59, 0.11])
        ceu = np.percentile(lum, 35)
        al = np.clip((lum - ceu - 6) / 30, 0, 1)
    else:
        al = np.ones((h, w)); B = 10
        for i in range(B):
            k = (i + 1) / (B + 1)
            al[:, i] *= k; al[:, w - 1 - i] *= k; al[i, :] *= k
            if b1 < base - 2: al[h - 1 - i, :] *= k             # só esfuma embaixo se o marco não encosta no pé do paredão
    Image.fromarray(np.dstack([p, al * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(K, f'{nome}{suf}.png'))
    print('marco', nome + suf, 'em y', b0 - (base - TOPO), 'tam', w, 'x', h)
