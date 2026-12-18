# Frente 1 — tapa "furos" (pixels transparentes cercados pelo boneco, sem ligação com o fundo) com a cor opaca vizinha mais comum.
# uso: python tools/personagens/tapar_furos.py <png> [<png> ...]
import sys
from collections import Counter, deque
from PIL import Image
for cam in sys.argv[1:]:
    im = Image.open(cam).convert('RGBA'); W, H = im.size; px = im.load()
    fora = [[False] * W for _ in range(H)]; q = deque()
    for x in range(W):
        for y in (0, H - 1):
            if px[x, y][3] < 128 and not fora[y][x]: fora[y][x] = True; q.append((x, y))
    for y in range(H):
        for x in (0, W - 1):
            if px[x, y][3] < 128 and not fora[y][x]: fora[y][x] = True; q.append((x, y))
    while q:
        x, y = q.popleft()
        for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            a, b = x + dx, y + dy
            if 0 <= a < W and 0 <= b < H and not fora[b][a] and px[a, b][3] < 128: fora[b][a] = True; q.append((a, b))
    n = 0
    for _ in range(8):
        for y in range(H):
            for x in range(W):
                if px[x, y][3] < 128 and not fora[y][x]:
                    viz = [px[x + dx, y + dy][:3] for dx in range(-4, 5) for dy in range(-4, 5)
                           if 0 <= x + dx < W and 0 <= y + dy < H and px[x + dx, y + dy][3] >= 128 and sum(px[x + dx, y + dy][:3]) > 120]
                    if viz: px[x, y] = Counter(viz).most_common(1)[0][0] + (255,); n += 1
    im.save(cam); print(cam.split('/')[-1], 'furos tapados:', n)
