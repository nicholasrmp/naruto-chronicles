# FRENTE CENÁRIOS — camadas base da Ponte tiradas da âncora de estilo escolhida (assets/stages/ponte_naruto/ancora/mureta_3.png).
# Gera em assets/stages/ponte_naruto/kit/:  longe.png (céu+mar+névoa, repete), mureta.png (módulo de 177 px, repete),
# chao.png (640x146: calçada 214–232 + tabuleiro 232–347 + beirada; repete sem emenda). Sem PixelLab (custo zero).
# Uso: python tools/cenarios/kit_ponte_base.py
import os, math, random
import numpy as np
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
P = os.path.join(RAIZ, 'assets/stages/ponte_naruto')
A = np.array(Image.open(os.path.join(P, 'ancora/mureta_3.png')).convert('RGB')).astype(np.float64)
os.makedirs(os.path.join(P, 'kit'), exist_ok=True)

# ---------- paleta da fase: 28 cores da cena + 6 tons da tábua de madeira da âncora (para os objetos de obra) ----------
import json
img_anc = Image.open(os.path.join(P, 'ancora/mureta_3.png')).convert('RGB')
def cores(im, n):
    q = im.quantize(colors=n, method=Image.Quantize.MEDIANCUT); pal = q.getpalette()[:n * 3]
    return ['#%02x%02x%02x' % tuple(pal[i:i + 3]) for i in range(0, len(pal), 3)]
paleta = cores(img_anc, 28) + cores(img_anc.crop((210, 127, 290, 144)), 6)
# telhas vermelho-alaranjadas da vila (REFERENCIAS.md §5): 5 tons em volta de #b5482c, do escuro ao claro
paleta += ['#5e2418', '#8a3422', '#b5482c', '#cc6440', '#de8a62']
json.dump({"paleta": list(dict.fromkeys(paleta)), "origem": "ancora/mureta_3.png: 28 cores (median cut) + 6 da tábua de madeira + 5 tons de telha (#b5482c)"},
          open(os.path.join(P, 'kit/paleta.json'), 'w'), indent=1)

# ---------- longe: linhas 0..103 da âncora, emendadas por transição suave (período 288) ----------
L = A[:104]
W0, F = L.shape[1], 96
per = W0 - F
longe = L[:, :per].copy()
t = np.linspace(0, 1, F)[None, :, None]
longe[:, :F] = L[:, per:per + F] * (1 - t) + L[:, :F] * t   # o fim da âncora vira o começo: a borda casa
reps = math.ceil(640 / per) + 1
longe = np.concatenate([longe] * reps, axis=1)[:, :per * reps]
Image.fromarray(longe.clip(0, 255).astype(np.uint8)).save(os.path.join(P, 'kit/longe.png'))

# ---------- mureta: linhas 104..135, colunas 13..189 (entre duas juntas, sem a madeira) ----------
mur = A[104:136, 13:190].astype(np.uint8)
alfa = np.full(mur.shape[:2], 255, np.uint8)
Image.fromarray(np.dstack([mur, alfa])).save(os.path.join(P, 'kit/mureta.png'))

# ---------- chão (640x146) a partir das cores do tabuleiro da âncora ----------
TOPO = 198               # y de tela onde o chão começa = base da mureta (calçada TOPO..232: funda o bastante p/ itens na frente do muro)
W, H = 1280, 360 - TOPO   # 1280 px: repete a cada 2 telas, não a cada tela
deck = A[150:216].reshape(-1, 3)
base = np.array([212, 214, 201.]); claro = np.array([220, 220, 207.]); medio = np.array([199, 203, 192.])
mancha = np.array([178, 188, 180.]); mancha2 = np.array([160, 172, 166.]); junta = np.array([150, 162, 158.])
sombra = np.array([167, 178, 169.]); beirada = np.array([120, 136, 138.]); beirada2 = np.array([86, 104, 110.])
rnd = random.Random(7)

def ruido(w, h, freqs, semente):
    r = random.Random(semente); z = np.zeros((h, w))
    yy, xx = np.mgrid[0:h, 0:w]
    for fx, fy, amp in freqs:                       # frequências inteiras em x => repete exatamente a cada w
        ph1, ph2 = r.random() * 6.28, r.random() * 6.28
        z += amp * np.sin(2 * math.pi * fx * xx / w + ph1) * np.sin(2 * math.pi * fy * yy / h * 0.5 + ph2)
    return z

img = np.zeros((H, W, 3)); img[:] = base
n1 = ruido(W, H, [(14, 6, 1.0), (27, 9, .6), (41, 13, .4)], 1)     # manchas pequenas (~40 px)
n2 = ruido(W, H, [(19, 7, 1.0), (33, 11, .5)], 2)
img[n2 > 0.55] = claro
# manchas em 2 tons, de BAIXO contraste (40% da mancha + 60% da base): marcas d'água, não poças
img[n1 > 0.85] = mancha * 0.4 + base * 0.6
img[n1 > 1.25] = mancha2 * 0.4 + base * 0.6
img[(n1 < -1.1) & (n2 > 0)] = medio * 0.6 + base * 0.4
Y0 = 232 - TOPO                     # linha da calçada → tabuleiro (y de tela 232)
for y in range(Y0):                                      # calçada: na sombra da mureta no fundo, clareando para a frente
    k = y / max(1, Y0 - 1); img[y] = sombra * (1 - k * 0.6) + base * (k * 0.6)
img[:3] = beirada; img[3] = sombra * 0.85
for x in range(0, W, 96):                                # juntas das lajes da calçada (levemente inclinadas, como no tabuleiro)
    for y in range(4, Y0 - 1):
        img[y, int(round(x - (y - 4) * 0.18)) % W] = junta
img[Y0 // 2 + 2] = img[Y0 // 2 + 2] * 0.5 + junta * 0.5
for y in range(Y0, Y0 + 3): img[y] = img[y] * 0.6 + sombra * 0.4
# juntas: 3 faixas de laje (232–270, 270–308, 308–347) com juntas verticais desencontradas
faixas = [(Y0, Y0 + 38), (Y0 + 38, Y0 + 76), (Y0 + 76, Y0 + 115)]
for i, (a0, a1) in enumerate(faixas):
    img[a1 - 1] = junta
    passo = 128
    for x in range((i * 53) % passo, W, passo):
        inc = (a1 - a0) * 0.18                       # junta levemente inclinada (como na âncora)
        for y in range(a0, a1):
            xx = int(round(x + (y - a0) / (a1 - a0) * inc * (1 if i % 2 else -1))) % W
            img[y, xx] = junta
# trincas finas (passeio aleatório), embrulhando na borda
for _ in range(16):
    x, y = rnd.randrange(W), rnd.randrange(Y0 + 6, Y0 + 110)
    direcao = rnd.choice((-1, 1))
    for k in range(rnd.randint(22, 48)):
        img[y, x % W] = junta * 0.85 + img[y, x % W] * 0.15
        x += 1
        if rnd.random() < 0.28: y += direcao if rnd.random() < 0.7 else -direcao   # trinca longa que desce/sobe aos poucos
        y = min(max(y, Y0 + 2), Y0 + 113)
        if rnd.random() < 0.05:                                                     # galho curto
            for j in range(rnd.randint(3, 7)):
                yy = min(max(y + j * (1 if direcao < 0 else -1), Y0 + 2), Y0 + 113)
                img[yy, (x + j) % W] = junta * 0.85 + img[yy, (x + j) % W] * 0.15
# beirada do tabuleiro (y de tela 347..360)
img[Y0 + 115:] = beirada; img[Y0 + 115] = claro * 0.9 + junta * 0.1; img[Y0 + 122:] = beirada2
Image.fromarray(img.clip(0, 255).astype(np.uint8)).save(os.path.join(P, 'kit/chao.png'))

# ---------- chão de terra da vila (parte 1): mesmo método, cores de terra batida/areia tiradas dos tons de madeira clara ----------
terra = np.zeros((H, W, 3)); t_base = np.array([196, 180, 150.]); t_claro = np.array([210, 196, 166.])
t_mancha = np.array([176, 158, 128.]); t_mancha2 = np.array([154, 136, 108.]); t_pedra = np.array([140, 130, 118.])
terra[:] = t_base
m1 = ruido(W, H, [(15, 6, 1.0), (29, 9, .6), (43, 13, .35)], 11); m2 = ruido(W, H, [(21, 7, 1.0), (35, 11, .5)], 12)
terra[m2 > 0.6] = t_claro * 0.5 + t_base * 0.5; terra[m1 > 0.85] = t_mancha * 0.45 + t_base * 0.55; terra[m1 > 1.25] = t_mancha2 * 0.45 + t_base * 0.55
for y in range(H):                              # sulcos horizontais de carroça bem leves
    if y - Y0 in (22, 23, 70, 71): terra[y] = terra[y] * 0.92
rt = random.Random(9)
for _ in range(140):                             # pedrinhas
    x, y = rt.randrange(W), rt.randrange(Y0 + 4, Y0 + 112)
    terra[y, x] = t_pedra; terra[y, (x + 1) % W] = t_pedra * 0.85
for y in range(Y0):                                      # faixa à sombra das casas, clareando para a frente
    k = y / max(1, Y0 - 1); terra[y] = terra[y] * (k * 0.5) + t_mancha2 * 0.95 * (1 - k * 0.5)
terra[:3] = t_pedra * 0.8
for y in range(Y0, Y0 + 3): terra[y] = terra[y] * 0.6 + t_mancha2 * 0.4
terra[Y0 + 115:] = t_mancha2 * 0.8; terra[Y0 + 122:] = t_pedra * 0.6         # beirada
Image.fromarray(terra.clip(0, 255).astype(np.uint8)).save(os.path.join(P, 'kit/chao_terra.png'))

print('ok: longe', longe.shape, 'mureta', mur.shape, 'chao', img.shape, '+ chao_terra')
