# Frente 1 — afina o contorno externo das tiras de personagem para 1 px.
#
# Por quê: as guardas feitas no ChatGPT têm linha preta grossa; ao reduzir a folha (~0,2x) a regra
# "o escuro ganha" do importador virava contorno de 2 px em boa parte da borda (Kisame, Ninja do Som/Areia).
# Os personagens antigos (Naruto, Jiraiya, Gaara) têm linha de 1 px.
#
# Regra: andando da borda para dentro, se o 1º e o 2º pixel são "linha" (bem escuros) e o 3º já é claro,
# o 2º recebe a cor do 3º. Roupa escura (3º pixel também escuro) não é tocada.
#
# uso: python tools/personagens/afinar_contorno.py <tira.png> [mais tiras...] [--saida pasta] [--backup pasta]
#   sem --saida grava por cima (com --backup guarda a original antes)
import argparse, os, shutil
from PIL import Image

def lum(c): return 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2]

def afinar(img, escuro=55, claro=75):
    img = img.convert('RGBA'); W, H = img.size; px = img.load()
    op = lambda x, y: 0 <= x < W and 0 <= y < H and px[x, y][3] > 128
    trocas = {}
    for y in range(H):
        for x in range(W):
            if not op(x, y) or lum(px[x, y]) >= escuro: continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                if op(x - dx, y - dy): continue          # (x,y) precisa ser borda olhando para fora em -d
                a = (x + dx, y + dy); b = (x + 2 * dx, y + 2 * dy)
                if not (op(*a) and op(*b)): continue
                if lum(px[a]) < escuro and lum(px[b]) >= claro:
                    trocas[a] = px[b]
    for p, c in trocas.items(): px[p] = c
    return img, len(trocas)

def colorir_contorno(img, escuro=55, claro=75, fator=0.5):
    """Linha externa preta -> versão escura da cor de dentro (como no Naruto: laranja escuro, azul escuro)."""
    W, H = img.size; px = img.load()
    op = lambda x, y: 0 <= x < W and 0 <= y < H and px[x, y][3] > 128
    trocas = {}
    for y in range(H):
        for x in range(W):
            if not op(x, y) or lum(px[x, y]) >= escuro: continue
            viz = [(dx, dy) for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)) if not op(x - dx, y - dy)]
            if not viz: continue
            cores = [px[x + dx, y + dy] for dx, dy in viz if op(x + dx, y + dy) and lum(px[x + dx, y + dy]) >= claro]
            if not cores: continue
            c = cores[0]
            trocas[(x, y)] = (int(c[0] * fator), int(c[1] * fator), int(c[2] * fator), 255)
    for p, c in trocas.items(): px[p] = c
    return img, len(trocas)

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('tiras', nargs='+'); ap.add_argument('--saida'); ap.add_argument('--backup')
    ap.add_argument('--colorir', action='store_true', help='troca a linha externa preta por um tom escuro da cor de dentro')
    a = ap.parse_args()
    total = 0
    for t in a.tiras:
        im, n = afinar(Image.open(t))
        if a.colorir: im, m = colorir_contorno(im); n += m
        total += n
        if a.saida:
            os.makedirs(a.saida, exist_ok=True); im.save(os.path.join(a.saida, os.path.basename(t)))
        else:
            if a.backup:
                os.makedirs(a.backup, exist_ok=True)
                dst = os.path.join(a.backup, os.path.basename(t))
                if not os.path.exists(dst): shutil.copy2(t, dst)
            im.save(t)
        print(f'{os.path.basename(t)}: {n} px afinados')
    print('total', total)

if __name__ == '__main__':
    main()
