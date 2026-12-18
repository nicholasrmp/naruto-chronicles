# FRENTE CENÁRIOS — paredão LONGO sem repetição visível (pedido do usuário, 2026-12-04: "cuidado com a repetição dos mapas, para não dar a
# sensação que está espelhado"). Em vez de repetir um módulo curto (a mesma árvore a cada 480 px) ou espelhar, emenda várias faixas DIFERENTES:
#   - a âncora do PixelLab (pro_N.png, 640×360)  e/ou
#   - as outras versões do ChatGPT da mesma cena (grátis): reduzidas a 640 px de largura (escala uniforme), alinhadas pela linha da base e
#     com cor e paleta casadas com as da âncora.
# Cada junta é uma mistura de F=64 px; a última peça se mistura na primeira (laço): o período é a soma das larguras menos as juntas.
# Uso: python tools/cenarios/kit_faixa_longa.py <fase> <sufixo> <baseA> <peça> <peça> ...
#   peça = pro:<ancora.png em assets/stages/<fase>/ancora>[:x0:x1]            (a 1ª peça deve ser uma "pro"; a base é <baseA>)
#        | gpt:<png do ChatGPT a partir da raiz>[:x0:x1]                      (a base é achada pela cor: onde as árvores viram o chão marrom)
#   x0:x1 = colunas (em 640 px) que entram; sem elas, entra a largura toda.
# Saída: assets/stages/<fase>/kit/mata<sufixo>.png (altura 198). No JSON: loop = largura da imagem, xFim = largura da parte.
import os, sys
import numpy as np
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
fase, suf, baseA = sys.argv[1], sys.argv[2], int(sys.argv[3])
specs = sys.argv[4:]
P = os.path.join(RAIZ, 'assets/stages', fase); K = os.path.join(P, 'kit')
F = 64


def achar_base(a):
    """1º: a linha escura e lisa que separa o paredão do chão (desvio ≈ 0) entre 52% e 72% da altura; 2º: onde o chão marrom (R>G) começa."""
    H = a.shape[0]
    desv = a.std(axis=1).mean(axis=1)
    lo, hi = int(H * 0.52), int(H * 0.72)
    y = lo + int(np.argmin(desv[lo:hi]))
    if desv[y] < 6: return y
    r, g = a[..., 0].mean(1), a[..., 1].mean(1)
    for y in range(a.shape[0] // 2, a.shape[0] - 12):
        if all(r[y + k] > g[y + k] + 6 for k in range(10)): return y
    return int(a.shape[0] * 0.6)


def carregar(spec):
    tipo, resto = spec.split(':', 1)
    partes = resto.split(':')
    nome = partes[0] if len(partes[0]) > 1 and not partes[0][1] == ':' else partes[0]
    # caminhos do Windows com "C:" não são usados: sempre a partir da raiz
    x0, x1 = (int(partes[1]), int(partes[2])) if len(partes) >= 3 else (0, 640)
    if tipo == 'pro':
        a = np.array(Image.open(os.path.join(P, 'ancora', nome)).convert('RGB')).astype(float)
        f = a[baseA - 198:baseA]
    else:
        im = Image.open(os.path.join(RAIZ, nome)).convert('RGB')
        a = np.array(im.resize((640, round(im.height * 640 / im.width)), Image.BOX)).astype(float)
        b = achar_base(a)
        f = a[b - 198:b] if b >= 198 else np.vstack([np.repeat(a[:1], 198 - b, 0), a[:b]])
        print('gpt', os.path.basename(nome), 'base', b)
    return tipo, f, f[:, x0:x1]


pecas = [carregar(s) for s in specs]
SO_REFERENCIA = specs[0].endswith(':0:0')                # "pro:x.png:0:0" = a âncora só empresta a cor/paleta; as faixas são todas do ChatGPT
assert pecas[0][0] == 'pro', 'a primeira peça tem de ser a âncora do PixelLab'
ref = pecas[0][1]


def casar(f):
    out = f.copy()
    for c in range(3):
        m, s = f[..., c].mean(), f[..., c].std() + 1e-6
        out[..., c] = (f[..., c] - m) / s * ref[..., c].std() + ref[..., c].mean()
    return out.clip(0, 255)


pal_im = Image.fromarray(ref.astype(np.uint8)).quantize(colors=56, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
q = lambda f: np.array(Image.fromarray(f.astype(np.uint8)).quantize(palette=pal_im, dither=Image.Dither.NONE).convert('RGB')).astype(float)
faixas = []
for i, (tipo, full, rec) in enumerate(pecas):
    if i == 0 and SO_REFERENCIA: continue
    if tipo == 'gpt':
        # casa a cor com a faixa inteira (estatística estável) e aplica o recorte depois
        x0 = full.shape[1] - rec.shape[1] if False else None
        rec = q(casar(rec))
    faixas.append(rec)

n = len(faixas)
larg = [f.shape[1] for f in faixas]
W = sum(l - F for l in larg)                           # período do laço
t = np.linspace(0, 1, F)[None, :, None]
tela = np.zeros((198, W + F, 3))
x = 0
for i, f in enumerate(faixas):
    l = f.shape[1]
    tela[:, x:x + l] = f
    if i > 0: tela[:, x:x + F] = faixas[i - 1][:, -F:] * (1 - t) + f[:, :F] * t
    x += l - F
saida = tela[:, :W].copy()
saida[:, :F] = tela[:, W:W + F] * (1 - t) + tela[:, :F] * t
Image.fromarray(saida.clip(0, 255).astype(np.uint8)).save(os.path.join(K, f'mata{suf}.png'))
print(fase, f'mata{suf}.png', saida.shape[1], 'x', saida.shape[0], f'({n} peças, período {W} px)')
