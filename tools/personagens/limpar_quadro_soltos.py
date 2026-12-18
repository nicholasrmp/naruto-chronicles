"""Limpa quadros soltos do PixelLab: mantém só o corpo (maior mancha conectada) e apaga efeitos
desenhados à parte (sangue, clarões, faíscas, riscos de velocidade).

Uso: python tools/personagens/limpar_quadro_soltos.py <pasta> <prefixo> [--quadros 1,2,3] [--min 0.08]
             [--sem-cores branco,vermelho,roxo]
  --min    fração do tamanho da maior mancha abaixo da qual uma mancha solta é apagada (padrão 0.08)
  --sem-cores  apaga também, DENTRO do corpo, pixels dessas cores (clarão grudado no corpo)
Grava por cima, com cópia em <pasta>/_sujos/ na primeira vez.
"""
import argparse, os, shutil
from PIL import Image


def manchas(px, w, h):
    vis = [[False] * w for _ in range(h)]
    out = []
    for y in range(h):
        for x in range(w):
            if vis[y][x] or px[x, y][3] == 0:
                continue
            pilha = [(x, y)]; vis[y][x] = True; m = []
            while pilha:
                cx, cy = pilha.pop(); m.append((cx, cy))
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        nx, ny = cx + dx, cy + dy
                        if 0 <= nx < w and 0 <= ny < h and not vis[ny][nx] and px[nx, ny][3] > 0:
                            vis[ny][nx] = True; pilha.append((nx, ny))
            out.append(m)
    return out


def cor_proibida(rgb, nomes):
    r, g, b = rgb
    if 'branco' in nomes and r > 225 and g > 225 and b > 215:
        return True
    if 'vermelho' in nomes and r > 170 and g < 60 and b < 70:
        return True
    if 'roxo' in nomes and b > 150 and r > 90 and g < 90:
        return True
    return False


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('pasta'); ap.add_argument('prefixo')
    ap.add_argument('--quadros', default='')
    ap.add_argument('--min', type=float, default=0.08)
    ap.add_argument('--sem-cores', default='')
    a = ap.parse_args()
    nomes = set(c for c in a.sem_cores.split(',') if c)
    arqs = sorted(f for f in os.listdir(a.pasta) if f.startswith(a.prefixo + '_') and f[len(a.prefixo) + 1:-4].isdigit())
    if a.quadros:
        quer = set(int(q) for q in a.quadros.split(','))
        arqs = [f for f in arqs if int(f[len(a.prefixo) + 1:-4]) in quer]
    suj = os.path.join(a.pasta, '_sujos'); os.makedirs(suj, exist_ok=True)
    for f in arqs:
        p = os.path.join(a.pasta, f)
        if not os.path.exists(os.path.join(suj, f)):
            shutil.copy2(p, os.path.join(suj, f))
        im = Image.open(p).convert('RGBA'); px = im.load(); w, h = im.size
        if nomes:
            for y in range(h):
                for x in range(w):
                    if px[x, y][3] and cor_proibida(px[x, y][:3], nomes):
                        px[x, y] = (0, 0, 0, 0)
        ms = sorted(manchas(px, w, h), key=len, reverse=True)
        apag = 0
        if ms:
            lim = len(ms[0]) * a.min
            for m in ms[1:]:
                if len(m) < lim:
                    for x, y in m:
                        px[x, y] = (0, 0, 0, 0)
                    apag += len(m)
        im.save(p)
        print(f, 'manchas', len(ms), 'apagados', apag)


if __name__ == '__main__':
    main()
