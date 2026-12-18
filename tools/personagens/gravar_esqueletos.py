# Frente 1 — grava esqueletos (resultado do estimate_skeleton) em <saida>/esq/<anim>_<k>.json a partir de linhas compactas lidas da entrada padrão:
#   <anim>_<k> x0 y0 x1 y1 ... x17 y17     (18 juntas na ordem COCO-18 do PixelLab: NOSE NECK RSH REL RWR LSH LEL LWR RHIP RKN RANK LHIP LKN LANK REYE LEYE REAR LEAR)
# uso: python tools/personagens/gravar_esqueletos.py <saida> < linhas.txt
import json, os, sys
LAB = ['NOSE', 'NECK', 'RIGHT SHOULDER', 'RIGHT ELBOW', 'RIGHT ARM', 'LEFT SHOULDER', 'LEFT ELBOW', 'LEFT ARM', 'RIGHT HIP', 'RIGHT KNEE',
       'RIGHT LEG', 'LEFT HIP', 'LEFT KNEE', 'LEFT LEG', 'RIGHT EYE', 'LEFT EYE', 'RIGHT EAR', 'LEFT EAR']
saida = sys.argv[1]; os.makedirs(os.path.join(saida, 'esq'), exist_ok=True); n = 0
for linha in sys.stdin:
    p = linha.split()
    if len(p) != 37: continue
    v = list(map(float, p[1:]))
    json.dump([{'label': LAB[i], 'x': v[2 * i], 'y': v[2 * i + 1]} for i in range(18)], open(os.path.join(saida, 'esq', p[0] + '.json'), 'w')); n += 1
print('gravados', n)
