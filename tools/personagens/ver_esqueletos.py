# Frente 1 — desenha os esqueletos kp_<anim>.json de uma pasta (tela 192x160) sobre a base, para conferir antes de gastar gerações.
# uso: python tools/personagens/ver_esqueletos.py <pasta> [anims...]
import json, os, sys
from PIL import Image, ImageDraw
V = sys.argv[1]; _c = json.load(open(os.path.join(V, 'config.json'))) if os.path.exists(os.path.join(V, 'config.json')) else {}
TW, TH, PE = _c.get('TW', 192), _c.get('TH', 160), _c.get('PE', 150)
OS = [('NOSE','NECK'),('NECK','RIGHT SHOULDER'),('RIGHT SHOULDER','RIGHT ELBOW'),('RIGHT ELBOW','RIGHT ARM'),('NECK','LEFT SHOULDER'),('LEFT SHOULDER','LEFT ELBOW'),('LEFT ELBOW','LEFT ARM'),
      ('NECK','RIGHT HIP'),('RIGHT HIP','RIGHT KNEE'),('RIGHT KNEE','RIGHT LEG'),('NECK','LEFT HIP'),('LEFT HIP','LEFT KNEE'),('LEFT KNEE','LEFT LEG')]
anims = sys.argv[2:] or [f[3:-5] for f in sorted(os.listdir(V)) if f.startswith('kp_') and f.endswith('.json')]
base = Image.open(os.path.join(V, 'base_tela.png')); bkp = json.load(open(os.path.join(V, 'base_tela_kp.json'))); rows = []
for a in anims:
    fr = [bkp] + json.load(open(os.path.join(V, f'kp_{a}.json')))
    row = Image.new('RGBA', (TW * len(fr), TH), (96, 120, 92, 255)); d = ImageDraw.Draw(row)
    for k, f in enumerate(fr):
        if k == 0: row.alpha_composite(base, (0, 0))
        P = {j['label']: (k * TW + j['x'] * TW, j['y'] * TH) for j in f}
        for a1, a2 in OS: d.line([P[a1], P[a2]], fill=(255, 230, 0, 255) if 'RIGHT' in a1 + a2 else (0, 200, 255, 255), width=2)
        d.ellipse([P['NOSE'][0] - 3, P['NOSE'][1] - 3, P['NOSE'][0] + 3, P['NOSE'][1] + 3], outline=(255, 255, 255, 255))
        d.line([(k * TW, PE), (k * TW + TW, PE)], fill=(60, 80, 60, 255))
    d.text((2, 2), a, fill=(255, 255, 255, 255)); rows.append(row)
W = max(r.width for r in rows); out = Image.new('RGBA', (W, TH * len(rows)), (40, 40, 40, 255))
for i, r in enumerate(rows): out.alpha_composite(r, (0, i * TH))
out.save(os.path.join(V, 'esqueletos_conf.png')); print(os.path.join(V, 'esqueletos_conf.png'), out.size)
