# FRENTE CENÁRIOS — trecho que abre com um marco grande (portão) SEM repetir nem espelhar o paredão (pedido do usuário, 2026-12-04).
# Separa o paredão em duas camadas que correm juntas mas com conteúdo diferente:
#   kit/mata_abertura.png  RGBA 640×198: a faixa inteira da âncora (portão incluso), com a COPA (linhas acima de <topo_cerca>) sumindo em
#                          degradê nas últimas 64 colunas para a mata de trás; a cerca/muro (linhas de baixo) fica opaca.
#   kit/cerca_<suf>.png    RGBA (639−x0)×2 × (198−topo_cerca): só a cerca e o muro de pedra (linhas de <topo_cerca> até a base), espelhada
#                          (uma cerca espelhada não se nota); começa na coluna 639 da âncora, então emenda com a abertura.
# A mata de trás vem de outra faixa longa já pronta (ex.: kit/mata_p2.png), no JSON atrás das duas, em x=576.
# Uso: python tools/cenarios/kit_cerca_fundo.py <fase> <ancora.png> <base> <x0_cerca> <topo_cerca_na_faixa> [suf]
import os, sys
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
fase, anc, base, x0, topo = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), int(sys.argv[5])
suf = sys.argv[6] if len(sys.argv) > 6 else 'p1'
P = os.path.join(RAIZ, 'assets/stages', fase); K = os.path.join(P, 'kit')
A = np.array(Image.open(os.path.join(P, 'ancora', anc)).convert('RGB'))
faixa = A[base - 198:base]
ab = np.dstack([faixa, np.full(faixa.shape[:2], 255, np.uint8)]).astype(float)
F = 64
ab[:topo, 640 - F:, 3] = np.linspace(255, 0, F)[None, :]
Image.fromarray(ab.astype(np.uint8), 'RGBA').save(os.path.join(K, 'mata_abertura.png'))
c = faixa[topo:, x0:640]
cerca = np.concatenate([c[:, ::-1], c], axis=1)
Image.fromarray(np.dstack([cerca, np.full(cerca.shape[:2], 255, np.uint8)]), 'RGBA').save(os.path.join(K, f'cerca_{suf}.png'))
print('abertura 640x198 (copa em degradê) | cerca', cerca.shape[1], 'x', cerca.shape[0], '(período) | y da cerca =', topo)
