"""Página de revisão das skins: cada animação em webp animado, clássico à esquerda e skin à direita."""
import json, os, re
from PIL import Image, ImageDraw, ImageFont
R = r'C:/Users/Niczin/Downloads/beat and up - Naruto'
J = lambda *a: os.path.join(R, *a)
OUT = J('docs', 'revisao_jutsus')
SKINS = [('shikamaru', 'chunin'), ('kakashi', 'anbu'), ('sasuke', 'preto')]
W, H = 640, 360
try: F = ImageFont.truetype('arialbd.ttf', 18)
except Exception: F = ImageFont.load_default()

def fundo(nome_skin):
    im = Image.new('RGBA', (W, H), (112, 118, 128, 255)); d = ImageDraw.Draw(im)
    d.rectangle([0, 300, W, H], fill=(138, 122, 98, 255)); d.line([0, 300, W, 300], fill=(160, 144, 118, 255), width=2)
    d.line([W // 2, 0, W // 2, 300], fill=(132, 138, 148, 255), width=2)
    d.text((14, 10), 'Clássico', font=F, fill=(240, 238, 232, 255))
    d.text((W // 2 + 14, 10), nome_skin, font=F, fill=(255, 210, 120, 255))
    return im

SEC = []; files = []
for pid, sk in SKINS:
    d = json.load(open(J('data', 'characters', pid + '.json'), encoding='utf-8'))
    nome_p = d['nome']; nome_s = d['skins'][sk]['nome']; pasta = J('assets', 'characters', pid, d['skins'][sk]['pasta'])
    js = []
    for an, a in d['animacoes'].items():
        fo = d['folhas'][a['folha']]; arq = os.path.basename(fo['imagem'])
        ps = os.path.join(pasta, arq)
        if not os.path.exists(ps): continue
        fw, fh = fo['larguraQuadro'], fo['alturaQuadro']
        A = Image.open(J(fo['imagem'])).convert('RGBA'); B = Image.open(ps).convert('RGBA')
        qs = a['quadros']
        cA = [A.crop((q * fw, 0, q * fw + fw, fh)) for q in qs]; cB = [B.crop((q * fw, 0, q * fw + fw, fh)) for q in qs]
        bb = None
        for c in cA + cB:
            b = c.getbbox()
            if b: bb = b if bb is None else (min(bb[0], b[0]), min(bb[1], b[1]), max(bb[2], b[2]), max(bb[3], b[3]))
        if bb is None: continue
        bw, bh = bb[2] - bb[0], bb[3] - bb[1]
        esc = max(1, min(4, 300 // bw, 260 // bh))
        base = fundo(nome_s); quadros = []
        for ca, cb in zip(cA, cB):
            f = base.copy()
            for i, c in enumerate((ca, cb)):
                c = c.crop(bb).resize((bw * esc, bh * esc), Image.NEAREST)
                x = i * (W // 2) + (W // 2 - bw * esc) // 2; y = 298 - bh * esc
                f.alpha_composite(c, (x, y))
            quadros.append(f.convert('RGB'))
        dur = [round(1000 / a.get('fps', 10))] * len(quadros)
        if not a.get('repetir'): dur[-1] += 600
        k = f'{pid}__skin2_{sk}_{an}'
        fn = k.replace('__', '_') + '.webp'
        quadros[0].save(os.path.join(OUT, fn), save_all=True, append_images=quadros[1:], duration=dur, loop=0, lossless=True)
        files.append({'as': fn, 'path': os.path.join(OUT, fn)})
        dia = __import__('time').strftime('%Y-%m-%d %H', __import__('time').localtime(os.path.getmtime(ps)))
        rot = 'REFEITO 17/12 · ' if dia >= '2026-12-16 18' else 'NOVO · ' if dia[:10] == '2026-12-16' else ''   # rodada de ajustes começou em 16/12 às 18h
        js.append({'k': k, 'nome': rot + an.replace('_', ' ').capitalize(), 'cmd': [f'{len(qs)} quadros', f'{a.get("fps", 10)} fps'], 'p': [],
                   'ok': f'{nome_p}: clássico à esquerda, {nome_s} à direita, no mesmo quadro e no mesmo tamanho.'})
    SEC.append({'id': pid, 'nome': f'{nome_p}: {nome_s}', 'js': js})

base = open(os.path.join(OUT, 'kiba.html'), encoding='utf-8').read()
base = base.replace('<title>Golpes do Kiba</title>', '<title>Skins: Shikamaru, Kakashi e Sasuke</title>')
base = re.sub(r'<h1>.*?</h1>', '<h1>Skins novas: cada animação, clássico × roupa nova</h1>', base, count=1, flags=re.S)
topo = ('Versão 2, refeita do zero: cada roupa nasceu de uma referência nova do ChatGPT (forma nova, não só cor) e foi vestida quadro a quadro no PixelLab. '
        'Shikamaru com o colete de chūnin e mangas compridas, Kakashi de ANBU e Sasuke com a roupa preta da final do Exame Chūnin (sem cinto, faixa branca e preta só no braço esquerdo, canelas enfaixadas). '
        'Em cada vídeo o clássico fica à esquerda e a roupa nova à direita, quadro por quadro, no ritmo do jogo. '
        'As três já funcionam no jogo pelo botão ROUPA da seleção de ninja. Novidade de 16/12: cada roupa agora cobre TODOS os golpes do original (combos do Sharingan e do Mangekyō do Kakashi, Concentração do Shikamaru, Sharingan, Selo 1 e Selo 2 do Sasuke), marcados com NOVO no nome. Rodada de 17/12: tudo o que você marcou para ajustar foi refeito e está marcado com REFEITO 17/12 (colete do Shikamaru fechado e sem branco no ombro; Sasuke com a faixa só no braço da frente em todas as animações, inclusive as 42 do Selo 2, e a roupa preta limpa). '
        'Marque Bom ou Ajustar e escreva o que quer mudar. Clique no vídeo para ampliar.')
base = re.sub(r'(<header class="topo">\s*<h1>.*?</h1>\s*)<p>.*?</p>', lambda m: m.group(1) + '<p>' + topo + '</p>', base, count=1, flags=re.S)
base = re.sub(r'const SEC=\[.*?\n\];', lambda m: 'const SEC=' + json.dumps(SEC, ensure_ascii=False, indent=0) + ';', base, count=1, flags=re.S)
base = base.replace("const LS='nc-revisao-golpes-kiba-v2';", "const LS='nc-revisao-skins-v2';")
base = base.replace("const l=['## Kiba: golpes para ajustar'];", "const l=['## Skins: animações para ajustar'];")
base = base.replace('${"Kiba"}, ${j.nome}', '${j.k.split("__")[0]}, ${j.nome}')
base = base.replace('placeholder="O que ajustar (ex.: tornado maior, Akamaru mais rápido)"', 'placeholder="O que ajustar (ex.: faixa do braço sumiu, cor do colete)"')
base = base.replace('width="640" height="360" alt="${esc(j.nome)} no jogo"', 'width="640" height="360" alt="${esc(j.nome)}: clássico e roupa nova"')
low = base.lower()
assert 'kiba' not in low and 'akamaru' not in low, [low[m.start() - 60:m.start() + 30] for m in re.finditer('kiba|akamaru', low)][:5]
out = os.path.join(OUT, 'skins.html'); open(out, 'w', encoding='utf-8').write(base)
json.dump([{'as': 'index.html', 'path': out}] + files, open(os.path.join(OUT, '_files_skins.json'), 'w'))
print('ok', out, sum(len(s['js']) for s in SEC), round(sum(os.path.getsize(f['path']) for f in files) / 1e6, 1), 'MB')
