# Frente 1 — recorta as vistas de uma folha de referência (ChatGPT/Gemini: 4 vistas lado a lado em fundo magenta #FF00FF)
# e grava cada uma em PNG com fundo transparente, na escala pedida. Não gasta PixelLab.
# uso: python tools/personagens/recortar_vistas.py "<folha.png>" <id> [--lado 256] [--nomes frente,direita,costas,esquerda]
# saída: assets/characters/<id>/_referencia/vista_<nome>.png (quadrado --lado, figura centrada, pés a 4 px da base)
#        + folha_4vistas.png (cópia da folha) e imprime a altura da figura em cada vista.
import os, sys, shutil
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def eh_fundo(r, g, b):
    # família do magenta: vermelho e azul altos, verde baixo
    return r > 150 and b > 150 and g < 110 and abs(r - b) < 90


def main():
    args = sys.argv[1:]
    folha, pid = args[0], args[1]
    lado = int(args[args.index('--lado') + 1]) if '--lado' in args else 256
    nomes = (args[args.index('--nomes') + 1] if '--nomes' in args else 'frente,direita,costas,esquerda').split(',')
    im = Image.open(folha).convert('RGBA')
    w, h = im.size
    px = im.load()
    for y in range(h):
        for x in range(w):
            r, g, b, a = px[x, y]
            if eh_fundo(r, g, b):
                px[x, y] = (0, 0, 0, 0)
    alfa = im.getchannel('A')
    ap = alfa.load()
    cheias = [sum(1 for y in range(h) if ap[x, y]) > 2 for x in range(w)]
    faixas, ini = [], None
    for x, c in enumerate(cheias + [False]):
        if c and ini is None:
            ini = x
        elif not c and ini is not None:
            if x - ini > 40:
                faixas.append((ini, x))
            ini = None
    # junta faixas separadas por menos de 12 px (arma solta ao lado do corpo)
    juntas = []
    for f in faixas:
        if juntas and f[0] - juntas[-1][1] < 12:
            juntas[-1] = (juntas[-1][0], f[1])
        else:
            juntas.append(f)
    if len(juntas) != len(nomes):
        print('ATENÇÃO: achei', len(juntas), 'figuras, esperava', len(nomes), juntas)
    dest = os.path.join(RAIZ, 'assets', 'characters', pid, '_referencia')
    os.makedirs(dest, exist_ok=True)
    shutil.copyfile(folha, os.path.join(dest, 'folha_4vistas.png'))
    alt_max = max(im.crop((a, 0, b, h)).getbbox()[3] - im.crop((a, 0, b, h)).getbbox()[1] for a, b in juntas)
    larg_max = max(b - a for a, b in juntas)
    escala = min((lado - 8) / alt_max, (lado - 8) / larg_max)
    for nome, (a, b) in zip(nomes, juntas):
        c = im.crop((a, 0, b, h))
        bb = c.getbbox()
        c = c.crop(bb)
        nw, nh = max(1, round(c.width * escala)), max(1, round(c.height * escala))
        c = c.resize((nw, nh), Image.LANCZOS)
        quadro = Image.new('RGBA', (lado, lado), (0, 0, 0, 0))
        quadro.alpha_composite(c, ((lado - nw) // 2, lado - 4 - nh))
        quadro.save(os.path.join(dest, f'vista_{nome}.png'))
        print(pid, nome, 'colunas', a, b, 'figura', f'{nw}x{nh}')


if __name__ == '__main__':
    main()
