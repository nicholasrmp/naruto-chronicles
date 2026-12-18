"""FRENTE 5 — monta a fase 7, Arena da Torre, a partir das imagens do ChatGPT (efeitos cenarios/arena_torre_*.png).
Peças da parede (fundo magenta abaixo da base) → reduzidas para a base do degrau ficar em y=BASE, emendadas lado a lado, paleta única.
Saída em assets/stages/arena_torre/: parede.png (camada do meio, rolagem 1), chao.png (piso, repete), e o que mais o JSON pedir.
Uso: python tools/cenarios/montar_arena_torre.py"""
import json
import os
import sys

import numpy as np
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ORIG = os.path.join(RAIZ, 'efeitos cenarios')
SAIDA = os.path.join(RAIZ, 'assets', 'stages', 'arena_torre')
BASE = 206          # y (tela) do pé do degrau de pedra
CORES = 64          # paleta da parede
EMENDA = 10         # px (já reduzidos) de mistura entre peças vizinhas

PECAS = ['arena_torre_esquerda', 'arena_torre_centro', 'arena_torre_direita']


def versao(nome):
    """última versão _vN existente da peça."""
    vs = [f for f in os.listdir(ORIG) if f.startswith(nome + '_v') and f.endswith('.png')]
    if not vs:
        return None
    vs.sort(key=lambda f: int(f[len(nome) + 2:-4]))
    return os.path.join(ORIG, vs[-1])


def magenta(a):
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    return (r > 170) & (b > 170) & (g < 110)


def base_da_parede(a):
    """primeira linha (de cima) que é quase toda magenta."""
    frac = magenta(a).mean(1)
    for y in range(a.shape[0] // 3, a.shape[0]):
        if frac[y] > 0.97:
            return y
    raise SystemExit('não achei a base magenta')


# Ajustes por peça, em px da imagem ORIGINAL do ChatGPT (juízes, rodada 1):
#  "sacada": ergue a sacada só no trecho x0..x1 (um pilar inteiro na borda x1 esconde a costura): a faixa janelas+grade (y_topo..y_viga)
#            é comprimida para y_topo..y_novo e o térreo esticado até o degrau, para a porta passar de ~78 para ~100 px (REGRAS: 105–110).
#  "corte":  (x0, x1) recorte da peça, para cada emenda cair no meio de um pilar.
AJUSTES = {
    'arena_torre_esquerda_v3': {'sacada': {'x0': 0, 'x1': 1282, 'y_topo': 60, 'y_viga': 337, 'y_novo': 250, 'cap': 30, 'y_fix': 405},
                                'corte': (0, 1470)},
    'arena_torre_centro_v1': {'corte': (188, 1481)},
    # direita (juízes, rodada 2): sacada na altura original (sem esticar os capitéis; a plateia fica abaixo da barra do chefe)
    'arena_torre_direita_v2': {
                               'corte': (285, 1673)},
}


def erguer_sacada(im, yb, x0, x1, y_topo, y_viga, y_novo, cap=30, y_fix=400):
    """janelas+grade (y_topo..y_viga) comprimidas para y_topo..y_novo; a viga e os capitéis (cap px) sobem inteiros;
    de lá até y_fix estica (tábuas, fustes, topo da porta); abaixo de y_fix (manga, placar, degrau) não muda."""
    a = np.array(im)
    ys = np.arange(yb)
    src = np.round(np.interp(ys, [0, y_topo, y_novo, y_novo + cap, y_fix, yb - 1],
                             [0, y_topo, y_viga, y_viga + cap, y_fix, yb - 1])).astype(int)
    a[:yb, x0:x1] = a[src, x0:x1]
    return Image.fromarray(a)


def reduzir(caminho, aj=None):
    im = Image.open(caminho).convert('RGB')
    a = np.array(im)
    yb = base_da_parede(a)
    aj = aj or {}
    if aj.get('sacada'):
        im = erguer_sacada(im, yb, **aj['sacada'])
    if aj.get('corte'):
        x0, x1 = aj['corte']
        im = im.crop((x0, 0, x1, im.height))
    s = BASE / yb
    w = round(im.width * s)
    parte = im.crop((0, 0, im.width, yb)).resize((w, BASE), Image.LANCZOS)
    return parte, s


def manga(a, col):
    """topo e pé da manga verde-azulada numa coluna (linhas > 110)."""
    c = a[:, col].astype(int)
    m = (c[:, 1] > c[:, 0] + 12) & (c[:, 2] > c[:, 0] + 5) & (np.arange(len(c)) > 120) & (np.arange(len(c)) < 200)   # só a faixa da manga: nem o peitoril verde das janelas nem o degrau
    ys = np.where(m)[0]
    return (int(ys.min()), int(ys.max())) if len(ys) else None


def casar_manga(esq, dir_, alcance=180):
    """entorta só a faixa da manga no começo da peça da direita para o topo/pé baterem com o fim da peça da esquerda."""
    a, b = np.array(esq), np.array(dir_)
    m1, m2 = manga(a, a.shape[1] - 4), manga(b, 3)
    if not m1 or not m2 or abs(m1[0] - m2[0]) > 8 or abs(m1[1] - m2[1]) > 8 or m1 == m2:
        return dir_
    out = b.copy()
    y0, y1 = 112, 199   # faixa entortada (manga + parede em volta; acima e abaixo fica igual)
    for x in range(min(alcance, b.shape[1])):
        w = 1 - x / alcance
        t0 = m2[0] + (m1[0] - m2[0]) * w      # onde o topo deve cair
        t1 = m2[1] + (m1[1] - m2[1]) * w
        # para cada linha de saída y, de qual linha de origem ler (linear por partes y0→t0→t1→y1)
        ys = np.arange(y0, y1)
        src = np.interp(ys, [y0, t0, t1, y1], [y0, m2[0], m2[1], y1])
        out[y0:y1, x] = b[np.round(src).astype(int), x]
    return Image.fromarray(out)


def emendar(partes):
    partes = [partes[0]] + [casar_manga(partes[i - 1], partes[i]) for i in range(1, len(partes))]
    total = sum(p.width for p in partes) - EMENDA * (len(partes) - 1)
    out = np.zeros((BASE, total, 3), float)
    x = 0
    for i, p in enumerate(partes):
        a = np.array(p).astype(float)
        if i == 0:
            out[:, :p.width] = a
        else:
            # mistura linear nas EMENDA colunas sobrepostas
            t = np.linspace(0, 1, EMENDA)[None, :, None]
            out[:, x:x + EMENDA] = out[:, x:x + EMENDA] * (1 - t) + a[:, :EMENDA] * t
            out[:, x + EMENDA:x + p.width] = a[:, EMENDA:]
        x += p.width - EMENDA
    return Image.fromarray(out.clip(0, 255).astype(np.uint8))


ALFA_VIDRO = 150    # 0-255: vidro fosco das janelas (deixa ver a floresta lá fora, bem velada)


def vidro(parede):
    """deixa o vidro azul-lavanda das janelas meio transparente (só na faixa das janelas)."""
    a = np.array(parede)
    r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
    m = (b > r + 20) & (b > g + 15) & (b > 90)
    m[:20] = False
    m[112:] = False
    a[..., 3] = np.where(m, ALFA_VIDRO, a[..., 3])
    return Image.fromarray(a)


def fora():
    """vista de fora pelas janelas: céu e copas da Floresta da Morte (trecho sem a torre da âncora pro_5), laço horizontal."""
    sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
    from ntsd_base import sem_emenda
    src = Image.open(os.path.join(RAIZ, 'assets/stages/floresta_da_morte/ancora/pro_5.png')).convert('RGB')
    faixa = src.crop((336, 30, 640, 150))
    faixa = sem_emenda(faixa, 60)
    # véu lavanda (é visto através do vidro fosco) e menos contraste
    f = np.array(faixa).astype(float)
    veu = np.array([150, 150, 190], float)
    f = f * 0.45 + veu * 0.55
    return Image.fromarray(f.clip(0, 255).astype(np.uint8)).convert('RGBA')


COLS, LINHAS = 15, 4     # placas do piso montado (15 × ~113 px ≥ largura da fase)
ALTO_CHAO = 360 - BASE   # 154 px


def piso(semente=7):
    """chão sem repetição: as 5×4 placas da imagem do ChatGPT sorteadas (e espelhadas) numa grade de COLS×LINHAS,
    reduzida para ALTO_CHAO com as fileiras de cima mais baixas (vista rasante), sombra junto ao degrau e beirada escura."""
    src = Image.open(versao('arena_torre_piso')).convert('RGB')
    W, H = src.size
    pw, ph = W / 5, H / 4
    placas = [src.crop((round(c * pw), round(r * ph), round((c + 1) * pw), round((r + 1) * ph))).resize((335, 235), Image.LANCZOS)
              for r in range(4) for c in range(5)]
    rng = np.random.default_rng(semente)
    grande = Image.new('RGB', (COLS * 335, LINHAS * 235))
    ultimo = None
    for r in range(LINHAS):
        for c in range(COLS):
            i = int(rng.integers(len(placas)))
            while i == ultimo:
                i = int(rng.integers(len(placas)))
            ultimo = i
            p = placas[i]
            if rng.random() < 0.5:
                p = p.transpose(Image.FLIP_LEFT_RIGHT)
            grande.paste(p, (c * 335, r * 235))
    larg = round(COLS * 335 * 0.337)
    plano = np.array(grande.resize((larg, LINHAS * 235 // 3), Image.LANCZOS)).astype(float)
    # vista rasante: linha v (0..1) da saída lê a linha u = v ** 1.35 da fonte (fileiras de cima mais finas)
    hs = plano.shape[0]
    v = (np.arange(ALTO_CHAO) + 0.5) / ALTO_CHAO
    u = np.clip((v ** 1.35) * hs, 0, hs - 1).astype(int)
    a = plano[u]
    # luz: sombra de contato junto ao degrau (8 px) e beirada escura de 347 a 360
    y = np.arange(ALTO_CHAO)[:, None, None]
    tom = 1 - 0.28 * np.clip(1 - y / 8, 0, 1)
    yb = 347 - BASE
    tom = tom * (1 - 0.3 * np.clip((y - yb) / (ALTO_CHAO - yb), 0, 1) ** 1.5)
    a = a * tom
    im = Image.fromarray(a.clip(0, 255).astype(np.uint8))
    return im.quantize(32, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGBA')


# Plateia nas sacadas (juízes, rodada 1: "as sacadas estão vazias; no anime ficam cheias"): o próprio elenco em escala ESC_PLATEIA,
# atrás da grade (a grade da parede é recolada por cima), velado de leve, 4 quadros da tira "parado" (cada um com a fase deslocada).
ESC_PLATEIA = 0.6
AFUNDA = 18               # o pé fica 18 px abaixo do piso da sacada: só cabeça e tronco acima do parapeito, como no anime
# juiz 2, rodada 2: com a câmera em 0 o painel do jogador cobre x 0–220 e o selo da onda x 270–330 → os mais conhecidos na faixa visível.
PLATEIA = {
    'esq': {'x0': 0, 'x1': 418, 'pe': 76, 'gente': [('shikamaru', 40, 1), ('choji', 76, 1), ('rock_lee', 232, 1), ('hinata', 258, 1),
                                                     ('kakashi', 352, 1), ('sakura', 388, 1)]},
    'dir': {'x0': 1010, 'x1': 1357, 'pe': None, 'afunda': 4, 'gente': [('kabuto', 1046, -1), ('gaara', 1148, -1), ('kankuro', 1182, -1),
                                                           ('neji', 1272, -1), ('shino', 1302, -1), ('kiba', 1332, -1)]},
}


def piso_da_sacada(pa, x0, x1):
    """y do piso da sacada: a viga clara de madeira logo abaixo da grade (primeira linha larga de madeira abaixo de y 60)."""
    r, g, b = pa[..., 0], pa[..., 1], pa[..., 2]
    madeira = (r > g + 12) & (r > b + 30) & (r > 120)
    frac = madeira[:, x0:x1].mean(1)
    for y in range(60, 150):
        if frac[y] > 0.8:
            return y
    raise SystemExit('não achei a viga da sacada')


def plateia(parede_opaca):
    pa = np.array(parede_opaca.convert('RGB')).astype(int)
    r, g, b = pa[..., 0], pa[..., 1], pa[..., 2]
    vidro_ = (b > r + 20) & (b > g + 15)
    madeira = (r > g + 12) & (r > b + 30)
    grade = ~vidro_ & ~madeira
    saida = {}
    for lado, cfg in PLATEIA.items():
        x0, x1 = cfg['x0'], cfg['x1']
        PE_SACADA = cfg['pe'] or piso_da_sacada(pa, x0 + 30, x1 - 30)
        W, H = x1 - x0, PE_SACADA + 2
        quadros = []
        for q in range(4):
            cam = Image.new('RGBA', (W, H), (0, 0, 0, 0))
            for i, (pid, xc, olhar) in enumerate(cfg['gente']):
                d = json.load(open(os.path.join(RAIZ, 'data/characters', pid + '.json'), encoding='utf-8'))
                # juiz 1, rodada 2: quem assiste não fica em guarda → os 4 últimos quadros da vitória (pose calma, de pé)
                f = d['folhas'].get('vitoria') or d['folhas']['parado']
                tira = Image.open(os.path.join(RAIZ, f['imagem'])).convert('RGBA')
                lq, aq = f['larguraQuadro'], f['alturaQuadro']
                n = tira.width // lq
                k = max(0, n - 4) + (q + i) % min(4, n)
                qd = tira.crop((k * lq, 0, (k + 1) * lq, aq))
                bb = qd.getbbox()
                qd = qd.crop(bb)
                if olhar < 0:
                    qd = qd.transpose(Image.FLIP_LEFT_RIGHT)
                w2, h2 = max(1, round(qd.width * ESC_PLATEIA)), max(1, round(qd.height * ESC_PLATEIA))
                qd = qd.resize((w2, h2), Image.LANCZOS)
                aa = np.array(qd).astype(float)
                aa[..., :3] = (aa[..., :3] * 0.88 * 0.8 + np.array([60, 45, 35]) * 0.2)   # véu: mais escuro e quente (está no fundo)
                aa[..., 3] = np.where(aa[..., 3] > 110, 255, 0)
                qd = Image.fromarray(aa.clip(0, 255).astype(np.uint8))
                cam.alpha_composite(qd, (int(xc - x0 - w2 / 2), PE_SACADA + cfg.get('afunda', AFUNDA) - h2))   # pé atrás do parapeito
            c = np.array(cam)
            m = grade[:H, x0:x1] & (np.arange(H)[:, None] >= 50)
            c[m, :3] = pa[:H, x0:x1][m]
            c[m, 3] = np.where(c[m, 3] > 0, 255, 0)            # grade só por cima de quem está atrás dela
            quadros.append(Image.fromarray(c))
        tira_out = Image.new('RGBA', (W * 4, H), (0, 0, 0, 0))
        for q, im in enumerate(quadros):
            tira_out.paste(im, (q * W, 0))
        tira_out.save(os.path.join(SAIDA, f'plateia_{lado}.png'))
        saida[lado] = {'x': x0, 'largura': W, 'altura': H, 'pe': PE_SACADA}
    return saida


# juiz 1, rodada 2: nas emendas o vidro das peças laterais acaba em y 90 e o do centro em y 98 (escalas e desenhos diferentes).
# Remapeia as linhas só nessas colunas para o vidro e o peitoril baterem com o centro; manga e degrau (y >= 135) não mudam.
JANELAS = [  # (x0, x1, origem [y...], destino [y...]) na parede montada (medido: vidro até 90 / peitoril até 103 → 98 / 113 do centro)
    (422, 476, [0, 20, 90, 103, 135, 206], [0, 20, 98, 113, 135, 206]),
    (908, 1006, [0, 20, 90, 103, 135, 206], [0, 20, 98, 113, 135, 206]),
]


def alinhar_janelas(parede):
    a = np.array(parede)
    for x0, x1, src, dst in JANELAS:
        ys = np.arange(a.shape[0])
        m = np.round(np.interp(ys, dst, src)).astype(int)
        a[:, x0:x1] = a[m, x0:x1]
    return Image.fromarray(a)


def madeira_menos_laranja(parede):
    """juiz 1: a madeira estava laranja e saturada demais (o anime é marrom mais escuro) → -15% saturação, -6% brilho só na madeira."""
    a = np.array(parede).astype(float)
    r, g, b = a[..., 0], a[..., 1], a[..., 2]
    m = (r > g + 12) & (r > b + 30)
    cinza = a[..., :3].mean(2, keepdims=True)
    nova = (cinza + (a[..., :3] - cinza) * 0.85) * 0.94
    a[..., :3] = np.where(m[..., None], nova, a[..., :3])
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def main():
    os.makedirs(SAIDA, exist_ok=True)
    partes, info = [], {}
    for nome in PECAS:
        c = versao(nome)
        if not c:
            print('falta', nome)
            continue
        p, s = reduzir(c, AJUSTES.get(os.path.basename(c)[:-4]))
        partes.append(p)
        info[nome] = {'arquivo': os.path.basename(c), 'escala': round(s, 4), 'largura': p.width}
    parede = emendar(partes)
    parede = parede.quantize(CORES, method=Image.MEDIANCUT, dither=Image.NONE).convert('RGBA')
    parede = alinhar_janelas(parede)
    parede = madeira_menos_laranja(parede)
    parede.save(os.path.join(ORIG, 'arena_torre', 'parede_opaca.png'))   # conferência (fora de assets: o jogo não usa)
    vidro(parede).save(os.path.join(SAIDA, 'parede.png'))
    fora().save(os.path.join(SAIDA, 'fora.png'))
    chao = piso()
    chao.save(os.path.join(SAIDA, 'chao.png'))
    info['chao'] = chao.size
    info['parede'] = parede.size
    info['plateia'] = plateia(parede)
    print(json.dumps(info, ensure_ascii=False, indent=1))


if __name__ == '__main__':
    sys.exit(main())
