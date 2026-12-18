# Frente 1 (2026-12-11) — acrescenta ao mapa_<id>.json as animações básicas que faltavam (ChatGPT, importar_gpt_linhas.py),
# monta só elas com montar_soltos.py --so e grava folhas/animacoes NOVAS em data/characters/<id>.json sem tocar nas outras
# (o montar_soltos --json reescreveria todas, e o secreto vem de outro mapa).
# uso: python -X utf8 tools/personagens/novas_anims_gpt.py <id>
import json, os, sys, subprocess
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
pid = sys.argv[1]
NOTA = '2026-12-11 refeito (revisão Zaku/Dosu): animação própria do ChatGPT; antes caía em outra animação'
NOVAS = {
    'corrida_ataque': {'quadros': [['corrida_ataque_gpt', i] for i in (1, 2, 3, 4, 5)], 'fps': 16, 'segurar': {'3': 100}, 'largura': 192},
    'aereo': {'quadros': [['aereo_gpt', i] for i in (1, 2, 3, 4)], 'fps': 14, 'segurar': {'2': 100}, 'largura': 192, 'chao': 'por_quadro'},
    'bote': {'quadros': [['bote_gpt', i] for i in range(6)], 'fps': 16, 'segurar': {'4': 100}, 'largura': 192},
    'giro_baixo': {'quadros': [['giro_baixo_gpt', i] for i in range(6)], 'fps': 15, 'segurar': {'3': 100}, 'largura': 192},
    'chute_forte': {'quadros': [['chute_forte_gpt', i] for i in range(6)], 'fps': 14, 'segurar': {'3': 80}, 'largura': 192},
    'carregar': {'quadros': [['carregar_gpt', i] for i in (0, 1, 2)], 'fps': 12, 'largura': 192},
    'carregar_laco': {'quadros': [['carregar_gpt', i] for i in (2, 3)], 'fps': 6, 'repetir': True, 'largura': 192},
    'vitoria': {'quadros': [['vitoria_gpt', i] for i in range(6)], 'fps': 8, 'segurar': {'5': 400}},
}
cm = os.path.join(RAIZ, 'tools', 'personagens', f'mapa_{pid}.json')
m = json.load(open(cm, encoding='utf-8'))
if 'parado' not in m:   # mapa agrupado (Dosu: base/largos/medios): as novas vão para mapa_<id>_basicas.json
    cm = os.path.join(RAIZ, 'tools', 'personagens', f'mapa_{pid}_basicas.json')
    m = json.load(open(cm, encoding='utf-8')) if os.path.exists(cm) else {}
for k, v in NOVAS.items():
    m[k] = {'chao': 'fixo', 'repetir': False, **v, '_nota': NOTA}
json.dump(m, open(cm, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
subprocess.run([sys.executable, '-X', 'utf8', os.path.join(RAIZ, 'tools', 'personagens', 'montar_soltos.py'), pid, '--so', ','.join(NOVAS), '--mapa', cm], check=True)
cc = os.path.join(RAIZ, 'data', 'characters', f'{pid}.json')
d = json.load(open(cc, encoding='utf-8'))
q = {'largura': 160, 'altura': 128, **m.get('_quadro', {})}
for k, v in NOVAS.items():
    d['folhas'][k] = {'imagem': f'assets/characters/{pid}/{k}.png', 'larguraQuadro': v.get('largura', q['largura']), 'alturaQuadro': v.get('altura', q['altura'])}
    a = {'folha': k, 'quadros': list(range(len(v['quadros']))), 'fps': v['fps'], 'repetir': bool(v.get('repetir', False))}
    if v.get('segurar'): a['segurar'] = v['segurar']
    d['animacoes'][k] = a
json.dump(d, open(cc, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
print('gravado', cc)
