# Gera um artefato de revisão com VÁRIOS lutadores (ex.: inimigos das primeiras fases), reaproveitando o modelo
# de gerar_artefato_iniciais.py. Cada lutador vira um bloco de seções "<Nome> · Golpes", "<Nome> · Técnicas"...
# Cartão sem gravação é pulado (inimigo comum não tem corrida, vitória etc.).
# Uso: python -X utf8 tools/revisao/gerar_artefato_inimigos.py <saida> <id1> <id2> ...
#   ex.: python -X utf8 tools/revisao/gerar_artefato_inimigos.py inimigos_fases1 ninja_renegado ninja_nevoa irmao_demonio irmao_demonio_meizu mizuki
# Achados em tools/revisao/achados_inimigos.json: { "_topo": {"<saida>": "texto"}, "_titulo": {"<saida>": "..."}, "<id>": { "<chave>": {"p": [...], "ok": "...", "r": "...", "v": n} } }
import json, re, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import importlib.util
spec = importlib.util.spec_from_file_location('gi', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'gerar_artefato_iniciais.py'))
gi = importlib.util.module_from_spec(spec); sys.argv, _argv = [sys.argv[0]], sys.argv; spec.loader.exec_module(gi); sys.argv = _argv
J, CMD, FIXOS, TECS, cmd_txt = gi.J, gi.CMD, gi.FIXOS, gi.TECS, gi.cmd_txt
ACH = J('tools', 'revisao', 'achados_inimigos.json')

def nome_de(pid):
    d = json.load(open(J('data', 'characters', pid + '.json'), encoding='utf-8'))
    return (d.get('nome') or pid).split(',')[0].strip()

def cartoes(pid, A):
    pg = J('data', 'golpes', pid + '.json')
    d = json.load(open(pg, encoding='utf-8')) if os.path.exists(pg) else {}   # inimigo sem arquivo da Frente 4 usa só os golpes da ficha
    ch = json.load(open(J('data', 'characters', pid + '.json'), encoding='utf-8')).get('golpes') or {}
    G = {**{k: v for k, v in ch.items() if isinstance(v, dict)}, **{k: {**(ch.get(k) or {}), **v} for k, v in (d.get('golpes') or {}).items()}}
    A = A.get(pid, {}); N = nome_de(pid)
    tem = lambda k: os.path.exists(J('docs', 'revisao_jutsus', f'{pid}_{k}.webp'))
    nome = lambda k, g=G: (g.get(k) or {}).get('nome') or FIXOS.get(k) or k
    def c(k, n, cmd):
        a = A.get(k, {}); x = {'k': f'{pid}__{k}', 'nome': n, 'cmd': cmd, 'p': a.get('p', [])}
        for f in ('ok', 'r', 'v'):
            if a.get(f): x[f] = a[f]
        return x
    natq = sum(1 for a in ['ataque1', 'ataque2', 'ataque3', 'ataque4'] if a in G)
    sec = []
    gs = [c('combo', f'Combo completo ({natq} golpes)', CMD['combo'][:natq])] if tem('combo') else []
    gs += [c(a, nome(a), CMD[a]) for a in ['ataque1', 'ataque2', 'ataque3', 'ataque4'] if a in G and tem(a)]
    gs += [c(a, nome(a), CMD[a]) for a in ['corrida', 'aereo'] if tem(a)]
    if gs: sec.append({'id': pid + '-golpes', 'nome': f'{N} · Golpes', 'js': gs})
    tec = [c(t, nome(t), CMD[t]) for t in TECS if t in G and tem(t)]
    if tec: sec.append({'id': pid + '-tecnicas', 'nome': f'{N} · Técnicas', 'js': tec})
    modos = [c('amp_' + aid, 'Amplificação: ' + a.get('nome', aid) + ' (ligada e combo)', cmd_txt(a.get('comando', '')) + ['J J J'])
             for aid, a in (d.get('amplificacoes') or {}).items() if tem('amp_' + aid)]
    modos += [c('secreto_' + sid, 'SECRETO: ' + s.get('nome', sid), cmd_txt(s.get('comando', ''))) for sid, s in (d.get('secretos') or {}).items() if tem('secreto_' + sid)]
    if modos: sec.append({'id': pid + '-modos', 'nome': f'{N} · Amplificação e secreto', 'js': modos})
    rs = [c(k, FIXOS[k], CMD[k]) for k in ['movimento', 'carregar_defesa', 'dano_caido', 'vitoria', 'ko'] if tem(k)]
    if rs: sec.append({'id': pid + '-reacoes', 'nome': f'{N} · Movimento e reações', 'js': rs})
    return sec

def gerar(saida, pids):
    A = json.load(open(ACH, encoding='utf-8')) if os.path.exists(ACH) else {}
    sec = [s for p in pids for s in cartoes(p, A)]
    nomes = {p: nome_de(p) for p in pids}
    titulo = (A.get('_titulo') or {}).get(saida) or 'Golpes dos inimigos'
    topo = (A.get('_topo') or {}).get(saida) or ''
    base = open(J('docs', 'revisao_jutsus', 'zaku_dosu.html'), encoding='utf-8').read()
    base = base.replace('<title>Golpes do Zaku e do Dosu</title>', f'<title>{titulo}</title>')
    base = re.sub(r'<meta name="claude:search" content="[^"]*">', '<meta name="claude:search" content="Painel de validação dos golpes de inimigos de um beat \'em up em pixel art. Cada golpe aparece gravado dentro do jogo, ao lado do comando e dos problemas já vistos. A pessoa marca Bom ou Ajustar em cada um.">', base, count=1)
    base = re.sub(r'<h1>.*?</h1>', f'<h1>{titulo}, gravados no jogo</h1>', base, count=1, flags=re.S)
    base = re.sub(r'(<header class="topo">\s*<h1>.*?</h1>\s*)<p>.*?</p>', lambda m: m.group(1) + '<p>' + topo + '</p>', base, count=1, flags=re.S)
    base = re.sub(r'const SEC=\[.*?\]\}\];', lambda m: 'const SEC=' + json.dumps(sec, ensure_ascii=False, indent=0) + ';', base, count=1, flags=re.S)
    base = base.replace("const LS='nc-revisao-golpes-zaku-dosu-v1';", f"const LS='nc-revisao-golpes-{saida}-v1';")
    base = base.replace("const l=['## Zaku e Dosu: golpes para ajustar'];", f"const NOMES={json.dumps(nomes, ensure_ascii=False)};const l=['## {titulo}: golpes para ajustar'];")
    base = base.replace('l.push(`- ${j.k.split("__")[0]==="zaku"?"Zaku":"Dosu"}, ${j.nome} (${j.k}): ${(e.n||\'sem nota\').trim()}`)', 'l.push(`- ${NOMES[j.k.split("__")[0]]||""}, ${j.nome} (${j.k}): ${(e.n||\'sem nota\').trim()}`)')
    base = base.replace('placeholder="O que ajustar (ex.: vento branco em vez de azul, onda de som maior)"', 'placeholder="O que ajustar (ex.: golpe mais forte, roupa errada, pose estranha)"')
    base = base.replace("const prob=j.r?`<div class=\"prob novo\"><b>Refeito${j.v>=3?' ('+(j.v-1)+'ª rodada)':''}</b><br>${esc(j.r)}</div>`:j.p.length?", "const prob=(j.r?`<div class=\"prob novo\"><b>Ajustado</b><br>${esc(j.r)}</div>`:'')+(j.p.length?`<div class=\"prob\"><b>${j.r?'Ainda falta':'O que eu vi'}</b><ul>${j.p.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:`<div class=\"prob ok\">${esc(j.ok||'Sem problema visto.')}</div>`);const _x=j.p.length?")
    assert 'NOMES[j.k' in base, 'troca da exportação falhou'
    assert 'zaku' not in base.lower().replace('nc-revisao', ''), 'sobrou Zaku no modelo'
    out = J('docs', 'revisao_jutsus', saida + '.html'); open(out, 'w', encoding='utf-8').write(base)
    print(saida, sum(len(s['js']) for s in sec), 'cartões ->', out)

if __name__ == '__main__':
    gerar(sys.argv[1], sys.argv[2:])
