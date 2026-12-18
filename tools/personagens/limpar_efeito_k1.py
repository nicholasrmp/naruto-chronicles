# Frente 1 — apaga das tiras do Manto da Raposa o "efeito embutido" (labaredas, poças e respingos de chakra desenhados pelo gerador
# fora do corpo). O jogo desenha os efeitos por cima. Fica: o corpo, o contorno vermelho colado nele (2 px) e as ORELHAS (manchas
# vermelhas acima do topo do corpo, perto da cabeça).   python tools/personagens/limpar_efeito_k1.py <anim> [<anim> ...]
import sys, os, json, shutil
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cauda_k1
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
d = json.load(open(os.path.join(RAIZ, 'data/characters/naruto.json'), encoding='utf-8'))
for anim in sys.argv[1:]:
    p = os.path.join(RAIZ, f'assets/characters/naruto/k1_{anim}.png'); lq = d['folhas'][f'k1_{anim}']['larguraQuadro']
    shutil.copy(p, os.path.join(RAIZ, f'assets/characters/naruto/_antigo/k1_{anim}_antes_efeito.png'))
    t = Image.open(p).convert('RGBA'); px = t.load(); n = t.width // lq; tot = 0
    for k in range(n):
        fr = t.crop((k * lq, 0, k * lq + lq, 128)); W, H = fr.size; fp = fr.load()
        nao = [[fp[x, y][3] > 0 and not cauda_k1.eh_chakra(fp[x, y]) for x in range(W)] for y in range(H)]
        cc = sorted(cauda_k1.comps(nao, W, H), key=len, reverse=True)
        corpo = set(p for c in cc if len(c) >= 60 for p in c) or set(cc[0])
        ys = [y for (_, y) in corpo]; xs = [x for (x, _) in corpo]; topo = min(ys); cx = sum(xs) / len(xs)
        # cabeça = parte mais alta do corpo: as orelhas nascem dela
        cab = [(x, y) for (x, y) in corpo if y < topo + 14]; hx0 = min(x for x, _ in cab) - 6; hx1 = max(x for x, _ in cab) + 6
        perto = set()
        for (x, y) in corpo:
            for dx in range(-2, 3):
                for dy in range(-2, 3): perto.add((x + dx, y + dy))
        livre = [[fp[x, y][3] > 0 and (x, y) not in perto for x in range(W)] for y in range(H)]
        for c in cauda_k1.comps(livre, W, H):
            my = sum(q[1] for q in c) / len(c); mx = sum(q[0] for q in c) / len(c)
            orelha = my < topo + 10 and hx0 <= mx <= hx1
            # mão/garra: mancha que encosta (≤4 px) no corpo fica — o gerador pinta mãos com tons avermelhados
            mao = any((x + dx, y + dy) in corpo for (x, y) in c for dx in range(-4, 5) for dy in range(-4, 5)) and len(c) <= 120
            if not orelha and not mao:
                for (x, y) in c: px[k * lq + x, y] = (0, 0, 0, 0); tot += 1
    t.save(p); print(f'{anim}: {tot} px de efeito apagados')
