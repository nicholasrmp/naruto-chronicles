# FRENTE CENÁRIOS — completa a base de um sprite cortado reto na borda (serpente colossal): cada trecho apoiado no chão ganha
# a metade de baixo arredondada (escamas refletidas, sombreadas) e contorno. Vale para todas as folhas, que ficam mais altas.
# Uso: python tools/cenarios/completar_base.py <id> <altura_nova>   (sempre parte de assets/characters/<id>/_antigo/antes_base/)
import json, os, shutil, sys
import numpy as np
from PIL import Image
from scipy.ndimage import binary_closing, label

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
ident, nova = sys.argv[1], int(sys.argv[2])
P = os.path.join(RAIZ, 'assets', 'characters', ident)
J = os.path.join(RAIZ, 'data', 'characters', ident + '.json')
guarda = os.path.join(P, '_antigo', 'antes_base')
os.makedirs(guarda, exist_ok=True)
if not os.path.exists(os.path.join(guarda, ident + '.json')):
    shutil.copy(J, guarda)
d = json.load(open(os.path.join(guarda, ident + '.json'), encoding='utf-8'))
velha = d['folhas']['parado']['alturaQuadro']
pe_velho = None

def completar(q, pe):
    """q: quadro RGBA já no tamanho novo; pe: última linha desenhada (o corte)."""
    cheio = binary_closing(q[pe - 2:pe + 1, :, 3].max(0) > 128, structure=np.ones(5))
    x, larg = 0, q.shape[1]
    while x < larg:
        if not cheio[x]:
            x += 1; continue
        fim = x
        while fim < larg and cheio[fim]:
            fim += 1
        r = (fim - x) / 2; c = x + r - 0.5
        fundo = min(nova - 1 - pe - 1, max(4, r * 0.6))
        luz = q[pe - 1:pe + 1, x:fim, :3].astype(int).max(0)
        claro = (luz[:, 0] > 140) & (luz[:, 1] > 125) & (q[pe, x:fim, 3] > 128)
        claro = binary_closing(np.pad(claro, 8), structure=np.ones(9))[8:-8]
        marcas, qtd = label(claro)
        barriga = None                                                # só a maior faixa clara é a barriga (brilho de escama não conta)
        if qtd:
            tam = np.bincount(marcas.ravel()); tam[0] = 0
            if tam.max() >= 16:
                xs = np.where(marcas == tam.argmax())[0]
                barriga = (x + int(xs.min()), x + int(xs.max()))
                amostra_ = q[pe - 6:pe + 1, barriga[0]:barriga[1] + 1, :3].reshape(-1, 3)
                cor_creme = np.percentile(amostra_[amostra_.sum(1) > 380], 60, axis=0)
        for col in range(x, fim):
            u = min(1.0, abs(col - c) / r)
            n = int(round(fundo * (1 - u ** 2.6) ** (1 / 2.6)))
            no_chao = q[pe, col, 3] > 128
            j = int(round(3.5 + 2.5 * np.sin(col / 4.3) + np.sin(col / 1.9))) if no_chao else 0   # emenda ondulada das escamas
            for k in range(-j, n + 1):
                t = max(k, 0) / max(n, 1)
                placa = False
                if barriga:                                           # a barriga afina e curva para dentro da volta
                    larg_ = barriga[1] - barriga[0]
                    esq_ = barriga[0] + t ** 1.4 * larg_ * 0.55
                    dir_ = barriga[1] - t ** 2.2 * larg_ * 0.18
                    placa = esq_ <= col <= dir_
                if placa:
                    u_ = (col - (esq_ + dir_) / 2) / max(1.0, (dir_ - esq_) / 2)
                    if k < 0:
                        continue
                    cor = cor_creme * (1 - 0.18 * u_ * u_)
                    if (k + int(round(5 * (1 - u_ * u_)))) % 9 == 0:  # placas em arco, como as de cima
                        cor = cor * 0.62
                    if col - esq_ < 1.5:
                        cor = np.array((40, 30, 32.0))
                else:
                    cor = escamas[(k + 6) % escamas.shape[0], (col + 17 * (col // 31)) % escamas.shape[1]].astype(float)
                cor = cor * (1 - 0.45 * max(k, 0) / max(n, 1))
                q[pe + k, col] = (*cor.clip(0, 255).astype(np.uint8), 255)
            q[min(nova - 1, pe + n + 1), col] = (28, 20, 24, 255)    # contorno
        x = fim
    return q

ref = np.array(Image.open(os.path.join(guarda, 'parado.png') if os.path.exists(os.path.join(guarda, 'parado.png')) else os.path.join(P, 'parado.png')).convert('RGBA'))
escamas = ref[112:136, 24:68, :3].copy()                             # recorte só de escamas do rolo
for nome, f in d['folhas'].items():
    arq = os.path.join(RAIZ, f['imagem'])
    origem = os.path.join(guarda, nome + '.png')
    if not os.path.exists(origem):
        shutil.copy(arq, origem)
    a = np.array(Image.open(origem).convert('RGBA'))
    w, h = f['larguraQuadro'], f['alturaQuadro']
    if pe_velho is None:
        pe_velho = int(np.where((a[..., 3] > 128).any(1))[0].max())
    n = a.shape[1] // w
    tira = np.zeros((nova, a.shape[1], 4), np.uint8)
    tira[:h] = a
    for k in range(n):
        completar(tira[:, k * w:(k + 1) * w], pe_velho)
    Image.fromarray(tira).save(arq)
    f['alturaQuadro'] = nova
    print(nome, n, 'quadros', w, 'x', nova)

novo_pe = int(np.where((np.array(Image.open(os.path.join(RAIZ, d['folhas']['parado']['imagem'])))[..., 3] > 128).any(1))[0].max())
d['desenho']['origemY'] = round((novo_pe + 1) / nova, 5)
json.dump(d, open(J, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('pé', pe_velho, '->', novo_pe, 'origemY', d['desenho']['origemY'])
