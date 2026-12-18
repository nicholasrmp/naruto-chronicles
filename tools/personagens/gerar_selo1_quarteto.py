# Frente 1 — gera as tiras selo1_* do Quarteto do Som (marcas do nível 1 por cima das tiras normais)
# e declara folhas/animações em data/characters/<id>.json. Não sobrescreve tiras existentes sem --refazer.
# uso: python tools/personagens/gerar_selo1_quarteto.py [ids...] [--refazer]
import sys, json, os, copy
sys.path.insert(0, os.path.dirname(__file__))
import marca_selo1_quarteto as M
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FORA = {'retrato', 'transformar'}


def gerar(pid, refazer=False):
    cam = os.path.join(RAIZ, 'data', 'characters', pid + '.json')
    d = json.load(open(cam, encoding='utf8'))
    golpes = json.load(open(os.path.join(RAIZ, 'data', 'golpes', pid + '.json'), encoding='utf8'))['transformacoes']['selo1']['golpes']
    F, A = d['folhas'], d['animacoes']
    feitos = []
    def tira(folha, nova, modo=None, inverter=False):
        f = F[folha]; ent = os.path.join(RAIZ, f['imagem']); rel = os.path.dirname(f['imagem']) + '/' + nova + '.png'
        sai = os.path.join(RAIZ, rel)
        if refazer or not os.path.exists(sai):
            src = ent
            if inverter:
                im = Image.open(ent).convert('RGBA'); lq = f['larguraQuadro']; n = im.width // lq
                inv = Image.new('RGBA', im.size)
                for i in range(n):
                    inv.paste(im.crop((i * lq, 0, (i + 1) * lq, im.height)), ((n - 1 - i) * lq, 0))
                src = sai + '.tmp.png'; inv.save(src)
            M.tira(pid, src, sai, f['larguraQuadro'], f['alturaQuadro'], modo)
            if inverter:
                os.remove(src)
        F[nova] = dict(f, imagem=rel)
        feitos.append(nova)
    base = [k for k in list(F) if not k.startswith(('selo1_', 'selo2_')) and k not in FORA]
    for k in base:
        tira(k, 'selo1_' + k)
    for a, v in list(A.items()):
        if a.startswith(('selo1_', 'selo2_')) or v.get('folha') not in base:
            continue
        A['selo1_' + a] = dict(copy.deepcopy(v), folha='selo1_' + v['folha'])
    # combo do Selo 1: selo1_cN usa a tira marcada do golpe base
    for g in golpes.values():
        b = g.get('base'); n = g.get('anim')
        if b in A and n:
            A[n] = dict(copy.deepcopy(A[b]), folha='selo1_' + A[b]['folha'])
    # entrada (marcas crescem durante o selo de mão) e saída (recolhem, mãos descendo)
    tira('jutsu', 'selo1_transformar', 'crescer')
    tira('jutsu', 'selo1_fim', 'recolher', inverter=True)
    for n in ('selo1_transformar', 'selo1_fim'):
        A[n] = dict(copy.deepcopy(A['jutsu']), folha=n)
    open(cam, 'w', encoding='utf8').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
    return feitos


if __name__ == '__main__':
    ids = [a for a in sys.argv[1:] if not a.startswith('--')] or ['jirobo', 'kidomaru', 'sakon', 'tayuya']
    for pid in ids:
        f = gerar(pid, '--refazer' in sys.argv)
        print(pid, len(f), 'tiras')
