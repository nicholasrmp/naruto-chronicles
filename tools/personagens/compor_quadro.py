# Frente 1 — monta à mão um quadro de pose (ex.: acerto de golpe) a partir da guarda, colando pedaços de outros quadros.
# Sem gasto de PixelLab. Serve para manter o tronco da guarda no quadro de contato (o gerador virava o tronco de costas).
# uso: python tools/personagens/compor_quadro.py <receita.json> [--ver saida_ampliada.png]
# receita: {"base": png, "saida": png,
#           "apagar": [[x0,y0,x1,y1], ...],                      (retângulos, fim exclusivo)
#           "colar": [{"de": png, "ret": [x0,y0,x1,y1], "dx": 0, "dy": 0, "espelhar": false}, ...],  (só pixels opacos)
#           "contorno": [[x,y], ...] , "cor_contorno": [r,g,b],   (pixels de contorno a acrescentar)
#           "bordear": [[x0,y0,x1,y1]], "pintar": [[x,y,r,g,b]]}
import json, sys
from PIL import Image


def abrir(c):
    return Image.open(c).convert('RGBA')


def main():
    r = json.load(open(sys.argv[1], encoding='utf-8'))
    im = abrir(r['base'])
    px = im.load()
    for x0, y0, x1, y1 in r.get('apagar', []):
        for y in range(y0, y1):
            for x in range(x0, x1):
                px[x, y] = (0, 0, 0, 0)
    for x0, y0, x1, y1 in r.get('apagar_cinza', []):          # só pixels cinza/brancos (lâmina) dentro do retângulo
        for y in range(y0, y1):
            for x in range(x0, x1):
                R, G, B, A = px[x, y]
                if A and max(R, G, B) - min(R, G, B) < 30 and max(R, G, B) > 80:
                    px[x, y] = (0, 0, 0, 0)
    for c in r.get('colar', []):
        src = abrir(c['de']).crop(tuple(c['ret']))
        if c.get('espelhar'):
            src = src.transpose(Image.FLIP_LEFT_RIGHT)
        sp = src.load()
        for y in range(src.height):
            for x in range(src.width):
                if sp[x, y][3] >= 128:
                    X, Y = c['ret'][0] + x + c.get('dx', 0), c['ret'][1] + y + c.get('dy', 0)
                    if 0 <= X < im.width and 0 <= Y < im.height:
                        px[X, Y] = sp[x, y][:3] + (255,)
    cor = tuple(r.get('cor_contorno', [20, 18, 30])) + (255,)
    for x, y in r.get('contorno', []):
        px[x, y] = cor
    for x0, y0, x1, y1 in r.get('bordear', []):              # pixel vazio encostado em pixel cheio vira contorno (dentro do retângulo)
        novos = [(x, y) for y in range(y0, y1) for x in range(x0, x1) if px[x, y][3] == 0 and any(
            0 <= x + a < im.width and 0 <= y + b < im.height and px[x + a, y + b][3] and px[x + a, y + b] != cor
            for a, b in ((1, 0), (-1, 0), (0, 1), (0, -1)))]
        for x, y in novos:
            px[x, y] = cor
    for x, y, *rgb in r.get('pintar', []):
        px[x, y] = tuple(rgb) + (255,)
    im.save(r['saida'])
    print('gravado', r['saida'])
    if '--ver' in sys.argv:
        z = 4
        bb = im.getbbox()
        c = im.crop(bb)
        v = Image.new('RGBA', (c.width * z, c.height * z), (96, 120, 92, 255))
        v.alpha_composite(c.resize(v.size, Image.NEAREST))
        v.save(sys.argv[sys.argv.index('--ver') + 1])


if __name__ == '__main__':
    main()
