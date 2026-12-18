# Frente 1 — monta a tira "henge" do Naruto (golpe "Henge: Distração", o lugar do Oiroke no Jutsu do NTSD) e o efeito fx:coracao.
# A transformação é a versão VESTIDA (macacão laranja fechado, maria-chiquinha, piscada e V com a mão): decisão do usuário em 2026-12-03,
# depois de eu recusar a versão nua do anime. Origem: ChatGPT ("efeitos personagens/37. henge_vestida.png") -> image_to_pixelart 64x96
# -> animate_image_pixminimax 4 quadros (assets/characters/naruto/_referencia/henge/anim_0..4.png, 128x128, pés na linha 124).
# uso: python tools/personagens/montar_henge.py   (depois rode montar_folhas.py: a entrada "henge" do mapa é uma tira "pronta")
# Quadros (160x128, pés em 124): 0 selo do Naruto (some na fumaça do começo do golpe) · 1-4 a transformação (olha, pisca, acena) ·
# 5 guarda do Naruto (aparece atrás da fumaça de volta, campo "fumacaFim" do golpe).
import os, sys
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from montar_folhas import limpar_soltos

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PERS = os.path.join(RAIZ, 'assets', 'characters', 'naruto')
REF = os.path.join(PERS, '_referencia', 'henge')
L, A = 160, 128


def quadro_da_tira(nome, i):
    return Image.open(os.path.join(PERS, nome + '.png')).convert('RGBA').crop((i * L, 0, (i + 1) * L, A))


def transformada(i):
    im = Image.open(os.path.join(REF, f'anim_{i}.png')).convert('RGBA')
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a < 128 or (r > 90 and b > 90 and g < min(r, b) * 0.6 and abs(r - b) < 80):     # semitransparente ou resto roxo/magenta do fundo
                px[x, y] = (0, 0, 0, 0)
            else:
                px[x, y] = (r, g, b, 255)
    limpar_soltos(im)
    q = Image.new('RGBA', (L, A), (0, 0, 0, 0))
    q.alpha_composite(im, ((L - im.width) // 2, 0))
    return q


def tira_henge():
    quadros = [quadro_da_tira('jutsu_curto', 2), transformada(0), transformada(1), transformada(3), transformada(4), quadro_da_tira('parado', 0)]
    t = Image.new('RGBA', (L * len(quadros), A), (0, 0, 0, 0))
    for i, q in enumerate(quadros):
        t.alpha_composite(q, (i * L, 0))
        print('henge q%d' % i, q.getbbox())
    dest = os.path.join(RAIZ, 'tools', 'personagens', 'retoques', 'naruto', 'henge.png')
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    t.save(dest)
    print('gravado', os.path.relpath(dest, RAIZ))


CORACAO = ['..XX...XX..',
           '.XooX.XooX.',
           'XowooXoooX.',
           'XowoooooooX',
           'XooooooooX.',
           '.XoooooooX.',
           '..XoooooX..',
           '...XoooX...',
           '....XoX....',
           '.....X.....']


def fx_coracao():           # 8 quadros de 24x40: o coração estala (pequeno -> cheio), sobe e se desfaz em pontos
    W, H, N = 24, 40, 8
    cores = {'X': (110, 16, 48, 255), 'o': (255, 92, 138, 255), 'w': (255, 214, 226, 255)}
    t = Image.new('RGBA', (W * N, H), (0, 0, 0, 0))
    for i in range(N):
        y0 = 26 - i * 3                      # sobe 3 px por quadro
        linhas = CORACAO
        if i == 0:                           # estalo: versão pequena
            linhas = ['.X.X.', 'XoXoX', 'XoooX', '.XoX.', '..X..']
        for yy, lin in enumerate(linhas):
            for xx, c in enumerate(lin):
                if c == '.':
                    continue
                if i >= 6 and (xx * 7 + yy * 3 + i) % (3 if i == 6 else 2) == 0:    # desfaz: some por erosão em xadrez
                    continue
                if i == 7 and c == 'o' and (xx + yy) % 2:
                    continue
                t.putpixel((i * W + (W - len(lin)) // 2 + xx, y0 + yy), cores[c])
    dest = os.path.join(RAIZ, 'assets', 'fx', 'coracao.png')
    t.save(dest)
    print('gravado', os.path.relpath(dest, RAIZ), t.size)


if __name__ == '__main__':
    tira_henge()
    fx_coracao()
