# Frente 1 — importa as folhas de areia v2 do Gaara (prompts 124–140 de docs/prompts_chatgpt_efeitos.md) com o importar_efeito.py.
# Tamanhos pensados contra o boneco de ~92 px (peito a ~55 px dos pés): ondas, cúpula, pilar, braço e casulo MAIORES que o corpo
# (pedido do usuário em 2026-12-08: "tudo com areia", "cobrir o Gaara inteiro", "casulos que englobem o inimigo por inteiro").
# Rodar da raiz: python tools/fx/areia_gaara.py [chave ...]   (sem chave = todas as que já têm original em efeitos personagens/)
import os, sys, subprocess, shutil

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORIG = os.path.join(RAIZ, 'efeitos personagens')
# chave: (nº, quadros, grade, tamanho LxA, âncora, fps, laço)
CFG = {
    'areia_chicote':    (124, 6, '3x2', '128x44',  'celula', 16, False),
    'areia_chicote2':   (125, 6, '3x2', '120x72',  'celula', 16, False),
    'areia_punho':      (126, 6, '3x2', '128x52',  'celula', 16, False),
    'areia_garra':      (127, 6, '3x2', '100x100',  'celula', 16, False),
    'areia_estouro':    (128, 6, '3x2', '128x76',  'celula', 16, False),
    'areia_rasteira':   (129, 6, '3x2', '136x52',  'celula', 16, False),
    'areia_lanca':      (130, 6, '3x2', '88x88',   'celula', 16, False),
    'areia_rajada':     (131, 6, '3x2', '132x104', 'base',   12, True),
    'areia_onda':       (132, 8, '4x2', '120x150', 'base',   12, False),
    'areia_cupula':     (133, 8, '4x2', '124x124', 'base',   12, False),
    'areia_mao':        (134, 8, '4x2', '100x144', 'base',   12, False),
    'areia_pilar':      (135, 8, '4x2', '104x156', 'base',   14, False),
    'areia_caixao':     (136, 8, '4x2', '96x124',  'base',   10, False),
    'areia_funeral':    (137, 8, '4x2', '132x150', 'base',   12, False),
    'areia_aviso':      (138, 4, '4x1', '140x64',  'base',   10, True),
    'areia_surfe':      (139, 6, '2x3', '128x42',  'base',   12, True),
    'areia_redemoinho': (140, 6, '3x2', '84x124',  'base',   10, True),
}

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importar_efeito import tirar_fundo
from status_celula import reduzir, limpar_ciscos
import json
from PIL import Image

def importar(chave):
    # grade FIXA e uma caixa única (união de todos os quadros), como o status_celula.py: o movimento do desenho dentro da célula
    # é mantido (o chicote cresce a partir da borda esquerda, a onda sobe do chão) e a escala é a mesma em todos os quadros.
    # celula = desenho encostado à ESQUERDA e centrado na vertical (nasce da mão: origemX 0); base = encostado embaixo e centrado.
    n, q, grade, tam, anc, fps, laco = CFG[chave]
    arq = os.path.join(ORIG, f'{n}. {chave}.png')
    if not os.path.exists(arq):
        print(f'-- {chave}: falta {arq}'); return
    destino = os.path.join(RAIZ, 'assets', 'fx', f'{chave}.png')
    if os.path.exists(destino):   # versão antiga vai para _antigo/ (regra do projeto: não apagar arte)
        os.makedirs(os.path.join(RAIZ, 'assets', 'fx', '_antigo'), exist_ok=True)
        velho = os.path.join(RAIZ, 'assets', 'fx', '_antigo', f'{chave}_v1.png')
        if not os.path.exists(velho): shutil.copy2(destino, velho)
    im, _ = tirar_fundo(Image.open(arq), 90)
    col, lin = map(int, grade.split('x')); W, H = im.size; cw, ch = W // col, H // lin
    cels = [im.crop((i * cw, j * ch, i * cw + cw, j * ch + ch)) for j in range(lin) for i in range(col)][:q]
    for c in cels: limpar_ciscos(c, 12)
    caixas = [c.getbbox() for c in cels]
    if not all(caixas): sys.exit(f'{chave}: célula vazia')
    x0 = min(b[0] for b in caixas); y0 = min(b[1] for b in caixas); x1 = max(b[2] for b in caixas); y1 = max(b[3] for b in caixas)
    L, A = map(int, tam.split('x'))
    esc = min((L - 2) / (x1 - x0), (A - 2) / (y1 - y0))
    nw, nh = max(1, round((x1 - x0) * esc)), max(1, round((y1 - y0) * esc))
    ox = 1 if anc == 'celula' else (L - nw) // 2
    oy = (A - nh) // 2 if anc == 'celula' else A - nh
    tira = Image.new('RGBA', (L * q, A), (0, 0, 0, 0))
    for i, c in enumerate(cels):
        p = reduzir(c.crop((x0, y0, x1, y1)), nw, nh)
        limpar_ciscos(p)
        tira.alpha_composite(p, (i * L + ox, oy))
    al = tira.getchannel('A')
    qz = tira.convert('RGB').quantize(colors=24, method=Image.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    tira = Image.merge('RGBA', (*qz.split(), al))
    tira.save(destino)
    k = max(1, 256 // max(L, A)); quadros = []
    for i in range(q):
        f = Image.new('RGBA', (L, A), (40, 48, 44, 255)); f.alpha_composite(tira.crop((i * L, 0, i * L + L, A)))
        quadros.append(f.resize((L * k, A * k), Image.NEAREST))
    os.makedirs(os.path.join(RAIZ, 'assets', 'fx', '_previas'), exist_ok=True)
    quadros[0].save(os.path.join(RAIZ, 'assets', 'fx', '_previas', f'{chave}.gif'), save_all=True, append_images=quadros[1:], duration=int(1000 / fps), loop=0)
    jf = os.path.join(RAIZ, 'data', 'fx', 'assets.json')
    d = json.load(open(jf, encoding='utf-8'))
    d['folhas'][f'fx:{chave}'] = {'imagem': f'assets/fx/{chave}.png', 'larguraQuadro': L, 'alturaQuadro': A, 'quadros': q,
                                  'fps': fps, 'laco': laco, 'ancora': 'celula' if anc == 'celula' else 'base'}
    json.dump(d, open(jf, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(f'ok fx:{chave}: {q} quadros de {L}x{A}, desenho {nw}x{nh} em ({ox},{oy}), âncora {anc}')

if __name__ == '__main__':
    for k in (sys.argv[1:] or list(CFG)):
        importar(k)
