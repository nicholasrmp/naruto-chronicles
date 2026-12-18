# Frente 1 — prévia do desgaste (sujeira/sangue) fora do jogo, com o MESMO código de src/combat/Desgaste.js (via Node).
# uso: python previa_desgaste.py <id> <folha> <quadro> <saida.png> [escala]
#   ex.: python previa_desgaste.py naruto parado 2 previa.png 4
# Gera uma linha com o quadro limpo, nível 1 e nível 2.
import json, os, subprocess, sys, tempfile, shutil
from PIL import Image

pid, folha, quadro, saida = sys.argv[1], sys.argv[2], int(sys.argv[3]), sys.argv[4]
esc = int(sys.argv[5]) if len(sys.argv) > 5 else 4
raiz = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
d = json.load(open(os.path.join(raiz, 'data', 'characters', f'{pid}.json'), encoding='utf-8'))
f = d['folhas'][folha]
fw, fh = f['larguraQuadro'], f['alturaQuadro']
img = Image.open(os.path.join(raiz, f['imagem'])).convert('RGBA')
q = img.crop((quadro * fw, 0, quadro * fw + fw, fh))

tmp = tempfile.mkdtemp()
try:
    shutil.copy(os.path.join(raiz, 'src', 'combat', 'Desgaste.js'), os.path.join(tmp, 'desgaste.mjs'))
    open(os.path.join(tmp, 'q.rgba'), 'wb').write(q.tobytes())
    js = f"""
import {{ sujarPixels, hashTexto }} from './desgaste.mjs';
import fs from 'fs';
const base = fs.readFileSync('q.rgba');
for (const n of [1, 2]) {{
  const px = new Uint8ClampedArray(base);
  sujarPixels(px, {fw}, {fh}, {fw}, {fh}, n, hashTexto({json.dumps(pid)}));
  fs.writeFileSync('q' + n + '.rgba', px);
}}
"""
    open(os.path.join(tmp, 'rodar.mjs'), 'w').write(js)
    subprocess.run(['node', 'rodar.mjs'], cwd=tmp, check=True)
    ims = [q] + [Image.frombytes('RGBA', (fw, fh), open(os.path.join(tmp, f'q{n}.rgba'), 'rb').read()) for n in (1, 2)]
finally:
    shutil.rmtree(tmp, ignore_errors=True)

bb = q.getbbox()
corte = (max(0, bb[0] - 6), max(0, bb[1] - 4), min(fw, bb[2] + 6), fh)
cw, ch = corte[2] - corte[0], corte[3] - corte[1]
tela = Image.new('RGBA', (cw * 3 + 8, ch), (60, 82, 66, 255))
for i, im in enumerate(ims):
    tela.alpha_composite(im.crop(corte), (i * (cw + 4), 0))
tela.resize((tela.width * esc, tela.height * esc), Image.NEAREST).save(saida)
print('ok', saida)
