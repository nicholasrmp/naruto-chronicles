# FRENTE CENÁRIOS — fim do tabuleiro da Ponte (parte 5) a partir da arte do ChatGPT (efeitos cenarios/ponte_P1_fim_tabuleiro_mar.png):
# lajes que acabam em borda quebrada com ferros expostos e o mar enevoado lá embaixo. Juízes (rodada 1): o fim antigo era um corte reto
# com um bloco de água colado (defeito ALTA). Saída: assets/stages/ponte_naruto/kit/fim_ponte_quebrada.png (borda esquerda esfumada
# para se fundir ao chão da ponte). Uso: python tools/cenarios/importar_fim_ponte.py
import os
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
im = Image.open(os.path.join(RAIZ, 'efeitos cenarios/ponte_P1_fim_tabuleiro_mar.png')).convert('RGB')
W0, H0 = im.size
c = im.crop((0, 165, W0, H0))
ALT = 200
esc = ALT / c.height
c = c.resize((round(c.width * esc), ALT), Image.BOX)
c = c.crop((0, 38, c.width, ALT))                          # começa junto com o chão da ponte (y 198 da tela)
ALT = c.height
q = c.quantize(colors=56, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
rgb = np.array(q).astype(float)
a = np.dstack([rgb, np.full((ALT, q.width), 255)]).astype(float)
# rodada 2 dos juízes: a borda esfumada ficou fora do pixel art. Agora o recorte é DURO: as lajes claras à esquerda da borda quebrada
# ficam transparentes (o chão da ponte do jogo aparece ali) e só a quina partida, os ferros e o mar ficam.
lum = rgb @ np.array([0.3, 0.59, 0.11])
sat = rgb.max(2) - rgb.min(2)
laje = (lum > 138) & (sat < 62) & (rgb[..., 0] >= rgb[..., 2] + 6)   # creme (r>b); a névoa é azulada
from scipy import ndimage
rot, n = ndimage.label(laje)
ligadas = set(rot[:, 0]) - {0}                                 # só a laje que encosta na borda esquerda (o tabuleiro de verdade)
laje = np.isin(rot, list(ligadas))
for y in range(ALT):
    cols = np.where(laje[y])[0]
    borda = (cols.max() + 1) if len(cols) else 0
    a[y, :borda, 3] = 0
# Rodada 4 dos juízes (ALTA nos dois): o mar da peça era um cinza claro chapado que, com a névoa por cima, virava uma faixa lisa entre o
# mar do fundo e o tabuleiro; havia um "pilar-fantasma" solto no mar. Agora:
#   - fica só o que é tabuleiro (a laje ligada à borda esquerda e a quina partida/ferros grudados nela, vizinhança de 8);
#   - todo o resto vira MAR com a textura do próprio fundo (kit/longe.png, linhas de baixo, espelhadas em vai-e-volta), continuando a
#     contagem de linhas a partir de y=166 (onde acaba o longe), com espuma batendo na quina;
#   - kit/mar_fim.png: a faixa y 166..198 que ficava vazia depois que a mureta acaba (mesma textura).
L = np.array(Image.open(os.path.join(RAIZ, 'assets/stages/ponte_naruto/kit/longe.png')).convert('RGB')).astype(float)
FAIXA = 26                                                   # linhas de baixo do longe usadas como amostra de mar


def mar(linha_tela, larg, x0=0, escuro=0.0):
    k = linha_tela - 166
    per = 2 * FAIXA
    m = k % per
    fonte = L.shape[0] - 1 - (m if m < FAIXA else per - 1 - m)
    xs = (np.arange(larg) + x0 + 37 * (k // per)) % L.shape[1]
    return L[fonte, xs] * (1 - escuro)


agua = ~laje & (a[..., 3] > 0)
duro = ~agua
for y in range(ALT):                                           # a laje transparente (à esquerda da borda) também é "tabuleiro"
    duro[y, a[y, :, 3] == 0] = True
# água = verde-azulado (g e b bem acima de r) ou névoa/espuma clara e pouco saturada puxando para o azul; a face cinza-escura da quina,
# a laje creme e os ferros cor de ferrugem não entram
agua_cor = ((rgb[..., 1] - rgb[..., 0] > 12) & (rgb[..., 2] - rgb[..., 0] > 12)) | ((lum > 170) & (sat < 40) & (rgb[..., 2] >= rgb[..., 0]))
terra = duro | ~agua_cor                                      # quina, ferros e laje
rot8, n8 = ndimage.label(terra, structure=np.ones((3, 3)))
ligadas = set(rot8[:, 0]) - {0}
terra = np.isin(rot8, list(ligadas)) | (a[..., 3] == 0)
for y in range(ALT):
    fundo = y / ALT * 0.18                                     # mais escuro embaixo (olhando para baixo do tabuleiro)
    linha = mar(198 + y, q.width, 1070, fundo)
    m = ~terra[y]
    a[y, m, :3] = linha[m]; a[y, m, 3] = 255
# espuma: até 3 px de água encostada na quina/ferros, pontilhada
ferrugem = rgb[..., 0] > rgb[..., 2] + 28                       # ferros: ficam no ar, sem espuma em volta
viz = ndimage.binary_dilation(terra & (a[..., 3] > 0) & ~ferrugem, structure=np.ones((3, 3)), iterations=2) & ~terra
rng = np.random.default_rng(4)
esp = viz & (rng.random(viz.shape) < 0.55)
a[esp, :3] = np.array([214, 228, 230]) * 0.85 + a[esp, :3] * 0.15
# riscos de espuma soltos no mar
for _ in range(40):
    y, x = int(rng.integers(4, ALT - 2)), int(rng.integers(0, q.width - 6))
    w = int(rng.integers(2, 6))
    seg = slice(x, x + w)
    if (~terra[y, seg]).all(): a[y, seg, :3] = a[y, seg, :3] * 0.4 + np.array([200, 218, 222]) * 0.6
faixa = np.stack([mar(166 + j, 320, 1000) for j in range(32)])
Image.fromarray(faixa.clip(0, 255).astype(np.uint8), 'RGB').save(os.path.join(RAIZ, 'assets/stages/ponte_naruto/kit/mar_fim.png'))
Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(RAIZ, 'assets/stages/ponte_naruto/kit/fim_ponte_quebrada.png'))
print('fim_ponte_quebrada', q.width, 'x', ALT, '| borda quebrada em x ~', round(0.48 * q.width))
