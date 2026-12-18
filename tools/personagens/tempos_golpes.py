# Frente 1 — confere o casamento entre os tempos dos golpes e as animações: para cada animação, em que tique (60 Hz) cada quadro
# entra (60/fps + "segurar" em ms), e para cada golpe que desenho está na tela no tique "inicio" (o acerto) e quando a tira acaba.
# uso: python tools/personagens/tempos_golpes.py <id>
import json, os, sys
raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
pid = sys.argv[1] if len(sys.argv) > 1 else 'naruto'
d = json.load(open(os.path.join(raiz, 'data', 'characters', pid + '.json'), encoding='utf-8'))
_gf = os.path.join(raiz, 'data', 'golpes', pid + '.json')   # golpes da Frente 4 (CONTRATOS 1.1): mescla por cima do arquivo de arte
if os.path.exists(_gf):
    _g = json.load(open(_gf, encoding='utf-8'))
    for _k, _v in _g.items():
        d[_k] = {**d.get(_k, {}), **_v} if isinstance(_v, dict) and isinstance(d.get(_k), dict) else _v
modelo = json.load(open(os.path.join(raiz, 'data', 'characters', '_modelos', d.get('herda', 'genin') + '.json'), encoding='utf-8')) if d.get('herda') else {}
golpes = {**modelo.get('golpes', {}), **d.get('golpes', {})}
for k, v in list(golpes.items()):
    golpes[k] = {**modelo.get('golpes', {}).get(k, {}), **v}


def entradas(nome):
    a = d['animacoes'][nome]
    t, out = 0.0, []
    for i in range(len(a['quadros'])):
        out.append(t)
        t += 60 / a['fps'] + (a.get('segurar') or {}).get(str(i), 0) * 0.06
    return out, t


if __name__ == '__main__':
    print(f"{'golpe':22}{'anim':22}{'ini/ati/rec':13}{'total':>6}  entradas dos quadros (tiques) | quadro no acerto | fim da tira")
    for k, g in golpes.items():
        anim = g.get('anim', k)
        if anim not in d['animacoes'] or 'inicio' not in g:
            continue
        e, fim = entradas(anim)
        ini = g['inicio']
        q = max(i for i, x in enumerate(e) if x <= ini + 0.01)
        tot = ini + g.get('ativo', 0) + g.get('recuperacao', 0)
        print(f"{k:22}{anim:22}{str(ini) + '/' + str(g.get('ativo', 0)) + '/' + str(g.get('recuperacao', 0)):13}{tot:>6}  {' '.join(str(round(x, 1)) for x in e)} | q{q} entra em {round(e[q], 1)} | {round(fim, 1)}")
