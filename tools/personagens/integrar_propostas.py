# Frente 1 — aplica as propostas de tools/personagens/propostas/<anim>.json no mapa de montagem (tools/personagens/mapa_<id>.json).
# uso: python tools/personagens/integrar_propostas.py <id> [--so a,b] [--pular a,b] [--simular]
# Cada proposta: { "anim", "entrada" (ou null = sem melhora), "pontes": {..}, "saida": { "<anim>_sai": {..} }, "resta", "geracoes" }.
# Faz uma cópia do mapa em tools/personagens/_antigo_mapa_<id>_<carimbo>.json antes de gravar. Não monta as tiras: depois rode
# montar_folhas.py com um pacote novo do PixelLab. As propostas aplicadas vão para propostas/_aplicadas/.
import json, os, sys, shutil, time

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
PROP = os.path.join(RAIZ, 'tools', 'personagens', 'propostas')


def main():
    args = sys.argv[1:]
    pid = args[0]
    so = pular = None
    if '--so' in args: so = set(args[args.index('--so') + 1].split(','))
    if '--pular' in args: pular = set(args[args.index('--pular') + 1].split(','))
    simular = '--simular' in args
    caminho = os.path.join(RAIZ, 'tools', 'personagens', f'mapa_{pid}.json')
    mapa = json.load(open(caminho, encoding='utf-8'))
    pontes = mapa.setdefault('_pontes', {})
    aplicadas, nulas, geracoes = [], [], 0
    for arq in sorted(os.listdir(PROP)):
        if not arq.endswith('.json'): continue
        try:
            p = json.load(open(os.path.join(PROP, arq), encoding='utf-8'))
        except Exception as e:
            print('ERRO ao ler', arq, e); continue
        anim = p.get('anim') or arq[:-5]
        if so and anim not in so: continue
        if pular and anim in pular: continue
        geracoes += int(p.get('geracoes') or 0)
        if not p.get('entrada'):
            nulas.append((anim, (p.get('resta') or '')[:160])); continue
        mudou = []
        if p.get('retoque_png'):        # tira retocada à mão: copia para tools/personagens/retoques/<id>/ e liga na entrada (tira "pronta": só troca o arquivo)
            orig = os.path.join(RAIZ, p['retoque_png'])
            if not os.path.exists(orig): print('   AVISO', anim, 'retoque_png ausente:', p['retoque_png'])
            else:
                rel = f'tools/personagens/retoques/{pid}/{anim}.png'
                if not simular:
                    os.makedirs(os.path.dirname(os.path.join(RAIZ, rel)), exist_ok=True)
                    if os.path.exists(os.path.join(RAIZ, rel)):
                        ant = os.path.join(RAIZ, 'tools', 'personagens', 'retoques', pid, '_antigo'); os.makedirs(ant, exist_ok=True)
                        shutil.copyfile(os.path.join(RAIZ, rel), os.path.join(ant, f'{anim}_{time.strftime("%H%M")}.png'))
                    shutil.copyfile(orig, os.path.join(RAIZ, rel))
                if p['entrada'].get('pronta'): p['entrada']['pronta'] = rel
                else: p['entrada']['retoque'] = rel
                mudou.append('retoque')
        elif isinstance(p['entrada'], dict) and str(p['entrada'].get('retoque', '')).startswith('tools/personagens/propostas/'):
            print('   AVISO', anim, 'entrada aponta retoque dentro de propostas/ e não há retoque_png')
        if mapa.get(anim) != p['entrada']: mapa[anim] = p['entrada']; mudou.append(anim)
        for k, v in (p.get('pontes') or {}).items():
            if pontes.get(k) != v: pontes[k] = v; mudou.append('ponte ' + k)
        for k, v in (p.get('saida') or {}).items():
            if v and mapa.get(k) != v: mapa[k] = v; mudou.append(k)
        aplicadas.append((arq, anim, mudou, (p.get('resta') or '')[:200]))
    for arq, anim, mudou, resta in aplicadas:
        print(f'{anim}: {", ".join(mudou) or "sem mudança"}\n    resta: {resta}')
    for anim, resta in nulas:
        print(f'{anim}: SEM PROPOSTA (entrada nula)\n    {resta}')
    print(f'{len(aplicadas)} aplicadas, {len(nulas)} nulas, {geracoes} gerações declaradas')
    if simular or not aplicadas: return
    copia = os.path.join(RAIZ, 'tools', 'personagens', f'_antigo_mapa_{pid}_{time.strftime("%Y-%m-%d_%H%M")}_antes_propostas.json')
    shutil.copyfile(caminho, copia)
    json.dump(mapa, open(caminho, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    dest = os.path.join(PROP, '_aplicadas'); os.makedirs(dest, exist_ok=True)
    for arq, *_ in aplicadas: shutil.move(os.path.join(PROP, arq), os.path.join(dest, arq))
    print('mapa gravado; cópia em', os.path.relpath(copia, RAIZ))


if __name__ == '__main__':
    main()
