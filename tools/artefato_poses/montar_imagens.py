# Frente 1 — monta as imagens do artefato "Elenco: validar poses de combate" (tools/artefato_poses/img/).
# uso: python tools/artefato_poses/montar_imagens.py
#   img/<id>.gif          idle (parado_preview.gif) recortado em volta do boneco, sobre a grama, ampliado 2x
#   img/<id>_4vistas.png  as 4 direções do PixelLab (pixel_4vistas.png), ampliadas 0,75x→ sem borrar (vizinho mais próximo)
#   img/regua.png         todos lado a lado na escala 1x, pés na mesma linha, Naruto do jogo à esquerda como medida
#   img/naruto_kyuubi1.jpg referência do manto (1100 px)
import os, sys
from PIL import Image, ImageSequence, ImageDraw

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = os.path.join(RAIZ, 'tools', 'artefato_poses', 'img')
# 2026-12-03: só os refeitos no estilo do Naruto (parado_tira_estilo_naruto.png); os adultos que faltam entram quando forem refeitos.
IDS = ['sasuke', 'sakura', 'hinata', 'shikamaru', 'kiba', 'shino', 'neji', 'rock_lee', 'gaara', 'kankuro', 'choji', 'kakashi',
       'iruka', 'orochimaru', 'itachi', 'jiraiya']
TIRA = 'parado_tira_estilo_naruto.png'
GRAMA = (79, 107, 69, 255)
os.makedirs(SAIDA, exist_ok=True)


def caixa_alpha(quadros):
    x0 = y0 = 10 ** 6; x1 = y1 = -1
    for q in quadros:
        b = q.getchannel('A').getbbox()
        if b: x0, y0, x1, y1 = min(x0, b[0]), min(y0, b[1]), max(x1, b[2]), max(y1, b[3])
    return x0, y0, x1, y1


def quadros_tira(caminho, largura=None):
    im = Image.open(caminho).convert('RGBA')
    largura = largura or im.height          # quadros quadrados (o skeleton-v3 devolve 160 ou 176)
    return [im.crop((i * largura, 0, (i + 1) * largura, im.height)) for i in range(im.width // largura)]


feitos, faltam = [], []
for pid in IDS:
    ref = os.path.join(RAIZ, 'assets', 'characters', pid, '_referencia')
    tira = os.path.join(ref, TIRA)
    if not os.path.exists(tira): faltam.append(pid); continue
    qs = quadros_tira(tira, 160)
    nar_qs = quadros_tira(os.path.join(RAIZ, 'assets', 'characters', 'naruto', 'parado.png'), 160)
    # o ninja (respirando) ao lado do Naruto do jogo, sobre a grama, ampliado 2x; recorta 40 px de sobra de cada lado
    saida = []
    for k, q in enumerate(qs):
        f = Image.new('RGBA', (160, 128), GRAMA); f.alpha_composite(nar_qs[k % len(nar_qs)].crop((40, 0, 120, 128)), (0, 0))
        f.alpha_composite(q.crop((40, 0, 120, 128)), (80, 0))
        saida.append(f.resize((320, 256), Image.NEAREST).convert('P', palette=Image.ADAPTIVE, colors=255))
    saida[0].save(os.path.join(SAIDA, f'{pid}.gif'), save_all=True, append_images=saida[1:], duration=120, loop=0, disposal=2)
    feitos.append((pid, qs[0]))

# régua: Naruto do jogo (128 de altura, pés em y=124) + cada um (160, pés medidos), alinhados pelos pés
nar = quadros_tira(os.path.join(RAIZ, 'assets', 'characters', 'naruto', 'parado.png'), 160)[0]
pecas = [('naruto', nar)] + feitos
recortes = []
for pid, q in pecas:
    x0, y0, x1, y1 = caixa_alpha([q])
    recortes.append((pid, q.crop((x0, y0, x1, y1)), y1 - y0))
alt = max(h for _, _, h in recortes) + 14
larg = sum(r.width + 10 for _, r, _ in recortes) + 10
regua = Image.new('RGBA', (larg, alt), GRAMA)
d = ImageDraw.Draw(regua)
for y in (alt - 4 - 92, alt - 4 - 100):          # linhas de 92 px (genin) e 100 px (adulto)
    for x in range(0, larg, 4): d.point((x, y), fill=(255, 225, 120, 255) if y == alt - 96 else (255, 255, 255, 200))
x = 10
for pid, r, h in recortes:
    regua.alpha_composite(r, (x, alt - 4 - h)); x += r.width + 10
regua.save(os.path.join(SAIDA, 'regua.png'))

k = os.path.join(RAIZ, 'efeitos personagens', '57. ref_naruto_kyuubi1.png')
if os.path.exists(k):
    im = Image.open(k).convert('RGB'); im = im.resize((1100, round(im.height * 1100 / im.width)), Image.LANCZOS)
    im.save(os.path.join(SAIDA, 'naruto_kyuubi1.jpg'), quality=88)

print('feitos:', [p for p, _ in feitos]); print('faltam:', faltam)
print('alturas:', {pid: h for pid, _, h in recortes})
