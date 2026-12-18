"""Frente 1 — efeitos do Naruto, rodada 2 (2026-12-15, ajustes da página "Golpes do Naruto"), desenhados em código
(o ChatGPT do navegador do app estava deslogado). Pixel art de bordas duras, paleta curta, sem semitransparência.

  assets/fx/naruto_aura_kyubi.png  — aura da Kyūbi em laço (6 quadros 96x124, âncora base): chakra vermelho-laranja
                                     borbulhando em volta do corpo, ≤ 1,5x a altura do boneco; vai ATRÁS do corpo (fxAura).
  assets/fx/naruto_rasteira.png    — poeira rasteira do giro baixo (7 quadros 128x40, âncora base): arco de terra
                                     varrendo o chão em volta dos pés, nasce → pico → some em tufos.
Uso: python tools/personagens/fx_naruto_rodada2.py
"""
import math, os, random
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SAI = os.path.join(RAIZ, 'assets', 'fx')


def aura():
    """Casca de chakra: máscara cheia em volta do corpo (topo em línguas que sobem) e só a FAIXA da borda pintada
    (distância até o lado de fora), oca por dentro; o chão não conta como borda (nada de laje embaixo)."""
    W, H, N = 96, 124, 6
    cores = [(110, 10, 6), (186, 20, 14), (236, 58, 18), (255, 128, 36)]
    rnd = random.Random(7)
    linguas = [(rnd.uniform(-1, 1), rnd.randrange(N), rnd.uniform(0.6, 1.0)) for _ in range(9)]
    tira = Image.new('RGBA', (W * N, H))
    for t in range(N):
        fase = 2 * math.pi * t / N
        M = [[False] * W for _ in range(H)]
        for y in range(1, H):
            for x in range(1, W - 1):
                nx = (x - W / 2) / 33.0
                ny = (H - 1 - y) / 104.0
                onda = (0.06 * math.sin(nx * 7 + fase * 2 - ny * 9) + 0.05 * math.sin(nx * 13 - fase * 3 + ny * 5)
                        + 0.04 * math.sin(ny * 23 - fase * 4))
                largura = 1.0 - 0.5 * ny ** 1.8 + onda
                if abs(nx) > largura:
                    continue
                topo = 0.88 + onda * 1.5
                for cx, t0, forca in linguas:
                    k = ((t - t0) % N) / N
                    topo += forca * math.sin(math.pi * k) * 0.13 * math.exp(-((nx - cx * 0.6) ** 2) / 0.015)
                if ny <= topo:
                    M[y][x] = True
        # distância (4-vizinhos) até o lado de fora; a linha de baixo do quadro conta como "dentro"
        INF = 99; D = [[INF] * W for _ in range(H)]; fila = []
        for y in range(H):
            for x in range(W):
                if not M[y][x]:
                    D[y][x] = 0; fila.append((x, y))
        for x, y in fila:
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx_, ny_ = x + dx, y + dy
                if 0 <= nx_ < W and 0 <= ny_ < H and D[ny_][nx_] > D[y][x] + 1 and not (y == H - 1 and dy == 0 and False):
                    D[ny_][nx_] = D[y][x] + 1; fila.append((nx_, ny_))
        im = Image.new('RGBA', (W, H)); px = im.load()
        for y in range(H):
            esp = 9 + int(2 * math.sin(y * 0.21 + fase))     # espessura da faixa varia (borbulha)
            for x in range(W):
                d = D[y][x]
                if d == 0 or d > esp:
                    continue
                c = cores[0] if d <= 1 else cores[1] if d <= 3 else cores[2] if d <= 6 else cores[3]
                px[x, y] = c + (255,)
        # bolhas soltas subindo
        for b in range(7):
            r0 = random.Random(100 + b)
            bx = int(W / 2 + r0.uniform(-34, 34)); fb = r0.randrange(N)
            k = ((t + fb) % N) / N
            by = int(H - 24 - k * 92 - r0.uniform(0, 8))
            raio = 2 if k < 0.6 else 1
            for dy in range(-raio, raio + 1):
                for dx in range(-raio, raio + 1):
                    if dx * dx + dy * dy <= raio * raio and 1 <= bx + dx < W - 1 and 1 <= by + dy < H:
                        px[bx + dx, by + dy] = (cores[1] if dx * dx + dy * dy == raio * raio else cores[3]) + (255,)
        tira.paste(im, (t * W, 0))
    tira.save(os.path.join(SAI, 'naruto_aura_kyubi.png'))
    return W, H, N


def rasteira():
    W, H, N = 128, 40, 7
    cores = [(96, 66, 38), (150, 108, 64), (200, 160, 104), (236, 214, 166)]
    tira = Image.new('RGBA', (W * N, H))
    # quadro → (abertura do arco 0..1, dissipação 0..1)
    passos = [(0.25, 0), (0.55, 0), (0.85, 0), (1.0, 0.0), (1.0, 0.35), (1.0, 0.65), (1.0, 0.9)]
    for t, (ab, dis) in enumerate(passos):
        im = Image.new('RGBA', (W, H)); px = im.load()
        cx, base = W / 2, H - 3
        for y in range(H):
            for x in range(W):
                # arco achatado (elipse do giro vista de lado) – meia-lua rente ao chão
                nx = (x - cx) / 58.0; ny = (base - 9 - y) / 11.0
                r = math.hypot(nx, ny * 1.0)
                ang = math.atan2(ny, nx)   # 0 = frente, pi = trás
                # o arco cresce da frente para trás conforme `ab`
                if (ang % (2 * math.pi)) > 2 * math.pi * ab + 0.2:
                    continue
                esp = 0.20 * (1 - dis * 0.6)
                dd = abs(r - 0.82)
                ruido = 0.05 * math.sin(x * 0.9 + t * 1.7) + 0.04 * math.sin(x * 0.37 - y * 0.8)
                if dd > esp + ruido:
                    continue
                # parte-se em tufos ao sumir
                if dis > 0 and (math.sin(x * 0.45 + y * 0.3) + 1) / 2 < dis * 0.95:
                    continue
                v = 1 - dd / (esp + 0.0001)
                c = cores[3] if v > 0.7 else cores[2] if v > 0.4 else cores[1]
                px[x, y] = c + (255,)
        # tufos de terra levantados (dissipação)
        rr = random.Random(3)
        for k in range(10):
            bx = int(cx + rr.uniform(-54, 54)); by = int(base - rr.uniform(0, 10) - dis * 10)
            raio = 2 if dis < 0.5 else 1
            if t < 2 and abs(bx - cx) > 30 * ab:
                continue
            for dy in range(-raio, raio + 1):
                for dx in range(-raio, raio + 1):
                    if dx * dx + dy * dy <= raio * raio and 0 < bx + dx < W - 1 and 0 < by + dy < H - 1:
                        px[bx + dx, by + dy] = (cores[2] if dy < 0 else cores[1]) + (255,)
        # contorno escuro de 1 px por fora
        cont = []
        for y in range(1, H - 1):
            for x in range(1, W - 1):
                if px[x, y][3] == 0 and any(px[x + dx, y + dy][3] and px[x + dx, y + dy][:3] != cores[0]
                                            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                    cont.append((x, y))
        for p in cont:
            px[p] = cores[0] + (255,)
        tira.paste(im, (t * W, 0))
    tira.save(os.path.join(SAI, 'naruto_rasteira.png'))
    return W, H, N


if __name__ == '__main__':
    print('aura', aura()); print('rasteira', rasteira())
