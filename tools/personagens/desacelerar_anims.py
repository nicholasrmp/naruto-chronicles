# Frente 1 (2026-12-07) — desacelera animações (fps × 2/3, segurar × 1,5) no data/characters/<id>.json e no mapa_<id>.json,
# e imprime os tempos novos de golpe (inicio/ativo/recuperacao × fator) para a Frente 4 aplicar em data/golpes.
# uso: python -X utf8 tools/personagens/desacelerar_anims.py <id> anim1,anim2 [--fator 1.5]
import json, os, sys
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
pid, anims = sys.argv[1], sys.argv[2].split(',')
F = float(sys.argv[sys.argv.index('--fator') + 1]) if '--fator' in sys.argv else 1.5
cp = os.path.join(RAIZ, 'data', 'characters', f'{pid}.json'); d = json.load(open(cp, encoding='utf-8'))
mp = os.path.join(RAIZ, 'tools', 'personagens', f'mapa_{pid}.json'); m = json.load(open(mp, encoding='utf-8')) if os.path.exists(mp) else {}
grupos = [m] + [v for v in m.values() if isinstance(v, dict) and 'quadros' not in v]
gp = os.path.join(RAIZ, 'data', 'golpes', f'{pid}.json'); G = json.load(open(gp, encoding='utf-8'))['golpes'] if os.path.exists(gp) else {}
def ms(a): return sum(1000 / a['fps'] + a.get('segurar', {}).get(str(i), 0) for i in range(len(a['quadros'])))
for an in anims:
    a = d['animacoes'][an]; antes = ms(a)
    novo = {'fps': round(a['fps'] / F, 2)}
    if a.get('segurar'): novo['segurar'] = {k: round(v * F) for k, v in a['segurar'].items()}
    a.update(novo)
    for g in grupos:
        e = g.get(an)
        if isinstance(e, dict) and 'fps' in e:
            e['fps'] = novo['fps']
            if 'segurar' in novo: e['segurar'] = novo['segurar']
            e['_desacelerado'] = f'2026-12-07 revisão do usuário ("muito rápido"): ×{F}'
    print(f'{pid} {an}: {round(antes)} ms -> {round(ms(a))} ms (fps {novo["fps"]})')
    for k, v in G.items():
        if (v.get('anim') or k) == an:
            t = {x: round(v.get(x, 0) * F) for x in ('inicio', 'ativo', 'recuperacao')}
            print(f'   golpe {k}: inicio {v.get("inicio")}->{t["inicio"]}, ativo {v.get("ativo")}->{t["ativo"]}, recuperacao {v.get("recuperacao")}->{t["recuperacao"]}')
json.dump(d, open(cp, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
if m: json.dump(m, open(mp, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
