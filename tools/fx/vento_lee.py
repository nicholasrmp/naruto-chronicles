# Frente 1 — importa as folhas de vento e folhas do Rock Lee v2 (prompts 199–208 de docs/prompts_chatgpt_efeitos.md).
# Mesmo método do areia_gaara.py (grade fixa, caixa única, 24 cores); âncora: celula (encostado à esquerda, nasce da mão),
# centro (centrado nos dois eixos) ou base (encostado embaixo). Tamanhos contra o boneco de ~92 px.
# Rodar da raiz: python tools/fx/vento_lee.py [chave ...]   (sem chave = todas as que já têm original em efeitos personagens/)
import os, sys, subprocess, shutil

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORIG = os.path.join(RAIZ, 'efeitos personagens')
# chave: (nº, quadros, grade, tamanho LxA, âncora, fps, laço)
CFG = {
    'lee_rastro_soco':       (199, 6, '3x2', '96x40',   'celula', 20, False),
    'lee_rastro_chute':      (200, 6, '3x2', '100x68',  'centro', 20, False),
    'lee_rastro_giro':       (201, 6, '3x2', '132x52',  'centro', 16, True),
    'lee_rastro_subida':     (202, 6, '3x2', '72x116',  'centro', 18, False),
    'lee_folhas_redemoinho': (203, 6, '3x2', '100x116', 'base',   14, True),
    'lee_tornado':           (204, 8, '4x2', '136x140', 'base',   16, True),
    'lee_velocidade':        (205, 4, '4x1', '100x72',  'centro', 16, True),
    'lee_poeira_carga':      (206, 4, '4x1', '112x28',  'base',   10, True),
    'lee_faixas':            (207, 6, '3x2', '72x104',  'centro', 14, True),
    'lee_impacto_chao':      (208, 8, '4x2', '160x96',  'base',   14, False),
    'lee_portoes_ativar':    (209, 8, '4x2', '120x76',  'base',   14, False),   # abrir os Portões (p5_transformar), 2026-12-08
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
    oy = A - nh if anc == 'base' else (A - nh) // 2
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
                                  'fps': fps, 'laco': laco, 'ancora': anc}
    json.dump(d, open(jf, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    print(f'ok fx:{chave}: {q} quadros de {L}x{A}, desenho {nw}x{nh} em ({ox},{oy}), âncora {anc}')

if __name__ == '__main__':
    for k in (sys.argv[1:] or list(CFG)):
        importar(k)
