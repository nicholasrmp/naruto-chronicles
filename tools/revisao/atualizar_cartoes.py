# Atualiza (ou cria) cartões numa página de revisão já gerada (docs/revisao_jutsus/<pagina>.html), sem regerar a página inteira.
# Uso: python -X utf8 tools/revisao/atualizar_cartoes.py <pagina> <arquivo.json>
#   arquivo.json = [{"k": "kakashi__amp_sharingan", "nome": "...", "cmd": ["I+O", "J J J J J"], "r": "o que mudou",
#                    "depois": "kakashi__sharingan", "secao": "Amplificações e formas", "de": "rock_lee_portoes_combo", "arq": "lee_p5_combo"}, ...]
#   k      chave do cartão como está na página (páginas antigas, em objeto JS, usam a chave sem o prefixo "<id>__").
#   arq    nome da gravação do cartão (sem .webp); padrão: k com o primeiro "__" trocado por "_".
#   de     gravação nova a copiar por cima de `arq` (quando o roteiro gravou com outro nome).
#   depois cartão novo entra logo depois deste; sem ele, no fim da seção `secao` (criada se não existir).
# Cartão existente: troca nome/cmd/r, limpa os problemas antigos (p) e sobe a versão (v) para o navegador não usar a gravação velha.
# Aceita SEC em JSON (páginas novas) e em objeto JS (páginas antigas, convertidas com o node e regravadas em JSON, que também é JS).
import json, os, shutil, subprocess, sys
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
D = os.path.join(R, 'docs', 'revisao_jutsus')
pag = os.path.join(D, sys.argv[1] + '.html')
mud = json.load(open(sys.argv[2], encoding='utf-8'))
h = open(pag, encoding='utf-8').read()
i0 = h.index('const SEC=') + len('const SEC=')


def fim_literal(t, i):
    prof, q = 0, None
    while i < len(t):
        c = t[i]
        if q:
            if c == '\\': i += 1
            elif c == q: q = None
        elif c in '\'"`': q = c
        elif c in '[{': prof += 1
        elif c in ']}':
            prof -= 1
            if prof == 0: return i + 1
        i += 1
    raise SystemExit('SEC sem fim')


try:
    SEC, i1 = json.JSONDecoder().raw_decode(h, i0)
except ValueError:
    i1 = fim_literal(h, i0)
    out = subprocess.run(['node', '-e', "let s=require('fs').readFileSync(0,'utf8');process.stdout.write(JSON.stringify(eval('('+s+')')))"],
                         input=h[i0:i1].encode('utf-8'), capture_output=True, check=True)
    SEC = json.loads(out.stdout.decode('utf-8'))

for c in mud:
    arq = c.get('arq') or c['k'].replace('__', '_', 1)
    if c.get('de'):
        for suf in ('.webp', '_folha.png'):
            o = os.path.join(D, c['de'] + suf)
            if os.path.exists(o): shutil.copyfile(o, os.path.join(D, arq + suf))
    if not os.path.exists(os.path.join(D, arq + '.webp')):
        raise SystemExit('falta gravação ' + arq)
    achou = None
    for s in SEC:
        for j in s['js']:
            if j['k'] == c['k']: achou = j
    if achou:
        for x in ('nome', 'cmd', 'r', 'nota'):
            if c.get(x): achou[x] = c[x]
        achou['p'] = c.get('p', []); achou.pop('ok', None)
        achou['v'] = (achou.get('v') or 1) + 1
        print('atualizado', c['k'], 'v', achou['v'])
        continue
    novo = {'k': c['k'], 'nome': c['nome'], 'cmd': c['cmd'], 'p': c.get('p', []), 'r': c.get('r', ''), 'v': 2}
    if c.get('nota'): novo['nota'] = c['nota']
    feito = False
    if c.get('depois'):
        for s in SEC:
            for n, j in enumerate(s['js']):
                if j['k'] == c['depois'] and not feito:
                    s['js'].insert(n + 1, novo); feito = True
        if not feito: raise SystemExit('não achei o cartão ' + c['depois'])
    else:
        nome_sec = c.get('secao', 'Amplificações e formas')
        sec = next((s for s in SEC if s['nome'] == nome_sec), None)
        if not sec:
            sec = {'id': 'modos', 'nome': nome_sec, 'js': []}
            pos = next((i for i, s in enumerate(SEC) if s['nome'] in ('Secretos', 'Movimento e reações')), len(SEC))
            SEC.insert(pos, sec)
        sec['js'].append(novo)
    print('novo', c['k'])

h = h[:i0] + json.dumps(SEC, ensure_ascii=False, indent=0) + h[i1:]
open(pag, 'w', encoding='utf-8').write(h)
print(pag, sum(len(s['js']) for s in SEC), 'cartões')
