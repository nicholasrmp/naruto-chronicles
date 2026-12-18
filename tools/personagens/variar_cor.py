# Frente 1 — variação de cor de um inimigo (troca de paleta, sem PixelLab): copia as tiras de um personagem para um id novo trocando
# o matiz só das cores escolhidas (roupa), sem mexer em pele, contorno e cinzas. Grava data/characters/<novo>.json com os mesmos
# tempos/golpes e os atributos pedidos.
# uso: python tools/personagens/variar_cor.py <id_base> <id_novo> <receita.json>
# receita: {"nome": "...", "nomeCurto": "...", "descricao": "...", "cor": "#rrggbb",
#           "trocas": [{"matiz": [h0, h1], "satMin": 0.15, "paraMatiz": h, "sat": 1.0, "luz": 1.0}],   (matiz em graus 0-360)
#           "atributos": {...}, "golpes": {...}, "ia": {...}}   (fundidos sobre os do personagem base)
import colorsys, copy, json, os, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def trocar(im, trocas):
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if not a:
                continue
            h, l, s = colorsys.rgb_to_hls(r / 255, g / 255, b / 255)
            hd = h * 360
            for t in trocas:
                h0, h1 = t['matiz']
                dentro = h0 <= hd <= h1 if h0 <= h1 else (hd >= h0 or hd <= h1)
                if dentro and s >= t.get('satMin', 0.15) and t.get('luzMin', 0.04) < l <= t.get('luzMax', 1.0):
                    nh = t['paraMatiz'] / 360 if 'paraMatiz' in t else h
                    ns = min(1, s * t.get('sat', 1.0))
                    nl = min(1, l * t.get('luz', 1.0))
                    rr, gg, bb = colorsys.hls_to_rgb(nh, nl, ns)
                    px[x, y] = (round(rr * 255), round(gg * 255), round(bb * 255), a)
                    break
    return im


def fundir(a, b):
    for k, v in b.items():
        if isinstance(v, dict) and isinstance(a.get(k), dict):
            fundir(a[k], v)
        else:
            a[k] = v
    return a


def main():
    base, novo, rec = sys.argv[1], sys.argv[2], json.load(open(sys.argv[3], encoding='utf-8'))
    d = json.load(open(os.path.join(RAIZ, 'data', 'characters', base + '.json'), encoding='utf-8'))
    n = copy.deepcopy(d)
    pasta = os.path.join(RAIZ, 'assets', 'characters', novo)
    os.makedirs(pasta, exist_ok=True)
    for nome, f in d['folhas'].items():
        im = Image.open(os.path.join(RAIZ, f['imagem'])).convert('RGBA')
        trocar(im, rec['trocas']).save(os.path.join(pasta, os.path.basename(f['imagem'])))
        n['folhas'][nome]['imagem'] = f'assets/characters/{novo}/{os.path.basename(f["imagem"])}'
    ret = os.path.join(RAIZ, 'assets', 'characters', base, 'retrato.png')
    if os.path.exists(ret):
        trocar(Image.open(ret).convert('RGBA'), rec['trocas']).save(os.path.join(pasta, 'retrato.png'))
    n['id'] = novo
    for k in ('nome', 'nomeCurto', 'descricao', 'cor'):
        if k in rec:
            n[k] = rec[k]
    for k in ('atributos', 'golpes', 'ia'):
        if k in rec:
            n[k] = fundir(n.get(k, {}), rec[k])
    n['variacaoDe'] = base
    json.dump(n, open(os.path.join(RAIZ, 'data', 'characters', novo + '.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    json.dump({'base': base, 'receita': rec}, open(os.path.join(pasta, 'variacao.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('gravado', novo, len(d['folhas']), 'tiras')


if __name__ == '__main__':
    main()
