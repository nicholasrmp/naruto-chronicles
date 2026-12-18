# Gera os GIFs de revisão de todas as animações dos jogáveis (data/roster.json) e o dados.json da página
# docs/revisao_animacoes/index.html (artefato de revisão do usuário: marcar bom/ruim e escrever o ajuste).
# Tempo igual ao do jogo: cada quadro dura 1000/fps + segurar[i] ms (src/combat/Desgaste.js).
# Animação que não repete no jogo ganha uma pausa no último quadro antes de recomeçar o GIF.
# Saída: docs/revisao_animacoes/gif/<id>/<anim>.gif, gif_<id>.json (os GIFs em base64, um arquivo por personagem) e dados.json.
# uso (na raiz): python -X utf8 tools/revisao/gerar_revisao_animacoes.py
import base64, json, os
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAIDA = os.path.join(RAIZ, 'docs', 'revisao_animacoes')
FUNDO = (74, 96, 84)        # verde-acinzentado do ensaio (mesmo das folhas de contato)
CHAO = (58, 76, 66)
PAUSA_FIM = 700             # ms parado no último quadro das animações que não repetem
FOLGA = 6

MOV = ['parado', 'parado_ferido', 'andar', 'correr', 'frear', 'pulo', 'pulo_longo', 'pouso', 'pulo_parede', 'defesa', 'defesa_ar',
       'carregar', 'carregar_laco', 'recuperar', 'vitoria', 'voo', 'voo_dash', 'montado', 'montado_salto', 'transformar', 'destransformar']
COMBO = ['ataque1', 'ataque2', 'ataque3', 'ataque4', 'corrida_ataque', 'aereo', 'aereo_soco', 'giro_ar', 'pulo_longo_ataque', 'bote',
         'giro_baixo', 'chute_forte', 'agarrar_golpe', 'ataque_arma', 'ataque_arma_ar', 'ataque_arma_corrida']
DANO = ['dano', 'dano_costas', 'caido', 'caido_frente', 'levantando', 'levantando_frente', 'ko', 'ko_frente', 'defesa_quebrada', 'tonto',
        'agarrado', 'arremessado', 'cansado', 'ferido_entra']
SIST = ['agarrar', 'arremessar', 'arremessar_giro', 'arremessar_pesado', 'arremessar_ar', 'pegar', 'carregar_item', 'carregar_item_parado',
        'arremessar_item']
ENTRADA = {'sequencia': 'Defesa → Frente → Ataque', 'sequencia_pulo': 'Defesa → Frente → Pulo', 'sequencia_baixo': 'Defesa → Baixo → Ataque',
           'sequencia_baixo_pulo': 'Defesa → Baixo → Pulo', 'sequencia_cima': 'Defesa → Cima → Ataque', 'sequencia_cima_pulo': 'Defesa → Cima → Pulo',
           'jutsu': 'Jutsu', 'especial': 'Especial', 'ataque1': 'Ataque (1º)', 'ataque2': 'Ataque (2º)', 'ataque3': 'Ataque (3º)',
           'ataque4': 'Ataque (4º)', 'corrida': 'Correndo + Ataque', 'aereo': 'No ar + Ataque', 'aereo_longo': 'Pulo longo + Ataque'}
FORMAS = {'k1_': 'Manto da Raposa', 's2_': 'Selo Amaldiçoado 2'}
ORDEM_CAT = ['Básico (andar, correr, pular…)', 'Combo e golpes básicos', 'Kit (jutsus e sequências)', 'Dano, queda e levantar',
             'Agarrar, itens e arremessos', 'Transições de saída']


def categoria(base):
    if base.endswith('_sai'): return ORDEM_CAT[5]
    if base in MOV: return ORDEM_CAT[0]
    if base in COMBO: return ORDEM_CAT[1]
    if base in DANO: return ORDEM_CAT[3]
    if base in SIST: return ORDEM_CAT[4]
    return ORDEM_CAT[2]


def golpes_por_anim(g):
    m = {}
    def ler(golpes, pref=''):
        for k, v in (golpes or {}).items():
            if not isinstance(v, dict): continue
            a = pref + (v.get('anim') or k)
            m.setdefault(a, (v.get('nome'), ENTRADA.get(k)))
    ler(g.get('golpes'))
    for t in (g.get('transformacoes') or {}).values() if isinstance(g.get('transformacoes'), dict) else []:
        if isinstance(t, dict): ler(t.get('golpes'))
    return m


def quadros(folha, idxs):
    im = Image.open(os.path.join(RAIZ, folha['imagem'])).convert('RGBA')
    W, H = folha['larguraQuadro'], folha['alturaQuadro']; col = max(1, im.width // W)
    return [im.crop(((i % col) * W, (i // col) * H, (i % col) * W + W, (i // col) * H + H)) for i in idxs]


def gif(qs, dur, destino):
    caixa = None
    for q in qs:
        b = q.getchannel('A').getbbox()
        if b: caixa = b if not caixa else (min(caixa[0], b[0]), min(caixa[1], b[1]), max(caixa[2], b[2]), max(caixa[3], b[3]))
    W, H = qs[0].size; caixa = caixa or (0, 0, W, H)
    x0, y0 = max(0, caixa[0] - FOLGA), max(0, caixa[1] - FOLGA); x1, y1 = min(W, caixa[2] + FOLGA), min(H, caixa[3] + 3)
    fr = []
    for q in qs:
        f = Image.new('RGB', (x1 - x0, y1 - y0), FUNDO)
        f.paste(CHAO, (0, y1 - y0 - 3, x1 - x0, y1 - y0))
        c = q.crop((x0, y0, x1, y1)); f.paste(c, (0, 0), c)
        fr.append(f.convert('P', palette=Image.ADAPTIVE, colors=255))
    fr[0].save(destino, save_all=True, append_images=fr[1:], duration=[max(20, round(d / 10) * 10) for d in dur], loop=0,
               disposal=1, optimize=False)
    return x1 - x0, y1 - y0


def main():
    roster = json.load(open(os.path.join(RAIZ, 'data', 'roster.json'), encoding='utf-8'))['personagens']
    saida = []
    for p in roster:
        pid = p['id']
        d = json.load(open(os.path.join(RAIZ, 'data', 'characters', f'{pid}.json'), encoding='utf-8'))
        gp = os.path.join(RAIZ, 'data', 'golpes', f'{pid}.json')
        g = json.load(open(gp, encoding='utf-8')) if os.path.exists(gp) else {'golpes': d.get('golpes', {})}
        if 'golpes' not in g and d.get('golpes'): g['golpes'] = d['golpes']
        nomes = golpes_por_anim(g)
        os.makedirs(os.path.join(SAIDA, 'gif', pid), exist_ok=True)
        vistos, anims = {}, []
        for a, v in d['animacoes'].items():
            folha = d['folhas'][v.get('folha', a)]
            chave = (folha['imagem'], tuple(v['quadros']), v.get('fps'), json.dumps(v.get('segurar'), sort_keys=True))
            if chave in vistos and a in ('jutsu', 'especial', 'ko'):
                continue   # cópia de outra animação (nome genérico do modelo): já aparece com o nome próprio
            vistos.setdefault(chave, a)
            forma, base = 'Normal', a
            for pre, nome in FORMAS.items():
                if a.startswith(pre): forma, base = nome, a[len(pre):]
            ms = 1000 / v.get('fps', 12); seg = v.get('segurar') or {}
            dur = [ms + seg.get(str(i), 0) for i in range(len(v['quadros']))]
            real = round(sum(dur))
            durg = list(dur)
            if not v.get('repetir'): durg[-1] += PAUSA_FIM
            w, h = gif(quadros(folha, v['quadros']), durg, os.path.join(SAIDA, 'gif', pid, f'{a}.gif'))
            nome, entrada = nomes.get(a) or nomes.get(base) or (None, None)
            anims.append({'anim': a, 'forma': forma, 'cat': categoria(base), 'nome': nome, 'entrada': entrada,
                          'quadros': len(v['quadros']), 'fps': v.get('fps'), 'ms': real, 'repete': bool(v.get('repetir')),
                          'w': w, 'h': h, 'gif': f'gif/{pid}/{a}.gif'})
        pacote = {x['anim']: 'data:image/gif;base64,' + base64.b64encode(open(os.path.join(SAIDA, x['gif']), 'rb').read()).decode() for x in anims}
        json.dump(pacote, open(os.path.join(SAIDA, f'gif_{pid}.json'), 'w', encoding='utf-8'))   # a página carrega um arquivo por personagem
        saida.append({'id': pid, 'nome': d.get('nome', pid), 'cor': d.get('cor'), 'anims': anims})
        print(pid, len(anims), 'GIFs')
    json.dump({'gerado': __import__('datetime').date.today().isoformat(), 'categorias': ORDEM_CAT, 'personagens': saida},
              open(os.path.join(SAIDA, 'dados.json'), 'w', encoding='utf-8'), ensure_ascii=False)
    print('total', sum(len(s['anims']) for s in saida))


if __name__ == '__main__':
    main()
