# FRENTE CENÁRIOS — monta o pacote dos juízes (assets/stages/<fase>/_juizes/) a partir das capturas feitas com capturas_juizes.js:
#   parteN_capturas.png (começo/meio/fim), evento_parteN.png (ondas especiais e chefe), objetos_1x/3x.png, ancora_pro_p*.png
# Uso: python tools/cenarios/pacote_juizes.py [prefixo das capturas, padrão _r6] [fases...]
import json, os, sys, glob, shutil
from PIL import Image
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
os.chdir(RAIZ)
PREF = sys.argv[1] if len(sys.argv) > 1 else '_r6'
FASES = sys.argv[2:] or ['campo_treinamento', 'floresta_konoha_noite', 'estrada_ondas', 'lago_nevoa', 'ponte_naruto']
EF = 'efeitos cenarios'
for fase in FASES:
    J = f'assets/stages/{fase}/_juizes'
    os.makedirs(J, exist_ok=True)
    for f in glob.glob(f'{J}/evento_*'): os.remove(f)
    d = json.load(open(f'data/stages/{fase}.json', encoding='utf-8'))
    for i, parte in enumerate(d['partes']):
        caps = [Image.open(f'{EF}/{PREF}_{fase}_p{i+1}_{j}.png').convert('RGB') for j in (1, 2, 3)]
        o = Image.new('RGB', (640, 360 * 3 + 20), (0, 0, 0))
        for j, c in enumerate(caps): o.paste(c, (0, j * 370))
        o.save(f'{J}/parte{i+1}_capturas.png')
        evs = sorted(glob.glob(f'{EF}/_ev_{fase}_p{i+1}_*.png'))
        if evs:
            ims = [Image.open(e).convert('RGB') for e in evs]
            o = Image.new('RGB', (640 * 2 + 10, (360 + 10) * ((len(ims) + 1) // 2)), (0, 0, 0))
            for k, im in enumerate(ims): o.paste(im, ((k % 2) * 650, (k // 2) * 370))
            o.save(f'{J}/evento_parte{i+1}.png')
    imgs = []
    for parte in d['partes']:
        for c in parte.get('camadas', []):
            f = c['imagem']
            if f in imgs or not os.path.exists(f): continue
            im = Image.open(f)
            if im.width >= 300 and ('loop' in c or c.get('repetir', True)): continue
            b = os.path.basename(f)
            if any(t in b for t in ('chao', 'mata', 'franja', 'calcada', 'mar_fim', 'cerca_')): continue
            imgs.append(f)
    tipos = sorted({o['tipo'] for p in d['partes'] for o in p.get('objetos', [])})
    od = json.load(open('data/stages/objetos.json', encoding='utf-8'))['tipos']
    imgs += [od[t]['imagem'] for t in tipos if od.get(t, {}).get('imagem')]
    ims = [Image.open(f).convert('RGBA') for f in imgs]
    for esc in (1, 3):
        linhas = []; atual = []; w = 0
        for im in ims:
            if w + im.width > 900 and atual: linhas.append(atual); atual = []; w = 0
            atual.append(im); w += im.width + 8
        linhas.append(atual)
        W = max(sum(i.width + 8 for i in l) for l in linhas); H = sum(max(i.height for i in l) + 8 for l in linhas)
        o = Image.new('RGBA', (W, H), (90, 96, 104, 255)); y = 0
        for l in linhas:
            h = max(i.height for i in l); x = 0
            for im in l: o.alpha_composite(im, (x, y + h - im.height)); x += im.width + 8
            y += h + 8
        if esc > 1: o = o.resize((W * esc, H * esc), Image.NEAREST)
        o.save(f'{J}/objetos_{esc}x.png')
    for extra in glob.glob(f'assets/stages/{fase}/ancora/pro_p*.png') + glob.glob(f'assets/stages/{fase}/ancora/pro_[0-9]*.png'):
        shutil.copy(extra, f'{J}/ancora_{os.path.basename(extra)}')
    print(fase, sorted(os.listdir(J)))
