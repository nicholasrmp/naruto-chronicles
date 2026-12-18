# Frente 1 — importa as folhas de vento do Zaku e de som do Dosu (revisão de 2026-12-11; folhas 336+ em efeitos personagens/).
# Mesmo método do vento_lee.py (caixa única para todos os quadros, 24 cores), mas a grade é achada pelos vãos vazios mais
# próximos das divisões iguais (o ChatGPT nem sempre espaça as células por igual). Âncoras: celula (encostado à esquerda,
# nasce da mão), centro, base (encostado embaixo). Rodar da raiz: python tools/fx/vento_som_zaku_dosu.py [chave ...]
import os, sys, json, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from importar_efeito import tirar_fundo
from status_celula import reduzir, limpar_ciscos
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORIG = os.path.join(RAIZ, 'efeitos personagens')
# abrir o meio: chave -> px que cada metade anda para fora (o corpo fica livre no centro; "o efeito esconde o Zaku inteiro")
ABRIR = {'zaku_explosao_chao': 36}
# chave: (arquivo, quadros, grade colxlin, tamanho LxA, âncora, fps, laço)
CFG = {
    'zaku_sopro_palma': ('folha_336_zaku_vento_palma.png', 6, '6x1', '84x48', 'celula', 20, False),
    'zaku_zankuha':     ('folha_337_zaku_zankuha.png',     6, '6x1', '150x48', 'celula', 16, False),
    'zaku_zankukyokuha': ('folha_338_zaku_zankukyokuha.png', 6, '6x1', '124x96', 'celula', 14, False),
    'zaku_explosao_chao': ('folha_339_zaku_explosao_chao.png', 6, '6x1', '170x58', 'base', 14, False),
    'zaku_bala_ar':     ('folha_340_zaku_bala_ar.png',     4, '4x1', '44x26', 'centro', 12, True),
    'zaku_impacto_ar':  ('folha_341_zaku_impacto_ar.png',  6, '6x1', '64x56', 'centro', 18, False),
    'zaku_corrente':    ('folha_342_zaku_corrente.png',    4, '1x4', '260x56', 'celula', 10, True),
    'zaku_estouro':     ('folha_343_zaku_estouro.png',     6, '6x1', '150x120', 'base', 14, False),
    'zaku_carga_chao':  ('folha_344_zaku_carga_chao.png',  4, '4x1', '112x28', 'base', 10, True),
    'dosu_pulso_som':   ('folha_345_dosu_pulso_som.png',   6, '6x1', '72x48', 'celula_rel', 18, False),
    'dosu_kyomeisen':   ('folha_346_dosu_kyomeisen.png',   6, '6x1', '120x80', 'celula_rel', 16, False),
    'dosu_aneis':       ('folha_347_dosu_aneis.png',       6, '6x1', '220x112', 'centro', 14, False),
    'dosu_projetil_som': ('folha_348_dosu_projetil_som.png', 4, '4x1', '40x40', 'centro', 12, True),
    'dosu_impacto_som': ('folha_349_dosu_impacto_som.png', 6, '6x1', '60x56', 'centro', 18, False),
    'dosu_estouro':     ('folha_350_dosu_estouro.png',     6, '6x1', '260x130', 'centro', 14, False),
    'dosu_carga_chao':  ('folha_351_dosu_carga_chao.png',  4, '4x1', '112x28', 'base', 8, True),
    # secreto Ressonância Máxima (rodada 2, 2026-12-11): "o secreto precisa ser mais bonito, maior, com VFX únicos"
    'dosu_rm_aura':     ('folha_352_dosu_rm_aura.png',     6, '6x1', '108x144', 'base', 12, True),
    'dosu_rm_domo':     ('folha_353_dosu_rm_domo.png',     8, '4x2', '248x184', 'base', 14, False),
    'dosu_rm_canhao':   ('folha_354_dosu_rm_canhao.png',   8, '2x4', '300x96', 'celula', 14, False),
    'zaku_pa_corrente': ('folha_355_zaku_pa_corrente.png', 4, '1x4', '300x64', 'celula', 12, True),
    'zaku_pa_aura':     ('folha_356_zaku_pa_aura.png',     6, '6x1', '104x150', 'base', 12, True),
    'zaku_pa_canhao':   ('folha_357_zaku_pa_canhao.png',   8, '2x4', '330x120', 'celula', 14, False),
}

def cortes(ocup, n):
    """n-1 cortes: para cada divisão igual, o meio do vão vazio (sequência de zeros) mais perto dela."""
    L = len(ocup); vaos = []; i = 0
    while i < L:
        if ocup[i] == 0:
            j = i
            while j < L and ocup[j] == 0: j += 1
            if i > 0 and j < L: vaos.append((i + j) // 2)
            i = j
        else: i += 1
    res = [0]
    for k in range(1, n):
        alvo = k * L / n
        c = min((v for v in vaos if v > res[-1]), key=lambda v: abs(v - alvo), default=round(alvo))
        res.append(c)
    return res + [L]

def importar(chave):
    arq, q, grade, tam, anc, fps, laco = CFG[chave]
    rel = anc == 'celula_rel'   # célula, mas mantendo a posição de cada quadro dentro da célula (o som se afasta da mão)
    if rel: anc = 'celula'
    im, _ = tirar_fundo(Image.open(os.path.join(ORIG, arq)), 90)
    col, lin = map(int, grade.split('x')); W, H = im.size
    al = im.getchannel('A'); px = al.load()
    ocl = [sum(1 for x in range(W) if px[x, y] > 0) for y in range(H)]
    ys = cortes(ocl, lin)
    cels = []
    for j in range(lin):
        ocx = [sum(1 for y in range(ys[j], ys[j + 1]) if px[x, y] > 0) for x in range(W)]
        xs = cortes(ocx, col)
        # rel: a célula começa na divisão IGUAL (k*W/col) para a posição do desenho não depender do vão achado
        cels += [im.crop((round(i * W / col) if rel else xs[i], ys[j], xs[i + 1], ys[j + 1])) for i in range(col)]
    cels = cels[:q]
    for c in cels: limpar_ciscos(c, 12)
    caixas = [c.getbbox() for c in cels]
    if not all(caixas): sys.exit(f'{chave}: célula vazia')
    # caixa única no referencial de cada célula (alinhada pela borda de nascimento: esquerda/centro/base)
    L, A = map(int, tam.split('x'))
    alt_top = min(b[1] for b in caixas); alt_bot = max(b[3] for b in caixas)
    # deslocamento horizontal: célula = o mesmo x de origem em todas (menor b[0]); centro = cada quadro centrado pela união
    x0 = min(b[0] for b in caixas); x1 = max(b[2] for b in caixas)
    if anc == 'celula' and not rel: x0, x1 = 0, max(b[2] - b[0] for b in caixas)
    elif rel: pass
    else: x0, x1 = 0, max(b[2] - b[0] for b in caixas) + 1   # centro/base: cada quadro centrado pelo próprio desenho
    esc = min((L - 2) / (x1 - x0), (A - 2) / (alt_bot - alt_top))
    tira = Image.new('RGBA', (L * q, A), (0, 0, 0, 0))
    for i, (c, b) in enumerate(zip(cels, caixas)):
        # célula: cada quadro encostado pela própria borda esquerda (o vento sempre sai da mão; os vãos do ChatGPT variam)
        p = c.crop((b[0], alt_top, b[0] + (x1 - x0), alt_bot)) if anc == 'celula' and not rel else c.crop((x0, alt_top, x1, alt_bot)) if rel else c.crop((round((b[0] + b[2] - (x1 - x0)) / 2), alt_top, round((b[0] + b[2] - (x1 - x0)) / 2) + (x1 - x0), alt_bot))
        nw, nh = max(1, round(p.width * esc)), max(1, round(p.height * esc))
        p = reduzir(p, nw, nh); limpar_ciscos(p)
        ox = 1 if anc == 'celula' else (L - nw) // 2
        oy = A - nh if anc == 'base' else (A - nh) // 2
        tira.alpha_composite(p, (i * L + ox, oy))
    destino = os.path.join(RAIZ, 'assets', 'fx', f'{chave}.png')
    if os.path.exists(destino):
        os.makedirs(os.path.join(RAIZ, 'assets', 'fx', '_antigo'), exist_ok=True)
        velho = os.path.join(RAIZ, 'assets', 'fx', '_antigo', f'{chave}_v1.png')
        if not os.path.exists(velho): shutil.copy2(destino, velho)
    if chave in ABRIR:
        d = ABRIR[chave]; nova = Image.new('RGBA', ((L + 2 * d) * q, A), (0, 0, 0, 0))
        for i in range(q):
            f = tira.crop((i * L, 0, i * L + L, A))
            nova.alpha_composite(f.crop((0, 0, L // 2, A)), (i * (L + 2 * d), 0))
            nova.alpha_composite(f.crop((L // 2, 0, L, A)), (i * (L + 2 * d) + L // 2 + 2 * d, 0))
        tira = nova; L += 2 * d
    a = tira.getchannel('A')
    qz = tira.convert('RGB').quantize(colors=24, method=Image.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    tira = Image.merge('RGBA', (*qz.split(), a)); tira.save(destino)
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
    print(f'ok fx:{chave}: {q} quadros de {L}x{A}, escala {esc:.3f}, âncora {anc}')

if __name__ == '__main__':
    for k in (sys.argv[1:] or list(CFG)):
        importar(k)
