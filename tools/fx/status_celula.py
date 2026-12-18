# Importa as folhas de efeito de STATUS (prompts 117-123 de docs/prompts_chatgpt_efeitos.md) já na altura certa do corpo.
# O Status.js toca o efeito preso aos pés do alvo (ancora base, L.x, L.y - L.z - 4); por isso cada quadro do jogo é uma célula do tamanho
# do corpo (genin ~84 px, adulto ~100; medida pelo genin, cabeça em ~88) e o desenho vai na altura dele: gelo/paralisia/molhado do chão à cabeça, zzz e "?" acima da cabeça,
# surdez dos lados da cabeça.
# Diferente do importar_efeito.py: corta a folha em grade FIXA e usa a MESMA caixa para todos os quadros (o movimento do desenho dentro
# da célula é mantido: as bolhas sobem, os Z flutuam, o "?" balança).
# Rodar da raiz: python tools/fx/status_celula.py [chave ...]      (sem chave = todas)
import os, sys, json
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importar_efeito import tirar_fundo, RAIZ

ORIG = os.path.join(RAIZ, 'efeitos personagens')
# chave: arquivo, grade (col, lin), altura do desenho no jogo, célula final (L, A), base do desenho (px acima do fundo da célula)
# ou topo (px a partir do alto), deslocamento x, fps
CFG = {
    'veneno':    dict(arq='117. veneno.png',    grade=(3, 2), alt=66, cel=(36, 80),  base=6,  dx=0, fps=10),
    'gelo':      dict(arq='118. gelo.png',      grade=(4, 1), alt=94, cel=(68, 96),  base=0,  dx=0, fps=8),
    'zzz':       dict(arq='119. zzz.png',       grade=(3, 2), alt=30, cel=(48, 124), topo=0,  dx=8, fps=6),
    'paralisia': dict(arq='120. paralisia.png', grade=(4, 1), alt=92, cel=(64, 94),  base=0,  dx=0, fps=12),
    'molhado':   dict(arq='121. molhado.png',   grade=(3, 2), alt=92, cel=(56, 94),  base=0,  dx=0, fps=10),
    'distracao': dict(arq='122. distracao.png', grade=(3, 2), alt=26, cel=(36, 118), topo=0,  dx=0, fps=8),
    'surdez':    dict(arq='123. surdez.png',    grade=(4, 1), alt=24, cel=(64, 92),  topo=10,  dx=0, fps=10),
}

def reduzir(c, nw, nh):
    # média com alfa pré-multiplicado e alfa binário (igual ao importar_efeito.py)
    pm = Image.new('RGBA', c.size, (0, 0, 0, 0)); pm.alpha_composite(c)
    r, g, b, al = pm.split()
    p = Image.merge('RGBA', [Image.composite(ch, Image.new('L', c.size, 0), al).resize((nw, nh), Image.BOX) for ch in (r, g, b)] + [al.resize((nw, nh), Image.BOX)])
    px = p.load()
    for y in range(nh):
        for x in range(nw):
            R, G, B, A = px[x, y]
            px[x, y] = (min(255, R * 255 // A), min(255, G * 255 // A), min(255, B * 255 // A), 255) if A >= 110 else (0, 0, 0, 0)
    return p

def limpar_ciscos(q, minimo=3):
    # apaga manchas de menos de `minimo` pixels (sobra da franja do fundo)
    px = q.load(); w, h = q.size; visto = set()
    for y in range(h):
        for x in range(w):
            if px[x, y][3] and (x, y) not in visto:
                pilha, comp = [(x, y)], []; visto.add((x, y))
                while pilha:
                    a, b = pilha.pop(); comp.append((a, b))
                    for dx in (-1, 0, 1):
                        for dy in (-1, 0, 1):
                            c, d = a + dx, b + dy
                            if 0 <= c < w and 0 <= d < h and (c, d) not in visto and px[c, d][3]:
                                visto.add((c, d)); pilha.append((c, d))
                if len(comp) < minimo:
                    for a, b in comp: px[a, b] = (0, 0, 0, 0)

def importar(chave):
    c = CFG[chave]
    im, _ = tirar_fundo(Image.open(os.path.join(ORIG, c['arq'])), 90)
    col, lin = c['grade']; W, H = im.size; cw, ch = W // col, H // lin
    cels = [im.crop((i * cw, j * ch, i * cw + cw, j * ch + ch)) for j in range(lin) for i in range(col)]
    caixas = [q.getbbox() for q in cels]
    if not all(caixas): sys.exit(f'{chave}: célula vazia')
    # caixa única (união) para todos os quadros
    x0 = min(b[0] for b in caixas); y0 = min(b[1] for b in caixas); x1 = max(b[2] for b in caixas); y1 = max(b[3] for b in caixas)
    esc = c['alt'] / (y1 - y0)
    nw, nh = max(1, round((x1 - x0) * esc)), c['alt']
    L, A = c['cel']
    if nw > L - 2: sys.exit(f'{chave}: desenho {nw} px não cabe na célula de {L} (aumente a célula)')
    ox = (L - nw) // 2 + c['dx']
    oy = c['topo'] if 'topo' in c else A - c['base'] - nh
    tira = Image.new('RGBA', (L * len(cels), A), (0, 0, 0, 0))
    for i, q in enumerate(cels):
        p = reduzir(q.crop((x0, y0, x1, y1)), nw, nh)
        limpar_ciscos(p)
        tira.alpha_composite(p, (i * L + ox, oy))
    al = tira.getchannel('A')
    qz = tira.convert('RGB').quantize(colors=20, method=Image.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    tira = Image.merge('RGBA', (*qz.split(), al))
    destino = os.path.join(RAIZ, 'assets', 'fx', f'{chave}.png')
    if os.path.exists(destino):
        os.makedirs(os.path.join(RAIZ, 'assets', 'fx', '_antigo'), exist_ok=True)
        os.replace(destino, os.path.join(RAIZ, 'assets', 'fx', '_antigo', f'{chave}.png'))
    tira.save(destino)
    # prévia GIF ampliada
    k = max(1, 256 // max(L, A)); quadros = []
    for i in range(len(cels)):
        f = Image.new('RGBA', (L, A), (40, 48, 44, 255)); f.alpha_composite(tira.crop((i * L, 0, i * L + L, A)))
        quadros.append(f.resize((L * k, A * k), Image.NEAREST))
    os.makedirs(os.path.join(RAIZ, 'assets', 'fx', '_previas'), exist_ok=True)
    quadros[0].save(os.path.join(RAIZ, 'assets', 'fx', '_previas', f'{chave}.gif'), save_all=True, append_images=quadros[1:], duration=int(1000 / c['fps']), loop=0)
    jf = os.path.join(RAIZ, 'data', 'fx', 'assets.json')
    d = json.load(open(jf, encoding='utf-8'))
    d['folhas'][f'fx:{chave}'] = {'imagem': f'assets/fx/{chave}.png', 'larguraQuadro': L, 'alturaQuadro': A, 'quadros': len(cels),
                                  'fps': c['fps'], 'laco': True, 'ancora': 'base'}
    json.dump(d, open(jf, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(f'ok fx:{chave}: {len(cels)} quadros de {L}x{A}, desenho {nw}x{nh} em ({ox},{oy})')

if __name__ == '__main__':
    for k in (sys.argv[1:] or list(CFG)):
        importar(k)
