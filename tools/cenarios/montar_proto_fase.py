"""FRENTE CENÁRIOS — prévia da missão inteira do Campo de Treinamento no "estilo NTSD" (3 partes).
Uso: python tools/cenarios/montar_proto_fase.py  ->  assets/stages/proto_ntsd/{p1,p2,p3}/ + data/stages/proto_ntsd.json
Jogar: ?fase=proto_ntsd&personagem=naruto  (?parte=2 ou 3 abre direto). O Campo de verdade não muda."""
exec(open('tools/cenarios/montar_proto_p1.py', encoding='utf-8').read())     # parte 1 + funções (peca, por, sombra, tira)

for d_ in ('p2', 'p3'):
    os.makedirs(f'assets/stages/proto_ntsd/{d_}', exist_ok=True)
camadas_p1 = camadas
m2, m3 = abrir('proto_p2_marcos'), abrir('proto_p3_marcos')
P.update({'dojo': peca(m2, (185, 20, 1350, 520), .36), 'pedras_alvo': peca(m2, (20, 640, 860, 955), .34),
          'ramen': peca(m2, (935, 575, 1520, 956), .36), 'moinho': peca(m3, (14, 268, 552, 780), .38),
          'paredao': peca(m3, (568, 128, 985, 780), .34), 'sapo': peca(m3, (1000, 280, 1522, 780), .36)})


def chao_de(arquivo, caixa, largura=760, altura=250, semente=3):
    """chão contínuo (uma superfície só), com manchas de luz, sombra ao fundo e beira irregular."""
    t_ = abrir(arquivo)
    if caixa:
        t_ = t_.crop(caixa)
    lad_ = np.array(cores(sem_emenda(t_.resize((largura, altura), Image.LANCZOS), 120), 64)).astype(float)
    r_ = np.random.default_rng(semente)
    mn = lambda c, l, w, h: np.array(Image.fromarray((r_.random((l, c)) * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC)) / 255.0
    c_ = np.tile(lad_[40:40 + ALTO], (1, W // lad_.shape[1] + 2, 1))[:, :W]
    c_ *= (.91 + .18 * mn(W // 60, 4, W, ALTO))[..., None]
    c_ *= np.r_[np.linspace(.72, 1.0, 30), np.ones(ALTO - 30)][:, None, None]
    b_ = (mn(W // 7, 1, W, 1)[0] * 9 + r_.random(W) * 2).astype(int)
    a_ = (np.arange(ALTO)[:, None] >= b_[None, :]) * 255
    meio.alpha_composite(Image.fromarray(np.dstack([c_.clip(0, 255), a_]).astype(np.uint8), 'RGBA'), (0, y0))


def fileira(ordem):
    x_, i_ = -30, 0
    while x_ < W:
        n_ = ordem[i_ % len(ordem)]
        por(n_, x_, PE - 6, nevoa=.14)
        x_ += P[n_].width - 26
        i_ += 1


def fechar(pasta, marcas, animados_, rio=False):
    """sombras, tufos, salva o plano do meio e devolve as camadas da parte."""
    for n_, sx in marcas:
        sombra(sx, 199, P[n_].width)
    for tx in range(30, W, 270):
        meio.alpha_composite(tufo.crop((0, tufo.height - 11, tufo.width, tufo.height)).crop((40, 0, 100, 11)), (tx, 199))
    meio.save(f'assets/stages/proto_ntsd/{pasta}/meio.png', optimize=True)
    cs = [{'imagem': f'{SAIDA}/ceu.png', 'rolagem': .35, 'y': -8, 'longe': True},
          {'imagem': f'{SAIDA}/copas.png', 'rolagem': .35, 'y': -8, 'longe': True},
          {'imagem': f'assets/stages/proto_ntsd/{pasta}/meio.png', 'rolagem': 1, 'x': 0, 'y': 0, **fixo}]
    for n_, q_, x_, y_, fps_ in animados_:
        cs.append({'imagem': f'{SAIDA}/{n_}.png', 'rolagem': 1, 'x': x_, 'y': y_, 'animacao': {'quadros': 4, 'fps': fps_}, **fixo})
    return cs


def bandeira_em(x_, fps_=6):
    return ('bandeira', band, x_, PE + 6 - pe_band, fps_)


def iruka_em(x_):
    return ('iruka_ao_fundo', iru, x_, PE + 4 - pe_iru, 5)


# ---------- parte 2: o campo de treino (dojo, pedras-alvo, ramen) ----------
W = 2400
meio = Image.new('RGBA', (W, 360))
fileira(('barranco', 'moitas', 'barranco_cerca', 'moitas', 'barranco'))
for n_, x_, e_ in (('arvore', -160, 1), ('dojo', 205, 1), ('alvo', 700, 1), ('toras', 790, 1), ('pedras_alvo', 1060, 1),
                   ('alvo', 1385, .85), ('arvore', 1500, .9), ('ramen', 1830, 1), ('arvore', 2220, 1)):
    por(n_, x_, PE + 2, e_)
chao_de('proto_p1_terra', None, semente=5)
camadas_p2 = fechar('p2', (('arvore', -160), ('dojo', 205), ('alvo', 700), ('toras', 790), ('pedras_alvo', 1060),
                           ('arvore', 1500), ('ramen', 1830), ('arvore', 2220)),
                    [bandeira_em(650), bandeira_em(1400, 7), bandeira_em(1790), iruka_em(1990)])

# ---------- parte 3: a beira do riacho (moinho, paredão de escalada, sapo de pedra) ----------
W = 2000
meio = Image.new('RGBA', (W, 360))
rio = peca(abrir('proto_p3_rio'), (0, 186, 1536, 458), .36, aparar=False)
rio = rio.crop((0, rio.getbbox()[1], rio.width, rio.getbbox()[3]))
x_ = 0
while x_ < W:
    meio.alpha_composite(rio, (x_, PE - 4 - rio.height))
    x_ += rio.width - 4
for n_, x_, e_ in (('arvore', -160, 1), ('moinho', 190, 1), ('moitas', 425, 1), ('arvore', 520, .75), ('paredao', 830, 1),
                   ('moitas', 1010, 1), ('arvore', 1120, .8), ('sapo', 1470, 1), ('moitas', 1700, 1), ('arvore', 1800, 1)):
    por(n_, x_, PE + 2, e_)
chao_de('proto_p3_rio', (0, 520, 1536, 1024), 760, 250, semente=9)
camadas_p3 = fechar('p3', (('arvore', -160), ('moinho', 190), ('paredao', 830), ('sapo', 1470), ('arvore', 1800)),
                    [bandeira_em(760), bandeira_em(1400, 7)])

# ---------- a missão ----------
partes = []
for i_, (cs, larg) in enumerate(((camadas_p1, 2000), (camadas_p2, 2400), (camadas_p3, 2000))):
    p_ = campo['partes'][i_]
    parte = {'nome': p_['nome'], 'largura': larg, 'chao': p_['chao'], 'ceu': ['#2f86e0', '#7fc4f0'], 'clima': p_.get('clima'),
             'ondas': p_['ondas'], 'objetos': p_.get('objetos', []), 'itensChao': p_.get('itensChao', []), 'camadas': cs}
    if p_.get('perigos'):
        parte['perigos'] = p_['perigos']
    partes.append(parte)
fase = {'id': 'proto_ntsd', 'nome': 'Prévia: Campo de Treinamento', 'subtitulo': 'só para avaliar o visual', 'largura': 2000,
        'chao': campo['chao'], 'ceu': ['#2f86e0', '#7fc4f0'], 'tempoPar': campo['tempoPar'],
        'recompensa': {'ryo': 0, 'bonusPrimeiraVez': 0}, 'partes': partes}
json.dump(fase, open('data/stages/proto_ntsd.json', 'w', encoding='utf-8', newline='\n'), ensure_ascii=False, indent=2)


def panorama(cs, larg, saida):
    pv = Image.new('RGBA', (larg, 360))
    for c in cs:
        im = Image.open(c['imagem']).convert('RGBA')
        if c.get('animacao'):
            im = im.crop((0, 0, im.width // 4, im.height))
        x, y = c.get('x', 0), c.get('y', 0)
        if c.get('repetir') is False:
            pv.alpha_composite(im, (max(x, 0), max(y, 0)), (max(-x, 0), max(-y, 0)))
        else:
            for x in range(0, larg, im.width):
                pv.alpha_composite(im, (x, max(y, 0)), (0, max(-y, 0)))
    pv.convert('RGB').save(saida)


for i_, (cs, larg) in enumerate(((camadas_p1, 2000), (camadas_p2, 2400), (camadas_p3, 2000))):
    panorama(cs, larg, f'efeitos cenarios/proto_ntsd/pano_p{i_ + 1}.png')
g = Image.new('RGB', (2400, 1100), (10, 10, 12))
for i_ in range(3):
    g.paste(Image.open(f'efeitos cenarios/proto_ntsd/pano_p{i_ + 1}.png'), (0, i_ * 368))
g.save('efeitos cenarios/previa_campo_fase_ntsd.png')
