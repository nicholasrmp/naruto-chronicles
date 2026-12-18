# Frente 1 — método híbrido de animação (poses do ChatGPT -> PixelLab animate_image -> tira do jogo).
#
#   python tools/personagens/hibrido.py poses <folha_KP.png> <pasta_saida> --poses N [--escala E | --altura-guarda 79] [--largura 192] [--assentar]
#       separa as poses-chave no tamanho do jogo (usa importar_folha_personagem.py) e grava pose_1.png ... pose_N.png
#   python tools/personagens/hibrido.py baixar <job_id> <pasta_saida> <prefixo> [--n 5]
#       baixa os quadros de um animate_image (índice 0 = quadro de entrada) como <prefixo>_0.png ...
#   python tools/personagens/hibrido.py montar <saida.png> <q1.png> <q2.png> ... [--assentar] [--limpar] [--largura 192]
#       monta a tira; com --assentar todo quadro encosta o ponto mais baixo em y=124
#   python tools/personagens/hibrido.py colar <tira.png> --largura W --fx assets/fx/<chave>.png --fxlarg FW --pares 11:0,12:1 [--ancora mao|costas] [--atras]
#       cola um efeito preso ao corpo (garra gigante na mão, rastro atrás do corpo) nos quadros pedidos da tira
#   python tools/personagens/hibrido.py painel <saida.png> <q1.png> ...    (prévia ampliada 2x em fundo verde)
#
# Regras (skill pixellab-pip, references/key-pose-animation.md): no texto do animate_image falar SÓ do movimento do corpo;
# nomear efeito (corte, chicote de cauda, clarão) faz o PixelLab inventar arcos e redemoinhos.
import argparse, os, subprocess, sys, urllib.request
from PIL import Image

AQUI = os.path.dirname(os.path.abspath(__file__))
RAIZ = os.path.dirname(os.path.dirname(AQUI))


def poses(a):
    os.makedirs(a.saida, exist_ok=True)
    tmp = os.path.join(a.saida, '_poses.png')
    cmd = [sys.executable, os.path.join(AQUI, 'importar_folha_personagem.py'), a.folha, tmp, '--quadros', str(a.poses),
           '--largura', str(a.largura), '--sem-rosa']
    if a.escala: cmd += ['--escala', str(a.escala)]
    elif a.altura_guarda: cmd += ['--altura-guarda', str(a.altura_guarda)]
    if a.assentar: cmd += ['--assentar']
    if a.ancora: cmd += ['--ancora', a.ancora]
    r = subprocess.run(cmd, capture_output=True, text=True, encoding='utf-8', errors='replace')
    print('\n'.join(l for l in r.stdout.splitlines() if 'Deprec' not in l))
    if r.returncode: print(r.stderr); sys.exit(1)
    im = Image.open(tmp).convert('RGBA'); W = a.largura
    for i in range(im.width // W):
        f = im.crop((i * W, 0, i * W + W, 128)); f.save(os.path.join(a.saida, f'pose_{i + 1}.png'))
        print(f'pose_{i + 1}', f.getchannel('A').getbbox())


def baixar(a):
    os.makedirs(a.saida, exist_ok=True)
    for i in range(a.n):
        url = f'https://api.pixellab.ai/mcp/images/{a.job}/download?index={i}'
        destino = os.path.join(a.saida, f'{a.prefixo}_{i}.png')
        urllib.request.urlretrieve(url, destino)
    print('ok', a.prefixo, a.n, 'quadros')


def assentado(f):
    b = f.getchannel('A').getbbox()
    if not b: return f
    dy = 124 - b[3]
    out = Image.new('RGBA', f.size, (0, 0, 0, 0))
    if dy >= 0: out.alpha_composite(f, (0, dy))
    else: out.alpha_composite(f.crop((0, -dy, f.width, f.height)), (0, 0))
    return out


def limpo(f, minimo=40):
    """Tira pixels soltos que o PixelLab às vezes deixa longe do boneco (riscos, letrinhas, faíscas)."""
    A = f.getchannel('A').load(); W, H = f.size
    vistos = set(); comps = []
    for y in range(H):
        for x in range(W):
            if A[x, y] and (x, y) not in vistos:
                pilha = [(x, y)]; vistos.add((x, y)); comp = []
                while pilha:
                    p = pilha.pop(); comp.append(p)
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            q = (p[0] + dx, p[1] + dy)
                            if 0 <= q[0] < W and 0 <= q[1] < H and q not in vistos and A[q]:
                                vistos.add(q); pilha.append(q)
                comps.append(comp)
    if not comps: return f
    maior = max(comps, key=len)
    x0 = min(p[0] for p in maior); x1 = max(p[0] for p in maior); y0 = min(p[1] for p in maior); y1 = max(p[1] for p in maior)
    out = f.copy(); px = out.load()
    for c in comps:
        if c is maior or len(c) >= minimo: continue
        if all(x0 - 2 <= p[0] <= x1 + 2 and y0 - 2 <= p[1] <= y1 + 2 for p in c): continue
        for p in c: px[p] = (0, 0, 0, 0)
    return out


def montar(a):
    ims = [Image.open(q).convert('RGBA') for q in a.quadros]
    W = a.largura
    tira = Image.new('RGBA', (W * len(ims), 128), (0, 0, 0, 0))
    for i, im in enumerate(ims):
        if im.size != (W, 128):
            c = Image.new('RGBA', (W, 128), (0, 0, 0, 0)); c.alpha_composite(im, ((W - im.width) // 2, 128 - im.height)); im = c
        if a.limpar: im = limpo(im)
        if a.assentar: im = assentado(im)
        tira.alpha_composite(im, (i * W, 0))
    tira.save(a.saida); print('tira', a.saida, len(ims), 'quadros de', W)


def colar(a):
    """Cola quadros de um efeito (assets/fx/<chave>.png) em quadros da tira, presos ao corpo.
    mao: a ponta esquerda do efeito encosta no pixel mais à frente do boneco (a mão estendida).
    costas: a ponta direita do efeito fica no centro do boneco, por trás dele (rastro de cometa)."""
    tira = Image.open(a.tira).convert('RGBA'); W = a.largura
    fx = Image.open(a.fx).convert('RGBA'); FW = a.fxlarg
    for par in a.pares.split(','):
        q, f = (int(v) for v in par.split(':'))
        corpo = tira.crop((q * W, 0, q * W + W, 128))
        ef = fx.crop((f * FW, 0, f * FW + FW, fx.height))
        eb = ef.getchannel('A').getbbox(); cb = corpo.getchannel('A').getbbox()
        if not eb or not cb: continue
        A = ef.getchannel('A').load(); C = corpo.getchannel('A').load()
        if a.ancora == 'mao':
            # mão = pixel opaco mais à direita entre o topo do corpo e 70% da altura (ignora pés)
            y0, y1 = cb[1], cb[1] + int((cb[3] - cb[1]) * 0.7)
            hx, hy = max(((x, y) for y in range(y0, y1) for x in range(W) if C[x, y] > 0), key=lambda p: p[0])
            ys = [y for y in range(ef.height) if A[eb[0], y] > 0] or [ef.height // 2]
            px, py = hx - eb[0] - 3, hy - (min(ys) + max(ys)) // 2
        else:
            xs = [x for x in range(ef.width) if any(A[x, y] for y in range(ef.height))]
            ys = [y for y in range(ef.height) if A[eb[2] - 1, y] > 0] or [ef.height // 2]
            cx, cy = (cb[0] + cb[2]) // 2, cb[1] + int((cb[3] - cb[1]) * 0.45)
            px, py = cx - eb[2], cy - (min(ys) + max(ys)) // 2
        px += a.dx; py += a.dy
        novo = Image.new('RGBA', (W, 128), (0, 0, 0, 0))
        tmp = Image.new('RGBA', (W + 2 * FW, 128 + 2 * ef.height), (0, 0, 0, 0)); tmp.alpha_composite(ef, (px + FW, py + ef.height))
        camada = tmp.crop((FW, ef.height, FW + W, ef.height + 128))
        if a.atras: novo.alpha_composite(camada); novo.alpha_composite(corpo)
        else: novo.alpha_composite(corpo); novo.alpha_composite(camada)
        tira.paste(novo, (q * W, 0))
    tira.save(a.saida or a.tira); print('colado', a.pares, '->', a.saida or a.tira)


def painel(a):
    ims = [Image.open(q).convert('RGBA') for q in a.quadros]
    W = max(i.width for i in ims); H = max(i.height for i in ims)
    c = Image.new('RGBA', (W * len(ims), H), (60, 70, 60, 255))
    for i, im in enumerate(ims): c.alpha_composite(im, (i * W, H - im.height))
    c.resize((c.width * 2, c.height * 2), Image.NEAREST).convert('RGB').save(a.saida); print('painel', a.saida)


ap = argparse.ArgumentParser(); sub = ap.add_subparsers(dest='cmd', required=True)
p = sub.add_parser('poses'); p.add_argument('folha'); p.add_argument('saida'); p.add_argument('--poses', type=int, required=True)
p.add_argument('--escala', type=float); p.add_argument('--altura-guarda', type=int); p.add_argument('--largura', type=int, default=192)
p.add_argument('--assentar', action='store_true'); p.add_argument('--ancora', choices=['auto', 'cabelo'])
p = sub.add_parser('baixar'); p.add_argument('job'); p.add_argument('saida'); p.add_argument('prefixo'); p.add_argument('--n', type=int, default=5)
p = sub.add_parser('montar'); p.add_argument('saida'); p.add_argument('quadros', nargs='+'); p.add_argument('--assentar', action='store_true')
p.add_argument('--limpar', action='store_true')
p.add_argument('--largura', type=int, default=192)
p = sub.add_parser('colar'); p.add_argument('tira'); p.add_argument('--largura', type=int, required=True); p.add_argument('--fx', required=True)
p.add_argument('--fxlarg', type=int, required=True); p.add_argument('--pares', required=True, help='quadroTira:quadroFx,...')
p.add_argument('--ancora', choices=['mao', 'costas'], default='mao'); p.add_argument('--atras', action='store_true')
p.add_argument('--dx', type=int, default=0); p.add_argument('--dy', type=int, default=0); p.add_argument('--saida')
p = sub.add_parser('painel'); p.add_argument('saida'); p.add_argument('quadros', nargs='+')
a = ap.parse_args()
{'poses': poses, 'baixar': baixar, 'montar': montar, 'painel': painel, 'colar': colar}[a.cmd](a)
