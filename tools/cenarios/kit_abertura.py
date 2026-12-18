# FRENTE CENÁRIOS — fundo de uma parte que ABRE com um marco grande e único (portão, torre…) sem o marco repetir.
# Uso: python tools/cenarios/kit_abertura.py <fase> <ancora.png> <base> <x0> [suf]
#   kit/mata_abertura<suf>.png = a faixa inteira da âncora (640 × 198, linhas base-198..base): vai UMA vez, em x=0, sem esfumar (tem o marco).
#   kit/mata<suf>.png          = módulo que repete depois dela: colunas x0..639 espelhadas + as mesmas colunas (começa e termina na coluna 639,
#                                então emenda com a abertura e com ele mesmo sem corte). Período = 2 × (640 − x0).
# No JSON: { "imagem": ".../mata_abertura.png", "rolagem": 1, "x": 0, "y": 0, "repetir": false, "fixo": true, "semSombra": true } e
#          { "imagem": ".../mata.png", "rolagem": 1, "x": 640, "y": 0, "repetir": false, "loop": <período>, "xFim": <largura da parte>, "semSombra": true }
import os, sys
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
fase, anc, base, x0 = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
suf = sys.argv[5] if len(sys.argv) > 5 else ''
P = os.path.join(RAIZ, 'assets/stages', fase); K = os.path.join(P, 'kit')
A = np.array(Image.open(os.path.join(P, 'ancora', anc)).convert('RGB'))
faixa = A[base - 198:base]
Image.fromarray(faixa).save(os.path.join(K, f'mata_abertura{suf}.png'))
trecho = faixa[:, x0:640]
mod = np.concatenate([trecho[:, ::-1], trecho], axis=1)
Image.fromarray(mod).save(os.path.join(K, f'mata{suf}.png'))
print(fase, 'abertura 640x198 | módulo', mod.shape[1], 'x', mod.shape[0], '(período)')
