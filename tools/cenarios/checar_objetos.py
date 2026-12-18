# FRENTE CENÁRIOS — medição objetiva de itens de cenário (PNG com transparência), usada pelos revisores.
#
# Uso (na raiz do projeto):
#   python tools/cenarios/checar_objetos.py <pasta_ou_png> [...] [--paleta assets/stages/<fase>/kit/paleta.json]
#          [--ancora assets/stages/<fase>/ancora/<escolhida>.png] [--saida pasta/para/relatorio]
#
# Para cada PNG mede e aponta (ALERTA = olhar com atenção; não é veredito):
#   tamanho e altura útil (px e em alturas do lutador de 92 px)
#   corte_reto      borda do objeto cortada em linha reta (objeto “fatiado” pela borda da imagem gerada)
#   halo            pixels semitransparentes ou franja clara em volta do recorte
#   riscos_1px      traços de 1 px de espessura (restos de horizonte/linhas do fundo da referência)
#   sujeira         pedacinhos soltos longe do corpo principal
#   fundo_grudado   pixels com cor de mar/céu/névoa dentro do objeto (sobra do fundo da referência)
#   fora_paleta     % de pixels longe da paleta da fase
#   contorno_preto  % da borda do objeto em quase-preto (cenário deve ter pouco)
#   saturacao       saturação média comparada com a âncora (destoa se muito acima)
#   base            quanto da última faixa de linhas está ocupada (objeto sem apoio = “flutua”)
# Gera <saida>/relatorio.json e <saida>/contato.png (cada item sobre cinza médio, com o Naruto em escala).
import sys, os, json, glob
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage

RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
LUTADOR = 92

def arg(nome, padrao=None):
    return sys.argv[sys.argv.index(nome) + 1] if nome in sys.argv else padrao

def hexrgb(h): return [int(h[i:i + 2], 16) for i in (1, 3, 5)]

def medir(caminho, paleta, ref_sat):
    im = np.array(Image.open(caminho).convert('RGBA')).astype(int)
    a = im[..., 3]; rgb = im[..., :3]
    m = a > 0
    if not m.any():
        return {'arquivo': caminho, 'erro': 'imagem vazia'}
    ys, xs = np.where(m)
    y0, y1, x0, x1 = ys.min(), ys.max(), xs.min(), xs.max()
    mc = m[y0:y1 + 1, x0:x1 + 1]; H, W = mc.shape
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    lum = (r + g + b) / 3; sat = rgb.max(2) - rgb.min(2)
    alertas = []
    camada = bool((a == 255).all())          # imagem toda opaca = camada (mar, chão, mureta), não objeto recortado
    res = {'arquivo': os.path.relpath(caminho, RAIZ).replace('\\', '/'), 'tipo': 'camada' if camada else 'objeto', 'imagem': list(im.shape[1::-1]),
           'util_px': [int(W), int(H)], 'altura_lutadores': round(H / LUTADOR, 2)}
    # corte reto: coluna/linha da borda da caixa útil com trecho contínuo grande de pixels opacos
    def maior_run(v):
        best = cur = 0
        for t in v:
            cur = cur + 1 if t else 0; best = max(best, cur)
        return best
    cortes = {'esq': maior_run(mc[:, 0]) / H, 'dir': maior_run(mc[:, -1]) / H, 'topo': maior_run(mc[0, :]) / W}
    res['corte_reto'] = {k: round(v, 2) for k, v in cortes.items()}
    if not camada and (max(cortes['esq'], cortes['dir']) > 0.45 or cortes['topo'] > 0.6):
        alertas.append('corte reto na borda (objeto pode estar fatiado)')
    # halo: semitransparência e franja clara (pixel da borda bem mais claro que o vizinho de dentro)
    semi = int(((a > 0) & (a < 255)).sum())
    borda = m & ~ndimage.binary_erosion(m)
    dentro = ndimage.binary_erosion(m)
    lum_dentro = ndimage.uniform_filter(np.where(dentro, lum, 0).astype(float), 3) / np.maximum(ndimage.uniform_filter(dentro.astype(float), 3), 1e-6)
    franja = borda & dentro.__invert__() & (lum - lum_dentro > 60) & (ndimage.uniform_filter(dentro.astype(float), 3) > 0)
    res['halo'] = {'semitransparentes': semi, 'franja_clara_%': round(100 * franja.sum() / max(borda.sum(), 1), 1)}
    if semi > 0.02 * m.sum() or res['halo']['franja_clara_%'] > 8:
        alertas.append('halo de recorte')
    # riscos de 1 px
    abre = ndimage.binary_opening(m, structure=np.ones((2, 1))) & ndimage.binary_opening(m, structure=np.ones((1, 2)))
    finos = m & ~abre
    lab_f, nf = ndimage.label(finos, structure=np.ones((3, 3)))
    compr = [max(sl[0].stop - sl[0].start, sl[1].stop - sl[1].start) for sl in ndimage.find_objects(lab_f)] if nf else []
    riscos = [c for c in compr if c >= 10]
    res['riscos_1px'] = len(riscos)
    if riscos: alertas.append(f'{len(riscos)} risco(s) de 1 px (maior {max(riscos)} px)')
    # sujeira: componentes pequenos longe do principal
    lab, n = ndimage.label(m, structure=np.ones((3, 3)))
    tam = ndimage.sum(m, lab, range(1, n + 1)) if n else []
    pequenos = int(sum(1 for t in tam if t < 0.005 * m.sum())) if n else 0
    res['componentes'] = int(n); res['sujeira'] = pequenos
    if pequenos >= 3: alertas.append(f'{pequenos} pedacinhos soltos')
    # fundo grudado: cor de mar/céu/névoa (verde-azulado ou branco-azulado frio) em quantidade
    mar = m & (g > r + 25) & (b > r + 20)
    nevoa = m & (lum > 190) & (b >= r) & (sat < 30)
    res['fundo_grudado_%'] = round(100 * (mar.sum()) / m.sum(), 1)
    res['nevoa_clara_%'] = round(100 * nevoa.sum() / m.sum(), 1)
    if not camada and res['fundo_grudado_%'] > 4: alertas.append('pixels com cor de mar/céu dentro do objeto (fundo grudado?)')
    # paleta
    if paleta is not None:
        px = rgb[m].astype(float)
        d = np.sqrt(((px[:, None, :] - paleta[None, :, :]) ** 2).sum(2)).min(1)
        res['fora_paleta_%'] = round(100 * float((d > 30).mean()), 1); res['dist_media_paleta'] = round(float(d.mean()), 1)
        if res['fora_paleta_%'] > 35: alertas.append('muitas cores fora da paleta da fase')
    # contorno: escuro "da cor" (marrom/azulado, como a tábua da âncora) é estilo; preto NEUTRO é o que destoa
    escuro = borda & (lum < 50)
    preto_neutro = escuro & (np.abs(r - b) < 10) & (np.abs(r - g) < 10) & (lum < 40)
    res['contorno_escuro_%'] = round(100 * float(escuro.sum()) / max(borda.sum(), 1), 1)
    res['contorno_preto_%'] = round(100 * float(preto_neutro.sum()) / max(borda.sum(), 1), 1)
    if not camada and res['contorno_preto_%'] > 25: alertas.append('contorno preto neutro (cenário deve usar contorno da cor da sombra)')
    # saturação
    res['saturacao_media'] = round(float(sat[m].mean()), 1)
    if ref_sat and res['saturacao_media'] > ref_sat * 1.8: alertas.append('bem mais saturado que a âncora (pode destoar)')
    # base (apoio)
    base = mc[-3:].any(0).mean()
    res['base_%'] = round(100 * float(base), 1)
    if not camada and base < 0.15: alertas.append('quase sem base (pode parecer flutuando)')
    res['alertas'] = alertas
    return res

def main():
    alvos = [a for i, a in enumerate(sys.argv[1:], 1) if not a.startswith('--') and sys.argv[i - 1] not in ('--paleta', '--ancora', '--saida')]
    arquivos = []
    for a in alvos:
        p = a if os.path.isabs(a) else os.path.join(RAIZ, a)
        arquivos += sorted(glob.glob(os.path.join(p, '*.png'))) if os.path.isdir(p) else [p]
    arquivos = [f for f in arquivos if not os.path.basename(f).startswith('_')]
    pal = arg('--paleta'); paleta = None
    if pal:
        paleta = np.array([hexrgb(h) for h in json.load(open(os.path.join(RAIZ, pal) if not os.path.isabs(pal) else pal, encoding='utf-8'))['paleta']], float)
    ref_sat = None
    anc = arg('--ancora')
    if anc:
        A = np.array(Image.open(os.path.join(RAIZ, anc) if not os.path.isabs(anc) else anc).convert('RGB')).astype(int)
        ref_sat = float((A.max(2) - A.min(2)).mean())
    saida = arg('--saida', os.path.join(RAIZ, 'tools/cenarios/_relatorio_objetos'))
    os.makedirs(saida, exist_ok=True)
    res = [medir(f, paleta, ref_sat) for f in arquivos]
    json.dump({'saturacao_ancora': ref_sat, 'itens': res}, open(os.path.join(saida, 'relatorio.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    # folha de contato
    nar = None
    pn = os.path.join(RAIZ, 'assets/characters/naruto/parado.png')
    if os.path.exists(pn): nar = Image.open(pn).convert('RGBA').crop((0, 0, 160, 128))
    ims = [Image.open(f).convert('RGBA') for f in arquivos]
    if ims:
        alt = max(max(i.height for i in ims), 128) + 30
        larg = sum(max(i.width, 60) + 70 for i in ims) + 20
        folha = Image.new('RGBA', (larg, alt), (128, 132, 136, 255)); d = ImageDraw.Draw(folha); x = 10
        for f, im in zip(arquivos, ims):
            if nar: folha.alpha_composite(nar, (x - 60, alt - 24 - 124))
            folha.alpha_composite(im, (x + 30, alt - 24 - im.height))
            d.line((x, alt - 24, x + max(im.width, 60) + 60, alt - 24), fill=(60, 60, 60, 255))
            d.text((x + 30, alt - 20), os.path.basename(f), fill=(255, 255, 255, 255))
            x += max(im.width, 60) + 70
        folha.save(os.path.join(saida, 'contato.png'))
    for r in res:
        print(f"{r['arquivo']}: {r.get('util_px')} = {r.get('altura_lutadores')} lutador(es); alertas: {r.get('alertas') or 'nenhum'}")
    print('relatório:', os.path.join(saida, 'relatorio.json'))

if __name__ == '__main__':
    main()
