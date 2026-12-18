# Frente 1 — baixa as imagens de um job do PixelLab (image_to_pixelart, animate_image_pixminimax...) pelo endereço público do job
# (não usa a chave da conta) e grava como <pasta>/<prefixo>_<i>.png. Espera enquanto o job não termina (HTTP 423).
# uso: python tools/personagens/baixar_job.py <job_id> <pasta> <prefixo> [n_imagens=1]
import os, sys, time, urllib.request, urllib.error
job, pasta, prefixo = sys.argv[1], sys.argv[2], sys.argv[3]
n = int(sys.argv[4]) if len(sys.argv) > 4 else 1
os.makedirs(pasta, exist_ok=True)
for i in range(n):
    url = f'https://api.pixellab.ai/mcp/images/{job}/download' + (f'?index={i}' if n > 1 else '')
    for tent in range(60):
        try:
            dados = urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': 'curl/8'}), timeout=60).read()
            break
        except urllib.error.HTTPError as e:
            if e.code == 423:
                time.sleep(5); continue
            if e.code == 404 and i > 0:
                dados = None; break
            raise
    else:
        raise SystemExit('job ainda não terminou')
    if dados is None:
        print('sem imagem', i); break
    destino = os.path.join(pasta, f'{prefixo}_{i}.png')
    open(destino, 'wb').write(dados)
    print(destino, len(dados))
