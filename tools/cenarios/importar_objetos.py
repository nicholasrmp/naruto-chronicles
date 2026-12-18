# FRENTE CENÁRIOS — importa objetos de cenário gerados no ChatGPT (fundo magenta): separa as peças de uma folha pelas faixas vazias,
# tira o fundo e reduz cada peça para o tamanho do jogo.
# Uso: python tools/cenarios/importar_objetos.py <imagem> <destino_dir> nome1:LxA [nome2:LxA ...] [--cores 40] [--gap 24]
#   As peças são lidas da esquerda para a direita; cada nome recebe uma (na ordem). Saída: <destino_dir>/<nome>.png aparado.
#
# Recorte PRÓPRIO (não usa o do importador de efeitos da Frente 1): aquele apaga toda a "família do magenta" (verde baixo, vermelho≈azul),
# o que também apagava o contorno marrom-escuro e as sombras da madeira/folhagem e abria buracos nos objetos (2026-12-03).
# Aqui só é fundo o magenta de verdade (perto de #FF00FF) e a franja rosada colada nele.
import os, sys, argparse
import numpy as np
from PIL import Image
from scipy import ndimage

ap = argparse.ArgumentParser(); ap.add_argument('imagem'); ap.add_argument('destino'); ap.add_argument('pecas', nargs='+')
ap.add_argument('--cores', type=int, default=40); ap.add_argument('--gap', type=int, default=24)
ap.add_argument('--tira', type=int, default=0, help='folha de animação com N quadros: um único nome:LxA = tamanho máximo do quadro')
ap.add_argument('--celula', action='store_true', help='com --tira: corta em N colunas iguais e mantém a posição do desenho na célula (efeito que sobe/anda)')
ap.add_argument('--registrar', default=None, help='com --tira: registra em data/fx/assets.json como "fx:<valor>" (fps/laço/âncora abaixo)')
ap.add_argument('--fps', type=int, default=10); ap.add_argument('--laco', action='store_true'); ap.add_argument('--ancora', default='base')
a = ap.parse_args()
im = Image.open(a.imagem).convert('RGB'); A = np.array(im).astype(float)


def mascara_fundo(P):
    r, g, b = P[..., 0], P[..., 1], P[..., 2]
    dist = np.sqrt((r - 255) ** 2 + g ** 2 + (b - 255) ** 2)
    bg = dist < 120
    # franja: até 3 px colados no fundo, ainda rosados (mistura com o magenta) — só pixels claros/saturados, nunca o contorno escuro
    for _ in range(3):
        viz = ndimage.binary_dilation(bg) & ~bg
        rosa = viz & (r > 120) & (b > 110) & (g < np.minimum(r, b) - 40)
        if not rosa.any(): break
        bg = bg | rosa
    return bg


fg = ~mascara_fundo(A)


def reduzir(rgb, al, esc):
    nw, nh = max(1, round(rgb.shape[1] * esc)), max(1, round(rgb.shape[0] * esc))
    pm = Image.fromarray(np.dstack([rgb * al[..., None], al * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    red = np.array(pm.resize((nw, nh), Image.BOX)).astype(float)
    alfa = red[..., 3] / 255
    cor = np.where(alfa[..., None] > 0, red[..., :3] / np.maximum(alfa[..., None], 1e-6), 0)
    return np.dstack([cor.clip(0, 255), np.where(alfa >= 0.5, 255, 0)]).astype(np.uint8)


if a.tira:
    import json
    nome, tam = a.pecas[0].split(':'); L, H = map(int, tam.split('x')); N = a.tira
    W = A.shape[1]
    if a.celula:
        cols = [(round(i * W / N), round((i + 1) * W / N)) for i in range(N)]
    else:
        c = fg.sum(0) > 2; runs, x = [], 0
        while x < len(c):
            if c[x]:
                s0 = x
                while x < len(c) and c[x]: x += 1
                runs.append([s0, x])
            else: x += 1
        gr = [runs[0]]
        for rr in runs[1:]:
            if rr[0] - gr[-1][1] < a.gap: gr[-1][1] = rr[1]
            else: gr.append(rr)
        cols = sorted(sorted(gr, key=lambda g2: g2[1] - g2[0], reverse=True)[:N])
    ys = np.where(np.any([fg[:, x0:x1].any(1) for x0, x1 in cols], axis=0))[0]
    y0, y1 = ys.min(), ys.max() + 1
    caixas = []
    for x0, x1 in cols:
        xs = np.where(fg[y0:y1, x0:x1].any(0))[0]
        caixas.append((x0 + xs.min(), x0 + xs.max() + 1) if not a.celula else (x0, x1))
    wmax = max(b - a0 for a0, b in caixas)
    esc = min(L / wmax, H / (y1 - y0))
    quadros = [reduzir(A[y0:y1, x0:x1], fg[y0:y1, x0:x1].astype(float), esc) for x0, x1 in caixas]
    qw, qh = max(q.shape[1] for q in quadros), max(q.shape[0] for q in quadros)
    folha = np.zeros((qh, qw * N, 4), np.uint8)
    for i, q in enumerate(quadros):
        ox = i * qw + (qw - q.shape[1]) // 2; oy = qh - q.shape[0]
        folha[oy:oy + q.shape[0], ox:ox + q.shape[1]] = q
    img = Image.fromarray(folha, 'RGBA')
    rgbq = img.convert('RGB').quantize(colors=a.cores, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    img = Image.fromarray(np.dstack([np.array(rgbq), folha[..., 3]]), 'RGBA')
    os.makedirs(a.destino, exist_ok=True); caminho = os.path.join(a.destino, nome + '.png'); img.save(caminho)
    print(nome, 'quadro', qw, 'x', qh, 'x', N)
    if a.registrar:
        RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
        jf = os.path.join(RAIZ, 'data/fx/assets.json'); d = json.load(open(jf, encoding='utf-8'))
        d.setdefault('folhas', {})['fx:' + a.registrar] = {'imagem': os.path.relpath(caminho, RAIZ).replace(os.sep, '/'), 'larguraQuadro': qw,
            'alturaQuadro': qh, 'quadros': N, 'fps': a.fps, 'laco': a.laco, 'ancora': a.ancora}
        open(jf, 'w', encoding='utf-8', newline=chr(10)).write(json.dumps(d, ensure_ascii=False, indent=2) + chr(10)); print('registrado fx:' + a.registrar)
    sys.exit(0)
col = fg.sum(0) > 2
runs, x = [], 0
while x < len(col):
    if col[x]:
        s = x
        while x < len(col) and col[x]: x += 1
        runs.append([s, x])
    else: x += 1
grupos = [runs[0]]
for rr in runs[1:]:
    if rr[0] - grupos[-1][1] < a.gap: grupos[-1][1] = rr[1]
    else: grupos.append(rr)
grupos = sorted(grupos, key=lambda gg: gg[1] - gg[0], reverse=True)[:len(a.pecas)]
grupos.sort()
usar_regioes = len(grupos) < len(a.pecas)
if usar_regioes:
    # peças que se sobrepõem na horizontal (ex.: galho no alto e moita embaixo): separa por região conectada
    labR, nR = ndimage.label(ndimage.binary_dilation(fg, iterations=6))
    tams = ndimage.sum(fg, labR, range(1, nR + 1))
    maiores = sorted(range(1, nR + 1), key=lambda i: tams[i - 1], reverse=True)[:len(a.pecas)]
    if len(maiores) < len(a.pecas): sys.exit(f'achei {len(maiores)} peças, esperava {len(a.pecas)}')
    regioes = sorted(maiores, key=lambda i: np.where(labR == i)[1].mean())
    grupos = []
    for i in regioes:
        xs_ = np.where((labR == i).any(0))[0]; grupos.append([xs_.min(), xs_.max() + 1, i])
os.makedirs(a.destino, exist_ok=True)
for gr_, spec in zip(grupos, a.pecas):
    x0, x1 = gr_[0], gr_[1]
    nome, tam = spec.split(':'); L, H = map(int, tam.split('x'))
    sub = fg[:, x0:x1] & ((labR[:, x0:x1] == gr_[2]) if usar_regioes else True)
    # tira ciscos soltos (componentes minúsculos longe do objeto)
    lab, n = ndimage.label(sub, structure=np.ones((3, 3)))
    if n > 1:
        t = ndimage.sum(sub, lab, range(1, n + 1)); sub = np.isin(lab, [i + 1 for i, v in enumerate(t) if v >= max(30, t.max() * 0.002)])
    ys, xs = np.where(sub)
    y0, y1, xa, xb = ys.min(), ys.max() + 1, xs.min() + x0, xs.max() + 1 + x0
    rgb = A[y0:y1, xa:xb]; al = sub[y0:y1, xs.min():xs.max() + 1].astype(float)
    esc = min(L / rgb.shape[1], H / rgb.shape[0])
    nw, nh = max(1, round(rgb.shape[1] * esc)), max(1, round(rgb.shape[0] * esc))
    # redução por área com alfa pré-multiplicado (a borda não escurece nem puxa o magenta)
    pm = Image.fromarray(np.dstack([rgb * al[..., None], al * 255]).clip(0, 255).astype(np.uint8), 'RGBA')
    red = np.array(pm.resize((nw, nh), Image.BOX)).astype(float)
    alfa = red[..., 3] / 255
    cor = np.where(alfa[..., None] > 0, red[..., :3] / np.maximum(alfa[..., None], 1e-6), 0)
    opaco = alfa >= 0.5
    saida = np.dstack([cor.clip(0, 255), np.where(opaco, 255, 0)]).astype(np.uint8)
    out = Image.fromarray(saida, 'RGBA')
    # paleta única por peça (sem pontilhado), mantendo o alfa
    q = out.convert('RGB').quantize(colors=a.cores, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    out = Image.fromarray(np.dstack([np.array(q), saida[..., 3]]), 'RGBA')
    bb = out.getbbox(); out = out.crop(bb)
    out.save(os.path.join(a.destino, nome + '.png')); print(nome, out.size)
