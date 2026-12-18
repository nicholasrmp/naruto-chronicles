# Frente 1 — importa uma folha de animação de PERSONAGEM gerada no ChatGPT (fundo magenta, quadros numa fileira) para uma tira do jogo.
# Feito para o Manto da Raposa (docs/prompts_chatgpt_manto.md), serve para qualquer personagem.
#
#   python tools/personagens/importar_folha_personagem.py <folha.png> <saida.png> --quadros N
#          [--altura-guarda 74] [--guarda referencia.png] [--largura 192] [--paleta k1_parado.png] [--usar 1,2,3] [--previa previa.gif]
#
# O que faz:
#  1. tira o magenta (e a franja rosada do anti-serrilhado) com tolerância;
#  2. separa os quadros pelas colunas vazias (se vier quantidade diferente de N, avisa e mostra as larguras);
#  3. ESCALA ÚNICA: o quadro 1 é sempre a guarda (regra do bloco base) — a escala é altura_guarda / altura do quadro 1,
#     igual para todos os quadros (o boneco não muda de tamanho entre quadros nem entre folhas);
#  4. reduz com média por bloco (bom para "pixel art falso" do gerador) e trava a paleta na do personagem do jogo;
#  5. alfa só 0/255, tira ilhas soltas < 4 px;
#  6. assenta: o ponto mais baixo do quadro 1 vai para y=124; os outros quadros mantêm a altura relativa ao chão da folha
#     (pulos continuam no ar) e o centro horizontal relativo ao centro da célula.
import argparse, os
from PIL import Image
from collections import deque

def tirar_magenta(img, tol=110):
    img = img.convert('RGBA'); px = img.load(); W, H = img.size
    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            # magenta e rosa-claro do anti-serrilhado: muito vermelho e azul, pouco verde
            if (r > 150 and b > 150 and g < tol) or (r > 200 and b > 170 and g < 160 and abs(r - b) < 70):
                px[x, y] = (0, 0, 0, 0)
    return img

def tirar_rosa(img):
    # rosa = vermelho misturado com o magenta do fundo (B alto com G baixo); o Naruto não tem rosa nem roxo
    px = img.load(); W, H = img.size
    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            if a and r > 120 and b > g + 25 and b > 70:
                px[x, y] = (r, g // 2, min(b, g) // 2, a)


def colunas_ocupadas(img):
    W, H = img.size; a = img.getchannel('A').load()
    return [any(a[x, y] > 0 for y in range(H)) for x in range(W)]

def separar(img, n):
    occ = colunas_ocupadas(img); W = len(occ); faixas = []; x = 0
    while x < W:
        if occ[x]:
            x0 = x
            while x < W and occ[x]: x += 1
            faixas.append([x0, x])
        else: x += 1
    # junta faixas pequenas demais (respingos, ponta de cauda solta) à vizinha mais próxima
    faixas = [f for f in faixas if f[1] - f[0] >= 3]
    while len(faixas) > n:
        gaps = [(faixas[i + 1][0] - faixas[i][1], i) for i in range(len(faixas) - 1)]
        _, i = min(gaps); faixas[i] = [faixas[i][0], faixas[i + 1][1]]; del faixas[i + 1]
    if len(faixas) < n:   # quadros encostados (cauda de um tocando o outro): divide a área ocupada em células iguais
        x0, x1 = faixas[0][0], faixas[-1][1]; w = (x1 - x0) / n
        # corte perto de cada divisa igual, na coluna com MENOS pixels (onde a cauda de um encosta no outro)
        a = img.getchannel('A').load(); H = img.height
        cont = lambda x: sum(1 for y in range(H) if a[x, y])
        cortes = [x0] + [min(range(round(x0 + i * w - w * 0.25), round(x0 + i * w + w * 0.25)), key=cont) for i in range(1, n)] + [x1]
        print(f'  aviso: só {len(faixas)} faixas separadas; cortando nas colunas mais vazias perto das divisas: {cortes[1:-1]}')
        faixas = [[cortes[i], cortes[i + 1]] for i in range(n)]
    return faixas

def cabelo_topo(c):
    # primeira linha com pelo menos 3 pixels amarelos (cabelo loiro) — régua que não depende da cauda
    px = c.load(); W, H = c.size
    for y in range(H):
        if sum(1 for x in range(W) if px[x, y][3] and px[x, y][0] > 200 and px[x, y][1] > 170 and px[x, y][2] < 110) >= 3: return y
    return c.getchannel('A').getbbox()[1]

def so_maior(fr, fracao):
    W, H = fr.size; px = fr.load(); vis = set(); comps = []
    for y in range(H):
        for x in range(W):
            if px[x, y][3] and (x, y) not in vis:
                q = deque([(x, y)]); vis.add((x, y)); comp = []
                while q:
                    a_, b_ = q.popleft(); comp.append((a_, b_))
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            u, v = a_ + dx, b_ + dy
                            if 0 <= u < W and 0 <= v < H and px[u, v][3] and (u, v) not in vis: vis.add((u, v)); q.append((u, v))
                comps.append(comp)
    if not comps: return
    m = max(len(c) for c in comps)
    for c in comps:
        if len(c) < m * fracao:
            for p_ in c: px[p_] = (0, 0, 0, 0)

def area_cabelo(c):
    px = c.load(); W, H = c.size
    return sum(1 for y in range(H) for x in range(W) if px[x, y][3] and px[x, y][0] > 200 and px[x, y][1] > 170 and px[x, y][2] < 110)

def x_apoio(r):
    a = r.getchannel('A').load(); W, H = r.size; xs = [x for y in range(max(0, H - 4), H) for x in range(W) if a[x, y]]
    return sum(xs) / len(xs) if xs else None

def x_cabelo(r):
    px = r.load(); W, H = r.size
    xs = [x for y in range(H) for x in range(W) if px[x, y][3] and px[x, y][0] > 200 and px[x, y][1] > 170 and px[x, y][2] < 110]
    return sum(xs) / len(xs) if xs else W / 2

def ilhas_pequenas(fr, minimo=4):
    W, H = fr.size; px = fr.load(); vis = set()
    for y in range(H):
        for x in range(W):
            if px[x, y][3] and (x, y) not in vis:
                q = deque([(x, y)]); vis.add((x, y)); comp = []
                while q:
                    a, b = q.popleft(); comp.append((a, b))
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            u, v = a + dx, b + dy
                            if 0 <= u < W and 0 <= v < H and px[u, v][3] and (u, v) not in vis: vis.add((u, v)); q.append((u, v))
                if len(comp) < minimo:
                    for p in comp: px[p] = (0, 0, 0, 0)

def paleta_de(arquivo):
    g = Image.open(arquivo).convert('RGBA')
    return sorted(set(p[:3] for p in g.getdata() if p[3]))

def dist(a, b):
    r = (a[0] + b[0]) / 2
    return (2 + r / 256) * (a[0] - b[0]) ** 2 + 4 * (a[1] - b[1]) ** 2 + (2 + (255 - r) / 256) * (a[2] - b[2]) ** 2

def reduzir(fr, esc, pal):
    W, H = fr.size; w, h = max(1, round(W * esc)), max(1, round(H * esc))
    src = fr.load(); out = Image.new('RGBA', (w, h), (0, 0, 0, 0)); po = out.load(); cache = {}
    for y in range(h):
        for x in range(w):
            x0, x1 = int(x / esc), max(int(x / esc) + 1, int((x + 1) / esc))
            y0, y1 = int(y / esc), max(int(y / esc) + 1, int((y + 1) / esc))
            cs = [src[i, j] for i in range(x0, min(x1, W)) for j in range(y0, min(y1, H))]
            op = [c for c in cs if c[3]]
            if len(op) * 2 < len(cs): continue        # maioria transparente -> transparente
            r = sum(c[0] for c in op) // len(op); g = sum(c[1] for c in op) // len(op); b = sum(c[2] for c in op) // len(op)
            # contorno: se o bloco tem pixel bem escuro, o escuro ganha (mantém a linha de 1 px)
            esc_ = [c for c in op if c[0] + c[1] + c[2] < 150]
            if len(esc_) * 3 >= len(op): r, g, b = (sum(c[i] for c in esc_) // len(esc_) for i in range(3))
            k = (r, g, b)
            if pal:
                if k not in cache: cache[k] = min(pal, key=lambda q: dist(q, k))
                k = cache[k]
            po[x, y] = k + (255,)
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('folha'); ap.add_argument('saida'); ap.add_argument('--quadros', type=int, required=True)
    ap.add_argument('--altura-guarda', type=int, default=None, help='altura (px do jogo) da guarda no quadro 1')
    ap.add_argument('--guarda', default=None, help='tira de referência da guarda (mede a altura do quadro 0)')
    ap.add_argument('--largura', type=int, default=192); ap.add_argument('--paleta', default=None)
    ap.add_argument('--usar', default=None, help='índices (desde 1) dos quadros a manter, na ordem')
    ap.add_argument('--previa', default=None)
    ap.add_argument('--ancora', choices=['auto', 'cabelo'], default='auto', help='auto: pés no chão (no ar, cabelo); cabelo: sempre a cabeça (corridas)')
    ap.add_argument('--assentar', action='store_true', help='todo quadro com o ponto mais baixo em y=124 (pulo/queda: o jogo já faz a altura)')
    ap.add_argument('--so-maior', type=float, default=None, help='descarta pedaços soltos menores que esta fração do maior (poeira, faíscas)')
    ap.add_argument('--area-cabelo', type=float, default=None,
                    help='régua pela ÁREA do cabelo loiro (px² no jogo, mediana dos quadros): para folhas que não começam na guarda')
    ap.add_argument('--altura-corpo', type=int, default=None,
                    help='régua pelo CORPO: px do jogo do topo do cabelo loiro até o pé no quadro 1 (ignora cauda/orelhas que mudam de altura)')
    ap.add_argument('--escala', type=float, default=None,
                    help='escala fixa folha->jogo (ex.: a de outra folha da MESMA conversa do gerador, quando esta não começa na guarda)')
    ap.add_argument('--sem-rosa', action='store_true',
                    help='troca por vermelho os tons rosa/magenta que sobram da mistura do brilho do chakra com o fundo')
    a = ap.parse_args()
    img = tirar_magenta(Image.open(a.folha))
    if a.sem_rosa: tirar_rosa(img)
    faixas = separar(img, a.quadros)
    print(f'{len(faixas)} quadros achados (pedido {a.quadros}); larguras {[f[1] - f[0] for f in faixas]}')
    cortes = []
    for x0, x1 in faixas:
        c = img.crop((x0, 0, x1, img.height)); bb = c.getchannel('A').getbbox(); cortes.append((x0, x1, c, bb))
    chao = max(bb[3] for _, _, _, bb in cortes if bb)          # linha do chão da folha = pé mais baixo
    alvo = a.altura_guarda
    if alvo is None and a.guarda:
        g = Image.open(a.guarda).convert('RGBA'); gb = g.crop((0, 0, a.largura, 128)).getchannel('A').getbbox(); alvo = gb[3] - gb[1]
    alvo = alvo or 74
    bb1 = cortes[0][3]; esc = alvo / (bb1[3] - bb1[1])
    if a.area_cabelo:
        import statistics
        areas = [n for n in (area_cabelo(c) for _, _, c, b in cortes if b) if n]
        esc = (a.area_cabelo / statistics.median(areas)) ** 0.5; print(f'régua do cabelo: mediana {statistics.median(areas)} px²')
    elif a.escala:
        esc = a.escala
    elif a.altura_corpo:
        topo = cabelo_topo(cortes[0][2])
        esc = a.altura_corpo / (bb1[3] - topo); print(f'régua do corpo: cabelo y={topo}, pé y={bb1[3]}')
    print(f'escala {esc:.4f} (guarda {bb1[3] - bb1[1]} px na folha -> {alvo} px no jogo)')
    pal = paleta_de(a.paleta) if a.paleta else None
    usar = [int(i) - 1 for i in a.usar.split(',')] if a.usar else list(range(len(cortes)))
    centro1 = None; ancora1 = None; quadros = []
    for i in usar:
        x0, x1, c, bb = cortes[i]
        if not bb: continue
        corpo = c.crop((0, bb[1], c.width, bb[3]))
        r = reduzir(corpo, esc, pal); ilhas_pequenas(r)
        if a.so_maior: so_maior(r, a.so_maior)
        alt_chao = 0 if a.assentar else round((chao - bb[3]) * esc)   # quanto este quadro está acima do chão da folha (pulos)
        cx = (x0 + x1) / 2                                      # centro da célula
        if centro1 is None: centro1 = cx
        q = Image.new('RGBA', (a.largura, 128), (0, 0, 0, 0))
        ox = round(a.largura / 2 - r.width / 2); oy = 124 - r.height - alt_chao
        # âncora: x médio do que toca o chão (mãos e pés); no ar, o x do cabelo. O quadro 1 fica centrado e os outros
        # seguem a mesma âncora, para a cauda (que muda de largura) não empurrar o corpo de um lado para o outro.
        apoio = x_apoio(r) if alt_chao <= 2 and a.ancora == 'auto' else None
        ref = ('chao', apoio) if apoio is not None else ('cabelo', x_cabelo(r))
        if ancora1 is None: ancora1 = {ref[0]: ox + ref[1]}
        if ref[0] not in ancora1 and ref[1] is not None: ancora1[ref[0]] = ox + ref[1]   # 1ª vez que aparece: guarda onde ficou
        elif ref[1] is not None: ox = round(ancora1[ref[0]] - ref[1])
        if ox < 0 or ox + r.width > a.largura or oy < 0: print(f'  aviso: quadro {i + 1} passa da borda (x {ox}..{ox + r.width}, y {oy})')
        q.alpha_composite(r, (max(0, ox), max(0, oy))); quadros.append(q)
    tira = Image.new('RGBA', (a.largura * len(quadros), 128), (0, 0, 0, 0))
    for k, q in enumerate(quadros): tira.alpha_composite(q, (k * a.largura, 0))
    os.makedirs(os.path.dirname(os.path.abspath(a.saida)), exist_ok=True); tira.save(a.saida)
    print(f'gravado {a.saida}: {len(quadros)} quadros de {a.largura}x128')
    if a.previa:
        fr = []
        for q in quadros:
            g = Image.new('RGBA', q.size, (79, 107, 69, 255)); g.alpha_composite(q); fr.append(g.resize((q.width * 3, 384), Image.NEAREST).convert('P', palette=Image.ADAPTIVE))
        fr[0].save(a.previa, save_all=True, append_images=fr[1:], duration=110, loop=0)

if __name__ == '__main__':
    main()
