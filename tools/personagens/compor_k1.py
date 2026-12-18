# Frente 1 — compõe as tiras do Manto da Raposa como aparecem no jogo (corpo + cauda desenhada) para revisão.
#   python tools/personagens/compor_k1.py <pasta_saida>   → <anim>_final.png (quadros 192x128) + contato.png
import sys, json, os
from PIL import Image
RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
d = json.load(open(os.path.join(RAIZ, 'data/characters/naruto.json'), encoding='utf-8')); c = d['transformacoes']['k1']['cauda']
cauda = Image.open(os.path.join(RAIZ, 'assets/characters/naruto/k1_cauda.png')).convert('RGBA'); CT = c['tamanho']; PX, PY = c['pivo']
A = ['parado','andar','correr','ataque1','ataque2','ataque3','corrida_ataque','aereo','explosao_chakra','furia_raposa','garra_chakra','rasengan','rugido']
out_dir = sys.argv[1]; os.makedirs(out_dir, exist_ok=True); todas = []
for a in A:
    t = Image.open(os.path.join(RAIZ, f'assets/characters/naruto/k1_{a}.png')).convert('RGBA'); lq = d['folhas'][f'k1_{a}']['larguraQuadro']
    n = t.width // lq; W = 192; out = Image.new('RGBA', (W * n, 128), (0, 0, 0, 0)); anc = c['ancoras'][f'k1_{a}']
    for k in range(n):
        fr = Image.new('RGBA', (W + 2 * CT, 128 + 2 * CT), (0, 0, 0, 0)); off = (W - lq) // 2
        ax, ay = anc[k]; tc = cauda.crop(((k % 8) * CT, 0, (k % 8) * CT + CT, CT))
        fr.alpha_composite(tc, (CT + int(off + ax - PX), CT + int(ay - PY)))
        fr.alpha_composite(t.crop((k * lq, 0, k * lq + lq, 128)), (CT + off, CT))
        out.alpha_composite(fr.crop((CT, CT, CT + W, CT + 128)), (k * W, 0))
    out.save(os.path.join(out_dir, f'{a}_final.png')); todas.append(out)
Wm = max(t.width for t in todas); f = Image.new('RGBA', (Wm, 128 * len(todas)), (60, 60, 60, 255))
for i, t in enumerate(todas): f.alpha_composite(t, (0, i * 128))
f.save(os.path.join(out_dir, 'contato.png')); print('ok')
