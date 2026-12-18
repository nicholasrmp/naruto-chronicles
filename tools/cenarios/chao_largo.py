# FRENTE CENÁRIOS — chão "largo" (rodada 2 dos juízes: "as mesmas manchas de terra no mesmo lugar em toda captura").
# Para cada chão de fase (kit/chao*.png) grava <nome>_largo.png = [chão | chão espelhado]: as duas emendas são perfeitas (espelho)
# e as manchas não voltam no mesmo lugar a cada ladrilho. O JSON passa a usar o _largo.
# Uso: python tools/cenarios/chao_largo.py <fase> [<fase> ...]
import os, sys, json, glob
import numpy as np
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
import zlib


def montar_largo(a, nome):
    # 2026-12-05 (usuário: "texturas repetidas em vários mapas nessas coordenadas"): o chão largo era [chão | espelho] (borboleta simétrica, a mesma mancha na mesma
    # coordenada em todas as partes). Agora: 1) o chão vira um ladrilho periódico (as 64 colunas finais se misturam com as iniciais); 2) o largo tem 3 trechos desse ladrilho
    # com deslocamentos e espelhamentos DIFERENTES por arquivo (semente = nome), emendados por misturas de 64 px (o último volta ao primeiro): período ≈ 3× o chão, sem simetria.
    F = 64; W = a.shape[1]; n = W - F
    t = np.linspace(0, 1, F)[None, :, None]
    base = a[:, :n, :].astype(float)
    base[:, :F] = a[:, :F] * t + a[:, n:n + F] * (1 - t)
    rng = np.random.default_rng(zlib.crc32(nome.encode()))
    desl = [int(rng.integers(0, n)) for _ in range(3)]
    flip = [bool(rng.integers(0, 2)), True, bool(rng.integers(0, 2))]
    if flip[0] == flip[1]: flip[1] = not flip[0]
    seg = [(base[:, ::-1] if f else base) for f in flip]
    L = 3 * n; X = np.arange(L)
    G = [seg[k][:, (X + desl[k]) % n] for k in range(3)]
    out = np.zeros((a.shape[0], L, a.shape[2]))
    h = 32
    for x0 in range(3):
        lo, hi = x0 * n, (x0 + 1) * n
        out[:, lo:hi] = G[x0][:, lo:hi]
    for j in range(3):                                       # emenda em x = j*n (j=0 é a volta do último para o primeiro)
        b = j * n; ant, prox = G[(j - 1) % 3], G[j]
        for k in range(-h, h):
            x = (b + k) % L; w = (k + h + 0.5) / (2 * h)
            xa = (b + k) % L
            out[:, x] = ant[:, xa] * (1 - w) + prox[:, xa] * w
    return out.clip(0, 255).astype(np.uint8)
for fase in sys.argv[1:]:
    K = os.path.join(RAIZ, 'assets/stages', fase, 'kit')
    F = os.path.join(RAIZ, 'data/stages', fase + '.json')
    d = json.load(open(F, encoding='utf-8'))
    feitos = {}
    for p in d.get('partes', []):
        for c in p.get('camadas', []):
            img = c.get('imagem', '')
            nome = os.path.basename(img)
            if not nome.startswith('chao') or c.get('repetir') is False: continue
            if nome.endswith('_largo.png'): img = img[:-10] + '.png'          # refaz a partir do original
            if img not in feitos:
                a = np.array(Image.open(os.path.join(RAIZ, img)).convert('RGBA'))
                largo = montar_largo(a, img)
                novo = img[:-4] + '_largo.png'
                Image.fromarray(largo).save(os.path.join(RAIZ, novo)); feitos[img] = novo
                print(fase, nome, '->', os.path.basename(novo), largo.shape[1], 'px')
            c['imagem'] = feitos[img]
    json.dump(d, open(F, 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=2)
