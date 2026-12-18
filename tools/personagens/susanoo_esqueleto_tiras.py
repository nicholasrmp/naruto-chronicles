# Tiras do Susanoo INCOMPLETO (esqueleto) a partir dos brutos do PixelLab (animate_image_pixminimax, 256x256)
# em assets/characters/itachi/susanoo/_pixellab/. Mesmo quadro (368x388) e mesma âncora das tiras do completo.
# Rodar da raiz do projeto: python tools/personagens/susanoo_esqueleto_tiras.py
import os
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DEST = os.path.join(RAIZ, 'assets', 'characters', 'itachi', 'susanoo')
PL = os.path.join(DEST, '_pixellab')
FW, FH = 368, 388
EIXO_E, ALT_E = 103, 220          # eixo do corpo e altura do esqueleto (iguais aos de susanoo_tiras.py)

def pl(pasta, i):
    q = Image.new('RGBA', (FW, FH), (0, 0, 0, 0))
    im = Image.open(os.path.join(PL, pasta, f'{i}.png')).convert('RGBA')
    # sem semitransparência: alfa vira 0 ou 255
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and a < 255: px[x, y] = (r, g, b, 255 if a >= 128 else 0)
    q.alpha_composite(im, (FW // 2 - EIXO_E - 25, FH - ALT_E - 32))
    return q

def salvar(nome, quadros):
    t = Image.new('RGBA', (FW * len(quadros), FH), (0, 0, 0, 0))
    for i, q in enumerate(quadros):
        t.paste(q, (i * FW, 0))
    t.save(os.path.join(DEST, f'{nome}.png')); print(nome, len(quadros))

TIRAS = {
    'esq_surgir':  ('formar', range(13)),               # aprovado pelo usuário em 2026-12-08
    'esq_parado':  ('esq_parado', range(8)),             # laço (o 8 repete o 0)
    'esq_soco':    ('esq_soco', range(1, 13)),
    'esq_garra':   ('esq_garra', range(1, 13)),
    'esq_escudo':  ('esq_escudo', [1, 3, 4, 5, 6, 7, 8]),  # sem o 2 (clarão que cobre o corpo)
    'esq_agarrar': ('esq_agarrar', range(1, 13)),
    'esq_sumir':   ('formar', [12, 11, 9, 7, 5, 3, 1, 0]),  # a formação ao contrário
}

def completar():
    # esqueleto -> completo: os 15 últimos quadros do surgir do completo ('ganhando vida' + passagem), sem refazer a formação
    t = Image.open(os.path.join(DEST, 'surgir.png'))
    n = t.width // FW
    return [t.crop((i * FW, 0, i * FW + FW, FH)) for i in range(n - 15, n)]
def voltar():
    # completo -> esqueleto (chakra baixo): a passagem do esq_completar ao contrário, terminando na guarda do esqueleto
    t = Image.open(os.path.join(DEST, 'esq_completar.png'))
    q = lambda i: t.crop((i * FW, 0, i * FW + FW, FH))
    return [q(14), q(13), q(12), pl('esq_parado', 0)]

if __name__ == '__main__':
    for nome, (pasta, idx) in TIRAS.items():
        salvar(nome, [pl(pasta, i) for i in idx])
    salvar('esq_completar', completar())
    salvar('completo_voltar', voltar())
