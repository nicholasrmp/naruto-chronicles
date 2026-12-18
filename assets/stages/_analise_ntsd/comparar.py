# Folha de comparação: NTSD (escalado para lutador de 92 px, mesma linha de chão) x nossas fases (render do JSON).
import sys, os, json, importlib.util
import numpy as np
from PIL import Image, ImageDraw

NTSD, PROJ, SAIDA = sys.argv[1], sys.argv[2], sys.argv[3]
pares = [p.split(':') for p in sys.argv[4:]]   # ntsd_pasta:nossa_fase:camNTSD:camNossa

spec = importlib.util.spec_from_file_location('lf2', os.path.join(os.path.dirname(__file__), 'lf2_render.py'))
src = open(os.path.join(os.path.dirname(__file__), 'lf2_render.py'), encoding='utf-8').read().split('quadros = []')[0]
ns = {}
sys_argv = sys.argv; sys.argv = ['x', NTSD, 'NUL']; exec(src, ns); sys.argv = sys_argv

ESC = 92 / 80

def ntsd(pasta, cam):
    nome, W, z, _ = ns['ler'](pasta)
    q = ns['quadro'](pasta, cam).convert('RGB')
    # tira os bonecos/linhas desenhados pelo render: refaz sem eles
    q = q.crop((0, 128, 794, 550))                      # área visível (sem painel)
    q = q.resize((round(794 * ESC), round(422 * ESC)), Image.NEAREST)
    zmin = (z[0] - 128) * ESC
    top = int(round(zmin - 250)); left = (q.width - 640) // 2
    out = Image.new('RGB', (640, 360), (255, 0, 255))
    out.paste(q.crop((left, max(0, top), left + 640, top + 360)), (0, max(0, -top)))
    return out, (z[1] - z[0]) * ESC

def nossa(fid, cam):
    d = json.load(open(os.path.join(PROJ, 'data/stages', fid + '.json'), encoding='utf-8'))
    out = Image.new('RGBA', (640, 360), (40, 40, 60, 255))
    for c in d.get('camadas', []):
        im = Image.open(os.path.join(PROJ, c['imagem'])).convert('RGBA')
        r = c.get('rolagem', 1)
        nq = (c.get('animacao') or {}).get('quadros', 1)
        if nq > 1: im = im.crop((0, 0, im.width // nq, im.height))
        y = c.get('y', 0)
        if c.get('repetir') is False:
            x = int(round(c.get('x', 0) - cam * r))
            camada = Image.new('RGBA', (640, 360)); camada.paste(im, (x, y)); out.alpha_composite(camada)
        else:
            off = int(round(cam * r + c.get('x', 0))) % im.width
            tira = Image.new('RGBA', (im.width * 3, im.height))
            for k in range(3): tira.paste(im, (k * im.width, 0))
            camada = Image.new('RGBA', (640, 360)); camada.paste(tira.crop((off, 0, off + 640, im.height)), (0, y))
            out.alpha_composite(camada)
    return out.convert('RGB'), d['chao']

def marcar(im, ymin, ymax, titulo, bonecos=True):
    d = ImageDraw.Draw(im)
    d.rectangle((0, 0, 639, 62), outline=(255, 255, 0))           # zona do HUD
    d.line((0, ymin, 640, ymin), fill=(255, 0, 0)); d.line((0, ymax, 640, ymax), fill=(255, 0, 0))
    for bx, yy in (((260, ymin), (420, ymax)) if bonecos else ()):
        d.rectangle((bx - 14, yy - 92, bx + 14, yy), fill=(255, 140, 26), outline=(0, 0, 0))
    d.rectangle((0, 344, 640, 360), fill=(0, 0, 0)); d.text((6, 347), titulo, fill=(255, 255, 0))
    return im

linhas = []
for pasta, fid, cn, co in pares:
    a, faixa = ntsd(pasta, int(cn))
    marcar(a, 250, 250 + faixa, f'NTSD {pasta} (escala 92px)', bonecos=False)
    b, ch = nossa(fid, int(co))
    marcar(b, ch['yMin'], ch['yMax'], f'NOSSA {fid}')
    linha = Image.new('RGB', (1290, 360), (0, 0, 0)); linha.paste(a, (0, 0)); linha.paste(b, (650, 0))
    linhas.append(linha)
m = Image.new('RGB', (1290, 370 * len(linhas)), (0, 0, 0))
for i, l in enumerate(linhas): m.paste(l, (0, i * 370))
m.save(SAIDA); print(SAIDA, m.size)
