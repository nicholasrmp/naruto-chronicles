"""Desenha o Mangekyō do Kakashi (padrão do Obito) e pinta dentro do olho vermelho da folha 282b."""
import sys, math
import numpy as np
from PIL import Image, ImageDraw

def padrao(tam, giro, vermelho=(214, 18, 22), escuro=(150, 8, 12), preto=(18, 8, 10)):
    """Disco RGBA tam×tam com o padrão; giro em graus (horário)."""
    S = tam * 4; c = S / 2; R = S / 2 * 0.98
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    # fundo vermelho com borda um pouco mais escura
    for k in range(40, 0, -1):
        f = k / 40; col = tuple(int(escuro[i] + (vermelho[i] - escuro[i]) * (1 - f ** 3)) for i in range(3))
        d.ellipse([c - R * f, c - R * f, c + R * f, c + R * f], fill=col + (255,))
    P = lambda r, a: (c + r * R * math.cos(a), c + r * R * math.sin(a))
    g = math.radians(giro)
    # anel do meio (crescentes: grosso logo atrás de cada lâmina, fino antes da próxima)
    for k in range(3):
        a0 = g + k * 2 * math.pi / 3 - math.pi / 2
        pts_out, pts_in = [], []
        n = 40
        for j in range(n + 1):
            t = j / n; a = a0 - t * 2 * math.pi / 3          # anda no sentido anti-horário a partir da lâmina
            esp = 0.20 * (1 - t) ** 1.3 + 0.012
            pts_out.append(P(0.70 + esp / 2, a)); pts_in.append(P(0.70 - esp / 2, a))
        d.polygon(pts_out + pts_in[::-1], fill=preto + (255,))
    # três lâminas largas, curvas, do centro até a borda
    for k in range(3):
        a0 = g + k * 2 * math.pi / 3 - math.pi / 2
        n = 30; frente, tras = [], []
        for j in range(n + 1):
            t = j / n; r = 0.24 + 0.74 * t
            meio = a0 - 0.18 * t ** 1.3                       # leve curva no sentido anti-horário
            larg = 0.27 + 0.30 * (1 - t) ** 2.2               # largo no miolo, lados côncavos, braço até a borda
            ha = larg / r / 2
            frente.append(P(r, meio + ha)); tras.append(P(r, meio - ha))
        d.polygon(frente + tras[::-1], fill=preto + (255,))
    # miolo: disco preto + pupila vermelha
    d.ellipse([c - R * 0.30, c - R * 0.30, c + R * 0.30, c + R * 0.30], fill=preto + (255,))
    d.ellipse([c - R * 0.19, c - R * 0.19, c + R * 0.19, c + R * 0.19], fill=(190, 14, 18, 255))
    # aro preto
    d.ellipse([c - R, c - R, c + R, c + R], outline=preto + (255,), width=int(R * 0.07))
    m = Image.new('L', (S, S), 0); ImageDraw.Draw(m).ellipse([c - R, c - R, c + R, c + R], fill=255)
    im.putalpha(Image.fromarray(np.minimum(np.array(im)[..., 3], np.array(m))))
    return im.resize((tam, tam), Image.LANCZOS)

def pintar(origem, destino, centros=((412, 387), (954, 388), (1497, 388), (2041, 388)), raio=44):
    im = Image.open(origem).convert('RGB'); a = np.array(im).astype(int)
    R, G, B = a[..., 0], a[..., 1], a[..., 2]
    verm = (R - G > 70) & (R - B > 70) & (R > 120)
    escuro = a.sum(axis=2) < 230
    out = a.copy()
    for i, (cx, cy) in enumerate(centros):
        tam = raio * 2
        disco = np.array(padrao(tam, giro=30 * i)).astype(float)
        ox, oy = cx - raio, cy - raio
        for yy in range(tam):
            for xx in range(tam):
                X, Y = ox + xx, oy + yy
                al = disco[yy, xx, 3] / 255
                if al <= 0: continue
                d = ((X - cx) ** 2 + (Y - cy) ** 2) ** 0.5
                col = verm[oy:oy + tam, X]
                if not col.any(): continue
                topo = oy + int(np.argmax(col))                       # 1º vermelho da coluna = abaixo da pálpebra
                if Y < topo: continue
                if verm[Y, X]: pass
                elif escuro[Y, X]:
                    if d > 36:                                        # perto da borda: só se houver vermelho dos dois lados
                        lin = verm[Y, max(0, X - 12):X].any() and verm[Y, X + 1:X + 13].any()
                        cv = verm[max(0, Y - 12):Y, X].any() and verm[Y + 1:Y + 13, X].any()
                        if not (lin or cv): continue
                    else:
                        if not verm[Y:oy + tam, X].any() and Y > cy: continue   # abaixo de tudo = pálpebra de baixo
                else:
                    continue
                out[Y, X] = disco[yy, xx, :3] * al + a[Y, X] * (1 - al)
        print(f'quadro {i}: centro ({cx},{cy}) raio {raio}')
    Image.fromarray(out.astype(np.uint8)).save(destino)

if __name__ == '__main__':
    if sys.argv[1] == 'amostra':
        row = Image.new('RGB', (4 * 260, 260), (255, 255, 255))
        for i in range(4): row.paste(padrao(250, 30 * i), (i * 260 + 5, 5), padrao(250, 30 * i))
        row.save(sys.argv[2])
    else:
        pintar(sys.argv[1], sys.argv[2])
