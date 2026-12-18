# FRENTE CENÁRIOS — tira a "cauda espelhada" do fim do chão (juiz 2026-12-05: "tufo de grama invertido/espelhado colado na borda de baixo").
# chao_sem_duplicatas.py completava as linhas que faltavam espelhando o fim das linhas nativas de cabeça para baixo (tufos de capim virados). Aqui as linhas da
# cauda (da última linha nativa até a borda de baixo) são trocadas por linhas do CORPO do chão (deslocadas na horizontal, sem repetir), mantendo o tom médio
# que cada linha já tinha (a vinheta de baixo e a suavização continuam valendo).
# Uso: python tools/cenarios/chao_cauda_natural.py <fase> <chao.png> <linhas_nativas>      (depois: chao_largo.py <fase>)
import os, sys, shutil
import numpy as np
from PIL import Image
fase, nome, n = sys.argv[1], sys.argv[2], int(sys.argv[3])
f = os.path.join(os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..')), 'assets/stages', fase, 'kit', nome)
bk = os.path.join(os.path.dirname(f), '_antigo', nome[:-4] + '_cauda.png'); os.makedirs(os.path.dirname(bk), exist_ok=True)
if not os.path.exists(bk): shutil.copy(f, bk)
im = Image.open(bk); a = np.array(im.convert('RGBA')).astype(float)
W = a.shape[1]; CAL = 34
ini = CAL + n - 2                                   # primeira linha da cauda (2 antes do fim das nativas, para a emenda não ficar à vista)
corpo = list(range(CAL + 28, CAL + n - 8))
for k, y in enumerate(range(ini, a.shape[0])):
    src = a[corpo[(k * 7) % len(corpo)], :, :3]
    src = np.roll(src, (W // 3 + 97 * k) % W, axis=0)
    alvo = a[y, :, :3].mean(axis=0)
    a[y, :, :3] = src * (alvo / (src.mean(axis=0) + 1e-6))[None, :]
Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA').convert(im.mode).save(f)
print(fase, nome, 'cauda trocada a partir da linha', ini, f'({a.shape[0] - ini} linhas)')
