# FRENTE CENÁRIOS — calçada e chão andável como UMA imagem só (usuário, 2026-12-05: "a calçada é uma textura repetida do chão andável; devem ser a mesma imagem,
# senão causa essas coisas feias de repetição").
# Antes: as 34 linhas da calçada eram linhas do chão andável deslocadas/escurecidas (cópia) e a cauda do chão era completada com linhas repetidas.
# Agora: as 149 linhas (calçada + andável, y 198–347) são SINTETIZADAS de uma vez, por remendos de textura ("image quilting"): remendos de 20×20 px escolhidos ao acaso
# na textura nativa da âncora (kit/_antigo/<nome>_dup.png, sem as linhas duplicadas e sem a faixa de sombra do topo), emendados com 5 px de sobreposição pelo menor erro.
# Nenhuma linha nem região se repete; a calçada nasce do mesmo processo que o chão, sem emenda entre os dois. O tom por linha (perfil de brilho: mais escuro junto
# ao paredão, vinheta embaixo) vem do chão atual e é aplicado depois; a beirada (13 linhas de baixo) fica como está.
# Uso: python tools/cenarios/chao_uma_imagem.py <fase> <chao.png> [semente]     (refaça chao_largo.py e borda_chao.py depois)
import os, sys, shutil
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter1d
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
fase, nome = sys.argv[1], sys.argv[2]
rng = np.random.default_rng(int(sys.argv[3]) if len(sys.argv) > 3 else 11)
K = os.path.join(RAIZ, 'assets/stages', fase, 'kit'); f = os.path.join(K, nome)
ant = os.path.join(K, '_antigo'); os.makedirs(ant, exist_ok=True)
bk_antes = os.path.join(ant, nome[:-4] + '_antes_quilt.png')
if not os.path.exists(bk_antes): shutil.copy(f, bk_antes)
atual = np.array(Image.open(bk_antes).convert('RGBA')).astype(float)             # perfil de tom e beirada
dup = np.array(Image.open(os.path.join(ant, nome[:-4] + '_dup.png')).convert('RGB')).astype(float)
CAL, AND, BEI = 34, 115, 13; HS = CAL + AND; W = atual.shape[1]
# textura nativa: linhas do chão andável sem duplicatas (volta ao tom nativo das 3 primeiras linhas)
and_ = dup[CAL:CAL + AND].copy()
for j, k in enumerate((0.85, 0.90, 0.95)): and_[j] = and_[j] / k
nat = [and_[0]] + [and_[y] for y in range(1, AND) if np.abs(and_[y] - and_[y - 1]).sum() != 0]
nat = np.array(nat)[14:]                                                         # sem as 14 linhas de sombra/capim do paredão
med = nat.mean(axis=1, keepdims=True)
D = nat / (med + 1e-6)                                                           # só o detalhe (razão ao tom da linha)
hs, ws = D.shape[:2]
B, O = 20, 5; P = B - O
# perfil de tom por linha (suave) vindo do chão atual
perfil = atual[:HS, :, :3].mean(axis=1); perfil = gaussian_filter1d(perfil, 5, axis=0, mode='nearest')
out = np.ones((HS + B, W + B, 3))
done = np.zeros((HS + B, W + B), bool)
NC = 500
for y0 in range(0, HS, P):
    for x0 in range(0, W, P):
        sy = rng.integers(0, hs - B + 1, NC); sx = rng.integers(0, ws - B + 1, NC)
        cand = np.stack([D[a:a + B, b:b + B] for a, b in zip(sy, sx)])           # (NC,B,B,3)
        erro = np.zeros(NC)
        if x0 > 0: erro += ((cand[:, :, :O] - out[y0:y0 + B, x0:x0 + O][None]) ** 2).sum((1, 2, 3))
        if y0 > 0: erro += ((cand[:, :O, :] - out[y0:y0 + O, x0:x0 + B][None]) ** 2).sum((1, 2, 3))
        if x0 == 0 and y0 == 0: erro = rng.random(NC)
        i = np.argsort(erro)[rng.integers(0, 3)]
        bl = cand[i].copy()
        m = np.ones((B, B)); 
        if x0 > 0: m[:, :O] = np.minimum(m[:, :O], np.linspace(0.1, 1, O)[None, :])
        if y0 > 0: m[:O, :] = np.minimum(m[:O, :], np.linspace(0.1, 1, O)[:, None])
        reg = out[y0:y0 + B, x0:x0 + B]; hh, ww = reg.shape[:2]
        mm = m[:hh, :ww, None]; ya = done[y0:y0 + B, x0:x0 + B][..., None]
        out[y0:y0 + B, x0:x0 + B] = np.where(ya, reg * (1 - mm) + bl[:hh, :ww] * mm, bl[:hh, :ww])
        done[y0:y0 + B, x0:x0 + B] = True
sint = out[:HS, :W] * perfil[:, None, :]
novo = atual.copy(); novo[:HS, :, :3] = sint
Image.fromarray(novo.clip(0, 255).astype(np.uint8), 'RGBA').convert(Image.open(f).mode).save(f)
print(fase, nome, 'sintetizado', HS, 'x', W, '| fonte nativa', hs, 'linhas')
