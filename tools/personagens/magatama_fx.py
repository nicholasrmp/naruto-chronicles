# Efeitos da Yasaka Magatama (Susanoo completo do Itachi), desenhados em código (pixel a pixel), na paleta da tira do Susanoo.
#  - assets/fx/magatama.png          : projétil em laço — três magatamas ligadas por um anel de chakra, girando (6 quadros, 20° cada)
#  - assets/fx/magatama_impacto.png  : estouro ao acertar — clarão, anel vermelho que abre e se parte em fagulhas (6 quadros)
# Desenhado a 1x e ampliado 2x (vizinho mais próximo), o mesmo "pixel grosso" do Susanoo (que também é 2x).
# Rodar da raiz do projeto: python tools/personagens/magatama_fx.py
import math, os
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DEST = os.path.join(RAIZ, 'assets', 'fx')

# paleta tirada da tira susanoo/magatama.png
CONTORNO = (40, 8, 8, 255)
VERM = (212, 40, 36, 255)
VERM_ESC = (150, 20, 16, 255)
CREME = (253, 248, 227, 255)
AMAR = (247, 242, 171, 255)
LARANJA = (232, 151, 86, 255)
LAR_ESC = (199, 65, 17, 255)
SS = 4  # subamostras por lado

def tomoe_dentro(px, py, ang0, r0=4.9, rc=2.7, arco=70, abre=2.6):
    """(px,py) relativo ao centro. Uma magatama: cabeça redonda no ângulo ang0 e cauda que segue o giro para trás, afinando."""
    hx, hy = r0 * math.cos(ang0), r0 * math.sin(ang0)
    if (px - hx) ** 2 + (py - hy) ** 2 <= rc * rc:
        d = math.hypot(px - hx, py - hy)
        # brilho na cabeça (lado de cima-esquerda)
        return 'brilho' if (px - hx + 1.2) ** 2 + (py - hy + 1.2) ** 2 <= 1.3 else ('corpo' if d < rc - 1.1 or (px - hx) * math.cos(ang0) + (py - hy) * math.sin(ang0) < 0.6 else 'sombra')
    for k in range(1, 41):
        t = k / 40
        a = ang0 - math.radians(arco) * t
        r = r0 + abre * t
        cx, cy = r * math.cos(a), r * math.sin(a)
        esp = rc * (1 - t) ** 1.1
        if esp > 0.25 and (px - cx) ** 2 + (py - cy) ** 2 <= esp * esp:
            return 'corpo'
    return None

def desenhar(tam, f):
    """f(x, y) -> cor ou None, com SS×SS amostras por pixel (vence a classe mais votada; vazio precisa de maioria)."""
    im = Image.new('RGBA', (tam, tam), (0, 0, 0, 0))
    c = (tam - 1) / 2
    for y in range(tam):
        for x in range(tam):
            votos = {}
            for sy in range(SS):
                for sx in range(SS):
                    k = f(x - c + (sx + 0.5) / SS - 0.5, y - c + (sy + 0.5) / SS - 0.5)
                    votos[k] = votos.get(k, 0) + 1
            k = max(votos, key=votos.get)
            if k is not None: im.putpixel((x, y), k)
    return im

def contornar(im, cor=CONTORNO):
    """1 px de contorno escuro em volta de tudo (lê bem em cenário claro e escuro)."""
    out = im.copy(); px = im.load(); w, h = im.size
    for y in range(h):
        for x in range(w):
            if px[x, y][3]: continue
            if any(0 <= x + dx < w and 0 <= y + dy < h and px[x + dx, y + dy][3] for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                out.putpixel((x, y), cor)
    return out

def quadro_projetil(giro):
    def f(x, y):
        for i in range(3):
            k = tomoe_dentro(x, y, math.radians(giro + i * 120))
            if k: return {'corpo': VERM, 'sombra': VERM_ESC, 'brilho': CREME}[k]
        d = math.hypot(x, y)
        if 10.2 <= d <= 11.4: return AMAR if (math.degrees(math.atan2(y, x)) - giro) % 120 < 70 else LARANJA   # anel que liga as três
        if d <= 1.4: return VERM_ESC   # miolo
        return None
    return contornar(desenhar(27, f))

def quadro_impacto(i):
    # 0 clarão pequeno · 1 pico (clarão + anel) · 2 anel abre · 3 anel se parte · 4-5 fagulhas somem
    raios = [(0, 4.5, 6.0), (0, 8.5, 11.0), (6.0, 9.0, 13.5), (9.0, 0, 15.0), (0, 0, 0), (0, 0, 0)][i]
    vazio, clarao, anel = raios
    fag = [0, 0, 0, 13.5, 16.0, 17.5][i]
    def f(x, y):
        d = math.hypot(x, y); a = math.degrees(math.atan2(y, x)) % 360
        if clarao and vazio <= d <= clarao: return CREME if d < clarao - 2 else AMAR
        if anel and anel - 1.8 <= d <= anel:
            if i == 3 and (a % 45) > 26: return None   # anel partido em pedaços
            return VERM
        if fag and abs(d - fag) <= (1.3 if i < 5 else 0.8):
            if (a + 11 * i) % 45 < (9 if i < 5 else 5): return LARANJA if i < 5 else LAR_ESC
        return None
    return contornar(desenhar(39, f))

def tira(quadros, nome):
    w, h = quadros[0].size
    t = Image.new('RGBA', (w * 2 * len(quadros), h * 2), (0, 0, 0, 0))
    for k, q in enumerate(quadros):
        t.paste(q.resize((w * 2, h * 2), Image.NEAREST), (k * w * 2, 0))
    t.save(os.path.join(DEST, nome)); print(nome, len(quadros), (w * 2, h * 2))

if __name__ == '__main__':
    tira([quadro_projetil(20 * k) for k in range(6)], 'magatama.png')   # gira no sentido horário da tela, cauda para trás
    tira([quadro_impacto(i) for i in range(6)], 'magatama_impacto.png')
