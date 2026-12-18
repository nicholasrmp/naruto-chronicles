# FRENTE CENÁRIOS — chão sem linhas duplicadas (pedido do usuário, 2026-12-04: "corrija essas duplicatas no solo das fases").
# O chão gerado por kit_mata_base.py esticava as 98 linhas de grama/terra da âncora para as 115 do chão andável com "vizinho mais próximo":
# a cada ~6 linhas uma linha saía repetida (listras horizontais) e a calçada repetia as mesmas 20 linhas a cada 20. Este script refaz o chão JÁ PRONTO:
#   1. acha as linhas idênticas à seguinte no trecho andável e as remove (volta às linhas nativas da âncora);
#   2. completa até 115 linhas ESPELHANDO o fim das linhas nativas (deslocado na horizontal, para o espelho não se notar), sem repetir linha;
#   3. refaz a calçada (34 linhas) com linhas nativas diferentes uma da outra (deslocadas), com o mesmo escurecimento de antes.
# Uso: python tools/cenarios/chao_sem_duplicatas.py <fase> [<chao.png> ...]   (sem nomes: todos os kit/chao*.png que não terminam em _largo)
# Faça `python tools/cenarios/chao_largo.py <fase>` depois (o chão largo é derivado). O original vai para kit/_antigo/<nome>_dup.png (1ª vez).
import os, sys, glob, shutil
import numpy as np
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
fase = sys.argv[1]
K = os.path.join(RAIZ, 'assets/stages', fase, 'kit')
nomes = sys.argv[2:] or [os.path.basename(f) for f in sorted(glob.glob(os.path.join(K, 'chao*.png'))) if not f.endswith('_largo.png')]
CAL, AND, BEI = 34, 115, 13
RAMPA = float(os.environ.get('RAMPA', '0.82'))   # tom da calçada junto ao paredão em relação ao chão (0,5 era uma faixa escura demais, sobretudo em chão claro)                      # calçada, chão andável e beirada (linhas)
for nome in nomes:
    caminho = os.path.join(K, nome)
    im = Image.open(caminho); modo = im.mode
    a = np.array(im.convert('RGB')).astype(float)
    if a.shape[0] != CAL + AND + BEI:
        print(nome, 'altura', a.shape[0], 'não é a do kit_mata_base: pulado'); continue
    cop = os.path.join(K, '_antigo'); os.makedirs(cop, exist_ok=True)
    bak = os.path.join(cop, nome[:-4] + '_dup.png')
    if not os.path.exists(bak): shutil.copy(caminho, bak)
    a = np.array(Image.open(bak).convert('RGB')).astype(float)       # sempre parte do original
    W = a.shape[1]
    andavel = a[CAL:CAL + AND].copy()
    for j, f in enumerate((0.85, 0.90, 0.95)): andavel[j] = andavel[j] / f      # volta ao tom nativo (o degrau de brilho entre calçada e chão era esse escurecimento)
    nativas = [andavel[0]]
    for y in range(1, AND):
        if np.abs(andavel[y] - andavel[y - 1]).sum() != 0: nativas.append(andavel[y])
    nativas = np.array(nativas)
    n = len(nativas)
    # a sombra do paredão nas primeiras linhas do chão da âncora (até 50% mais escuras) formava a "faixa feia" no topo do chão:
    # levanta cada linha escura para uma rampa curta (88% do tom mediano na 1ª linha → 100% na 14ª)
    # as 14 primeiras linhas do chão da âncora são a franja de grama/sombra do paredão (outra cor e até 50% mais escuras): formavam a "faixa feia"
    # no topo do chão e um corte de cor em y=232. Troca por linhas do corpo do chão (deslocadas, para não repetir linha) com um escurecimento
    # leve e crescente (88% → 100%): a franja de capim por cima (gerar_franja.py) já faz a transição com o paredão.
    if n > 40:
        W_ = nativas.shape[1]
        for r in range(14):
            nativas[r] = np.roll(nativas[24 + r], W_ // 2 + 37 * r, axis=0) * (0.88 + 0.12 * r / 13)
    # completa: espelha o fim, deslocando 1/3 da largura
    falta = AND - n
    ext = np.roll(nativas[::-1][:falta], W // 3, axis=1)
    novo = np.concatenate([nativas, ext])[:AND]
    # calçada: linhas nativas distintas (deslocadas 1/2 da largura), escurecidas como no original
    out = a.copy()
    out[CAL:CAL + AND] = novo
    k = np.arange(CAL) / (CAL - 1)
    fonte = np.roll(nativas, W // 2, axis=1)
    for y in range(CAL):
        r = fonte[(y + 5) % n]
        alvo = novo[:3].mean(axis=(0, 1)) * (RAMPA + (1 - RAMPA) * k[y] ** 1.4)      # tom da 1ª linha do chão: 0,5 junto ao paredão → 1,0 na linha que o encosta
        out[y] = r * (alvo / (r.mean(axis=0) + 1e-6))[None, :]
    out[0] = out[0] * (0.7 + 0.3 * RAMPA)                                          # 1 linha de contato escura sob o paredão (a franja cobre)
    # beirada (y 347..360, abaixo da faixa andável): kit_mata_base escurecia 13 linhas de uma vez (x0,55; a 1ª x0,75) = uma linha reta e escura
    # cruzando a tela inteira em y=347 (saltos de −13 a −46 nas capturas). Desfaz esse escurecimento e faz um degradê suave (vinheta) de 1,0 em y=334 a 0,62 em y=360.
    BEI0 = CAL + AND
    for j in range(BEI):
        out[BEI0 + j] = out[BEI0 + j] / (0.75 if j == 0 else 0.55)
    for y in range(BEI0 - 14, CAL + AND + BEI):
        t = (y - (BEI0 - 14)) / (AND + BEI + CAL - (BEI0 - 14) - 1)
        t = t * t * (3 - 2 * t)                                    # suavização
        out[y] = out[y] * (1 - 0.38 * t)
    Image.fromarray(out.clip(0, 255).astype(np.uint8)).convert(modo).save(caminho)
    print(fase, nome, ': linhas nativas', n, '-> completa com', falta, 'espelhadas; calçada refeita')
