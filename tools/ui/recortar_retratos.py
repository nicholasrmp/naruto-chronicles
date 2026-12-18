# FRENTE INTERFACE — monta os retratos (busto de frente, 128x128) a partir das folhas de referência que já
# existem em "efeitos personagens/" (fundo magenta, 4 vistas; a da esquerda é a de frente). Só recorta e reduz.
#
# Uso (na raiz):  python tools/ui/recortar_retratos.py <pasta_de_saida> [--aplicar]
#   sem --aplicar: só grava <id>.png na pasta de saída, para conferir.
#   com --aplicar: troca assets/characters/<id>/retrato.png e guarda o antigo em _antigo/retrato_perfil.png.
import glob
import json
import os
import shutil
import sys

from PIL import Image, ImageChops, ImageEnhance

FOLHAS = ['4[1-5]. ref_*.png', '5[35]. ref_*.png']
TAM, FOLGA_TOPO, FRACAO = 128, 8, 0.34   # FRACAO = lado do recorte / altura do corpo


def recortar(caminho):
    im = Image.open(caminho).convert('RGB')
    r, g, b = im.split()
    fundo = ImageChops.multiply(
        ImageChops.multiply(r.point(lambda v: 255 if v > 165 else 0), b.point(lambda v: 255 if v > 165 else 0)),
        g.point(lambda v: 255 if v < 115 else 0))
    mascara = ImageChops.invert(fundo)
    w, h = im.size
    cheias = [mascara.crop((x, 0, x + 1, h)).getbbox() is not None for x in range(w)]
    ini = fim = None
    x = 0
    while x < w:                                   # primeira figura larga da esquerda = vista de frente
        if cheias[x]:
            a = x
            while x < w and cheias[x]:
                x += 1
            if x - a > 60:
                ini, fim = a, x
                break
        x += 1
    figura = mascara.crop((ini, 0, fim, h))
    _, topo, _, base = figura.getbbox()
    altura = base - topo
    cabeca = figura.crop((0, topo, fim - ini, topo + int(altura * 0.14))).getbbox()
    cx = ini + (cabeca[0] + cabeca[2]) / 2
    lado = altura * FRACAO
    y0 = topo - lado * FOLGA_TOPO / TAM
    caixa = (round(cx - lado / 2), round(y0), round(cx + lado / 2), round(y0 + lado))
    rgba = im.convert('RGBA')
    rgba.putalpha(mascara)
    peq = rgba.crop(caixa).resize((TAM, TAM), Image.LANCZOS)
    alfa = peq.getchannel('A').point(lambda v: 255 if v >= 150 else 0)
    viva = ImageEnhance.Color(peq.convert('RGB')).enhance(1.2)            # cores mais cheias, como o retrato de referência
    cor = viva.quantize(colors=32, method=Image.MEDIANCUT, dither=Image.Dither.NONE).convert('RGB')
    saida = cor.convert('RGBA')
    saida.putalpha(alfa)
    # contorno escuro de 1 px (o retrato de referência do jogo tem traço fechado)
    px, a = saida.load(), alfa.load()
    for y in range(TAM):
        for x in range(TAM):
            if a[x, y]:
                continue
            for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                nx, ny = x + dx, y + dy
                if 0 <= nx < TAM and 0 <= ny < TAM and a[nx, ny]:
                    px[x, y] = (20, 14, 16, 255)
                    break
    return saida


def recortar_sprite(caminho):
    """Para quem não tem folha de referência: recorta cabeça e ombros de um quadro que já existe no jogo."""
    im = Image.open(caminho).convert('RGBA')
    w, h = im.size
    if caminho.endswith('parado.png'):
        im = im.crop((0, 0, h, h))                  # primeiro quadro da tira (quadrado)
    x0, topo, x1, base = im.getchannel('A').getbbox()
    cabeca = im.getchannel('A').crop((0, topo, im.width, topo + (base - topo) // 6)).getbbox()
    cx = (cabeca[0] + cabeca[2]) / 2
    if caminho.endswith('vista_frente.png'):        # arte de frente: mesmo enquadramento das folhas de referência
        lado = round((base - topo) * FRACAO)
        y0 = round(topo - lado * FOLGA_TOPO / TAM)
        esq = round(cx - lado / 2)
        peq = im.crop((esq, y0, esq + lado, y0 + lado)).resize((TAM, TAM), Image.LANCZOS)
        peq.putalpha(peq.getchannel('A').point(lambda v: 255 if v >= 150 else 0))
        return peq
    lado = max(32, round((base - topo) * 0.46))
    fator = max(1, TAM // lado)                      # ampliação inteira: o pixel continua nítido
    lado = TAM // fator
    y0 = topo - 2
    corte = im.crop((round(cx - lado / 2), y0, round(cx - lado / 2) + lado, y0 + lado))
    saida = Image.new('RGBA', (TAM, TAM), (0, 0, 0, 0))
    grande = corte.resize((lado * fator, lado * fator), Image.NEAREST)
    saida.paste(grande, ((TAM - grande.width) // 2, TAM - grande.height))
    return saida


def sem_retrato(destino, aplicar):
    with open(os.path.join('data', 'roster.json'), encoding='utf-8') as f:
        roster = json.load(f)['personagens']
    for p in roster:
        pasta = os.path.join('assets', 'characters', p['id'])
        atual = os.path.join(pasta, 'retrato.png')
        fonte = next((c for c in (os.path.join(pasta, '_referencia', 'vista_frente.png'),
                                  os.path.join(pasta, 'parado.png')) if os.path.isfile(c)), None)
        if os.path.isfile(atual) or not fonte:
            continue
        busto = recortar_sprite(fonte.replace(os.sep, '/'))
        busto.save(os.path.join(destino, p['id'] + '.png'))
        if aplicar:
            busto.save(atual)
        print(p['id'], os.path.basename(fonte), 'aplicado' if aplicar else 'previa')


def main():
    destino = sys.argv[1]
    aplicar = '--aplicar' in sys.argv
    os.makedirs(destino, exist_ok=True)
    for padrao in FOLHAS:
        for folha in sorted(glob.glob(os.path.join('efeitos personagens', padrao))):
            pid = os.path.splitext(folha.split('ref_')[1])[0]
            pasta = os.path.join('assets', 'characters', pid)
            atual = os.path.join(pasta, 'retrato.png')
            if not os.path.isfile(atual):
                continue
            busto = recortar(folha)
            busto.save(os.path.join(destino, pid + '.png'))
            if aplicar:
                antigo = os.path.join(pasta, '_antigo', 'retrato_perfil.png')
                os.makedirs(os.path.dirname(antigo), exist_ok=True)
                if not os.path.exists(antigo):
                    shutil.copy2(atual, antigo)
                busto.save(atual)
            print(pid, 'aplicado' if aplicar else 'previa')
    sem_retrato(destino, aplicar)


if __name__ == '__main__':
    main()
