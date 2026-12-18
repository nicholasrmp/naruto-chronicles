# Gera docs/revisao_jutsus/<id>.html (artefato "Golpes do <nome>") a partir de data/golpes/<id>.json + achados_iniciais.json.
# Modelo visual: docs/revisao_jutsus/zaku_dosu.html. Uso: python -X utf8 tools/revisao/gerar_artefato_iniciais.py naruto sasuke sakura iruka
import json, re, sys, os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
J = lambda *p: os.path.join(R, *p)
NOMES = {'naruto': 'Naruto', 'sasuke': 'Sasuke', 'sakura': 'Sakura', 'iruka': 'Iruka'}
CMD = {'ataque1': ['J'], 'ataque2': ['J', 'J'], 'ataque3': ['J', 'J', 'J'], 'ataque4': ['J', 'J', 'J', 'J'], 'combo': ['J', 'J', 'J'],
       'jutsu': ['L'], 'especial': ['U'], 'sequencia': ['I', '→', 'J'], 'sequencia_cima': ['I', '↑', 'J'], 'sequencia_baixo': ['I', '↓', 'J'],
       'sequencia_pulo': ['I', '→', 'K'], 'sequencia_cima_pulo': ['I', '↑', 'K'], 'sequencia_baixo_pulo': ['I', '↓', 'K'],
       'corrida': ['→ →', 'J'], 'aereo': ['K', 'J'], 'aereo_soco': ['K', '↑ + J'], 'giro_ar': ['K', 'J', 'J'], 'aereo_longo': ['→ →', 'K', 'J'],
       'bote': ['J', 'J', '↑ + J'], 'giro_baixo': ['J', 'J', '↓ + J'], 'agarrar_golpe': ['agarrar', 'J'],
       'movimento': ['setas', '→ →', 'K'], 'carregar_defesa': ['O (segurar)', 'I (segurar)'], 'dano_caido': ['golpe leve', 'golpe que derruba'],
       'vitoria': ['fim da fase'], 'ko': ['vida zerada'], 'contraSharingan': ['I no instante do golpe'], 'contraSubstituicao': ['L', 'levar golpe']}
FIXOS = {'corrida': 'Ataque correndo', 'aereo': 'Ataque no ar', 'combo': 'Combo completo', 'movimento': 'Andar, correr e pular', 'carregar_defesa': 'Carregar chakra e defender',
         'dano_caido': 'Levar golpe, cair e levantar', 'vitoria': 'Vitória', 'ko': 'Nocaute'}
TECS = ['jutsu', 'especial', 'sequencia', 'sequencia_cima', 'sequencia_baixo', 'sequencia_pulo', 'sequencia_cima_pulo', 'sequencia_baixo_pulo']
TROCA = {'{defesa}': 'I', '{chakra}': 'O', '{jutsu}': 'L', '{especial}': 'U', '{ataque}': 'J', '{pulo}': 'K',
         '{baixo}': '↓', '{cima}': '↑', '{frente}': '→', '{tras}': '←'}

def cmd_txt(c):
    for a, b in TROCA.items(): c = c.replace(a, b)
    return [x.strip() for x in c.split(',') if x.strip()]

def cartoes(pid):
    d = json.load(open(J('data', 'golpes', pid + '.json'), encoding='utf-8'))
    G = d['golpes']; A = json.load(open(J('tools', 'revisao', 'achados_iniciais.json'), encoding='utf-8'))[pid]
    nome = lambda k, g=G: (g.get(k) or {}).get('nome') or FIXOS.get(k) or k
    def c(k, n, cmd, extra=None):
        a = A.get(k, {}); x = {'k': f'{pid}__{k}', 'nome': n, 'cmd': cmd, 'p': a.get('p', [])}
        if a.get('ok'): x['ok'] = a['ok']
        if a.get('r'): x['r'] = a['r']
        if a.get('v'): x['v'] = a['v']
        if extra: x['nota'] = extra
        if not os.path.exists(J('docs', 'revisao_jutsus', f'{pid}_{k}.webp')): raise SystemExit('falta gravação ' + pid + '_' + k)
        return x
    sec = []
    golpes = [c('combo', 'Combo completo (' + str(sum(1 for a in ['ataque1', 'ataque2', 'ataque3', 'ataque4'] if a in G)) + ' golpes)', CMD['combo'][:sum(1 for a in ['ataque1', 'ataque2', 'ataque3', 'ataque4'] if a in G)])]
    golpes += [c(a, nome(a), CMD[a]) for a in ['ataque1', 'ataque2', 'ataque3', 'ataque4'] if a in G]
    golpes += [c(a, nome(a), CMD[a]) for a in ['corrida', 'aereo', 'aereo_soco', 'giro_ar', 'aereo_longo', 'bote', 'giro_baixo', 'agarrar_golpe'] if a in G or (a in ('corrida', 'aereo') and os.path.exists(J('docs', 'revisao_jutsus', f'{pid}_{a}.webp')))]
    sec.append({'id': pid + '-golpes', 'nome': 'Golpes', 'js': golpes})
    tec = [c(t, nome(t), CMD[t]) for t in TECS if t in G]
    tec += [c(t, nome(t), CMD[t]) for t in ['contraSharingan', 'contraSubstituicao'] if t in G]
    sec.append({'id': pid + '-tecnicas', 'nome': 'Técnicas', 'js': tec})
    modos = []
    for aid, a in (d.get('amplificacoes') or {}).items():
        modos.append(c('amp_' + aid, 'Amplificação: ' + a.get('nome', aid) + ' (ligada e combo)', cmd_txt(a.get('comando', '')) + ['J J J']))
        if a.get('animSaida') and os.path.exists(J('docs', 'revisao_jutsus', f'{pid}_amp_{aid}_fim.webp')):
            modos.append(c('amp_' + aid + '_fim', 'Amplificação: ' + a.get('nome', aid) + ' (fim)', ['acaba o tempo ou o chakra']))
    for fid, f in (d.get('transformacoes') or {}).items():
        fn = f.get('nome', fid); fg = f.get('golpes') or {}
        modos.append(c(fid + '_transformar', fn + ': transformação', cmd_txt(f.get('comando', ''))))
        modos.append(c(fid + '_combo', fn + ': combo', ['J', 'J', 'J']))
        for t in TECS:
            if t in fg: modos.append(c(fid + '_' + t, fn + ': ' + nome(t, fg), CMD[t]))
    if modos: sec.append({'id': pid + '-modos', 'nome': 'Amplificações e formas', 'js': modos})
    sc = [c('secreto_' + sid, 'SECRETO: ' + s.get('nome', sid), cmd_txt(s.get('comando', ''))) for sid, s in (d.get('secretos') or {}).items()]
    if sc: sec.append({'id': pid + '-secretos', 'nome': 'Secretos', 'js': sc})
    sec.append({'id': pid + '-reacoes', 'nome': 'Movimento e reações', 'js': [c(k, FIXOS[k], CMD[k]) for k in ['movimento', 'carregar_defesa', 'dano_caido', 'vitoria', 'ko']]})
    return sec

def gerar(pid):
    N = NOMES[pid]; sec = cartoes(pid); A = json.load(open(J('tools', 'revisao', 'achados_iniciais.json'), encoding='utf-8'))
    base = open(J('docs', 'revisao_jutsus', 'zaku_dosu.html'), encoding='utf-8').read()
    total = sum(len(s['js']) for s in sec)
    base = base.replace('<title>Golpes do Zaku e do Dosu</title>', f'<title>Golpes do {N}</title>')
    base = re.sub(r'<meta name="claude:search" content="[^"]*">', f'<meta name="claude:search" content="Painel de validação dos golpes de um ninja de um beat \'em up em pixel art. Cada golpe aparece gravado dentro do jogo, com os efeitos visuais, ao lado do comando e dos problemas já vistos. A pessoa marca cada um como bom ou para ajustar.">', base)
    base = re.sub(r'<h1>.*?</h1>', f'<h1>Golpes do {N}, gravados no jogo</h1>', base, count=1, flags=re.S)
    base = re.sub(r'(<header class="topo">\s*<h1>.*?</h1>\s*)<p>.*?</p>', lambda m: m.group(1) + '<p>' + A['_topo'][pid] + '</p>', base, count=1, flags=re.S)
    js = 'const SEC=' + json.dumps(sec, ensure_ascii=False, indent=0) + ';'
    base = re.sub(r'const SEC=\[.*?\]\}\];', lambda m: js, base, count=1, flags=re.S)
    base = base.replace("const LS='nc-revisao-golpes-zaku-dosu-v1';", f"const LS='nc-revisao-golpes-{pid}-v1';")
    base = base.replace("const l=['## Zaku e Dosu: golpes para ajustar'];", f"const l=['## {N}: golpes para ajustar'];")
    base = base.replace('l.push(`- ${j.k.split("__")[0]==="zaku"?"Zaku":"Dosu"}, ${j.nome} (${j.k}): ${(e.n||\'sem nota\').trim()}`)', 'l.push(`- ${j.nome} (${j.k}): ${(e.n||\'sem nota\').trim()}`)')
    base = base.replace('placeholder="O que ajustar (ex.: vento branco em vez de azul, onda de som maior)"', 'placeholder="O que ajustar (ex.: efeito maior, sair da mão, corpo mais em pé)"')
    base = base.replace("const prob=j.r?`<div class=\"prob novo\"><b>Refeito${j.v>=3?' ('+(j.v-1)+'ª rodada)':''}</b><br>${esc(j.r)}</div>`:j.p.length?", "const prob=(j.r?`<div class=\"prob novo\"><b>Ajustado no código</b><br>${esc(j.r)}</div>`:'')+(j.p.length?`<div class=\"prob\"><b>${j.r?'Ainda falta':'O que eu vi'}</b><ul>${j.p.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:`<div class=\"prob ok\">${esc(j.ok||'Sem problema visto.')}</div>`);const _x=j.p.length?")
    assert 'Ajustado no código' in base, 'troca do prob falhou'
    assert 'zaku' not in base.lower().replace('nc-revisao', ''), 'sobrou Zaku no modelo'
    out = J('docs', 'revisao_jutsus', pid + '.html'); open(out, 'w', encoding='utf-8').write(base)
    print(pid, total, 'cartões ->', out)

for p in sys.argv[1:]: gerar(p)
