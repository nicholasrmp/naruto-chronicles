"""FRENTE 5 — esboço (greybox) da fase 7, Arena da Torre. Só formas e cores de planejamento, em escala real (tela 640x360).
Saída: efeitos cenarios/arena_torre/esboco_v1_panorama.png (fase inteira, 1x) e esboco_v1_tela.png (uma tela a 2x, com legendas).
Uso: python tools/cenarios/esboco_arena_torre.py"""
import os
from PIL import Image, ImageDraw, ImageFont

L, A = 2000, 360
SAIDA = 'efeitos cenarios/arena_torre'
os.makedirs(SAIDA, exist_ok=True)

# paleta de planejamento (tirada das imagens de referência)
TETO = (52, 44, 52)
PAREDE_ALTA = (78, 70, 78)      # parede escura entre as janelas
VIDRO = (104, 112, 150)         # vidro azul-arroxeado das janelas
VIDRO_CLARO = (138, 146, 180)
CAIXILHO = (70, 50, 40)
VIGA = (96, 66, 48)
PAINEL = (84, 58, 44)           # madeira da parede de baixo
PAINEL_ESC = (62, 42, 32)
MANGA = (62, 104, 92)           # manga verde trançada
MANGA_ESC = (40, 74, 66)
MAO = (196, 160, 112)
MAO_ESC = (150, 116, 78)
DEGRAU = (140, 152, 128)
DEGRAU_ESC = (104, 116, 96)
PISO = (150, 166, 140)
PISO_JUNTA = (112, 128, 104)
GRADE = (60, 44, 44)
SACADA = (120, 92, 70)
PLACAR = (28, 30, 34)
PLACAR_LUZ = (110, 220, 140)


def fonte(t):
    for f in ('arial.ttf', 'DejaVuSans.ttf'):
        try:
            return ImageFont.truetype(f, t)
        except OSError:
            pass
    return ImageFont.load_default()


def esboco():
    im = Image.new('RGB', (L, A), TETO)
    d = ImageDraw.Draw(im)
    # parede alta (y 14-118) com janelas altas
    d.rectangle((0, 14, L, 118), fill=PAREDE_ALTA)
    for x in range(30, L, 150):
        d.rectangle((x, 22, x + 118, 112), fill=CAIXILHO)
        d.rectangle((x + 5, 26, x + 113, 108), fill=VIDRO)
        d.rectangle((x + 5, 26, x + 113, 40), fill=VIDRO_CLARO)
        d.line((x + 59, 26, x + 59, 108), fill=CAIXILHO, width=3)
        d.line((x + 5, 67, x + 113, 67), fill=CAIXILHO, width=3)
    # viga e parede de madeira de baixo (y 118-198)
    d.rectangle((0, 118, L, 128), fill=VIGA)
    d.rectangle((0, 128, L, 198), fill=PAINEL)
    for x in range(0, L, 64):
        d.line((x, 128, x, 198), fill=PAINEL_ESC, width=2)
    # sacadas laterais com grade de ferro (esquerda e direita), apoiadas em pilares
    for x0, x1 in ((0, 520), (1480, L)):
        d.rectangle((x0, 104, x1, 116), fill=SACADA)
        d.rectangle((x0, 116, x1, 120), fill=PAINEL_ESC)
        d.line((x0, 62, x1, 62), fill=GRADE, width=3)
        for x in range(x0 + 4, x1, 12):
            d.line((x, 62, x, 104), fill=GRADE, width=1)
        for x in range(x0 + 40, x1, 160):
            d.rectangle((x, 120, x + 14, 198), fill=VIGA)
    # porta do corredor (esquerda) e placar eletrônico (direita)
    d.rectangle((140, 92 + 0, 240, 198), fill=PAINEL_ESC)
    d.rectangle((146, 98, 234, 198), fill=(36, 28, 26))
    d.rectangle((1640, 132, 1830, 186), fill=PLACAR)
    d.rectangle((1648, 140, 1822, 178), outline=PLACAR_LUZ)
    d.text((1660, 150), '??? VS ???', fill=PLACAR_LUZ, font=fonte(16))
    # estátua: mangas trançadas saindo das paredes até as mãos (centro x=1000)
    cx = 1000
    for x0, x1 in ((560, cx - 60), (cx + 60, 1440)):
        d.rectangle((x0, 126, x1, 198), fill=MANGA)
        for x in range(x0, x1, 14):
            d.line((x, 126, x + 36, 198), fill=MANGA_ESC, width=2)
            d.line((x + 36, 126, x, 198), fill=MANGA_ESC, width=2)
        d.rectangle((x0, 126, x1, 130), fill=MANGA_ESC)
    # mãos fazendo o selo (dois dedos para cima), do chão ao alto
    d.ellipse((cx - 92, 96, cx + 92, 206), fill=MAO)
    d.rectangle((cx - 34, 18, cx + 20, 140), fill=MAO)
    d.line((cx - 7, 22, cx - 7, 136), fill=MAO_ESC, width=2)
    d.rounded_rectangle((cx - 50, 70, cx + 40, 150), radius=26, fill=MAO_ESC)
    d.rounded_rectangle((cx - 44, 76, cx + 34, 144), radius=22, fill=MAO)
    # degrau de pedra junto à parede (o "rodapé" do salão) + palco baixo em frente à estátua
    d.rectangle((0, 192, L, 204), fill=DEGRAU_ESC)
    d.rectangle((0, 192, L, 196), fill=DEGRAU)
    d.rectangle((cx - 300, 198, cx + 300, 218), fill=DEGRAU)
    d.rectangle((cx - 300, 214, cx + 300, 220), fill=DEGRAU_ESC)
    # piso de placas (chão pintado 204-360; andável 232-347)
    d.rectangle((0, 204, L, A), fill=PISO)
    d.rectangle((cx - 300, 198, cx + 300, 218), fill=DEGRAU)
    d.rectangle((cx - 300, 214, cx + 300, 220), fill=DEGRAU_ESC)
    for y in (238, 280, 334):
        d.line((0, y, L, y), fill=PISO_JUNTA, width=2)
    for x in range(-200, L + 200, 130):
        d.line((x, 220, x + (x - cx) * 0.35, A), fill=PISO_JUNTA, width=2)
    d.rectangle((0, 347, L, A), fill=(118, 130, 108))
    return im


def naruto():
    fol = Image.open('assets/characters/naruto/parado.png').convert('RGBA')
    q = fol.crop((0, 0, 160, 128))
    return q


def main():
    im = esboco().convert('RGBA')
    n = naruto()
    for x, y in ((300, 300), (960, 260), (1560, 320)):
        im.alpha_composite(n, (x - 80, y - 128 + 6))
    pano = im.convert('RGB')
    pano.save(f'{SAIDA}/esboco_v1_panorama.png')

    # uma tela (o centro, com a estátua) a 2x com legendas e as faixas do jogo
    tela = im.crop((680, 0, 1320, 360)).resize((1280, 720), Image.NEAREST)
    d = ImageDraw.Draw(tela)
    f = fonte(15)
    def faixa(y, cor, txt):
        d.line((0, y * 2, 1280, y * 2), fill=cor, width=2)
        d.text((8, y * 2 + 3), txt, fill=cor, font=f)
    faixa(62, (255, 80, 80), 'y 62 — fim da zona do HUD')
    faixa(198, (255, 220, 60), 'y 198 — pé da parede (degrau de pedra)')
    faixa(232, (80, 255, 120), 'y 232 — começo do chão andável (chao.yMin)')
    faixa(347, (80, 255, 120), 'y 347 — fim do chão andável (chao.yMax)')
    tela.save(f'{SAIDA}/esboco_v1_tela.png')
    print('ok', f'{SAIDA}/esboco_v1_panorama.png', f'{SAIDA}/esboco_v1_tela.png')


if __name__ == '__main__':
    main()
