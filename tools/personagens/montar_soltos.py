# Frente 1 — monta as tiras do jogo a partir de quadros SOLTOS do PixelLab (fluxo de imagem solta: animate_image_pixminimax),
# guardados em assets/characters/<id>/_referencia/quadros/<bruta>_<i>.png (baixados com tools/personagens/baixar_job.py).
# É o fluxo dos inimigos e chefes (o Naruto usa montar_folhas.py, que parte do ZIP de um personagem do PixelLab).
#
# uso: python tools/personagens/montar_soltos.py <id> [--json] [--saida <pasta de teste>] [--so tira1,tira2]
#   mapa: tools/personagens/mapa_<id>.json
#   { "_quadro": { "largura": 160, "altura": 128, "chao": 124, "centroBruto": 88, "peBruto": 150 },
#     "<animacao>": { "quadros": [["<bruta>", i], ...], "fps": n, "repetir": bool,
#                     "chao": "fixo" (padrão) | "por_quadro", "centro": "fixo" (padrão) | "corpo" | "pes",
#                     "largura"?: px, "altura"?: px, "segurar"?: {"i": ms}, "deslocar"?: {"i": [dx, dy]},
#                     "ajusteX"?: px, "ajusteY"?: px, "manterSoltos"?: bool, "espelhar"?: bool,
#                     "apagar"?: {"i": [[x0, y0, x1, y1], ...]} (retângulos em coordenadas do quadro bruto),
#                     "escala"?: fator ou {"i": fator} (redimensiona o boneco, pés no lugar) } }
#   chao "fixo": a linha do pé do quadro bruto (peBruto) vai para a linha do chão da tira; o movimento dentro da animação fica como veio.
#   chao "por_quadro": o ponto mais baixo de cada quadro encosta no chão (pulo, queda: a altura vem do eixo z do jogo).
#   "semVermelho" / "semAmarelo" (padrão true; em "_quadro" ou por animação): apagam vermelho puro e amarelo vivo (clarão de impacto,
#   respingos e faíscas que o gerador desenha). Desligue o amarelo em quem tem amarelo no desenho (boneco de treino: cordas douradas).
#   "semCor": [[rmin, gmin, bmin, rmax, gmax, bmax], ...] apaga faixas de cor escolhidas (faísca num personagem que tem amarelo).
#   centro "fixo": x = centroBruto vai para o meio do quadro; "corpo": centro da caixa de cada quadro; "pes": centro das 6 linhas de baixo.
# Com --json grava "folhas", "animacoes" e "desenho.origemY" em data/characters/<id>.json (o resto do arquivo fica igual).
import json, os, sys
from PIL import Image, ImageOps
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from montar_folhas import limpar_soltos

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def carregar(pid, bruta, i):
    im = Image.open(os.path.join(RAIZ, 'assets', 'characters', pid, '_referencia', 'quadros', f'{bruta}_{i}.png')).convert('RGBA')
    px = im.load()
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            px[x, y] = (r, g, b, 255) if a >= 128 else (0, 0, 0, 0)
    return im


def _colete(im):
    px = im.load(); xs = []; ys = []
    for y in range(im.height):
        for x in range(im.width):
            r, g, b, a = px[x, y]
            if a and 80 < r < 150 and g >= r and g > b + 8 and g > 90:
                xs.append(x); ys.append(y)
    return (sum(xs) / len(xs), sum(ys) / len(ys)) if xs else None


def _cinza(p):
    r, g, b, a = p
    return a and abs(r - g) <= 8 and abs(g - b) <= 8 and 25 <= r <= 90


def costas_shuriken(im, ref):
    """Fuma shuriken das costas inteira: as lâminas de trás (esquerda do colete na guarda) somem quando o boneco gira/ergue o braço.
    Copia-as da guarda (ref) para os pixels vazios do quadro, alinhadas pelo centro do colete (ficam atrás do corpo)."""
    ca, cb = _colete(ref), _colete(im)
    if not ca or not cb:
        return 0
    dx, dy = round(cb[0] - ca[0]), round(cb[1] - ca[1])
    rp, ip = ref.load(), im.load()
    alvo = set()
    for y in range(ref.height):
        for x in range(ref.width):
            if x < ca[0] - 6 and _cinza(rp[x, y]):
                alvo.add((x, y))
    for (x, y) in list(alvo):
        for nx in (x - 1, x, x + 1):
            for ny in (y - 1, y, y + 1):
                if 0 <= nx < ref.width and 0 <= ny < ref.height and rp[nx, ny][3] and rp[nx, ny][0] < 60 and nx < ca[0] - 4:
                    alvo.add((nx, ny))
    n = 0
    for (x, y) in alvo:
        tx, ty = x + dx, y + dy
        if 0 <= tx < im.width and 0 <= ty < im.height and ip[tx, ty][3] == 0:
            ip[tx, ty] = rp[x, y][:3] + (255,); n += 1
    return n


def main():
    args = sys.argv[1:]
    pid = args[0]
    # --mapa <arquivo>: outro mapa do mesmo personagem (ex.: mapa_dosu_basicas.json, 2026-12-11; o mapa_dosu.json é agrupado)
    cm = args[args.index('--mapa') + 1] if '--mapa' in args else os.path.join(RAIZ, 'tools', 'personagens', f'mapa_{pid}.json')
    mapa = json.load(open(cm, encoding='utf-8'))
    q = {'largura': 160, 'altura': 128, 'chao': 124, 'centroBruto': 88, 'peBruto': 150, **mapa.get('_quadro', {})}
    saida = args[args.index('--saida') + 1] if '--saida' in args else os.path.join(RAIZ, 'assets', 'characters', pid)
    so = args[args.index('--so') + 1].split(',') if '--so' in args else None
    os.makedirs(saida, exist_ok=True)
    folhas, anims = {}, {}
    for nome, e in mapa.items():
        if nome.startswith('_'):
            continue
        L, A = e.get('largura', q['largura']), e.get('altura', q['altura'])
        chao = round(A * q['chao'] / q['altura']) if 'altura' in e else q['chao']
        registro = {'folha': nome, 'quadros': list(range(len(e['quadros']))), 'fps': e.get('fps', 10), 'repetir': bool(e.get('repetir', False))}
        if e.get('segurar'):
            registro['segurar'] = e['segurar']
        folhas[nome] = {'imagem': f'assets/characters/{pid}/{nome}.png', 'larguraQuadro': L, 'alturaQuadro': A}
        anims[nome] = registro
        if so and nome not in so:
            continue
        tira = Image.new('RGBA', (L * len(e['quadros']), A), (0, 0, 0, 0))
        avisos = []
        for i, (bruta, idx) in enumerate(e['quadros']):
            im = carregar(pid, bruta, idx)
            px = im.load()
            rc = e.get('recolorir', q.get('recolorir')) or []   # [[r, g, b, R, G, B], ...]: troca a cor (±6 por canal) em todos os quadros
            if rc:
                for y in range(im.height):
                    for x in range(im.width):
                        r, g, b, a = px[x, y]
                        if a:
                            for c in rc:
                                if abs(r - c[0]) <= 6 and abs(g - c[1]) <= 6 and abs(b - c[2]) <= 6:
                                    px[x, y] = (c[3], c[4], c[5], a); break
            for x0, y0, x1, y1 in (e.get('apagar') or {}).get(str(i), []):
                for y in range(y0, y1 + 1):
                    for x in range(x0, x1 + 1):
                        px[x, y] = (0, 0, 0, 0)
            sv, sa = e.get('semVermelho', q.get('semVermelho', True)), e.get('semAmarelo', q.get('semAmarelo', True))
            faixas = e.get('semCor', q.get('semCor')) or []      # [[rmin, gmin, bmin, rmax, gmax, bmax], ...]
            if faixas:
                for y in range(im.height):
                    for x in range(im.width):
                        r, g, b, a = px[x, y]
                        if a and any(f[0] <= r <= f[3] and f[1] <= g <= f[4] and f[2] <= b <= f[5] for f in faixas):
                            px[x, y] = (0, 0, 0, 0)
            if sv or sa:          # clarão/estrela/sangue/faísca do gerador: vermelho puro e amarelo vivo não existem no boneco
                for y in range(im.height):
                    for x in range(im.width):
                        r, g, b, a = px[x, y]
                        if a and ((sv and r > 185 and g < 90 and b < 90) or (sa and r > 215 and g > 140 and b < 90)):
                            px[x, y] = (0, 0, 0, 0)
            for t in (e.get('trocarCor') or {}).get(str(i), []):   # {"i": [{"ret":[x0,y0,x1,y1],"de":[rmin,gmin,bmin,rmax,gmax,bmax],"para":[r,g,b]}]}
                x0, y0, x1, y1 = t['ret']; f = t['de']
                for y in range(y0, y1):
                    for x in range(x0, x1):
                        r, g, b, a = px[x, y]
                        if a and f[0] <= r <= f[3] and f[1] <= g <= f[4] and f[2] <= b <= f[5]:
                            px[x, y] = (0, 0, 0, 0) if t.get('para') is None else tuple(t['para']) + (255,)
            yb = e.get('semBrancoChao', q.get('semBrancoChao'))   # poeira branca do gerador rente ao chão (abaixo da linha y; faixas da canela ficam acima)
            if yb:
                for y in range(int(yb), im.height):
                    for x in range(im.width):
                        r, g, b, a = px[x, y]
                        if a and min(r, g, b) > 150 and max(r, g, b) - min(r, g, b) < 30:
                            px[x, y] = (0, 0, 0, 0)
            sr = e.get('semRosa', q.get('semRosa'))   # sombra rosada em faixa/tecido cinza vira cinza (pele é laranja: azul bem abaixo do verde)
            if sr:                                     # número = só da linha y para baixo (canelas); true = quadro todo (cuidado: pega mão clara)
                for y in range(sr if sr is not True and isinstance(sr, int) else 0, im.height):
                    for x in range(im.width):
                        r, g, b, a = px[x, y]
                        if a and 15 <= r - g <= 70 and abs(b - g) <= 22 and r < 225:
                            v = (r + g + b) // 3
                            px[x, y] = (min(255, v + 25), min(255, v + 25), min(255, v + 31), 255)   # clareia: faixa branca na sombra
            if not e.get('semLimpeza'):   # semLimpeza: não apaga NADA solto (agulhas finas, fios, anéis de som: efeitos desenhados na tira)
                limpar_soltos(im, manter_soltos=bool(e.get('manterSoltos')))
            if i in e.get('costasShuriken', []):
                costas_shuriken(im, carregar(pid, 'nparado', 0))
            if e.get('espelhar'):
                im = ImageOps.mirror(im)
            bb = im.getbbox()
            if not bb:
                continue
            c = im.crop(bb)
            if e.get('centro') == 'corpo':
                cx = (bb[0] + bb[2]) / 2
            elif e.get('centro') == 'pes':
                cp = c.load()
                xs = [bb[0] + xx for yy in range(max(0, c.height - 6), c.height) for xx in range(c.width) if cp[xx, yy][3]]
                cx = sum(xs) / len(xs)
            else:
                cx = q['centroBruto']
            dx, dy = (e.get('deslocar') or {}).get(str(i), [0, 0])
            x = round(L / 2 + (bb[0] - cx)) + e.get('ajusteX', 0) + dx
            if e.get('chao') == 'por_quadro':
                y = chao - c.height + e.get('ajusteY', 0) + dy
            else:
                y = chao - (q['peBruto'] - bb[1]) + e.get('ajusteY', 0) + dy
            esc = e.get('escala', 1)   # 2026-12-12 (Sasuke "fica menor entre os quadros"): número ou {"i": fator}; redimensiona o quadro com os pés no lugar
            esc = esc.get(str(i), 1) if isinstance(esc, dict) else esc
            if esc != 1:
                w2, h2 = max(1, round(c.width * esc)), max(1, round(c.height * esc))
                pe = y + c.height
                x = round(L / 2 + (bb[0] - cx) * esc) + e.get('ajusteX', 0) + dx
                c = c.resize((w2, h2), Image.NEAREST)
                y = pe - h2
            if x < 0 or y < 0 or x + c.width > L or y + c.height > A:
                avisos.append(f'q{i} cortado (x={x}, y={y}, {c.width}x{c.height})')
            quadro = Image.new('RGBA', (L, A), (0, 0, 0, 0))
            quadro.alpha_composite(c, (max(-c.width, x), max(-c.height, y)) if x >= 0 and y >= 0 else (0, 0), (0, 0) if x >= 0 and y >= 0 else (max(0, -x), max(0, -y)))
            if not (x >= 0 and y >= 0):
                quadro = Image.new('RGBA', (L, A), (0, 0, 0, 0))
                quadro.alpha_composite(c.crop((max(0, -x), max(0, -y), c.width, c.height)), (max(0, x), max(0, y)))
            tira.alpha_composite(quadro, (i * L, 0))
        tira.save(os.path.join(saida, f'{nome}.png'))
        print(f'{nome}: {len(e["quadros"])} quadros {L}x{A} fps {registro["fps"]}', '; '.join(avisos))
    if '--json' in args:
        cam = os.path.join(RAIZ, 'data', 'characters', f'{pid}.json')
        d = json.load(open(cam, encoding='utf-8'))
        d['folhas'], d['animacoes'] = folhas, anims
        d.setdefault('desenho', {})
        d['desenho'].update({'escala': q.get('escala', 1), 'origemX': 0.5, 'origemY': round(q['chao'] / q['altura'], 5), 'olhaEsquerda': False})
        if os.path.exists(os.path.join(RAIZ, 'assets', 'characters', pid, 'retrato.png')):
            d['retrato'] = f'assets/characters/{pid}/retrato.png'
        json.dump(d, open(cam, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
        print('gravado', cam)


if __name__ == '__main__':
    main()
