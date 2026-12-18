# FRENTE CENÁRIOS — greybox (rascunho em blocos) da planta da A Grande Ponte em 5 partes. Não usa arte gerada.
# Uso: python tools/cenarios/greybox_ponte.py  → assets/stages/ponte_naruto/PLANTA_greybox.png
# Regras: assets/stages/REGRAS.md (parede de fundo com base em y=214, calçada 214–232, chão andável 232–347).
import os, json
from PIL import Image, ImageDraw

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
H = 360
BASE, YMIN, YMAX = 214, 232, 347

COR = dict(pedra=(178, 182, 186), pedra2=(150, 154, 160), madeira=(140, 116, 92), madeira2=(120, 100, 80),
           lona=(206, 196, 170), mar=(126, 140, 148), marfim=(112, 126, 134), terra=(176, 160, 132),
           laje=(233, 228, 214), ferrugem=(130, 64, 44), sacos=(196, 186, 160))

def parte_img(p, fase_parte):
    W = p['largura']
    img = Image.new('RGBA', (W, H)); d = ImageDraw.Draw(img)
    for y in range(H):
        k = y / BASE; d.line((0, y, W, y), fill=tuple(int(a * (1 - k) + b * k) for a, b in zip((176, 188, 200), (222, 230, 236))) + (255,))
    # longe
    d.rectangle((0, 150, W, BASE), fill=COR['mar'] + (255,))
    for x in range(0, W, 220): d.polygon([(x, 150), (x + 60, 138), (x + 130, 144), (x + 200, 150)], fill=(150, 160, 168, 255))
    if p.get('ponte_longe'):
        d.rectangle((W * 0.45, 132, W, 140), fill=(160, 168, 176, 255))
        for x in range(int(W * 0.45), W, 40): d.rectangle((x, 140, x + 6, 150), fill=(160, 168, 176, 255))
        d.text((W * 0.45 + 4, 120), 'a ponte inacabada ao longe (névoa)', fill=(80, 90, 100, 255))
    def bloco(x0, y0, x1, y1, cor, txt=None):
        d.rectangle((x0, y0, x1, y1), fill=cor + (255,), outline=(40, 40, 40, 255))
        if txt: d.text((x0 + 3, y0 + 3), txt, fill=(20, 20, 20, 255))
    for m in p['modulos']:
        t, x = m[0], m[1]
        if t == 'casa':
            bloco(x, 60, x + 200, BASE, COR['madeira'], 'CASA DE PESCADOR'); d.polygon([(x - 10, 64), (x + 100, 28), (x + 210, 64)], fill=(181, 72, 44, 255))
            bloco(x + 80, 110, x + 120, BASE, (90, 70, 55), None)          # porta (~1,1 lutador)
            for wx in (x + 20, x + 150): bloco(wx, 100, wx + 32, 136, (90, 110, 130))
        elif t == 'barco':
            d.polygon([(x, 196), (x + 150, 196), (x + 130, BASE), (x + 20, BASE)], fill=COR['madeira2'] + (255,), outline=(40, 40, 40, 255)); d.text((x + 30, 198), 'BARCO', fill=(250, 250, 250, 255))
        elif t == 'redes':
            for k in range(3): d.line((x + k * 30, 120, x + k * 30, BASE), fill=(90, 70, 55, 255), width=3)
            d.rectangle((x, 130, x + 60, 180), outline=(110, 110, 100, 255)); d.text((x, 116), 'REDES', fill=(40, 40, 40, 255))
        elif t == 'cabeceira':
            bloco(x, 90, x + 200, BASE, COR['pedra2'], 'CABECEIRA DA PONTE (pedra)')
        elif t == 'parapeito':   # (anime) mureta baixa, lisa e fina: ~32 px, sem balaústre; o mar aparece por cima
            x1 = m[2]
            d.rectangle((x, 182, x1, BASE), fill=(140, 152, 160, 255), outline=(90, 100, 108, 255))
            d.rectangle((x, 182, x1, 186), fill=(170, 180, 186, 255))
            for xx in range(x, x1, 96): d.line((xx, 186, xx, BASE), fill=(120, 130, 138, 255))
        elif t == 'parapeito_quebrado':   # mureta ainda por fazer: trechos curtos e fôrmas de madeira
            x1 = m[2]
            for xx in range(x, x1, 160):
                d.rectangle((xx, 196, xx + 60, BASE), fill=(140, 152, 160, 255), outline=(90, 100, 108, 255))
                d.rectangle((xx + 70, 192, xx + 130, BASE), outline=(120, 100, 80, 255), width=2)
                for k in range(3): d.line((xx + 60, 200 + k * 4, xx + 70, 198 + k * 4), fill=COR['ferrugem'] + (255,), width=1)
            d.text((x + 4, 176), 'MURETA POR FAZER + FÔRMAS DE MADEIRA', fill=(20, 20, 20, 255))
        elif t == 'barraca':
            bloco(x, 132, x + 150, BASE, COR['lona'], 'BARRACA DE OBRA'); d.rectangle((x + 150, 122, x + 156, BASE), fill=(70, 60, 50, 255)); d.ellipse((x + 146, 106, x + 164, 124), fill=(220, 120, 60, 255))
        elif t == 'andaime':
            for k in range(4): d.rectangle((x + k * 40, 70, x + k * 40 + 4, BASE), fill=COR['madeira2'] + (255,))
            for y in range(80, BASE, 38): d.rectangle((x, y, x + 124, y + 4), fill=COR['madeira2'] + (255,))
            d.text((x + 4, 72), 'ANDAIME', fill=(60, 40, 20, 255))
        elif t == 'andaime_mar':
            for k in range(3): d.rectangle((x + k * 44, 96, x + k * 44 + 4, BASE), fill=COR['madeira2'] + (255,))
            for y in range(104, BASE, 34): d.rectangle((x, y, x + 92, y + 4), fill=COR['madeira2'] + (255,))
            d.text((x + 2, 84), 'ANDAIME NO MAR', fill=(60, 40, 20, 255))
        elif t == 'pilares_longe':
            for k in range(4): d.rectangle((x + k * 70, 150, x + k * 70 + 14, BASE), fill=(150, 160, 168, 255))
            d.text((x, 136), 'pilares sem laje', fill=(80, 90, 100, 255))
        elif t == 'madeira':
            for k in range(4): bloco(x + k * 4, BASE - 10 - k * 9, x + 110 - k * 4, BASE - 1 - k * 9, COR['madeira'])
            d.text((x, BASE - 56), 'MADEIRA EMPILHADA', fill=(40, 40, 40, 255))
        elif t == 'caixas':
            bloco(x, BASE - 34, x + 40, BASE, COR['madeira2']); bloco(x + 42, BASE - 26, x + 74, BASE, COR['madeira2']); bloco(x + 8, BASE - 60, x + 40, BASE - 34, COR['madeira2'])
            d.text((x, BASE - 72), 'CAIXAS', fill=(40, 40, 40, 255))
        elif t == 'poste':
            d.rectangle((x, 70, x + 6, BASE), fill=COR['madeira2'] + (255,)); d.rectangle((x - 14, 82, x + 20, 86), fill=COR['madeira2'] + (255,))
            d.line((x + 3, 86, x + 90, 120), fill=(60, 50, 40, 255)); d.text((x + 8, 70), 'POSTE', fill=(40, 40, 40, 255))
        elif t == 'portal':
            for k in (0, 150): d.rectangle((x + k, 60, x + k + 14, BASE), fill=(110, 80, 60, 255))
            d.polygon([(x - 26, 64), (x + 82, 30), (x + 190, 64)], fill=(181, 72, 44, 255), outline=(90, 40, 30, 255))
            d.rectangle((x - 10, 64, x + 174, 74), fill=(130, 90, 64, 255)); d.text((x + 30, 80), 'PORTAL DA PONTE', fill=(255, 255, 255, 255))
        elif t == 'farol':
            d.rectangle((x, 104, x + 14, 150), fill=(240, 240, 236, 255)); d.rectangle((x - 2, 98, x + 16, 106), fill=(181, 72, 44, 255)); d.text((x - 10, 86), 'farol', fill=(60, 70, 80, 255))
        elif t == 'portico':
            d.rectangle((x, 70, x + 8, BASE), fill=COR['madeira2'] + (255,)); d.rectangle((x + 150, 70, x + 158, BASE), fill=COR['madeira2'] + (255,))
            d.rectangle((x, 66, x + 158, 74), fill=COR['madeira'] + (255,)); d.ellipse((x + 70, 72, x + 84, 86), fill=(70, 60, 50, 255))
            d.text((x + 12, 76), 'PÓRTICO C/ ROLDANA', fill=(40, 40, 40, 255))
        elif t == 'guindaste':
            d.rectangle((x, 64, x + 20, BASE), fill=(90, 84, 80, 255)); d.rectangle((x, 64, x + 190, 74), fill=(90, 84, 80, 255))
            d.line((x + 180, 74, x + 180, 150), fill=(60, 60, 60, 255), width=2); bloco(x + 166, 150, x + 196, 172, COR['madeira'])
            d.text((x + 24, 78), 'GUINDASTE', fill=(40, 40, 40, 255))
        elif t == 'sacos':
            bloco(x, 178, x + 100, BASE, COR['sacos'], 'SACOS/CORDA')
        elif t == 'galpao':
            bloco(x, 70, x + 260, BASE, (120, 104, 88), 'ARMAZÉM DO GATŌ'); d.polygon([(x - 8, 74), (x + 130, 40), (x + 268, 74)], fill=(96, 84, 74, 255))
            bloco(x + 90, 104, x + 170, BASE, (70, 60, 52), 'portão')
        elif t == 'peixe':
            bloco(x, 140, x + 140, BASE, (170, 150, 120), 'BANCA DE PEIXE'); d.rectangle((x - 6, 128, x + 146, 140), fill=(150, 80, 60, 255))
        elif t == 'cais':
            d.rectangle((x, 196, x + 260, 204), fill=COR['madeira'] + (255,))
            for k in range(0, 260, 40): d.rectangle((x + k, 196, x + k + 6, BASE), fill=COR['madeira2'] + (255,))
            d.text((x + 4, 184), 'CAIS', fill=(40, 40, 40, 255))
        elif t == 'carroca':
            bloco(x, 160, x + 120, 196, COR['madeira'], 'CARROÇA DE PEDRAS'); d.ellipse((x + 10, 186, x + 38, 214), fill=(70, 60, 50, 255)); d.ellipse((x + 82, 186, x + 110, 214), fill=(70, 60, 50, 255))
        elif t == 'pallets':
            for k in range(3): bloco(x + k * 6, 180 - k * 12, x + 90 + k * 6, 192 - k * 12, COR['madeira'])
            d.text((x, 150), 'PALLETS', fill=(40, 40, 40, 255))
        elif t == 'abrigo':
            bloco(x, 150, x + 130, BASE, COR['lona'], 'ABRIGO DOS OPERÁRIOS'); d.ellipse((x + 140, 196, x + 160, 212), fill=(230, 120, 40, 255)); d.text((x + 132, 182), 'fogo', fill=(120, 50, 20, 255))
        elif t == 'fim':
            bloco(x, 132, x + 60, BASE, COR['pedra2'], 'PILAR')
            d.polygon([(x + 60, 154), (x + 110, 172), (x + 100, BASE), (x + 60, BASE)], fill=COR['pedra'] + (255,), outline=(40, 40, 40, 255))
            for y in (158, 170, 182, 194): d.line((x + 95, y, x + 145, y - 6), fill=COR['ferrugem'] + (255,), width=2)
    # chão: calçada + 3 faixas + beirada; termina em p['fim_chao'] (se houver) com mar depois
    fim = p.get('fim_chao', W)
    chao = COR['terra'] if p.get('chao') == 'terra' else COR['laje']
    if fim < W: d.rectangle((fim, BASE - 2, W, H), fill=COR['marfim'] + (255,))
    d.rectangle((0, BASE, fim, YMIN), fill=tuple(c - 30 for c in chao) + (255,))
    for i, (y0, y1) in enumerate(((YMIN, 270), (270, 308), (308, YMAX))):
        d.rectangle((0, y0, fim, y1), fill=tuple(c - i * 6 for c in chao) + (255,))
        for x in range(-(i * 37) % 96, fim, 96): d.line((x, y0, x, y1), fill=tuple(c - 26 for c in chao) + (255,))
    d.rectangle((0, YMAX, fim, H), fill=(92, 96, 104, 255))
    if fim < W:
        for y in range(BASE, H, 6): d.line((fim + (y * 7) % 11, y, fim + 12, y + 3), fill=(70, 74, 80, 255), width=3)
    # marcações
    for x in range(0, W, 12): d.line((x, 62, x + 6, 62), fill=(220, 200, 0, 255))
    d.line((0, YMIN, W, YMIN), fill=(255, 40, 40, 255)); d.line((0, YMAX, W, YMAX), fill=(255, 40, 40, 255))
    for n, o in enumerate(fase_parte.get('ondas', [])):
        x = o['gatilhoX']; d.line((x, 80, x, YMAX), fill=(40, 110, 255, 255), width=2)
        d.text((x + 3, 92), f"onda{' CHEFE' if o.get('chefe') else ''}", fill=(40, 110, 255, 255))
    for o in fase_parte.get('objetos', []):
        w, h = {'caixote': (52, 48), 'barril': (36, 44), 'jarro': (26, 30)}.get(o['tipo'], (40, 40))
        y = max(YMIN + 10, min(YMAX, o['y'] + 6))
        d.rectangle((o['x'] - w // 2, y - h, o['x'] + w // 2, y), fill=(160, 110, 60, 255), outline=(0, 0, 0, 255))
    pn = os.path.join(RAIZ, 'assets/characters/naruto/parado.png')
    if os.path.exists(pn):
        nar = Image.open(pn).convert('RGBA').crop((0, 0, 160, 128))
        for x, y in ((140, YMIN), (W // 2, YMAX - 10), (W - 160, 290)):
            if x < fim - 20: img.alpha_composite(nar, (x - 80, y - 124))
    for x in range(0, W, 100):
        d.line((x, H - (14 if x % 500 == 0 else 6), x, H), fill=(255, 255, 255, 255))
        if x % 500 == 0: d.text((x + 2, H - 24), str(x), fill=(255, 255, 255, 255))
    d.rectangle((0, 0, 420, 16), fill=(0, 0, 0, 200)); d.text((4, 3), p['titulo'], fill=(255, 255, 0, 255))
    return img.convert('RGB')

PLANTA_ANTIGA = [
    dict(titulo='PARTE 1 · Vila dos Pescadores (1300) — terra firme, a ponte ao longe', largura=1300, chao='terra', ponte_longe=True,
         modulos=[('casa', 40), ('redes', 280), ('barco', 360), ('casa', 560), ('barco', 800), ('casa', 960)]),
    dict(titulo='PARTE 2 · Canteiro de Obras (1400) — começo da ponte', largura=1400,
         modulos=[('cabeceira', 0), ('barraca', 220), ('parapeito', 380, 1400), ('andaime', 520), ('sacos', 760), ('andaime', 1040)]),
    dict(titulo='PARTE 3 · Guindastes na Névoa (1400) — névoa forte', largura=1400,
         modulos=[('parapeito', 0, 1400), ('guindaste', 260), ('sacos', 620), ('guindaste', 900), ('andaime', 1220)]),
    dict(titulo='PARTE 4 · Trecho Inacabado (1200) — sem laje lateral, vergalhões', largura=1200,
         modulos=[('parapeito', 0, 420), ('pilares_longe', 500), ('parapeito_quebrado', 420, 1200), ('andaime_mar', 560), ('andaime_mar', 980)]),
    dict(titulo='PARTE 5 · A Ponta (700) — arena do chefe (Haku)', largura=700, fim_chao=590,
         modulos=[('parapeito_quebrado', 0, 330), ('fim', 370), ('andaime_mar', 560)]),
]

PLANTA = [
    dict(titulo='PARTE 1 · Vila dos Pescadores (2600) — casas de telhado vermelho, farol; termina no portal da ponte', largura=2600, chao='terra', ponte_longe=True,
         modulos=[('farol', 700), ('casa', 40), ('redes', 280), ('barco', 360), ('casa', 560), ('peixe', 800), ('cais', 980), ('barco', 1020),
                  ('galpao', 1300), ('casa', 1640), ('redes', 1880), ('peixe', 1960), ('portal', 2330)]),
    dict(titulo='PARTE 2 · Canteiro de Obras (2800) — tabuleiro claro, mureta baixa, mar e névoa', largura=2800,
         modulos=[('parapeito', 0, 2800), ('barraca', 120), ('madeira', 420), ('poste', 620), ('caixas', 760), ('andaime', 1040),
                  ('madeira', 1380), ('poste', 1640), ('caixas', 1900), ('andaime', 2150), ('madeira', 2480)]),
    dict(titulo='PARTE 3 · Névoa Densa (2800) — pórticos de madeira com roldana (cargas), fogueira', largura=2800,
         modulos=[('parapeito', 0, 2800), ('portico', 360), ('madeira', 640), ('poste', 900), ('portico', 1100), ('abrigo', 1380),
                  ('caixas', 1700), ('portico', 2080), ('madeira', 2400)]),
    dict(titulo='PARTE 4 · Trecho Inacabado (2400) — a mureta ainda por fazer, fôrmas, vãos na laje', largura=2400,
         modulos=[('parapeito', 0, 700), ('madeira', 420), ('parapeito_quebrado', 700, 2400), ('andaime_mar', 900),
                  ('caixas', 1250), ('andaime_mar', 1500), ('pilares_longe', 1700), ('andaime_mar', 2100)]),
    dict(titulo='PARTE 5 · A Ponta (1300) — fim do tabuleiro, só mar e névoa (Haku)', largura=1300, fim_chao=1190,
         modulos=[('parapeito_quebrado', 0, 930), ('andaime_mar', 400), ('fim', 970), ('andaime_mar', 1160)]),
]

fase = json.load(open(os.path.join(RAIZ, 'data/stages/ponte_naruto.json'), encoding='utf-8'))
imgs = [parte_img(p, fase['partes'][i]) for i, p in enumerate(PLANTA)]
L = max(i.width for i in imgs)
folha = Image.new('RGB', (L, sum(i.height + 8 for i in imgs)), (0, 0, 0))
y = 0
for i in imgs: folha.paste(i, (0, y)); y += i.height + 8
dest = os.path.join(RAIZ, 'assets/stages/ponte_naruto/PLANTA_greybox.png')
folha.resize((folha.width // 2, folha.height // 2), Image.NEAREST).save(dest); print(dest, 'visão geral (50%)')
for n, im in enumerate(imgs, 1):
    im.save(os.path.join(RAIZ, f'assets/stages/ponte_naruto/PLANTA_parte{n}.png'))
print('partes 1:1 em PLANTA_parteN.png')
