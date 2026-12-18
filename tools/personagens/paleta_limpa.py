# Frente 1 — devolve à paleta limpa os quadros "reamostrados" (vindos do ChatGPT reduzidos com suavização: 1000+ cores, contorno mole).
#
#   python tools/personagens/paleta_limpa.py <tira.png> --largura W [--altura 128] [--limite 300] [--extra outra_tira.png:W ...] [--saida x.png]
#
# Paleta = cores dos quadros limpos (menos de --limite cores) da própria tira + das tiras --extra. Cada pixel de um quadro sujo vai para a
# cor mais próxima da paleta (distância com peso de luminância); alfa vira 0 ou 255. Quadros limpos não mudam.
import argparse
from PIL import Image


def cores(fr):
    return {p[:3] for p in fr.getdata() if p[3]}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('tira'); ap.add_argument('--largura', type=int, required=True); ap.add_argument('--altura', type=int, default=128)
    ap.add_argument('--limite', type=int, default=300); ap.add_argument('--extra', nargs='*', default=[]); ap.add_argument('--saida')
    a = ap.parse_args()
    im = Image.open(a.tira).convert('RGBA'); W, H = a.largura, a.altura
    quadros = [im.crop((q * W, 0, q * W + W, H)) for q in range(im.width // W)]
    pal = set(); sujos = []
    for i, fr in enumerate(quadros):
        c = cores(fr)
        if len(c) < a.limite: pal |= c
        else: sujos.append(i)
    for e in a.extra:
        caminho, ew = e.rsplit(':', 1); ew = int(ew); ei = Image.open(caminho).convert('RGBA')
        for q in range(ei.width // ew):
            c = cores(ei.crop((q * ew, 0, q * ew + ew, ei.height)))
            if len(c) < a.limite: pal |= c
    pal = list(pal); cache = {}

    def perto(c):
        if c not in cache:
            r, g, b = c
            cache[c] = min(pal, key=lambda p: 3 * (p[0] - r) ** 2 + 4 * (p[1] - g) ** 2 + 2 * (p[2] - b) ** 2)
        return cache[c]

    for i in sujos:
        px = quadros[i].load()
        for y in range(H):
            for x in range(W):
                r, g, b, al = px[x, y]
                px[x, y] = (0, 0, 0, 0) if al < 128 else perto((r, g, b)) + (255,)
        im.paste(quadros[i], (i * W, 0))
    im.save(a.saida or a.tira)
    print(f'{a.tira}: paleta {len(pal)} cores; quadros refeitos {sujos}')


main()
