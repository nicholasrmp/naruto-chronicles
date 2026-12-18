# FRENTE CENÁRIOS — camadas base de uma fase de floresta tiradas da âncora escolhida (assets/stages/<fase>/ancora/pro_1.png,
# PixelLab create_image_pro com a composição de uma versão do ChatGPT). Sem gerar arte nova. (Antes: kit_campo_base.py.)
# Gera em assets/stages/campo_treinamento/kit/:
#   mata.png   — paredão da floresta (céu + morros + árvores), módulo que repete a cada PERIODO px, base em y=198 da tela
#   chao.png   — chão de grama (2 módulos da grama) (calçada 198–232 à sombra da mata + chão andável 232–347 + beirada), repete sem emenda
#   paleta.json
# Uso: python tools/cenarios/kit_mata_base.py <fase> [linha_base_da_ancora]   (padrão: campo_treinamento 258)
import os, json, sys
import numpy as np
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FASE = sys.argv[1] if len(sys.argv) > 1 else 'campo_treinamento'
P = os.path.join(RAIZ, 'assets/stages', FASE)
K = os.path.join(P, 'kit'); os.makedirs(K, exist_ok=True)
# argumentos opcionais 5 e 6: outra âncora da fase (ex.: pro_p3.png) e um sufixo para os arquivos (ex.: _p3 → mata_p3.png, chao_p3.png)
ANC_NOME = sys.argv[5] if len(sys.argv) > 5 else 'pro_1.png'
SUF = sys.argv[6] if len(sys.argv) > 6 else ''
ANC = Image.open(os.path.join(P, 'ancora', ANC_NOME)).convert('RGB')
A = np.array(ANC).astype(float)
BASE_ANC = int(sys.argv[2]) if len(sys.argv) > 2 else 258   # linha da base das árvores na âncora
TOPO, YMIN, YMAX = 198, 232, 347
F = 24
_b = A[BASE_ANC - TOPO:BASE_ANC]
# colunas mais parecidas (para o módulo repetir sem emenda visível); o Campo já usava 69..614
# argumentos opcionais 3 e 4: faixa de busca [x1 mínimo, x2 máximo] (ex.: Lago 150 560, fora da copa da árvore da esquerda)
X1MIN = int(sys.argv[3]) if len(sys.argv) > 3 else 3
X2MAX = int(sys.argv[4]) if len(sys.argv) > 4 else A.shape[1] - 3 - F
X1, X2 = (69, 614) if FASE == 'campo_treinamento' else min(((np.abs(_b[:, x1 - 3:x1 + 3] - _b[:, x2 - 3:x2 + 3]).mean(), x1, x2)
          for x1 in range(X1MIN, X1MIN + 237) for x2 in range(x1 + 360, X2MAX)), key=lambda t: t[0])[1:]
PERIODO = X2 - X1


def modulo(rows):
    """Recorta as colunas X1..X2 (+F) e funde o fim no começo: repetir lado a lado não mostra corte."""
    m = rows[:, X1:X2 + F].copy()
    t = np.linspace(0, 1, F)[None, :, None]
    out = m[:, :PERIODO].copy()
    out[:, :F] = m[:, PERIODO:PERIODO + F] * (1 - t) + m[:, :F] * t
    return out


# ---------- paredão: linhas (BASE_ANC-TOPO)..BASE_ANC da âncora → y 0..198 da tela ----------
mata = modulo(A[BASE_ANC - TOPO:BASE_ANC])
Image.fromarray(mata.clip(0, 255).astype(np.uint8)).save(os.path.join(K, f'mata{SUF}.png'))

# ---------- chão: a grama da âncora (linhas 262..359) em módulo próprio (colunas mais parecidas da grama), 2 módulos de largura ----------
G = A[max(262, BASE_ANC + 2):360]        # fundo com a base do muro abaixo de 260 (ex.: Floresta da Morte, 269): o chão começa depois dela
melhor = min(((np.abs(G[:, x1 - 2:x1 + 2] - G[:, x2 - 2:x2 + 2]).mean(), x1, x2)
              for x1 in range(2, 200) for x2 in range(x1 + 420, A.shape[1] - 2)), key=lambda t: t[0])
_, GX1, GX2 = melhor
GF = 10
gm = G[:, GX1:GX2 + GF].copy(); gp = GX2 - GX1
t = np.linspace(0, 1, GF)[None, :, None]
grama = gm[:, :gp].copy(); grama[:, :GF] = gm[:, gp:gp + GF] * (1 - t) + gm[:, :GF] * t
H = 360 - TOPO
LARG_CHAO = gp * 2                                           # repete a cada 2 módulos, sem nova emenda
faixa = np.concatenate([grama, grama], axis=1)
chao = np.zeros((H, LARG_CHAO, 3))
n_and = YMAX - YMIN                                          # 115 linhas de chão andável
idx = np.minimum((np.arange(n_and) * len(grama) / n_and).astype(int), len(grama) - 1)
chao[YMIN - TOPO:YMAX - TOPO] = faixa[idx]
# calçada (34 linhas): a grama do alto da faixa, à sombra da mata (escura junto ao paredão, clareando)
cal = YMIN - TOPO
for y in range(cal):
    k = y / (cal - 1)
    chao[y] = faixa[y % 20] * (0.55 + 0.35 * k)
chao[0] = faixa[0] * 0.35                                    # linha de contato com o pé das árvores
for y in range(cal, cal + 3): chao[y] = chao[y] * (0.85 + 0.05 * (y - cal))
# beirada (347..360): terra mais escura
chao[YMAX - TOPO:] = faixa[-13:] * 0.55
chao[YMAX - TOPO] = faixa[-1] * 0.75
Image.fromarray(chao.clip(0, 255).astype(np.uint8)).save(os.path.join(K, f'chao{SUF}.png'))

# ---------- paleta da fase (para checar_objetos e para os itens) ----------
q = ANC.quantize(colors=40, method=Image.Quantize.MEDIANCUT); pal = q.getpalette()[:120]
pal = pal[:len(pal) // 3 * 3]   # âncora com menos de 40 cores (ex.: Lago) devolve paleta mais curta
json.dump({'paleta': ['#%02x%02x%02x' % tuple(pal[i:i + 3]) for i in range(0, len(pal), 3)], 'origem': f'ancora/{ANC_NOME} (median cut 40)'},
          open(os.path.join(K, f'paleta{SUF}.json'), 'w'), indent=1)
print('ok: mata', mata.shape, 'chao', chao.shape, 'periodo', PERIODO, 'colunas', X1, X2, 'grama', GX1, GX2)
