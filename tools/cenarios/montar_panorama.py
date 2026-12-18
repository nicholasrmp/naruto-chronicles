# FRENTE CENÁRIOS — prévia de uma fase inteira, como o jogo desenha (mesmas regras da StageScene).
#
# Uso (na raiz do projeto):
#   python tools/cenarios/montar_panorama.py <fase_id> [saida.png] [--passo 640] [--limpo]
#
# Gera uma folha com os quadros da câmera do começo ao fim da fase (passo padrão = 640 px, mais o quadro final).
# Em cada quadro: zona do HUD (amarelo), limites do chão andável (vermelho), o Naruto de verdade (quando a folha
# existe) ou silhuetas de 92 px nos dois limites, gatilhos das ondas (azul), objetos quebráveis (contorno) e xMax.
# --limpo tira as marcações (para mostrar a arte).
# Regras de cenário: assets/stages/REGRAS.md.
import sys, os, json
from PIL import Image, ImageDraw

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LARG, ALT = 640, 360
HUD = 62

def abrir(rel):
    return Image.open(os.path.join(RAIZ, rel)).convert('RGBA')

def lutador():
    p = os.path.join(RAIZ, 'assets/characters/naruto/parado.png')
    if not os.path.exists(p): return None
    folha = Image.open(p).convert('RGBA')
    q = folha.crop((0, 0, 160, 128))            # 1º quadro; pé em y≈124
    return q

def quadro(fase, cam, imgs, limpo, boneco, objs_def):
    tela = Image.new('RGBA', (LARG, ALT))
    c1, c2 = fase.get('ceu', ['#1b2a4a', '#3b5b7a'])
    a = tuple(int(c1[i:i + 2], 16) for i in (1, 3, 5)); b = tuple(int(c2[i:i + 2], 16) for i in (1, 3, 5))
    d0 = ImageDraw.Draw(tela)
    for y in range(ALT):
        k = y / ALT; d0.line((0, y, LARG, y), fill=tuple(int(a[i] * (1 - k) + b[i] * k) for i in range(3)) + (255,))
    for i, c in enumerate(fase.get('camadas', [])):
        im = imgs[i]
        nq = (c.get('animacao') or {}).get('quadros', 1)
        if nq > 1: im = im.crop((0, 0, im.width // nq, im.height))
        r = c.get('rolagem', 1); y = c.get('y', 0)
        camada = Image.new('RGBA', (LARG, ALT))
        if c.get('repetir') is False:
            if c.get('espelhar'): im = im.transpose(Image.FLIP_LEFT_RIGHT)
            xs = [c.get('x', 0)]
            if c.get('loop'):
                xs = list(range(c.get('x', 0), c.get('xFim', c.get('x', 0)), c['loop']))[:200] or xs
            for x in xs:
                sx = int(round(x - cam * r))
                if c.get('sombra'):                     # sombra de contato (igual à StageScene)
                    so = c['sombra']; dx = im.width - so['x'] - so['l'] if c.get('espelhar') else so['x']
                    cx = sx + dx + so['l'] / 2; by = y + im.height - 1
                    ImageDraw.Draw(camada).ellipse((cx - so['l'] / 2 - 4, by - 3, cx + so['l'] / 2 + 4, by + 3), fill=(26, 34, 38, 77))
                if sx < LARG and sx + im.width > 0: camada.paste(im, (sx, y))
        else:
            off = int(round(cam * r + c.get('x', 0))) % im.width
            n = LARG // im.width + 3
            tira = Image.new('RGBA', (im.width * n, im.height))
            for k in range(n): tira.paste(im, (k * im.width, 0))
            camada.paste(tira.crop((off, 0, off + LARG, im.height)), (0, y))
        if c.get('alfa') is not None:
            al = camada.getchannel('A').point(lambda v: int(v * c['alfa'])); camada.putalpha(al)
        tela.alpha_composite(camada)
    ch = fase['chao']
    d = ImageDraw.Draw(tela)
    # objetos quebráveis (tamanho provisório do jogo)
    tam = {'caixote': (52, 48), 'barril': (36, 44), 'jarro': (26, 30), 'lanterna': (22, 34)}
    for o in fase.get('objetos', []):
        w, h = tam.get(o['tipo'], (40, 40)); x = o['x'] - cam
        if -60 < x < LARG + 60:
            d.rectangle((x - w // 2, o['y'] - h, x + w // 2, o['y']), outline=(150, 90, 40, 255), width=2)
    if boneco is not None:
        for bx, by in ((150, ch['yMin']), (330, (ch['yMin'] + ch['yMax']) // 2), (500, ch['yMax'])):
            tela.alpha_composite(boneco, (bx - 80, by - 124))
    if not limpo:
        d.rectangle((0, 0, LARG - 1, HUD), outline=(255, 255, 0, 255))
        d.line((0, ch['yMin'], LARG, ch['yMin']), fill=(255, 40, 40, 255)); d.line((0, ch['yMax'], LARG, ch['yMax']), fill=(255, 40, 40, 255))
        if boneco is None:
            for bx, by in ((150, ch['yMin']), (500, ch['yMax'])):
                d.rectangle((bx - 14, by - 92, bx + 14, by), fill=(255, 140, 26, 160), outline=(0, 0, 0, 255))
        for n, o in enumerate(fase.get('ondas', [])):
            x = o['gatilhoX'] - cam
            if 0 <= x < LARG:
                d.line((x, HUD, x, ALT), fill=(60, 140, 255, 255)); d.text((x + 2, HUD + 2), f"onda {n + 1}{' CHEFE' if o.get('chefe') else ''}", fill=(60, 140, 255, 255))
        if ch.get('xMax') is not None and 0 <= ch['xMax'] - cam < LARG:
            d.line((ch['xMax'] - cam, ch['yMin'], ch['xMax'] - cam, ch['yMax']), fill=(255, 0, 255, 255), width=2)
        d.rectangle((0, ALT - 12, 150, ALT), fill=(0, 0, 0, 200)); d.text((3, ALT - 11), f'camera x={cam}', fill=(255, 255, 255, 255))
    return tela.convert('RGB')

def main():
    args = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and sys.argv[i - 1] not in ('--parte', '--passo')]
    fid = args[0]
    saida = args[1] if len(args) > 1 else os.path.join(RAIZ, 'assets/stages', fid, '_panorama.png')
    passo = int(sys.argv[sys.argv.index('--passo') + 1]) if '--passo' in sys.argv else LARG
    limpo = '--limpo' in sys.argv
    fase = json.load(open(os.path.join(RAIZ, 'data/stages', fid + '.json'), encoding='utf-8'))
    if '--parte' in sys.argv and fase.get('partes'):
        n = int(sys.argv[sys.argv.index('--parte') + 1]) - 1
        p = fase['partes'][n]
        fase = {**fase, **p, 'chao': {**fase.get('chao', {}), **p.get('chao', {})}, 'ceu': p.get('ceu', fase.get('ceu')),
                'objetos': p.get('objetos', []), 'ondas': p.get('ondas', [])}
        if len(args) < 2: saida = os.path.join(RAIZ, 'assets/stages', fid, f'_panorama_parte{n + 1}.png')
    imgs = [abrir(c['imagem']) for c in fase.get('camadas', [])]
    camMax = fase['largura'] - LARG
    cams = list(range(0, camMax, passo)) + [camMax]
    boneco = lutador()
    objs_def = None
    qs = [quadro(fase, c, imgs, limpo, boneco, objs_def) for c in cams]
    folha = Image.new('RGB', (LARG, (ALT + 6) * len(qs)), (0, 0, 0))
    for i, q in enumerate(qs): folha.paste(q, (0, i * (ALT + 6)))
    folha.save(saida)
    print(saida, folha.size, 'quadros:', cams)

if __name__ == '__main__':
    main()
