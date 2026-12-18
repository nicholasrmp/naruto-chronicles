# FRENTE CENÁRIOS — ajustes do kit do Lago da Névoa depois do kit_mata_base.py (lago_nevoa 261 160 562):
# no alto do módulo do paredão sobram pontas de folhas da árvore grande da âncora (colunas 0–120, linhas 0–17) → viram o cinza da névoa.
import os
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
K = os.path.join(RAIZ, 'assets/stages/lago_nevoa/kit')
m = np.array(Image.open(os.path.join(K, 'mata.png')).convert('RGB')).astype(float)
lum = m.mean(axis=2)
n = 0
for y in range(0, 18):
    claros = m[y, 120:300][lum[y, 120:300] > 150]
    if not len(claros): continue
    cor = np.median(claros, axis=0)
    esc = lum[y, :120] < 150
    m[y, :120][esc] = cor; n += int(esc.sum())

# Sem repetição da ponte (retoque de 2026-12-03): o alto do módulo (lago, mata ao longe e névoa, linhas 0–126) passa a ser
# um trecho SEM ponte (colunas 21–201) + o mesmo trecho espelhado — emenda perfeita nas duas pontas, só mata/névoa se repetindo.
# A ponte vira peça única (ponte_longe.png), posta uma vez por parte no JSON.
TOPO_T, FUSAO = 127, 7
base = m[:TOPO_T, 21:201].copy()
for y in range(0, 20):   # céu: pontinhos escuros que sobraram da copa da árvore viram a névoa da linha
    lb = base[y].mean(axis=1); cor = np.median(base[y][lb > 150], axis=0) if (lb > 150).any() else None
    if cor is not None: base[y][lb < 135] = cor
topo = np.concatenate([base, base[:, ::-1]], axis=1)                       # 360 colunas
topo = np.concatenate([topo, topo[:, :1]], axis=1)[:, :m.shape[1]]         # 361 (a última repete a primeira)
t = np.linspace(0, 1, FUSAO)[:, None, None]
m[:TOPO_T - FUSAO] = topo[:TOPO_T - FUSAO]
m[TOPO_T - FUSAO:TOPO_T] = topo[TOPO_T - FUSAO:] * (1 - t) + m[TOPO_T - FUSAO:TOPO_T] * t
Image.fromarray(m.clip(0, 255).astype(np.uint8)).save(os.path.join(K, 'mata.png'))
print('folhas apagadas', n, '| alto do módulo sem ponte')

# ponte_longe.png: a Grande Ponte da âncora (colunas 370–640, linhas 63–150 = y 0–87 da tela) com bordas esfumadas
anc = np.array(Image.open(os.path.join(RAIZ, 'assets/stages/lago_nevoa/ancora/pro_1.png')).convert('RGB')).astype(float)
p = anc[63:150, 370:640]
h, w = p.shape[:2]
# alfa pela diferença para a névoa de cada linha (juízes, rodada 1: "borda retangular visível"): o que é névoa some, a ponte fica.
# A névoa de referência de cada linha vem do módulo (sem ponte) — a mesma cor que fica atrás da peça no jogo.
lumP = p @ np.array([0.3, 0.59, 0.11])
nevoaL = np.percentile(lumP, 80, axis=1)                      # a névoa é o tom claro dominante de cada linha
al = np.clip((nevoaL[:, None] - lumP - 8) / 28, 0, 1)          # só o que é mais escuro que a névoa (madeira, pedra) fica
for i in range(18): al[:, i] *= i / 18; al[:, w - 1 - i] *= i / 18
for j in range(10): al[h - 1 - j, :] *= j / 10
Image.fromarray(np.dstack([p, al * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(K, 'ponte_longe.png'))
print('ponte_longe', w, 'x', h)

# objetos do ChatGPT: roxo escuro da franja vira contorno; roxo claro some (a rede tem buracos onde o magenta aparecia)
for nome in ('cais', 'barco', 'rede', 'arvore_espada', 'espada', 'junco_frente', 'pedra_musgo', 'pedra_musgo_p', 'tora_musgo', 'barqueiro', 'kakashi_prisao', 'haku_galho'):
    f = os.path.join(K, nome + '.png')
    if not os.path.exists(f): continue
    a = np.array(Image.open(f).convert('RGBA')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    roxo = (a[..., 3] > 0) & (r > g + 14) & (b > g + 14) & (np.abs(r - b) < 90)
    lum = 0.3 * r + 0.59 * g + 0.11 * b
    esc = roxo & (lum < 110); cla = roxo & ~esc
    a[esc, :3] = (38, 45, 40); a[cla, 3] = 0
    Image.fromarray(a.astype(np.uint8), 'RGBA').save(f); print(nome, 'roxo', int(esc.sum()), int(cla.sum()))

# coelho branco (o do Kawarimi): o coelho do Campo clareado
c = os.path.join(RAIZ, 'assets/stages/campo_treinamento/kit/coelho.png')
if os.path.exists(c):
    a = np.array(Image.open(c).convert('RGBA')).astype(float)
    lum = a[..., :3].mean(axis=2, keepdims=True)
    claro = np.clip(150 + (lum - 60) * 1.1, 70, 250)
    a[..., :3] = np.where(lum < 45, a[..., :3] * 0.8 + 10, claro * np.array([1.0, 1.0, 1.04]))
    Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(K, 'coelho_branco.png')); print('coelho_branco ok')

# rede: os furos guardam pontos rosados/esbranquiçados (magenta misturado à corda clara) → vazados
f = os.path.join(K, 'rede.png')
if os.path.exists(f):
    a = np.array(Image.open(f).convert('RGBA')).astype(int)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    rosa = (a[..., 3] > 0) & (r - g > 6) & (b - g > 6)
    # abaixo das boias (linha 22+), entre os postes: pontos claros demais (rosado/branco) também são sobra do fundo
    lum = (r + g + b) / 3; zona = np.zeros_like(rosa); zona[22:, 12:a.shape[1] - 12] = True
    rosa |= zona & (a[..., 3] > 0) & ((lum > 190) | ((r - g > 25) & (b >= g)))
    a[rosa, 3] = 0
    Image.fromarray(a.astype(np.uint8), 'RGBA').save(f); print('rede: rosa vazado', int(rosa.sum()))

# árvore do Campo "na névoa" (para a mata da margem; o Haku pousa no galho dela): dessaturada 40% e misturada 38% ao cinza da névoa
c = os.path.join(RAIZ, 'assets/stages/campo_treinamento/kit/arvore.png')
if os.path.exists(c):
    a = np.array(Image.open(c).convert('RGBA')).astype(float)
    cinza = a[..., :3].mean(axis=2, keepdims=True)
    a[..., :3] = a[..., :3] * 0.6 + cinza * 0.4                               # menos saturada (retoque: estava verde demais)
    a[..., :3] = a[..., :3] * 0.62 + np.array([196, 206, 210]) * 0.38          # e mais "dentro" da névoa
    Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA').save(os.path.join(K, 'arvore_nevoa.png')); print('arvore_nevoa ok')
