# Frente 1 — tira quadros repetidos de um mapa de quadros soltos (tools/personagens/mapa_<id>.json): quando dois quadros VIZINHOS de uma
# animação que não é laço são quase o mesmo desenho, fica só o primeiro e o tempo do segundo vai para ele em "segurar" (pose segurada de
# propósito, em vez de dois desenhos quase iguais piscando). A duração total e o tique de entrada dos outros quadros não mudam.
# uso: python tools/personagens/enxugar_mapa.py <id> [--limite 0.06] [--so anim1,anim2] [--ver]   (--ver só mostra, não grava)
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from montar_soltos import carregar
from montar_folhas import limpar_soltos

RAIZ = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def diferenca(a, b):
    pa, pb = a.load(), b.load()
    uniao = dif = 0
    for y in range(a.height):
        for x in range(a.width):
            ca, cb = pa[x, y], pb[x, y]
            if ca[3] or cb[3]:
                uniao += 1
                if (ca[3] > 0) != (cb[3] > 0) or sum(abs(ca[i] - cb[i]) for i in range(3)) > 60:
                    dif += 1
    return dif / max(1, uniao)


def main():
    a = sys.argv[1:]
    pid = a[0]
    limite = float(a[a.index('--limite') + 1]) if '--limite' in a else 0.06
    so = a[a.index('--so') + 1].split(',') if '--so' in a else None
    cam = os.path.join(RAIZ, 'tools', 'personagens', f'mapa_{pid}.json')
    mapa = json.load(open(cam, encoding='utf-8'))
    cache = {}

    def quadro(b, i):
        if (b, i) not in cache:
            im = carregar(pid, b, i)
            limpar_soltos(im)
            cache[(b, i)] = im
        return cache[(b, i)]

    for nome, e in mapa.items():
        if nome.startswith('_') or e.get('repetir') or len(e['quadros']) < 2 or (so and nome not in so):
            continue
        fps = e.get('fps', 10)
        seg = {int(k): v for k, v in (e.get('segurar') or {}).items()}
        dur = [1000 / fps + seg.get(i, 0) for i in range(len(e['quadros']))]      # ms por quadro
        novos, novas = [e['quadros'][0]], [dur[0]]
        for i in range(1, len(e['quadros'])):
            d = diferenca(quadro(*novos[-1]), quadro(*e['quadros'][i]))
            if d < limite and i < len(e['quadros']) - 1:          # o último quadro (volta à guarda) fica
                novas[-1] += dur[i]
                print(f'{pid} {nome}: q{i} ({e["quadros"][i]}) ~ anterior (dif {d:.3f}) -> fundido')
            else:
                novos.append(e['quadros'][i]); novas.append(dur[i])
        if len(novos) != len(e['quadros']):
            e['quadros'] = novos
            e['segurar'] = {str(i): round(ms - 1000 / fps) for i, ms in enumerate(novas) if ms - 1000 / fps > 1}
            if e.get('apagar'):
                print(f'  ATENÇÃO: {nome} tem "apagar" por índice; confira os índices')
    if '--ver' not in a:
        json.dump(mapa, open(cam, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('gravado', cam)


if __name__ == '__main__':
    main()
