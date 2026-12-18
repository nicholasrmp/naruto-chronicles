"""Gera tools/personagens/mapa_naruto_v2.json (Naruto v2, 2026-12-15): quais quadros soltos do PixelLab
(assets/characters/naruto/_referencia/quadros/v2*_i.png, 192x160, pé em y 152, centro x 96) formam cada tira.
Tiras que não repetem mantêm o MESMO número de quadros da versão antiga (os 'segurar' e os golpes da Frente 4 dependem disso)."""
import json, os

P = 'parado'
def q(bruta, *idx):
    return [[f'v2{bruta}', i] for i in idx]
def q3(bruta, *idx):  # rodada 2 (2026-12-15, pedido de ajustes da página): quadros v3*, mais quadros por golpe
    return [[f'v3{bruta}', i] for i in idx]

M = {}
def a(nome, quadros, **kw):
    M[nome] = {'quadros': quadros, **kw}

AR = {'chao': 'por_quadro'}
# básicos
a('parado', q('parado', 1, 2, 3, 4, 5, 6, 7, 8))
a('parado_ferido', q('ferido', 1, 2, 3, 4, 5, 6, 7, 8))
a('andar', q('andar', 1, 2, 3, 4, 5, 6, 7, 8))
a('correr', q3('corrB', *range(12)), fps=15, repetir=True)  # rodada 2: corrida ninja, braços para trás (era de braços abertos)
a('pulo', q('pulo', 2, 3, 5), **AR)
a('pulo_longo', q('pulolongo', 2, 3, 5, 7), **AR)
a('pouso', q('pulo', 8) + q('pulo', 8) + q('parado', 1))
a('frear', q('frear', 1, 3, 4))
# golpes
a('ataque1', q('jab', 1, 2, 3, 4, 6, 8))
a('ataque2', q('gancho2', 1, 2, 3, 5))
a('ataque3', q('chute', 1, 2, 4, 7, 8))
a('corrida_ataque', q('estocada', 1, 2, 4, 5, 7, 8), largura=192)
a('aereo', q('voadora', 3, 4, 5, 7), **AR)
a('aereo_soco', q('arsoco', 2, 3, 4, 5, 7), **AR)
a('gancho', q3('upper', 0, 1, 2, 3, 6, 7, 8, 10, 12, 13, 14, 15), largura=160, altura=160, fps=20, segurar={'3': 100})
a('ataque1_sai', q('jab', 8))
a('ataque2_sai', q('parado', 1))
a('ataque3_sai', q('chute', 8))
# defesa e dano
a('defesa', q('defesa', 1, 2, 4))
a('defesa_ar', q('defesaar', 2, 4), **AR)
a('defesa_quebrada', q('quebra', 1, 2, 3, 4, 5, 6, 7, 8))
a('defesa_quebrada_sai', q('quebra', 8) + q('parado', 1, 1, 1))
a('dano', q('dano', 3, 4, 5, 7, 8))
a('dano_costas', q('danocostas', 2, 3, 4, 5, 6, 8))
a('caido', q('caido', 4, 6, 8, 10, 12, 13, 14, 16), **AR)
a('ko', q('caido', 16))
a('caido_frente', q('caidofrente', 2, 3, 4, 5, 6, 8))
a('ko_frente', q('caidofrente', 8))
a('levantando', q('levantando', 0, 1, 2, 3, 4, 5, 6, 7, 8))
a('levantando_frente', q('levantandofrente', 0, 2, 3, 4, 5, 6, 7, 8))
a('ferido_entra', q('feridoentra', 1, 3, 5))
a('cansado', q('cansado', 1, 2, 3, 4, 5, 6, 7, 8))
a('cansado_sai', q('cansado', 4, 1) + q('parado', 1))
a('tonto', q('tonto', 1, 2, 3, 4, 5, 6, 7, 8))
a('tonto_sai', q('tonto', 8) + q('quebra', 8) + q('parado', 1))
a('arremessado', q('arremessado', 1, 2, 3, 4, 5, 6, 7, 8), **AR)
a('giro_ar', q3('mortal', *range(2, 14)), fps=30, repetir=True, segurar={}, **AR)
a('recuperar', q('recuperar', 2, 3, 4, 5, 6, 7), **AR)
# agarrar e itens
a('agarrar', q('agarra', 1, 2, 4))
a('agarrar_golpe', q3('joelhada', 1, 2, 3, 4, 5, 6, 7), fps=19, segurar={})
a('arremessar', q('arremesso', 2, 4, 6, 8))
a('arremessar_sai', q('arremesso', 8) + q('parado', 1))
a('agarrado', q('agarrado', 1, 2, 3, 4, 5, 6, 7, 8))
a('pegar', q('pegar', 2, 4) + q('carregaitem', 2))
a('pegar_sai', q('pegar', 4, 3, 1) + q('parado', 1))
a('carregar_item', q('carregaitem', 2, 3, 4, 5, 6, 7, 8))
a('carregar_item_parado', q('carregaitem', 2))
a('arremessar_item', q('arrpesado', 2, 3, 4, 6, 7, 8))
a('arremessar_pesado', q('arrpesado', 2, 3, 4, 5, 7, 8))
a('arremessar_pesado_sai', q('arrpesado', 8) + q('arremesso', 1) + q('parado', 1, 1))
a('ataque_arma', q('kunai', 2, 3, 5, 6, 7, 8))
a('ataque_arma_corrida', q('kunaicorre', 1, 2, 3, 4, 5, 6))
a('ataque_arma_corrida_sai', q('kunaicorre', 7, 8) + q('parado', 1))
a('ataque_arma_ar', q('kunaiar', 2, 3, 5), **AR)
a('arremessar_ar', q('kunaiar', 3, 5, 6, 7), **AR)
a('arremessar_giro', q('arrgiro', 2, 3, 4, 6, 7))
a('arremessar_giro_sai', q('arrgiro', 8) + q('parado', 1))
a('giro_baixo', q3('rasteira', 1, 2) + q3('rasteiraL', 3, 4, 5, 6, 7, 8, 9, 10) + q3('rasteira', 12, 13), fps=24, segurar={})
a('fuuma', q('fuuma2', 0, 1, 2, 3, 4, 5, 7, 8))
# jutsus
a('jutsu', q('selo', 2, 4, 6))
a('jutsu_sai', q('selo', 2) + q('parado', 1))
a('jutsu_curto', q('selocurto', 1, 2, 3))
a('jutsu_curto_sai', q('selocurto', 4) + q('parado', 1))
a('invocar', q3('invocar', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12, 13, 14, 16), fps=16, segurar={'13': 200})
a('invocar_grande', q3('invocar', 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16), fps=12, segurar={'7': 250, '15': 500})  # secreto Gamabunta
a('rasengan', q('palma', 1, 2, 3, 4, 5, 7), largura=192)
a('rasengan_sai', q('palma', 8, 5, 2) + q('parado', 1), largura=192)
a('rasengan_ajuda', q('rasajuda', 1, 2, 3, 4, 5, 6, 7, 8))
a('rasengan_correr', q3('rascorre', 1, 2, 3, 4, 5, 6, 7, 8))
a('carregar', q('carga', 1, 4, 6, 8), largura=192)
a('henge', q('selocurto', 1, 2) + q3('naruko', 0) + q3('narukoanim', 1, 2, 3, 4, 5, 6, 7) + q3('naruko', 0) + q('selocurto', 4), fps=12, segurar={'2': 120, '5': 150, '9': 150}, **AR)  # rodada 2: Oiroke com a Naruko nova
a('ataque4', q3('girochute', 0, 1, 2, 4, 5, 6, 7), largura=192, fps=18, segurar={'3': 90})  # rodada 3: 4º golpe do combo com a Kyūbi (o 5º usa 'gancho')
a('k1_garra_subida', q3('k1subida', 0, 1) + q3('k1subidaL', 4) + q3('k1subida', 5, 6, 7), largura=192, fps=14, segurar={'2': 100})  # rodada 3: Manto combo 4 (garra que sobe; arco vem do fx)
a('k1_giro_cauda', q3('k1cauda', 0, 1, 2, 3, 4, 5, 6, 7), largura=192, fps=16)  # Manto combo 5 (giro com a cauda)
a('k1_empurrao', q3('k1empurrao', 0, 1, 2, 3, 4, 7), largura=192, fps=14, segurar={'3': 100})  # Manto combo 6 (empurrão das duas garras)
a('k1_esmagar', q3('k1esmagar', 0, 1, 2, 3, 4, 0), largura=192, fps=12, segurar={'4': 60, '5': 220})  # Manto combo 7 (esmagar no chão; fogo é fx)
a('kyubi_ativar', q('carga', 1, 1, 3, 4, 5, 6, 7, 8), largura=192, fps=12, segurar={'7': 150})  # rodada 2: entrada da amplificação Chakra da Kyūbi (aura em fxAura)
a('arremessar_clone', q3('arrclone', 0, 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 14, 15), largura=256, fps=24, segurar={'8': 80})
a('bote', q3('bote', 1, 2, 3, 4, 5, 6, 7, 8, 10, 11, 12, 13, 15), largura=192, altura=160, fps=28, segurar={})  # pé fixo: o salto do gancho fica no desenho
a('pulo_parede', q('parede', 2, 3, 5, 7), **AR)
a('pulo_longo_ataque', q('joelhada', 1, 2, 3, 4, 6, 8), **AR)
a('montado', q('parado', 1, 3, 5, 7))
a('montado_salto', q('pulo', 2, 3, 4, 8), **AR)
a('vitoria', q('vitoria2', 0, 1, 2, 3, 4, 6, 8))
a('especial', q('especial', 1, 3, 4, 5, 6, 8, 10, 12, 13, 15), largura=160, altura=160)
a('especial_sai', q('especial', 16) + q('pulo', 8) + q('parado', 1, 1))
a('rendan_salto', q3('rendansalto', 1, 2, 3, 4, 5, 6, 7, 8), fps=16, segurar={'1': 120}, **AR)
a('rendan_queda', q3('rendanqueda', 0, 1, 2, 3) + q3('rendanquedaL', 4, 7, 8, 9) + q3('rendanqueda', 11, 13, 15), fps=16, segurar={'3': 120, '4': 150}, **AR)
a('chute_cima', q3('chutecima', 0, 1) + q3('chutecimaL', 3) + q3('chutecima', 4, 6, 8, 10, 12, 13, 14, 15), fps=20, segurar={'4': 120})  # clones do Rendan
a('rendan_final', q('rendanfinal', 1, 3, 4, 5, 6, 7, 8, 9, 10, 12, 15), largura=192, altura=160)

raiz0 = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
velho = json.load(open(os.path.join(raiz0, 'data', 'characters', 'naruto.json'), encoding='utf-8'))['animacoes']
for nome, e in M.items():
    v = velho.get(nome, {})
    e.setdefault('fps', v.get('fps', 12)); e.setdefault('repetir', v.get('repetir', False))
    if 'segurar' in v and not e['repetir'] and 'segurar' not in e:
        e['segurar'] = v['segurar']
    if e.get('segurar') == {}:
        del e['segurar']
mapa = {'_quadro': {'largura': 160, 'altura': 128, 'chao': 124, 'centroBruto': 96, 'peBruto': 152,
                    'semAmarelo': False, 'semVermelho': False}, **M}
raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
with open(os.path.join(raiz, 'tools', 'personagens', 'mapa_naruto_v2.json'), 'w', encoding='utf-8') as f:
    json.dump(mapa, f, ensure_ascii=False, indent=1)
print(len(M), 'tiras')
