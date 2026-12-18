# Lago da Nevoa parte 2: gruta atras de cachoeiras (esboco aprovado em 2026-12-12).
# Rocha do tunel da estrada recolorida + pinturas lago_ancora_1..3. Gera assets/stages/lago_nevoa/kit/gruta_*.png e liga no JSON.
import json, os, random, shutil
import numpy as np
from PIL import Image, ImageDraw

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..'))
W = 2200
T = 'assets/stages/estrada_ondas/kit/'
L = 'assets/stages/lago_nevoa/kit/'
rnd = random.Random(4)


def pintura(nome, largura, y0, x0=0, corte=None):
    im = Image.open(f'efeitos cenarios/{nome}.png').convert('RGB')
    im = im.resize((largura, round(largura * im.height / im.width)), Image.NEAREST)
    im = im.crop((x0, y0, x0 + (corte or largura), y0 + 198))
    return im.quantize(128, dither=Image.NONE).convert('RGBA')


def rampa(l, pts):
    return np.stack([np.interp(l, [p[0] for p in pts], [p[1][c] for p in pts]) for c in range(3)], -1)


ROCHA = [(0, (20, 26, 30)), (60, (48, 60, 62)), (110, (80, 96, 94)), (160, (116, 134, 128)), (210, (160, 176, 166)), (255, (204, 214, 204))]
MUSGO = [(0, (18, 30, 24)), (60, (38, 60, 40)), (110, (64, 90, 52)), (170, (108, 132, 76)), (255, (168, 184, 122))]


def umido(nome):
    a = np.array(Image.open(T + nome + '.png').convert('RGBA')).astype(float)
    r, g, b, al = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    l = np.clip((0.3 * r + 0.55 * g + 0.15 * b) * 0.92 + 4, 0, 255)
    cor = np.where((g >= r - 6)[..., None], rampa(l, MUSGO), rampa(l, ROCHA))
    return Image.fromarray(np.dstack([cor, al]).clip(0, 255).astype(np.uint8), 'RGBA')


def salva(im, nome):
    im.save(L + nome + '.png')


# vista pelas aberturas: lago no fim de tarde atras de duas quedas d'agua; tira de 4 quadros com os riscos descendo
fundo_vista = pintura('lago_ancora_3', 1050, 117, 270, 750)
QUEDAS = ((60, 250), (430, 610))
N_Q, CICLO = 4, 48
veu = Image.new('RGBA', fundo_vista.size, (0, 0, 0, 0))
d = ImageDraw.Draw(veu)
riscos = []
for a_, b_ in QUEDAS:
    for x in range(a_, b_):
        forca = min(1.0, min(x - a_, b_ - x) / 18)
        d.line([(x, 0), (x, 197)], fill=(176, 204, 214, int(70 * forca)))
        y = rnd.randint(0, 10)
        while y < CICLO:
            n = rnd.randint(8, 22)
            if rnd.random() < 0.55 * forca:
                tom = rnd.choice(((226, 240, 244), (198, 224, 232), (150, 190, 204)))
                riscos.append((x, y, n, (*tom, rnd.randint(110, 210))))
            y += n + rnd.randint(2, 16)
tira = Image.new('RGBA', (750 * N_Q, 198))
for q in range(N_Q):
    agua = veu.copy()
    d = ImageDraw.Draw(agua)
    desce = q * CICLO // N_Q
    for x, y, n, cor in riscos:
        for k in range(-1, 198 // CICLO + 2):
            yy = y + desce + k * CICLO
            d.line([(x, yy), (x, yy + n)], fill=cor)
    espuma = random.Random(40 + q)
    for _ in range(900):
        a_, b_ = espuma.choice(QUEDAS)
        x, y = espuma.randint(a_ - 14, b_ + 14), int(176 + abs(espuma.gauss(0, 9)))
        r = espuma.randint(1, 3)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(232, 242, 244, espuma.randint(90, 200)))
    quadro = fundo_vista.copy()
    quadro.alpha_composite(agua)
    tira.paste(quadro, (q * 750, 0))
salva(tira, 'gruta_vista')
salva(pintura('lago_ancora_2', 720, 40, 0, 700), 'gruta_fundo_e')
salva(pintura('lago_ancora_1', 700, 36, 0, 660), 'gruta_fundo_s')
for nome in ('parede', 'morro_e', 'morro_s', 'entrada', 'saida'):
    a = np.array(umido('tunel_' + nome))
    if nome in ('entrada', 'saida'):
        a[206:, :, 3] = 0                  # lascas soltas que apareciam sobre o chao
    if nome == 'parede':
        a[0:8] = a[8:16][::-1]             # sem o degrau reto no teto
    salva(Image.fromarray(a, 'RGBA'), 'gruta_' + nome)

# chao do lago; dentro da gruta escurece e esfria em degrade largo
base = np.array(Image.open(L + 'chao_largo.png').convert('RGBA').crop((0, 0, W, 162))).astype(float)
peso = np.interp(np.arange(W), [0, 520, 800, 1420, 1700, W], [0, 0, 1, 1, 0, 0])[None, :, None]
pedra = rampa(np.clip(base[..., :3] @ [0.3, 0.55, 0.15] * 0.82 + 4, 0, 255), ROCHA)
base[..., :3] = base[..., :3] * (1 - peso * 0.62) + pedra * peso * 0.62
salva(Image.fromarray(base.clip(0, 255).astype(np.uint8), 'RGBA'), 'gruta_chao')

# franja do chao continua: capim fora, pedra dentro da gruta (mesmo peso do chao) e 10 px mais baixa ali
borda = Image.open(L + 'borda.png').convert('RGBA')
fr = Image.new('RGBA', (W, borda.height))
for x in range(0, W, borda.width):
    fr.alpha_composite(borda, (x, 0))
a = np.array(fr).astype(float)
pb = peso[0]
pedra_b = rampa(np.clip(a[..., :3] @ [0.3, 0.55, 0.15] * 0.82 + 4, 0, 255), ROCHA)
a[..., :3] = a[..., :3] * (1 - pb * 0.75) + pedra_b * pb * 0.75
baixa = np.zeros((borda.height + 12, W, 4))
for x in range(W):
    off = int(round(10 * pb[x, 0]))
    baixa[off:off + borda.height, x] = a[:, x]
salva(Image.fromarray(baixa.clip(0, 255).astype(np.uint8), 'RGBA'), 'gruta_borda')

# pedras e tufos no pe da rocha
pe = Image.new('RGBA', (W, 80), (0, 0, 0, 0))
Y_PE = 150
for nome, x, chao_y, esc in (('pedra_musgo_p', 352, 213, 1.0), ('pedra_musgo_p', 455, 208, 0.7), ('junco_frente', 520, 224, 0.8),
                             ('junco_frente', 615, 218, 0.6), ('pedra_musgo', 735, 214, 0.8), ('pedra_musgo_p', 850, 208, 0.55),
                             ('pedra_musgo_p', 1010, 210, 0.5), ('pedra_musgo_p', 1225, 207, 0.6), ('junco_frente', 1500, 216, 0.7),
                             ('pedra_musgo_p', 1570, 210, 0.8), ('tora_musgo', 1735, 228, 0.9), ('pedra_musgo', 1845, 214, 0.6),
                             ('pedra_musgo_p', 1925, 212, 0.9)):
    im = Image.open(L + nome + '.png').convert('RGBA')
    im = im.crop(im.getbbox())
    im = im.resize((round(im.width * esc), round(im.height * esc)), Image.NEAREST)
    pe.alpha_composite(im, (x - im.width // 2, chao_y - im.height - Y_PE))
salva(pe, 'gruta_pe')

# ---- JSON ----
JSON = 'data/stages/lago_nevoa.json'
BK = 'data/stages/_antigo/lago_nevoa_antes_gruta.json'
if not os.path.exists(BK):
    shutil.copy(JSON, BK)
bruto = open(BK, 'rb').read()
fim = '\r\n' if b'\r\n' in bruto else '\n'
dados = json.loads(bruto.decode('utf-8'))
p = dados['partes'][1]


def fixa(nome, x, y=0, rolagem=1):
    return {'imagem': L + nome + '.png', 'rolagem': rolagem, 'x': x, 'y': y, 'repetir': False, 'fixo': True, 'semSombra': True}


arvore_a = next(c for c in p['camadas'] if c['imagem'].endswith('arvore_musgo_a.png'))
arvore_b = [c for c in p['camadas'] if c['imagem'].endswith('arvore_musgo_b.png')][-1]
bb = Image.open(arvore_a['imagem']).convert('RGBA').getbbox()
arvore_a = {**arvore_a, 'x': 190 - (bb[2] + bb[0]) // 2}
frente = [c for c in p['camadas'] if c.get('frente') and c['x'] != 1350]
p['camadas'] = [{**fixa('gruta_vista', 230, 0, 0.35), 'animacao': {'quadros': N_Q, 'fps': 10}}, fixa('gruta_fundo_e', 0), fixa('gruta_fundo_s', 1540), fixa('gruta_parede', 690),
                {'imagem': L + 'gruta_chao.png', 'rolagem': 1, 'y': 198},
                fixa('gruta_morro_e', 296), fixa('gruta_morro_s', 1610), fixa('gruta_entrada', 496), fixa('gruta_saida', 1360),
                fixa('gruta_borda', 0, 174), fixa('gruta_pe', 0, Y_PE), arvore_a, arvore_b] + frente

amb = p['ambiente']
ninja, _, pilula = amb['interativos']
amb['interativos'] = [{**ninja, 'x': 190}, {**pilula, 'x': arvore_b['x'] + 103}]
novos = {('coelho', 700): 330, ('passaro', 1220): 2000}
for b in amb['bichos']:
    b['x'] = novos.get((b['tipo'], b['x']), b['x'])
    if b['tipo'] == 'passaro':
        b['x'], b['y'] = 1735, 204          # pousado no tronco caido
for o in p['ondas']:                        # a emboscada dos arbustos sai dos juncos, nao de dentro da rocha
    for g in o['inimigos']:
        if g.get('entrada') == 'arbusto':
            g['x'] = 520
amb.pop('figurantes', None)      # gaivotas passariam "por dentro" do teto
p.pop('figurantes', None)

open(JSON, 'w', encoding='utf-8', newline=fim).write(json.dumps(dados, ensure_ascii=False, indent=2))
for c in p['camadas']:
    print(c['imagem'].split('/')[-1], c.get('x'), c.get('y'), c.get('rolagem'))
print('interativos', amb['interativos'])
