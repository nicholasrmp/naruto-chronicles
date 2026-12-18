"""Naruto v2 (2026-12-15): ajusta data/characters/naruto.json às tiras novas SEM mexer no resto.
Só as tiras em laço mudaram de número de quadros; para elas a lista 'quadros' passa a ser 0..n-1.
Também confere se o tamanho de cada folha bate com a tira nova. Uso: python tools/personagens/aplicar_naruto_v2_json.py [--gravar]"""
import json, os, sys
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
CJ = os.path.join(RAIZ, 'data', 'characters', 'naruto.json')
d = json.load(open(CJ, encoding='utf-8'))
mapa = json.load(open(os.path.join(RAIZ, 'tools', 'personagens', 'mapa_naruto_v2.json'), encoding='utf-8'))
erros = 0
# rodada 2 (2026-12-15, ajustes da página): estas tiras mudaram de número de quadros e de tempo; o JSON copia do mapa
# quadros 0..n-1, fps, repetir e segurar, e cria folha/animação novas (chute_cima, invocar_grande).
RODADA2 = ['correr', 'rasengan_correr', 'giro_ar', 'bote', 'giro_baixo', 'agarrar_golpe', 'rendan_salto', 'rendan_queda',
           'chute_cima', 'gancho', 'arremessar_clone', 'invocar', 'invocar_grande', 'kyubi_ativar', 'henge', 'ataque4', 'k1_garra_subida', 'k1_giro_cauda', 'k1_empurrao', 'k1_esmagar']
for nome in RODADA2:
    e = mapa[nome]; n = len(e['quadros'])
    d['folhas'][nome] = {'imagem': f'assets/characters/naruto/{nome}.png', 'larguraQuadro': e.get('largura', 160),
                         'alturaQuadro': e.get('altura', 128)}
    an = d['animacoes'].setdefault(nome, {'folha': nome})
    an['quadros'] = list(range(n)); an['fps'] = e['fps']; an['repetir'] = e['repetir']
    if e.get('segurar'):
        an['segurar'] = e['segurar']
    else:
        an.pop('segurar', None)
for nome, e in mapa.items():
    if nome.startswith('_'):
        continue
    n = len(e['quadros'])
    f = d['folhas'].get(nome)
    if not f:
        print('SEM FOLHA', nome); erros += 1; continue
    im = Image.open(os.path.join(RAIZ, f['imagem']))
    if im.size != (f['larguraQuadro'] * n, f['alturaQuadro']):
        print('TAMANHO', nome, im.size, f['larguraQuadro'], f['alturaQuadro'], n); erros += 1
    for an_nome, an in d['animacoes'].items():
        if an.get('folha') != nome:
            continue
        if an.get('repetir') and an_nome == nome and len(an['quadros']) != n:
            print('laço', an_nome, len(an['quadros']), '->', n)
            an['quadros'] = list(range(n))
            if 'segurar' in an:
                v = next(iter(an['segurar'].values()))
                an['segurar'] = {str(i): v for i in range(n)}
        elif max(an['quadros']) >= n:
            print('ÍNDICE FORA', an_nome, an['quadros'], n); erros += 1
print('erros', erros)
if '--gravar' in sys.argv and not erros:
    with open(CJ, 'w', encoding='utf-8') as fh:
        json.dump(d, fh, ensure_ascii=False, indent=2)
        fh.write('\n')
    print('gravado')
