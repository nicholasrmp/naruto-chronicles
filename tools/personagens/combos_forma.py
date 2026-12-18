"""Frente 1 (2026-12-15) — combos novos das formas/ativações (regra do usuário: cada ativação troca o combo J inteiro por golpes novos).

Fluxo: guarda da forma -> pixminimax (quadro inicial e final = guarda) -> baixar_job.py -> mapa_<id>_combos.json -> montar_soltos.py -> aplicar.

  python tools/personagens/combos_forma.py guarda <id> <anim> [quadro] [--tela 192x160]
      grava assets/characters/<id>/_referencia/quadros/cfg_<anim>_0.png: o quadro da tira colado numa tela WxH com o meio da tira
      no meio da tela e a linha do chão da tira em H-8 (assim centroBruto = W/2 e peBruto = H-8 no mapa).
  python tools/personagens/combos_forma.py mapa <id> <nome> <bruta> <i,i,...> <fps> [--largura N] [--segurar i:ms,...] [--tela 192x160]
      acrescenta/troca a entrada <nome> em tools/personagens/mapa_<id>_combos.json (cria o _quadro a partir do 'parado').
  python tools/personagens/combos_forma.py aplicar <id> <nome> [<nome> ...]
      cria/atualiza folha e animação de cada tira em data/characters/<id>.json (quadros 0..n-1, fps, segurar, sem laço).
"""
import json, os, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def cj(pid):
    return os.path.join(RAIZ, 'data', 'characters', f'{pid}.json')


def ler(pid):
    return json.load(open(cj(pid), encoding='utf-8'))


def tela(args):
    t = args[args.index('--tela') + 1] if '--tela' in args else '192x160'
    w, h = t.split('x')
    return int(w), int(h)


def chao_da_tira(d, altura):
    return round(d.get('desenho', {}).get('origemY', 0.96875) * altura)


def guarda(pid, anim, quadro, args):
    d = ler(pid)
    a = d['animacoes'][anim]; f = d['folhas'][a['folha']]
    w, h = f['larguraQuadro'], f['alturaQuadro']
    im = Image.open(os.path.join(RAIZ, f['imagem'])).convert('RGBA')
    q = a['quadros'][quadro]
    fr = im.crop((q * w, 0, q * w + w, h))
    W, H = tela(args)
    out = Image.new('RGBA', (W, H))
    chao = chao_da_tira(d, h)
    out.alpha_composite(fr, (W // 2 - w // 2, (H - 8) - chao)) if (W // 2 - w // 2) >= 0 and (H - 8) - chao >= 0 else None
    if (W // 2 - w // 2) < 0 or (H - 8) - chao < 0:   # tira maior que a tela: recorta em volta
        x0 = w // 2 - W // 2; y0 = chao - (H - 8)
        out = fr.crop((x0, y0, x0 + W, y0 + H))
    bb = out.getbbox()
    print('tela', W, H, 'caixa do boneco', bb)
    dest = os.path.join(RAIZ, 'assets', 'characters', pid, '_referencia', 'quadros')
    os.makedirs(dest, exist_ok=True)
    p = os.path.join(dest, f'cfg_{anim}_0.png'); out.save(p); print(p)


def arq_mapa(pid, args):
    # --sufixo s2: outro mapa do mesmo personagem (forma com tela/guarda diferente, ex. Sasuke Selo 2)
    suf = ('_' + args[args.index('--sufixo') + 1]) if '--sufixo' in args else ''
    return os.path.join(RAIZ, 'tools', 'personagens', f'mapa_{pid}_combos{suf}.json')


def mapa(pid, nome, bruta, idx, fps, args):
    d = ler(pid)
    W, H = tela(args)
    cm = arq_mapa(pid, args)
    m = json.load(open(cm, encoding='utf-8')) if os.path.exists(cm) else {}
    if '_quadro' not in m:
        base = args[args.index('--base') + 1] if '--base' in args else 'parado'
        a = d['animacoes'][base]; f = d['folhas'][a['folha']]
        m['_quadro'] = {'largura': f['larguraQuadro'], 'altura': f['alturaQuadro'], 'chao': chao_da_tira(d, f['alturaQuadro']),
                        'centroBruto': W // 2, 'peBruto': H - 8, 'semAmarelo': False, 'semVermelho': False}
    # cada item: "i" (da bruta) ou "outra:i" (outra bruta, ex. o quadro limpo cfsh3L:4)
    e = {'quadros': [[i.split(':')[0], int(i.split(':')[1])] if ':' in i else [bruta, int(i)] for i in idx.split(',')],
         'fps': int(fps), 'repetir': False}
    if '--largura' in args:
        e['largura'] = int(args[args.index('--largura') + 1])
    if '--segurar' in args:
        e['segurar'] = {k: int(v) for k, v in (p.split(':') for p in args[args.index('--segurar') + 1].split(','))}
    if '--chao' in args:
        e['chao'] = args[args.index('--chao') + 1]
    m[nome] = e
    json.dump(m, open(cm, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('mapa', cm, nome, len(e['quadros']), 'quadros')


def aplicar(pid, nomes, args=()):
    d = ler(pid)
    cm = arq_mapa(pid, args)
    m = json.load(open(cm, encoding='utf-8'))
    for nome in nomes:
        e = m[nome]; n = len(e['quadros'])
        larg = e.get('largura', m['_quadro']['largura']); alt = e.get('altura', m['_quadro']['altura'])
        img = f'assets/characters/{pid}/{nome}.png'
        tam = Image.open(os.path.join(RAIZ, img)).size
        assert tam == (larg * n, alt), (nome, tam, larg, alt, n)
        d['folhas'][nome] = {'imagem': img, 'larguraQuadro': larg, 'alturaQuadro': alt}
        an = {'folha': nome, 'quadros': list(range(n)), 'fps': e['fps'], 'repetir': False}
        if e.get('segurar'):
            an['segurar'] = e['segurar']
        d['animacoes'][nome] = an
        print('ok', nome, n, 'quadros', larg, 'x', alt)
    with open(cj(pid), 'w', encoding='utf-8') as fh:
        json.dump(d, fh, ensure_ascii=False, indent=2); fh.write('\n')


if __name__ == '__main__':
    a = sys.argv[1:]
    if a[0] == 'guarda':
        guarda(a[1], a[2], int(a[3]) if len(a) > 3 and not a[3].startswith('--') else 0, a)
    elif a[0] == 'mapa':
        mapa(a[1], a[2], a[3], a[4], a[5], a)
    elif a[0] == 'aplicar':
        sem = [x for i, x in enumerate(a[2:], 2) if not x.startswith('--') and a[i - 1] != '--sufixo']
        aplicar(a[1], sem, a)
