# Frente 1 — recolore uma base (guarda/perfil) por REGIÃO e faixa de cor, quando a conversão do PixelLab perdeu uma cor da referência
# (ex.: capuz verde que virou marrom-escuro, cabelo roxo que virou preto). Sem gasto de PixelLab.
# uso: python tools/personagens/recolorir_base.py <entrada.png> <saida.png> <receita.json>
# receita: [{"ret":[x0,y0,x1,y1], "matiz":[h0,h1] (opcional), "luz":[l0,l1], "satMax":s (opcional), "paraMatiz":h, "sat":s, "luzMult":m}, ...]
#          ou {"pintar":[[x0,y0,x1,y1]], "cor":[r,g,b], "so_pele":true}  (pinta por cima; so_pele = só pixels claros de pele)
import colorsys, json, sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGBA'); px = im.load()
for t in json.load(open(sys.argv[3], encoding='utf-8')):
    x0, y0, x1, y1 = t['ret']
    for y in range(y0, y1):
        for x in range(x0, x1):
            r, g, b, a = px[x, y]
            if not a: continue
            h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            if 'cor' in t:
                if t.get('so_pele') and not (r > 170 and g > 110 and b < g): continue
                px[x, y] = tuple(t['cor']) + (255,); continue
            hd = h * 360
            if 'matiz' in t:
                h0, h1 = t['matiz']
                if not (h0 <= hd <= h1 if h0 <= h1 else (hd >= h0 or hd <= h1)): continue
            if not (t['luz'][0] <= l <= t['luz'][1]) or s > t.get('satMax', 1): continue
            rr, gg, bb = colorsys.hls_to_rgb(t['paraMatiz'] / 360, min(1, l * t.get('luzMult', 1)), t.get('sat', s))
            px[x, y] = (round(rr * 255), round(gg * 255), round(bb * 255), a)
im.save(sys.argv[2]); print('gravado', sys.argv[2])
