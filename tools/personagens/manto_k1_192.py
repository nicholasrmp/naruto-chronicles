# Frente 1 — variante 192 do manto_k1.py (2026-12-03, rodada 3 do manto "casca2"): o skeleton-v3 passa a gerar numa tela 192x128
# (base tools/personagens/vestir_base/naruto_k1_casca2_base_192.png = base 128 colada em x+32), para mão e cauda não serem cortadas
# na borda. Os quadros das tiras ficam com 192x128 (DX=0: a tela gerada entra inteira; o jogo usa origem no centro do pé).
#   python tools/personagens/manto_k1_192.py montar <anim> <pasta_quadros> [--pular 1] [--chao 111] [--sufixo _casca3]
# Padrões desta variante: chão da base 111 (pés -> y=124), sem clarear o miolo (o Naruto da casca2 já está nas cores normais).
# O original (manto_k1.py, quadros de 160) fica intacto.
# Frente 1 — tiras do Naruto com o MANTO DE UMA CAUDA (2026-12-04: usuário pediu o Naruto nas cores normais e o CHAKRA vermelho formando a casca,
# orelhas e cauda em volta dele → base 'casca' em tools/personagens/vestir_base/naruto_k1_casca_base.png, use --chao 115 --sem-clarear)
# (forma "k1"). Decisões do usuário (2026-12-03): pose de quatro como no anime/NTSD;
# base escura escolhida pelo usuário + miolo clareado para o Naruto aparecer por baixo do manto (como no NTSD e na referência 57).
#
#   python tools/personagens/manto_k1.py montar <anim> <pasta_quadros> [--pular 1]
#       lê <pasta>/q0.png..qN.png (saída do animate_with_skeleton_v3 em 192x128, mesma tela do quadro-base naruto_k1_casca2_base_192),
#       descarta os --pular primeiros (o 1º quadro do skeleton-v3 costuma sair em transição), alfa 0/255, clareia o miolo,
#       e grava assets/characters/naruto/_referencia/k1/k1_<anim><sufixo>.png (N x 192x128 nesta variante) + .gif (ao lado do Naruto normal).
#       Todos os quadros usam o MESMO deslocamento (chão da base -> y=124), então pulos sobem de verdade e nada "escorrega".
import argparse, glob, os, re
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DEST = os.path.join(RAIZ, 'assets', 'characters', 'naruto', '_referencia', 'k1')
CHAO_BASE = 111        # linha dos pés (bbox inferior) no quadro-base naruto_k1_casca2_base_192 (tela 192x128)
LARG = 192
DX, DY = 0, 124 - CHAO_BASE
GRAMA = (79, 107, 69, 255)


def clarear_miolo(f, cauda_x=None):
    """Puxa os vermelhos do manto, longe da borda, para o laranja do Naruto (30%). O contorno e a cauda ficam."""
    px = f.load(); W, H = f.size; out = f.copy(); po = out.load()
    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            if not a or (cauda_x is not None and x < cauda_x): continue
            if any(px[x + dx, y + dy][3] == 0 for dx in (-2, -1, 0, 1, 2) for dy in (-2, -1, 0, 1, 2) if 0 <= x + dx < W and 0 <= y + dy < H):
                continue
            if r > 60 and g < 90 and b < 80 and r > g * 1.6:
                k = 0.30
                po[x, y] = (min(255, round(r + (255 - r) * k * 0.6)), min(255, round(g + (150 - g) * k)), min(255, round(b + (40 - b) * k * 0.3)), 255)
    return out


def montar(anim, pasta, pular, cauda_x, chao=None, clarear=True, sufixo=''):
    global DY
    if chao is not None: DY = 124 - chao
    arqs = sorted(glob.glob(os.path.join(pasta, 'q*.png')), key=lambda p: int(re.findall(r'q(\d+)', os.path.basename(p))[0]))[pular:]
    qs = []
    for a in arqs:
        f = Image.open(a).convert('RGBA'); f.putalpha(f.getchannel('A').point(lambda v: 255 if v >= 128 else 0))
        if clarear: f = clarear_miolo(f, cauda_x)
        c = Image.new('RGBA', (LARG, 128), (0, 0, 0, 0)); c.paste(f, (DX, DY), f); qs.append(c)
    tira = Image.new('RGBA', (LARG * len(qs), 128), (0, 0, 0, 0))
    for k, c in enumerate(qs): tira.alpha_composite(c, (k * LARG, 0))
    os.makedirs(DEST, exist_ok=True)
    tira.save(os.path.join(DEST, f'k1_{anim}{sufixo}.png'))
    nar = Image.open(os.path.join(RAIZ, 'assets', 'characters', 'naruto', 'parado.png')).convert('RGBA')
    fr = []
    for k, c in enumerate(qs):
        g = Image.new('RGBA', (292, 128), GRAMA); g.alpha_composite(nar.crop(((k % 8) * 160 + 30, 0, (k % 8) * 160 + 130, 128)), (0, 0))
        g.alpha_composite(c, (100, 0)); fr.append(g.resize((876, 384), Image.NEAREST).convert('P', palette=Image.ADAPTIVE))
    fr[0].save(os.path.join(DEST, f'k1_{anim}{sufixo}.gif'), save_all=True, append_images=fr[1:], duration=100, loop=0)
    bb = [c.getchannel('A').getbbox() for c in qs]
    print(f'k1_{anim}{sufixo}: {len(qs)} quadros · base dos pés {[b[3] for b in bb]} · topo {[b[1] for b in bb]}')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('acao', choices=['montar']); ap.add_argument('anim'); ap.add_argument('pasta')
    ap.add_argument('--pular', type=int, default=1); ap.add_argument('--cauda-x', type=int, default=None, help='x (tela 192) à esquerda do qual não clareia (cauda)')
    ap.add_argument('--chao', type=int, default=CHAO_BASE, help='linha dos pés (bbox inferior) do quadro-base, tela 192x128 (casca2: 111)')
    ap.add_argument('--clarear', action='store_true', help='clareia o miolo (só para bases escuras antigas; a casca2 não precisa)')
    ap.add_argument('--sufixo', default='', help='sufixo no nome dos arquivos de saída (ex.: _casca)')
    a = ap.parse_args()
    montar(a.anim, a.pasta, a.pular, a.cauda_x, a.chao, a.clarear, a.sufixo)
