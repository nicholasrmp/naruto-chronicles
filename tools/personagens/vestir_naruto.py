# Frente 1 — "vestir o boneco do Naruto": novos ninjas no MESMO estilo do Naruto do jogo (decisão do usuário, 2026-12-03).
# O PixelLab edit_image (modo referência) redesenha cada quadro da guarda do Naruto como outro ninja, mantendo pose, proporção e traço.
#
#   python tools/personagens/vestir_naruto.py preparar <id> "<referência 4 vistas.png>" [--vista 1]
#       -> <saida>/naruto_q0..q7.png (quadros 128x128 da guarda do Naruto, mesmo recorte para todos)
#       -> <saida>/ref_perfil.png (vista de perfil olhando para a direita, sem o magenta, 256x256)
#   RECEITA (2026-12-03, ~13 gerações por ninja; a de 3 chamadas de edit_image dava estalos no laço):
#     1) edit_image(image_urls=[naruto_q0, naruto_q3, naruto_q5], reference_image_url=ref_perfil, description=...)  (10 gerações)
#        -> escolha o melhor dos 3 e salve como <saida>/<id>_bruto.png
#     2) python tools/personagens/vestir_naruto.py base <id>   -> <saida>/<id>_base.png (alfa 0/255, pretos -> contorno do Naruto)
#        (se escolheu o quadro q3 ou q5, use --quadro 3/5 no passo 3)
#     3) animate_with_skeleton_v3(first_frame_url=<id>_base, view="side", direction="east",
#        first_frame_keypoints = esqueleto_guarda_naruto.json quadros[0], keypoints = quadros[1..7] + quadros[0])   (3 gerações)
#        -> salve os 8 quadros como <saida>/<id>_q0.png .. _q7.png (q0 = o 1º devolvido)
#   (A receita antiga, edit_image em todos os quadros, também cai no "montar".)
#   ADULTOS (maiores que as crianças, pedido do usuário): use como entrada do passo 1 o Naruto ESTICADO ×1,3 do pescoço para baixo
#   (adulto_q0..q7.png, ~101 px, mesma cabeça) e no passo 3 os esqueletos de tools/personagens/esqueleto_guarda_adulto.json.
#   Os quadros adulto_q0..q7.png estão em tools/personagens/vestir_base/ (Kakashi: 13 gerações, bom na conferência de 2026-12-03).
#   python tools/personagens/vestir_naruto.py montar <id>
#       -> assets/characters/<id>/_referencia/parado_tira_estilo_naruto.png (8 x 160x128, pés em y=124 como o Naruto)
#       -> assets/characters/<id>/_referencia/estilo_naruto_quadros/ (os 8 quadros brutos)
#       -> <saida>/<id>_lado_a_lado.png (Naruto em cima, ninja embaixo, 3x) e <id>_naruto.gif
#       -> imprime medidas: altura, saturação média, luminância do contorno, cores, diferença entre quadros e do laço
# <saida> = scratchpad/vestir/<id> (ou --saida).
import argparse, os, statistics
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SCRATCH = r'C:/Users/Niczin/AppData/Local/Temp/claude/64ac18a7124fb2f4/483d8c89-6073-4b22-a803-3f8c1bb4e932/scratchpad/vestir'
NARUTO = os.path.join(RAIZ, 'assets', 'characters', 'naruto', 'parado.png')
GRAMA = (79, 107, 69, 255)
CX = 80          # centro do recorte de 128 dentro do quadro de 160 do Naruto (x 16..144)
PE = 124         # linha dos pés do Naruto (bbox inferior exclusivo)


def quadros_naruto():
    im = Image.open(NARUTO).convert('RGBA')
    return [im.crop((q * 160, 0, q * 160 + 160, 128)) for q in range(im.width // 160)]


def preparar(pid, ref, saida, vista):
    os.makedirs(saida, exist_ok=True)
    for q, f in enumerate(quadros_naruto()):
        f.crop((CX - 64, 0, CX + 64, 128)).save(os.path.join(saida, f'naruto_q{q}.png'))
    im = Image.open(ref).convert('RGBA'); px = im.load(); W, H = im.size
    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            if r > 180 and b > 180 and g < 110: px[x, y] = (0, 0, 0, 0)     # fundo magenta
    q = im.crop((W * vista // 4, 0, W * (vista + 1) // 4, H))
    # só a maior figura do quarto (descarta sobras das vistas vizinhas nas bordas)
    a = q.getchannel('A'); cols = [any(a.getpixel((x, y)) for y in range(0, q.height, 3)) for x in range(q.width)]
    blocos, ini = [], None
    for x, c in enumerate(cols + [False]):
        if c and ini is None: ini = x
        if not c and ini is not None: blocos.append((ini, x)); ini = None
    x0, x1 = max(blocos, key=lambda b: b[1] - b[0])
    q = q.crop((x0, 0, x1, q.height)); q = q.crop(q.getchannel('A').getbbox())
    s = 240 / q.height; q = q.resize((max(1, round(q.width * s)), 240), Image.LANCZOS)
    c = Image.new('RGBA', (256, 256), (0, 0, 0, 0)); c.alpha_composite(q, ((256 - q.width) // 2, 8))
    c.save(os.path.join(saida, 'ref_perfil.png'))
    print('ok:', saida, 'perfil', q.size)


CONTORNO = (11, 10, 28, 255)   # cor do contorno do Naruto


def base(pid, saida):
    f = Image.open(os.path.join(saida, f'{pid}_bruto.png')).convert('RGBA'); px = f.load(); n = 0
    for y in range(f.height):
        for x in range(f.width):
            r, g, b, a = px[x, y]
            if a < 128: px[x, y] = (0, 0, 0, 0); continue
            if max(r, g, b) < 22: px[x, y] = CONTORNO; n += 1
            else: px[x, y] = (r, g, b, 255)
    f.save(os.path.join(saida, f'{pid}_base.png'))
    print(f'base ok: {n} pixels de contorno trocados para {CONTORNO[:3]}')


def medir(f):
    px = [c for c in f.getdata() if c[3] == 255]
    a = f.getchannel('A'); W, H = f.size; borda = []
    for y in range(H):
        for x in range(W):
            if a.getpixel((x, y)) == 255 and any(not (0 <= x + dx < W and 0 <= y + dy < H) or a.getpixel((x + dx, y + dy)) == 0
                                                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1))):
                borda.append(sum(f.getpixel((x, y))[:3]) / 3)
    sat = statistics.mean([(max(c[:3]) - min(c[:3])) / (max(c[:3]) or 1) for c in px])
    b = a.getbbox()
    return {'altura': b[3] - b[1], 'largura': b[2] - b[0], 'sat': round(sat, 2), 'contorno': round(statistics.mean(borda), 1), 'cores': len(set(px))}


def diff(a, b):
    A, B = a.getchannel('A'), b.getchannel('A')
    return sum(1 for p, q in zip(A.getdata(), B.getdata()) if (p > 0) != (q > 0))


def montar(pid, saida):
    destino = os.path.join(RAIZ, 'assets', 'characters', pid, '_referencia')
    brutos = os.path.join(destino, 'estilo_naruto_quadros'); os.makedirs(brutos, exist_ok=True)
    tira = Image.new('RGBA', (160 * 8, 128), (0, 0, 0, 0)); qs = []
    for q in range(8):
        f = Image.open(os.path.join(saida, f'{pid}_q{q}.png')).convert('RGBA')
        f.save(os.path.join(brutos, f'{pid}_q{q}.png'))
        f.putalpha(f.getchannel('A').point(lambda v: 255 if v >= 128 else 0))   # alfa só 0/255
        b = f.getchannel('A').getbbox()
        c = Image.new('RGBA', (160, 128), (0, 0, 0, 0))   # o skeleton-v3 pode devolver tela maior que 128: centra pela tela
        c.paste(f, (CX - f.width // 2, PE - b[3]), f)
        tira.alpha_composite(c, (q * 160, 0)); qs.append(c)
    tira.save(os.path.join(destino, 'parado_tira_estilo_naruto.png'))
    nar = quadros_naruto()
    s = Image.new('RGBA', (160 * 8 * 3, 128 * 2 * 3), GRAMA)
    for q in range(8):
        s.alpha_composite(nar[q].resize((480, 384), Image.NEAREST), (q * 480, 0))
        s.alpha_composite(qs[q].resize((480, 384), Image.NEAREST), (q * 480, 384))
    s.save(os.path.join(saida, f'{pid}_lado_a_lado.png'))
    fr = []
    for q in range(8):
        c = Image.new('RGBA', (320, 128), GRAMA); c.alpha_composite(nar[q], (0, 0)); c.alpha_composite(qs[q], (160, 0))
        fr.append(c.resize((960, 384), Image.NEAREST).convert('P', palette=Image.ADAPTIVE))
    fr[0].save(os.path.join(saida, f'{pid}_naruto.gif'), save_all=True, append_images=fr[1:], duration=110, loop=0)
    fr[0].save(os.path.join(destino, 'parado_estilo_naruto_comparacao.gif'), save_all=True, append_images=fr[1:], duration=110, loop=0)
    mn, mp = medir(nar[0]), medir(qs[0])
    viz = [diff(qs[i], qs[i + 1]) for i in range(7)]; laco = diff(qs[7], qs[0])
    print(f'Naruto  {mn}')
    print(f'{pid:7s} {mp}')
    print(f'diferença entre vizinhos {min(viz)}–{max(viz)} · laço {laco} · pés em y={PE} em todos')


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('acao', choices=['preparar', 'base', 'montar']); ap.add_argument('id'); ap.add_argument('ref', nargs='?')
    ap.add_argument('--vista', type=int, default=1, help='qual das 4 vistas é o perfil olhando para a direita (0 frente, 1 perfil dir.)')
    ap.add_argument('--saida')
    a = ap.parse_args()
    saida = a.saida or os.path.join(SCRATCH, a.id)
    if a.acao == 'preparar': preparar(a.id, a.ref, saida, a.vista)
    elif a.acao == 'base': base(a.id, saida)
    else: montar(a.id, saida)
