# Frente 1 — refazer o MOVESET inteiro de um inimigo/chefe no estilo do Naruto, mantendo as poses das animações atuais (2026-12-04).
# Piloto aprovado pelo usuário: Ninja Renegado. Pasta de trabalho <saida> = scratchpad/vestir/<id> (ou --saida).
#
#   config <id> [--tela 192x160] [--cx 80] [--pe 150] [--esqueleto adulto|naruto] [--pad 0,0]
#        grava <saida>/config.json. tela = tamanho dos quadros novos (máx. 256x256); cx/pe = centro do corpo e linha dos pés nessa tela;
#        esqueleto = guarda adulta (Naruto esticado x1,3, ~101 px) ou criança (Naruto, ~84 px); pad = onde o quadro de 128 da guarda
#        (adulto_q0 / naruto_q0) ficou dentro da imagem-base, se você editou numa tela maior (ex.: arma grande). Sem config = padrão.
#   quadros <id>     -> <saida>/frames/<anim>_<k>.png (cada quadro das tiras ATUAIS, na ordem do jogo) + frames.json (n, L, A, chão, fps...)
#   (fora: estimate_skeleton em cada frames/<anim>_<k>.png -> tools/personagens/gravar_esqueletos.py <saida> < linhas)
#   tela <id>        -> <saida>/base_tela.png + base_tela_kp.json (guarda) + kp_parado.json (laço da guarda) a partir de <id>_base.png
#   retargetar <id>  -> <saida>/kp_<anim>.json: ângulos da pose antiga com o TAMANHO de osso do corpo novo (cabeça grande, pernas curtas)
#        (guarda com ARMA — arco, lança, clava, katana: estime também os parado_* e o kp_parado passa a ser a guarda antiga do personagem)
#   (conferir: tools/personagens/ver_esqueletos.py <saida>)
#   (fora: animate_with_skeleton_v3(first_frame=base_tela, first_frame_keypoints=base_tela_kp, keypoints=[kp[0]]+kp  (1 quadro: [q0,q0,q0];
#    parado: só kp_parado)); baixe com baixar_job.py <job> <saida>/anim <anim> <n pedidos>)
#   instalar <id>    -> assets/characters/<id>/_referencia/quadros/n<anim>_<k>.png (descarta o 1º = transição; parado inteiro)
#   mapa <id>        -> tools/personagens/mapa_<id>.json novo (antigo em mapa_<id>_antigo.json), mesmas células/fps/segurar das tiras antigas
#   depois: tools/personagens/polir_estilo.py <id> <saida>/<id>_base.png  e  montar_soltos.py <id> --json
import argparse, json, os, shutil
from PIL import Image

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SCRATCH = r'C:/Users/Niczin/AppData/Local/Temp/claude/s/381938467011/scratchpad/vestir'
PADRAO = {'TW': 192, 'TH': 160, 'CX': 80, 'PE': 150, 'esqueleto': 'adulto', 'pad': [0, 0]}
LAB = ['NOSE', 'NECK', 'RIGHT SHOULDER', 'RIGHT ELBOW', 'RIGHT ARM', 'LEFT SHOULDER', 'LEFT ELBOW', 'LEFT ARM', 'RIGHT HIP', 'RIGHT KNEE',
       'RIGHT LEG', 'LEFT HIP', 'LEFT KNEE', 'LEFT LEG', 'RIGHT EYE', 'LEFT EYE', 'RIGHT EAR', 'LEFT EAR']
ANIMS = ['parado', 'andar', 'ataque1', 'ataque2', 'ataque3', 'jutsu', 'defesa', 'dano', 'caido', 'levantando', 'pulo', 'pouso']
OSSOS = [('RAIZ', 'RIGHT HIP'), ('RAIZ', 'LEFT HIP'), ('RAIZ', 'NECK'), ('NECK', 'NOSE'), ('NECK', 'RIGHT SHOULDER'), ('NECK', 'LEFT SHOULDER'),
         ('RIGHT SHOULDER', 'RIGHT ELBOW'), ('RIGHT ELBOW', 'RIGHT ARM'), ('LEFT SHOULDER', 'LEFT ELBOW'), ('LEFT ELBOW', 'LEFT ARM'),
         ('RIGHT HIP', 'RIGHT KNEE'), ('RIGHT KNEE', 'RIGHT LEG'), ('LEFT HIP', 'LEFT KNEE'), ('LEFT KNEE', 'LEFT LEG'),
         ('NOSE', 'RIGHT EYE'), ('NOSE', 'LEFT EYE'), ('NOSE', 'RIGHT EAR'), ('NOSE', 'LEFT EAR')]


def cfg(saida):
    c = dict(PADRAO); p = os.path.join(saida, 'config.json')
    if os.path.exists(p): c.update(json.load(open(p)))
    return c


def dados(pid):
    return json.load(open(os.path.join(RAIZ, 'data', 'characters', pid + '.json'), encoding='utf-8'))


def mapa_velho(pid):
    cam = os.path.join(RAIZ, 'tools', 'personagens', f'mapa_{pid}.json'); ant = cam.replace('.json', '_antigo.json')
    return json.load(open(ant if os.path.exists(ant) else cam, encoding='utf-8'))


def config(pid, saida, a):
    os.makedirs(saida, exist_ok=True); c = cfg(saida)
    if a.tela: c['TW'], c['TH'] = map(int, a.tela.lower().split('x'))
    if a.cx is not None: c['CX'] = a.cx
    if a.pe is not None: c['PE'] = a.pe
    if a.esqueleto: c['esqueleto'] = a.esqueleto
    if a.pad: c['pad'] = list(map(int, a.pad.split(',')))
    assert c['TW'] <= 256 and c['TH'] <= 256, 'tela máx. 256x256'
    json.dump(c, open(os.path.join(saida, 'config.json'), 'w')); print('config', c)


def quadros(pid, saida):
    d = dados(pid); mv = mapa_velho(pid); q = mv.get('_quadro', {}); qa, qc = q.get('altura', 128), q.get('chao', 124)
    os.makedirs(os.path.join(saida, 'frames'), exist_ok=True); info = {}
    for a in ANIMS:
        if a not in d['animacoes']: continue
        f = d['folhas'][d['animacoes'][a]['folha']]; im = Image.open(os.path.join(RAIZ, f['imagem'])).convert('RGBA')
        w, h = f['larguraQuadro'], f['alturaQuadro']; seq = d['animacoes'][a]['quadros']
        for k, qi in enumerate(seq):
            im.crop((qi * w, 0, qi * w + w, h)).save(os.path.join(saida, 'frames', f'{a}_{k}.png'))
        chao = round(h * qc / qa) if h != qa else qc
        info[a] = {'n': len(seq), 'L': w, 'A': h, 'chao': chao, 'fps': d['animacoes'][a].get('fps', 10),
                   'repetir': d['animacoes'][a].get('repetir', False), 'segurar': d['animacoes'][a].get('segurar')}
    json.dump(info, open(os.path.join(saida, 'frames.json'), 'w'), indent=1)
    print('quadros:', {a: v['n'] for a, v in info.items()}, '=', sum(v['n'] for v in info.values()), '(o parado não precisa de esqueleto)')


def _esq_guarda(c):
    nome = 'esqueleto_guarda_adulto.json' if c['esqueleto'] == 'adulto' else 'esqueleto_guarda_naruto.json'
    return json.load(open(os.path.join(RAIZ, 'tools', 'personagens', nome), encoding='utf-8'))['quadros']


def tela(pid, saida):
    c = cfg(saida); TW, TH = c['TW'], c['TH']; px0, py0 = c['pad']
    b = Image.open(os.path.join(saida, f'{pid}_base.png')).convert('RGBA'); bb = b.getchannel('A').getbbox()
    ox, oy = c['CX'] - (px0 + 64), c['PE'] - bb[3]
    t = Image.new('RGBA', (TW, TH), (0, 0, 0, 0)); t.alpha_composite(b, (ox, oy)); t.save(os.path.join(saida, 'base_tela.png'))
    def leva(q): return [{'label': j['label'], 'x': round((j['x'] * 128 + px0 + ox) / TW, 4), 'y': round((j['y'] * 128 + py0 + oy) / TH, 4),
                          'z_index': j.get('z_index', 0)} for j in q]
    G = _esq_guarda(c)
    json.dump(leva(G[0]), open(os.path.join(saida, 'base_tela_kp.json'), 'w'))
    json.dump([leva(q) for q in G], open(os.path.join(saida, 'kp_parado.json'), 'w'))
    json.dump({'altura_base': bb[3] - bb[1]}, open(os.path.join(saida, 'base_medida.json'), 'w'))
    print('tela ok', (TW, TH), 'base em', (ox, oy), 'altura', bb[3] - bb[1])


def _px(kp, L, A):
    P = {j['label']: (j['x'] * L, j['y'] * A) for j in kp}
    P['RAIZ'] = ((P['RIGHT HIP'][0] + P['LEFT HIP'][0]) / 2, (P['RIGHT HIP'][1] + P['LEFT HIP'][1]) / 2)
    return P


def retargetar(pid, saida, guarda):
    c = cfg(saida); TW, TH, CX = c['TW'], c['TH'], c['CX']
    info = json.load(open(os.path.join(saida, 'frames.json')))
    alt_nova = json.load(open(os.path.join(saida, 'base_medida.json')))['altura_base']
    g = Image.open(os.path.join(saida, 'frames', 'parado_0.png')).getchannel('A').getbbox(); s = alt_nova / (g[3] - g[1])
    base = json.load(open(os.path.join(saida, 'base_tela_kp.json'))); zbase = {j['label']: j.get('z_index', 0) for j in base}
    ga = guarda.rsplit('_', 1)[0]; GL, GA, Gchao = info[ga]['L'], info[ga]['A'], info[ga]['chao']
    B = _px(base, TW, TH); G = _px(json.load(open(os.path.join(saida, 'esq', guarda + '.json'))), GL, GA)
    def comp(P, a, b): return (P[b][0] - P[a][0], P[b][1] - P[a][1])
    def norma(v): return (v[0] ** 2 + v[1] ** 2) ** .5
    k = {}
    for a, b in OSSOS:
        lg, lb = norma(comp(G, a, b)), norma(comp(B, a, b)); k[(a, b)] = lb / lg if lg > 1.5 else s
    bank = max(B['RIGHT LEG'][1], B['LEFT LEG'][1]); gank = max(G['RIGHT LEG'][1], G['LEFT LEG'][1]) - Gchao   # tornozelo da guarda (relativo ao chão)
    for an, v in info.items():
        if an == 'parado' and not os.path.exists(os.path.join(saida, 'esq', 'parado_0.json')): continue   # sem esqueleto: fica o laço da guarda do Naruto
        L, A, chao = v['L'], v['A'], v['chao']; out = []
        for i in range(v['n']):
            O = _px(json.load(open(os.path.join(saida, 'esq', f'{an}_{i}.json'))), L, A)
            N = {'RAIZ': (0.0, 0.0)}
            for a, b in OSSOS:
                d = comp(O, a, b); f = k[(a, b)]; N[b] = (N[a][0] + d[0] * f, N[a][1] + d[1] * f)
            rx = CX + s * (O['RAIZ'][0] - L / 2)
            pe_velho = max(O['RIGHT LEG'][1], O['LEFT LEG'][1]) - chao; pe_novo = max(N['RIGHT LEG'][1], N['LEFT LEG'][1])
            dy = (bank - s * (gank - pe_velho)) - pe_novo       # tornozelo acima do da guarda (pulo, queda) vai escalado
            out.append([{'label': l, 'x': round(min(.99, max(.01, (N[l][0] + rx) / TW)), 4), 'y': round(min(.99, max(.01, (N[l][1] + dy) / TH)), 4),
                         'z_index': zbase.get(l, 0)} for l in LAB])
        json.dump(out, open(os.path.join(saida, f'kp_{an}.json'), 'w'))
    print(f'retargetado: escala {s:.3f}; razões de osso {min(k.values()):.2f}–{max(k.values()):.2f}')


def instalar(pid, saida):
    info = json.load(open(os.path.join(saida, 'frames.json')))
    dest = os.path.join(RAIZ, 'assets', 'characters', pid, '_referencia', 'quadros'); os.makedirs(dest, exist_ok=True); feitos = {}
    for a in info:
        arqs = sorted([f for f in os.listdir(os.path.join(saida, 'anim')) if f.rsplit('_', 1)[0] == a], key=lambda f: int(f.rsplit('_', 1)[1][:-4]))
        if not arqs: continue
        usar = arqs if a == 'parado' else (arqs[-1:] if info[a]['n'] == 1 else arqs[1:])
        sp = os.path.join(dest, '_sem_polir')   # cópia antiga sem polimento desta animação sai, senão o polir_estilo reaproveita o quadro velho
        if os.path.isdir(sp):
            for velho in [x for x in os.listdir(sp) if x.startswith(f'n{a}_')]: os.remove(os.path.join(sp, velho))
        for k, f in enumerate(usar): shutil.copy(os.path.join(saida, 'anim', f), os.path.join(dest, f'n{a}_{k}.png'))
        feitos[a] = len(usar)
    json.dump(feitos, open(os.path.join(saida, 'instalados.json'), 'w')); print('instalado:', feitos)


def mapa(pid, saida):
    c = cfg(saida); info = json.load(open(os.path.join(saida, 'frames.json')))
    feitos = json.load(open(os.path.join(saida, 'instalados.json')))
    cam = os.path.join(RAIZ, 'tools', 'personagens', f'mapa_{pid}.json')
    if not os.path.exists(cam.replace('.json', '_antigo.json')): shutil.copy(cam, cam.replace('.json', '_antigo.json'))
    mv = mapa_velho(pid); qv = mv.get('_quadro', {})
    q = {'largura': qv.get('largura', 160), 'altura': qv.get('altura', 128), 'chao': qv.get('chao', 124), 'centroBruto': c['CX'], 'peBruto': c['PE'],
         'semVermelho': False, 'semAmarelo': False}
    if qv.get('escala'): q['escala'] = qv['escala']
    m = {'_sobre': f'{pid} no estilo do Naruto (2026-12-04): quadros n<anim>_<k> (tela {c["TW"]}x{c["TH"]}, pés y={c["PE"]}) redesenhados por esqueleto a '
                   f'partir das animações antigas. Montar: python tools/personagens/montar_soltos.py {pid} --json. Mapa antigo em mapa_{pid}_antigo.json', '_quadro': q}
    for a, v in info.items():
        n = feitos.get(a)
        if not n: continue
        e = {'quadros': [[f'n{a}', k] for k in range(n)], 'fps': v['fps'], 'repetir': v['repetir']}
        if v.get('segurar') and a != 'parado': e['segurar'] = v['segurar']
        if v['L'] != q['largura']: e['largura'] = v['L']
        if v['A'] != q['altura']: e['altura'] = v['A']
        if a in ('caido', 'levantando', 'pulo'): e['chao'] = 'por_quadro'
        m[a] = e
    if 'caido' in feitos: m['ko'] = {'quadros': [['ncaido', feitos['caido'] - 1]], 'fps': 1, 'repetir': False, 'chao': 'por_quadro'}
    json.dump(m, open(cam, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print('mapa novo gravado; antigo em', cam.replace('.json', '_antigo.json'))


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('acao', choices=['config', 'quadros', 'tela', 'retargetar', 'instalar', 'mapa']); ap.add_argument('id')
    ap.add_argument('--saida'); ap.add_argument('--tela'); ap.add_argument('--cx', type=int); ap.add_argument('--pe', type=int)
    ap.add_argument('--esqueleto', choices=['adulto', 'naruto']); ap.add_argument('--pad'); ap.add_argument('--guarda', default='andar_0')
    a = ap.parse_args(); saida = a.saida or os.path.join(SCRATCH, a.id)
    {'config': lambda: config(a.id, saida, a), 'quadros': lambda: quadros(a.id, saida), 'tela': lambda: tela(a.id, saida),
     'retargetar': lambda: retargetar(a.id, saida, a.guarda), 'instalar': lambda: instalar(a.id, saida), 'mapa': lambda: mapa(a.id, saida)}[a.acao]()
