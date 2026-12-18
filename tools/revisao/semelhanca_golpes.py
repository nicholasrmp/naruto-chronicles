# Frente 1 (2026-12-07) — mede quanto os golpes ataque1/2/3 dos jogáveis se parecem.
# Para cada golpe: quadro mostrado no meio da janela ativa (inicio + ativo/2, em quadros de 60 Hz, pelos fps/segurar
# da animação) menos a guarda do próprio personagem (parado q0) = "pose do golpe" (só o que mudou: braços, pernas).
# As máscaras são alinhadas no centro do pé e normalizadas pela altura da guarda; nota = IoU das poses (0..1).
# uso: python -X utf8 tools/revisao/semelhanca_golpes.py [--png saida.png]   -> lista dos pares mais parecidos
import json, os, sys, itertools
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
ALT = 64          # altura normalizada da guarda
W, H = 160, 96    # tela de comparação (pé em x=80, y=88)


def quadro(d, anim, i):
    a = d['animacoes'][anim]; f = d['folhas'][a['folha']]
    im = Image.open(os.path.join(RAIZ, f['imagem'])).convert('RGBA'); L, A = f['larguraQuadro'], f['alturaQuadro']
    k = a['quadros'][i]
    return im.crop((k * L, 0, (k + 1) * L, A))


def no_tempo(d, anim, ms):
    a = d['animacoes'][anim]; seg = a.get('segurar', {}); t = 0
    for i in range(len(a['quadros'])):
        dur = 1000 / a['fps'] + seg.get(str(i), 0)
        if ms < t + dur: return i
        t += dur
    return len(a['quadros']) - 1


def pe(im):
    al = im.getchannel('A'); bb = al.getbbox(); px = al.load()
    xs = [x for y in range(bb[3] - 6, bb[3]) for x in range(im.width) if px[x, y]]
    return sum(xs) / len(xs), bb[3]


def mascara(im, esc, ref):
    cx, base = ref
    im = im.resize((max(1, round(im.width * esc)), max(1, round(im.height * esc))), Image.NEAREST)
    m = Image.new('L', (W, H), 0)
    m.paste(im.getchannel('A').point(lambda v: 255 if v else 0), (round(80 - cx * esc), round(88 - base * esc)))
    return m


def bits(m):
    return {(x, y) for y in range(H) for x in range(W) if m.getpixel((x, y))}


TEMPO = []


def main():
    roster = json.load(open(os.path.join(RAIZ, 'data', 'roster.json'), encoding='utf-8'))['personagens']
    ids = [p['id'] if isinstance(p, dict) else p for p in roster]
    poses = {}
    for pid in ids:
        cp = os.path.join(RAIZ, 'data', 'characters', f'{pid}.json'); gp = os.path.join(RAIZ, 'data', 'golpes', f'{pid}.json')
        if not (os.path.exists(cp) and os.path.exists(gp)): continue
        d = json.load(open(cp, encoding='utf-8')); g = json.load(open(gp, encoding='utf-8'))['golpes']
        guarda = quadro(d, 'parado', 0); ref = pe(guarda); bb = guarda.getchannel('A').getbbox()
        esc = ALT / (bb[3] - bb[1]); mg = bits(mascara(guarda, esc, ref))
        for a in ('ataque1', 'ataque2', 'ataque3'):
            if a not in g: continue
            an = g[a].get('anim') or a          # o golpe pode usar outra animação (ex.: Mizuki ataque3 -> pancada_fuma)
            if an not in d['animacoes']: continue
            # pose do golpe = quadro mais diferente da guarda; confere se ele aparece na janela ativa (com folga de 1 quadro de 60 Hz)
            # base = o quadro do próprio golpe mais parecido com a guarda (tira diferenças de importação: cabaça, arma, roupa)
            n = len(d['animacoes'][an]['quadros']); qs = []
            for i in range(n):
                q = quadro(d, an, i); r = pe(q); qs.append((bits(mascara(q, esc, (r[0], r[1]))), q))
            base = min(qs, key=lambda t: len(t[0] ^ mg))[0]
            melhor = None
            for i, (m, q) in enumerate(qs):
                if melhor is None or len(m - base) > len(melhor[0]): melhor = (m - base, i, q)
            ini, fim = (g[a]['inicio'] - 1) * 1000 / 60, (g[a]['inicio'] + g[a]['ativo'] + 1) * 1000 / 60
            vis = {no_tempo(d, an, t) for t in range(int(ini), int(fim) + 1)}
            if melhor[1] not in vis: TEMPO.append(f'{pid} {a}: pose máxima no quadro {melhor[1]}, mas a janela ativa mostra {sorted(vis)}')
            poses[(pid, a)] = (melhor[0], g[a].get('nome', a), melhor[2])
    print('Tempo (pose do golpe fora da janela ativa):')
    for t in (TEMPO or ['nenhum']): print('  ' + t)
    pares = []
    for (k1, v1), (k2, v2) in itertools.combinations(poses.items(), 2):
        u = len(v1[0] | v2[0]); pares.append((len(v1[0] & v2[0]) / u if u else 0, k1, k2, v1[1], v2[1]))
    pares.sort(reverse=True)
    print(f'{len(poses)} golpes, {len(pares)} pares. Mais parecidos (IoU da pose do golpe, sem a guarda):')
    for s, k1, k2, n1, n2 in pares[:15]:
        print(f'  {s:.2f}  {k1[0]} {k1[1]} ({n1})  x  {k2[0]} {k2[1]} ({n2})')
    print('Dentro do mesmo personagem:')
    for s, k1, k2, n1, n2 in pares:
        if k1[0] == k2[0] and s >= 0.25: print(f'  {s:.2f}  {k1[0]}: {k1[1]} ({n1}) x {k2[1]} ({n2})')
    mx = max((s for s, k1, k2, *_ in pares if k1[0] == k2[0]), default=0)
    print(f'maior semelhança dentro de um personagem: {mx:.2f}; entre personagens: {max(s for s, k1, k2, *_ in pares if k1[0] != k2[0]):.2f}')
    if '--tabela' in sys.argv:   # por golpe: o vizinho mais parecido no próprio personagem e fora dele
        print('Por golpe (mais parecido no mesmo personagem | mais parecido em outro personagem):')
        for k in poses:
            dentro = max(((s, a if b == k else b) for s, a, b, *_ in pares if k in (a, b) and a[0] == b[0]), default=(0, ('-', '-')))
            fora = max(((s, a if b == k else b) for s, a, b, *_ in pares if k in (a, b) and a[0] != b[0]), default=(0, ('-', '-')))
            print(f'  {k[0]:8} {k[1]} ({poses[k][1]}): {dentro[0]:.2f} {dentro[1][1]} | {fora[0]:.2f} {fora[1][0]} {fora[1][1]}')
    if '--png' in sys.argv:
        sai = sys.argv[sys.argv.index('--png') + 1]; top = pares[:8]
        o = Image.new('RGBA', (2 * 200 + 20, 130 * len(top)), (40, 60, 45, 255))
        for j, (s, k1, k2, *_r) in enumerate(top):
            for c, k in enumerate((k1, k2)):
                q = poses[k][2]; bb = q.getchannel('A').getbbox(); q = q.crop(bb)
                o.alpha_composite(q, (c * 210 + 5, 130 * j + 125 - q.height))
        o.save(sai); print('png', sai)


if __name__ == '__main__':
    main()
