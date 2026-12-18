# Frente 1 — Selo Amaldiçoado 1 do Sasuke: chamas pretas (marca do anime) por cima das tiras normais.
# Gera assets/characters/sasuke/selo1_<folha>.png (e o mesmo na skin preta), marca o combo selo1_c1..c7
# a partir das tiras limpas guardadas em _antigo/selo1_2026-12-16/limpo/, e cria selo1_transformar / selo1_fim do jutsu.
# uso: python tools/personagens/gerar_selo1_sasuke.py
import sys, json, os, copy
sys.path.insert(0, os.path.dirname(__file__))
import marca_selo1_quarteto as M
from PIL import Image

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
PID = 'sasuke'
PASTA = os.path.join(RAIZ, 'assets', 'characters', PID)
LIMPO = os.path.join(PASTA, '_antigo', 'selo1_2026-12-16', 'limpo')
FORA = {'retrato', 'transformar'}


def inverter(ent, lq, tmp):
    im = Image.open(ent).convert('RGBA'); n = im.width // lq
    inv = Image.new('RGBA', im.size)
    for i in range(n):
        inv.paste(im.crop((i * lq, 0, (i + 1) * lq, im.height)), ((n - 1 - i) * lq, 0))
    inv.save(tmp); return tmp


def main():
    cam = os.path.join(RAIZ, 'data', 'characters', PID + '.json')
    d = json.load(open(cam, encoding='utf8'))
    F, A = d['folhas'], d['animacoes']
    skins = [os.path.join(PASTA, (v['pasta'] if isinstance(v, dict) else v)) for v in d.get('skins', {}).values()]
    base = [k for k in list(F) if not k.startswith(('selo1_', 's2_', 'sharingan_')) and k not in FORA]
    n = 0
    def marcar(folha, nova, modo=None, inv=False):
        nonlocal n
        f = F[folha]; arq = os.path.basename(f['imagem'])
        for pasta in [PASTA] + skins:
            ent = os.path.join(pasta, arq)
            if not os.path.exists(ent):
                continue
            src = inverter(ent, f['larguraQuadro'], os.path.join(pasta, nova + '.tmp.png')) if inv else ent
            M.tira(PID, src, os.path.join(pasta, nova + '.png'), f['larguraQuadro'], f['alturaQuadro'], modo)
            if inv: os.remove(src)
            n += 1
        F[nova] = dict(f, imagem=os.path.dirname(f['imagem']) + '/' + nova + '.png')
    for k in base:
        marcar(k, 'selo1_' + k)
    for a, v in list(A.items()):
        if v.get('folha') in base and not a.startswith(('selo1_', 's2_', 'sharingan_')):
            A['selo1_' + a] = dict(copy.deepcopy(v), folha='selo1_' + v['folha'])
    # combo do Selo 1 (tiras próprias): marca a partir da cópia limpa
    for k in sorted(F):
        if k.startswith('selo1_c') and k[7:].isdigit():
            f = F[k]
            M.tira(PID, os.path.join(LIMPO, k + '.png'), os.path.join(RAIZ, f['imagem']), f['larguraQuadro'], f['alturaQuadro'])
            n += 1
    marcar('jutsu', 'selo1_transformar', 'crescer')
    marcar('jutsu', 'selo1_fim', 'recolher', inv=True)
    for k in ('selo1_transformar', 'selo1_fim'):
        A[k] = dict(copy.deepcopy(A['jutsu']), folha=k)
    open(cam, 'w', encoding='utf8').write(json.dumps(d, ensure_ascii=False, indent=2) + '\n')
    print(PID, n, 'tiras;', len([a for a in A if a.startswith('selo1_')]), 'anims selo1_')


if __name__ == '__main__':
    main()
